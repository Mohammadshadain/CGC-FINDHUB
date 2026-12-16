import React, { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, CloudUpload, RefreshCw, Trash2 } from 'lucide-react';

interface CloudinaryImageUploaderProps {
  imageUrl: string;
  onImageUploaded: (url: string) => void;
  onUploadingStateChange?: (uploading: boolean) => void;
  required?: boolean;
}

const MAX_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED_MIME = new Set(['image/jpeg', 'image/png', 'image/webp']);
const ALLOWED_EXT_REGEX = /\.(jpe?g|png|webp)$/i;

export const CloudinaryImageUploader: React.FC<CloudinaryImageUploaderProps> = ({
  imageUrl,
  onImageUploaded,
  onUploadingStateChange,
  required = false,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [status, setStatus] = useState<'idle' | 'uploading' | 'success' | 'error'>(
    imageUrl ? 'success' : 'idle',
  );
  const [progress, setProgress] = useState(0);
  const [errorMessage, setErrorMessage] = useState('');
  const [fileMeta, setFileMeta] = useState<{ name: string; sizeLabel: string } | null>(null);
  const [lastFile, setLastFile] = useState<File | null>(null);

  const formatBytes = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const validateFile = (file: File): string | null => {
    if (!ALLOWED_MIME.has(file.type) || !ALLOWED_EXT_REGEX.test(file.name)) {
      return 'Invalid file format. Please upload a JPG, JPEG, PNG, or WEBP image.';
    }
    if (file.size === 0) {
      return 'Selected file is empty.';
    }
    if (file.size > MAX_BYTES) {
      return `File is too large (${formatBytes(file.size)}). Maximum allowed size is 5 MB.`;
    }
    return null;
  };

  const uploadFile = (file: File) => {
    const validationError = validateFile(file);
    if (validationError) {
      setStatus('error');
      setErrorMessage(validationError);
      setProgress(0);
      return;
    }

    setLastFile(file);
    setFileMeta({ name: file.name, sizeLabel: formatBytes(file.size) });
    setErrorMessage('');
    setStatus('uploading');
    setProgress(8);
    onUploadingStateChange?.(true);

    const formData = new FormData();
    formData.append('image', file);

    const xhr = new XMLHttpRequest();
    xhr.open('POST', '/api/upload');

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        const pct = Math.min(94, Math.round((event.loaded / event.total) * 90));
        setProgress(pct);
      }
    };

    xhr.onload = () => {
      onUploadingStateChange?.(false);
      try {
        const payload = JSON.parse(xhr.responseText || '{}') as {
          secureUrl?: string;
          error?: string;
        };
        if (xhr.status >= 200 && xhr.status < 300 && payload.secureUrl) {
          setProgress(100);
          setStatus('success');
          onImageUploaded(payload.secureUrl);
        } else {
          setStatus('error');
          setProgress(0);
          setErrorMessage(
            payload.error || 'Image upload failed. Please try another file or retry.',
          );
        }
      } catch {
        setStatus('error');
        setProgress(0);
        setErrorMessage('Unexpected server response during image upload.');
      }
    };

    xhr.onerror = () => {
      onUploadingStateChange?.(false);
      setStatus('error');
      setProgress(0);
      setErrorMessage('Network error while uploading image. Please check your connection.');
    };

    xhr.send(formData);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      uploadFile(file);
    }
    e.target.value = '';
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      uploadFile(file);
    }
  };

  const handleRemove = () => {
    setStatus('idle');
    setProgress(0);
    setErrorMessage('');
    setFileMeta(null);
    setLastFile(null);
    onImageUploaded('');
  };

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[12px] font-medium text-secondary-text">
          Item Photograph {required ? '(Required)' : '(JPG, PNG, WEBP · Max 5 MB)'}
        </span>
        {status === 'success' && imageUrl && (
          <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-success">
            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Uploaded to Cloudinary</span>
          </span>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
        onChange={handleFileChange}
        className="sr-only"
        aria-label="Upload item photograph"
      />

      <AnimatePresence mode="wait">
        {imageUrl && status !== 'uploading' ? (
          <motion.div
            key="preview"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            className="border border-border-subtle rounded-xl p-3.5 bg-canvas-bg flex items-center gap-4"
          >
            <div className="w-24 h-20 rounded-lg overflow-hidden bg-surface-white border border-border-subtle shrink-0">
              <img
                src={imageUrl}
                alt="Uploaded item preview"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[13px] font-semibold text-deep-navy truncate">
                {fileMeta?.name || 'Item photo ready'}
              </p>
              <p className="text-[12px] text-secondary-text mt-0.5">
                {fileMeta?.sizeLabel ? `${fileMeta.sizeLabel} · ` : ''}Secure Cloudinary CDN URL
              </p>
              <div className="flex items-center gap-2 mt-2.5">
                <button
                  type="button"
                  onClick={() => inputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-white border border-border-subtle text-[12px] font-semibold text-deep-navy hover:bg-primary-soft transition-colors"
                >
                  <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Replace</span>
                </button>
                <button
                  type="button"
                  onClick={handleRemove}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-danger-soft text-on-danger-soft text-[12px] font-semibold hover:opacity-90 transition-opacity"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Remove</span>
                </button>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="dropzone"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            onClick={() => {
              if (status !== 'uploading') inputRef.current?.click();
            }}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if ((e.key === 'Enter' || e.key === ' ') && status !== 'uploading') {
                e.preventDefault();
                inputRef.current?.click();
              }
            }}
            className={`rounded-xl border-2 border-dashed p-6 text-center transition-colors cursor-pointer ${
              isDragging
                ? 'border-primary-blue bg-primary-soft/70'
                : status === 'error'
                  ? 'border-danger/60 bg-danger-soft/30'
                  : 'border-border-subtle bg-canvas-bg hover:border-primary-blue/60 hover:bg-primary-soft/30'
            }`}
          >
            {status === 'uploading' ? (
              <div className="flex flex-col items-center gap-2.5 py-2">
                <span
                  className="w-8 h-8 rounded-full border-2 border-primary-blue border-t-transparent animate-spin"
                  aria-hidden="true"
                />
                <p className="text-[13px] font-semibold text-deep-navy">
                  Uploading {fileMeta?.name || 'image'}… {progress}%
                </p>
                <div className="w-full max-w-xs h-1.5 rounded-full bg-border-subtle overflow-hidden">
                  <div
                    className="h-full bg-primary-blue transition-all duration-150"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-1.5">
                <span className="w-10 h-10 rounded-xl bg-primary-soft text-primary-blue inline-flex items-center justify-center mb-0.5">
                  <CloudUpload className="w-5 h-5" aria-hidden="true" />
                </span>
                <p className="text-[13px] font-semibold text-deep-navy">
                  Drag &amp; drop an image here, or <span className="text-primary-blue">browse</span>
                </p>
                <p className="text-[12px] text-secondary-text">
                  Supports JPG, JPEG, PNG, WEBP up to 5 MB
                </p>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {status === 'error' && errorMessage && (
        <motion.div
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-danger-soft text-on-danger-soft rounded-lg px-3.5 py-2 text-[12px] font-medium flex items-center justify-between gap-3"
        >
          <span>{errorMessage}</span>
          {lastFile && (
            <button
              type="button"
              onClick={() => uploadFile(lastFile)}
              className="px-2.5 py-1 rounded bg-surface-white text-deep-navy font-semibold shrink-0 hover:bg-primary-soft transition-colors"
            >
              Retry
            </button>
          )}
        </motion.div>
      )}
    </div>
  );
};
