import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import multer from 'multer';
import { v2 as cloudinary } from 'cloudinary';
import { getApp, getApps, initializeApp, type App as FirebaseAdminApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const ALLOWED_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp']);

// Trusted server-side admin allowlist (verified via Firebase ID token signature + email_verified)
const AUTHORIZED_ADMIN_EMAILS = new Set([
  'afrah.abdulwahab15@gmail.com',
  'shadain044714@gmail.com',
]);

function getFirebaseProjectId(): string {
  try {
    const cfgPath = path.resolve(__dirname, 'firebase-applet-config.json');
    if (fs.existsSync(cfgPath)) {
      const parsed = JSON.parse(fs.readFileSync(cfgPath, 'utf8')) as { projectId?: string };
      if (parsed.projectId && parsed.projectId !== 'remixed-project-id') {
        return parsed.projectId;
      }
    }
  } catch (err) {
    console.warn('Unable to read firebase-applet-config.json:', err);
  }
  return process.env.FIREBASE_PROJECT_ID || 'eternal-terminus-sp928';
}

function getFirebaseAdminApp(): FirebaseAdminApp {
  if (getApps().length > 0) {
    return getApp();
  }
  return initializeApp({
    projectId: getFirebaseProjectId(),
  });
}

// In-memory rate limiting & duplicate claim protection
interface RateBucket {
  timestamps: number[];
}
const reportRateMap = new Map<string, RateBucket>();
const claimRateMap = new Map<string, RateBucket>();
const recentClaimPairs = new Map<string, number>();

function checkRateLimit(
  store: Map<string, RateBucket>,
  key: string,
  maxRequests: number,
  windowMs: number,
): boolean {
  const now = Date.now();
  const bucket = store.get(key) || { timestamps: [] };
  bucket.timestamps = bucket.timestamps.filter((t) => now - t < windowMs);
  if (bucket.timestamps.length >= maxRequests) {
    store.set(key, bucket);
    return false;
  }
  bucket.timestamps.push(now);
  store.set(key, bucket);
  return true;
}

function checkSameHostOrigin(req: Request, res: Response): boolean {
  const origin = req.get('origin');
  const host = req.get('x-forwarded-host') || req.get('host');
  if (origin && host) {
    try {
      const originHost = new URL(origin).host;
      if (originHost !== host) {
        res.status(403).json({ error: 'Cross-origin request rejected.' });
        return false;
      }
    } catch {
      res.status(403).json({ error: 'Invalid request origin.' });
      return false;
    }
  }
  return true;
}

function getCloudinaryConfig() {
  const cloudName = (process.env.CLOUDINARY_CLOUD_NAME || '').trim();
  const apiKey = (process.env.CLOUDINARY_API_KEY || '').trim();
  const apiSecret = (process.env.CLOUDINARY_API_SECRET || '').trim();
  return {
    cloudName,
    apiKey,
    apiSecret,
    isConfigured: Boolean(cloudName && apiKey && apiSecret),
  };
}

function hasValidImageSignature(buffer: Buffer, mimeType: string): boolean {
  if (buffer.length < 12) return false;
  if (mimeType === 'image/jpeg') {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (mimeType === 'image/png') {
    return (
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47
    );
  }
  if (mimeType === 'image/webp') {
    const riff = buffer.subarray(0, 4).toString('ascii');
    const webp = buffer.subarray(8, 12).toString('ascii');
    return riff === 'RIFF' && webp === 'WEBP';
  }
  return false;
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_FILE_SIZE_BYTES,
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    if (!ALLOWED_MIME_TYPES.has(file.mimetype) || !ALLOWED_EXTENSIONS.has(ext)) {
      cb(new Error('INVALID_FILE_TYPE'));
      return;
    }
    cb(null, true);
  },
});

