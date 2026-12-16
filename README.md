# CGC FINDHUB — Smart Lost & Found Management Platform

CGC FINDHUB is the Smart Lost & Found Item Management System for **City Group of Colleges**. Public visitors (students, faculty, and campus guests) can report lost or found items, upload photos via Cloudinary, browse listings, view Smart Matches, and submit confidential ownership claims **without creating an account**. Administrative oversight is strictly restricted to the two authorized campus administrator Google accounts.

## Architecture & Key Features

- **Frictionless Public Portal**:
  - `/` — Seamless transparent-to-sticky navigation bar, interactive React Three Fiber 3D Lost & Found hero scene (`Suspense` + WebGL fallback), live statistics, workflow overview, and recent listings.
  - `/lost-items` & `/found-items` — Search, category quick-tabs, location, date, status, sort order, and paginated cards with zero public PII exposure.
  - `/report-lost` & `/report-found` — Direct reporting with Cloudinary photo upload (`POST /api/upload`), custody selection for found items, atomic writes separating public `items` from admin-only `privateReports`, and instant reference IDs (`CGC-LST-XXXX` / `CGC-FND-XXXX`).
  - `/items/:id` — Item details + weighted Smart Item Matching (`Category 30%`, `Item Name 25%`, `Location 20%`, `Colour 15%`, `Date Proximity 10%`).
  - `/submit-claim` & `/submit-claim/:itemId` — Confidential ownership verification form creating admin-only `claims` documents (`CLM-XXXX`).
- **Private Admin Console (`/admin/login`, `/admin/dashboard`, `/admin/lost-items`, `/admin/found-items`, `/admin/claims`, `/admin/returned-items`, `/admin/settings`)**:
  - Protected via Firebase Google Auth + server-side `verifyIdToken()` allowlist gate (`POST /api/admin/verify`) + `firestore.rules`.
  - Only `afrah.abdulwahab15@gmail.com` and `shadain044714@gmail.com` are authorized.
  - Two-stage claim resolution: Claim approval (`Approved`) updates the item to `Claim Pending`, while physical handover (`Confirm Physical Handover`) separately sets `handoverConfirmed: true`, claim status `Completed`, and item status `Returned`.

## Environment Configuration

Configure the following server-side Secrets / environment variables (see `.env.example`):

- `CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`
- `PORT` (defaults to `3000`)

Never place Cloudinary secrets in `VITE_*` client variables.

## Local Development & Build

```bash
npm install
npm run dev      # Starts Express + Vite dev server on port 3000
npm run lint     # Type-check with tsc --noEmit
npm run build    # Builds Vite frontend bundle into dist/
npm start        # Serves production Express + dist/ on PORT
```

## Security Notes

- `firestore.rules` validates every public `items`, `privateReports`, and `claims` write, blocks public reads of `privateReports`, `claims`, and `notifications`, and enforces `request.auth.token.email_verified == true` against the two-Gmail admin allowlist.
- `server.ts` verifies admin Firebase ID tokens cryptographically via `firebase-admin/auth` `verifyIdToken()` and applies rate limiting and duplicate-claim guards on `/api/public/validate-report` and `/api/public/validate-claim`.
- If upgrading to a paid Blaze Firebase project for Cloud Functions / custom claims (`setCustomUserClaims`), grant the `Firebase Authentication Admin` IAM role to your deployment service account before calling `getAuth().setCustomUserClaims()`.