async function startServer() {
  const app = express();
  app.set('trust proxy', true);
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/upload/health', (_req: Request, res: Response) => {
    const { isConfigured } = getCloudinaryConfig();
    res.json({ configured: isConfigured });
  });

  // Server-side Firebase Admin ID token verification & two-Gmail allowlist gate
  app.post('/api/admin/verify', async (req: Request, res: Response) => {
    if (!checkSameHostOrigin(req, res)) return;

    const authHeader = req.get('authorization') || '';
    const match = authHeader.match(/^Bearer\s+(.+)$/i);
    if (!match) {
      res.status(401).json({
        authorized: false,
        error: 'Missing Firebase ID token.',
      });
      return;
    }

    try {
      const adminApp = getFirebaseAdminApp();
      const decoded = await getAuth(adminApp).verifyIdToken(match[1]);
      const email = (decoded.email || '').toLowerCase().trim();
      const emailVerified = Boolean(decoded.email_verified);

      if (!emailVerified || !AUTHORIZED_ADMIN_EMAILS.has(email)) {
        res.status(403).json({
          authorized: false,
          error:
            'Access denied. This account is not on the authorized CGC FINDHUB administrator list.',
        });
        return;
      }

      res.json({
        authorized: true,
        uid: decoded.uid,
        email,
      });
    } catch (err) {
      console.warn('Admin ID token verification failed:', err);
      res.status(401).json({
        authorized: false,
        error: 'Invalid or expired Firebase authentication session.',
      });
    }
  });

  // Rate-limited public report validation
  app.post('/api/public/validate-report', (req: Request, res: Response) => {
    if (!checkSameHostOrigin(req, res)) return;

    const clientIp = req.ip || 'unknown';
    if (!checkRateLimit(reportRateMap, clientIp, 12, 10 * 60 * 1000)) {
      res.status(429).json({
        valid: false,
        error: 'Too many submissions in a short time. Please wait a few minutes and try again.',
      });
      return;
    }

    const body = (req.body || {}) as Record<string, unknown>;
    const itemName = typeof body.itemName === 'string' ? body.itemName.trim() : '';
    const colour = typeof body.colour === 'string' ? body.colour.trim() : '';
    const location = typeof body.location === 'string' ? body.location.trim() : '';
    const description = typeof body.description === 'string' ? body.description.trim() : '';
    const reporterName = typeof body.reporterName === 'string' ? body.reporterName.trim() : '';
    const reporterMobile = typeof body.reporterMobile === 'string' ? body.reporterMobile.trim() : '';
    const reporterEmail = typeof body.reporterEmail === 'string' ? body.reporterEmail.trim() : '';

    if (itemName.length < 2 || itemName.length > 120) {
      res.status(400).json({ valid: false, error: 'Item name must be 2–120 characters.' });
      return;
    }
    if (colour.length < 2 || colour.length > 40) {
      res.status(400).json({ valid: false, error: 'Colour must be 2–40 characters.' });
      return;
    }
    if (location.length < 2 || location.length > 120) {
      res.status(400).json({ valid: false, error: 'Location must be 2–120 characters.' });
      return;
    }
    if (description.length < 5 || description.length > 1000) {
      res.status(400).json({ valid: false, error: 'Description must be 5–1000 characters.' });
      return;
    }
    if (reporterName.length < 2 || reporterName.length > 80) {
      res.status(400).json({ valid: false, error: 'Please enter a valid full name.' });
      return;
    }
    const digitsOnly = reporterMobile.replace(/[^0-9]/g, '');
    if (digitsOnly.length < 7 || digitsOnly.length > 15 || reporterMobile.length > 25) {
      res.status(400).json({ valid: false, error: 'Please enter a valid mobile contact number.' });
      return;
    }
    if (reporterEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(reporterEmail)) {
      res.status(400).json({ valid: false, error: 'Please enter a valid email address or leave it blank.' });
      return;
    }

    res.json({ valid: true });
  });

  // Rate-limited & duplicate-guarded public claim validation
  app.post('/api/public/validate-claim', (req: Request, res: Response) => {
    if (!checkSameHostOrigin(req, res)) return;

    const clientIp = req.ip || 'unknown';
    if (!checkRateLimit(claimRateMap, clientIp, 8, 15 * 60 * 1000)) {
      res.status(429).json({
        valid: false,
        error: 'Rate limit reached for ownership claims. Please wait before submitting another claim.',
      });
      return;
    }

    const body = (req.body || {}) as Record<string, unknown>;
    const itemDocId = typeof body.itemDocId === 'string' ? body.itemDocId.trim() : '';
    const claimantName = typeof body.claimantName === 'string' ? body.claimantName.trim() : '';
    const claimantMobile = typeof body.claimantMobile === 'string' ? body.claimantMobile.trim() : '';
    const claimantEmail = typeof body.claimantEmail === 'string' ? body.claimantEmail.trim() : '';
    const proofDescription = typeof body.proofDescription === 'string' ? body.proofDescription.trim() : '';
    const identifyingFeatures = typeof body.identifyingFeatures === 'string' ? body.identifyingFeatures.trim() : '';

    if (!itemDocId) {
      res.status(400).json({ valid: false, error: 'Target item reference is required.' });
      return;
    }
    if (claimantName.length < 2 || claimantName.length > 80) {
      res.status(400).json({ valid: false, error: 'Please enter your full name.' });
      return;
    }
    const digitsOnly = claimantMobile.replace(/[^0-9]/g, '');
    if (digitsOnly.length < 7 || digitsOnly.length > 15 || claimantMobile.length > 25) {
      res.status(400).json({ valid: false, error: 'Please enter a valid mobile number.' });
      return;
    }
    if (claimantEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(claimantEmail)) {
      res.status(400).json({ valid: false, error: 'Please enter a valid email address or leave it blank.' });
      return;
    }
    if (proofDescription.length < 10 || proofDescription.length > 1000) {
      res.status(400).json({ valid: false, error: 'Please provide at least 10 characters of private proof.' });
      return;
    }
    if (identifyingFeatures.length < 2 || identifyingFeatures.length > 500) {
      res.status(400).json({ valid: false, error: 'Please list unique identifying features.' });
      return;
    }

    const dedupKey = `${digitsOnly}:${itemDocId}`;
    const lastTs = recentClaimPairs.get(dedupKey);
    const now = Date.now();
    if (lastTs && now - lastTs < 30 * 60 * 1000) {
      res.status(409).json({
        valid: false,
        error: 'A claim for this item with this contact number was already submitted recently. Campus administrators will review it shortly.',
      });
      return;
    }
    recentClaimPairs.set(dedupKey, now);

    res.json({ valid: true });
  });

  app.post('/api/upload', (req: Request, res: Response, next: NextFunction) => {
    if (!checkSameHostOrigin(req, res)) return;

    upload.single('image')(req, res, async (err: unknown) => {
      if (err) {
        if (err instanceof multer.MulterError && err.code === 'LIMIT_FILE_SIZE') {
          res.status(413).json({
            error: 'Image exceeds the 5 MB maximum file size.',
            code: 'FILE_TOO_LARGE',
          });
          return;
        }
        if (err instanceof Error && err.message === 'INVALID_FILE_TYPE') {
          res.status(400).json({
            error: 'Invalid file type. Only JPG, JPEG, PNG, and WEBP images are allowed.',
            code: 'INVALID_FILE_TYPE',
          });
          return;
        }
        next(err);
        return;
      }

      const file = req.file;
      if (!file || file.buffer.length === 0) {
        res.status(400).json({
          error: 'No image file provided.',
          code: 'MISSING_FILE',
        });
        return;
      }

      if (file.size > MAX_FILE_SIZE_BYTES) {
        res.status(413).json({
          error: 'Image exceeds the 5 MB maximum file size.',
          code: 'FILE_TOO_LARGE',
        });
        return;
      }

      if (!hasValidImageSignature(file.buffer, file.mimetype)) {
        res.status(400).json({
          error: 'File content does not match a valid JPG, PNG, or WEBP image.',
          code: 'INVALID_SIGNATURE',
        });
        return;
      }

      const cfg = getCloudinaryConfig();
      if (!cfg.isConfigured) {
        res.status(503).json({
          error:
            'Cloudinary credentials are not configured on the server. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in Secrets.',
          code: 'CLOUDINARY_NOT_CONFIGURED',
        });
        return;
      }

      cloudinary.config({
        cloud_name: cfg.cloudName,
        api_key: cfg.apiKey,
        api_secret: cfg.apiSecret,
        secure: true,
      });

      try {
        const result = await new Promise<{
          secure_url: string;
          public_id: string;
          bytes: number;
          format: string;
          width: number;
          height: number;
        }>((resolve, reject) => {
          const stream = cloudinary.uploader.upload_stream(
            {
              folder: 'cgc-findhub/items',
              resource_type: 'image',
              allowed_formats: ['jpg', 'jpeg', 'png', 'webp'],
              transformation: [
                {
                  width: 1400,
                  height: 1050,
                  crop: 'limit',
                  quality: 'auto:good',
                  fetch_format: 'auto',
                },
              ],
            },
            (uploadError, uploadResult) => {
              if (uploadError || !uploadResult) {
                reject(uploadError || new Error('Empty Cloudinary response.'));
                return;
              }
              resolve({
                secure_url: uploadResult.secure_url,
                public_id: uploadResult.public_id,
                bytes: uploadResult.bytes,
                format: uploadResult.format,
                width: uploadResult.width,
                height: uploadResult.height,
              });
            },
          );
          stream.end(file.buffer);
        });

        const optimizedUrl = cloudinary.url(result.public_id, {
          secure: true,
          transformation: [
            {
              width: 900,
              crop: 'limit',
              quality: 'auto:good',
              fetch_format: 'auto',
            },
          ],
        });

        res.json({
          secureUrl: optimizedUrl || result.secure_url,
          originalUrl: result.secure_url,
          publicId: result.public_id,
          bytes: result.bytes,
          format: result.format,
          width: result.width,
          height: result.height,
        });
      } catch (uploadErr) {
        console.error('Cloudinary upload failed:', uploadErr);
        res.status(502).json({
          error: 'Failed to upload image to Cloudinary. Please try again.',
          code: 'UPLOAD_FAILED',
        });
      }
    });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== 'true',
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    console.error('Unhandled server error:', err);
    res.status(500).json({ error: 'Internal server error.' });
  });

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CGC FINDHUB server running on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
