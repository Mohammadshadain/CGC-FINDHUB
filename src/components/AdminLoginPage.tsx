import React, { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  AlertCircle,
  ArrowLeft,
  Lock,
  ShieldCheck,
} from 'lucide-react';

interface AdminLoginPageProps {
  isAdmin: boolean;
  authChecking: boolean;
  authError: string;
  onGoogleAdminSignIn: () => Promise<void>;
}

export const AdminLoginPage: React.FC<AdminLoginPageProps> = ({
  isAdmin,
  authChecking,
  authError,
  onGoogleAdminSignIn,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const [signingIn, setSigningIn] = useState(false);
  const [localError, setLocalError] = useState('');

  if (isAdmin) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  const handleSignIn = async () => {
    setLocalError('');
    setSigningIn(true);
    try {
      await onGoogleAdminSignIn();
    } catch (err) {
      setLocalError(
        err instanceof Error
          ? err.message
          : 'Unable to complete Google sign-in. Please try again.',
      );
    } finally {
      setSigningIn(false);
    }
  };

  const displayError = localError || authError;

  return (
    <div className="min-h-screen bg-canvas-bg flex flex-col justify-center px-4 sm:px-6 py-16">
      <div className="max-w-md w-full mx-auto">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-primary-blue hover:text-deep-navy mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Return to Public Portal</span>
        </Link>

        <motion.div
          initial={prefersReducedMotion ? undefined : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="bg-surface-white border border-border-subtle rounded-[18px] p-7 sm:p-8 shadow-sm"
        >
          <div className="flex items-center gap-3 mb-5">
            <span className="w-11 h-11 rounded-xl bg-primary-blue text-on-primary-blue inline-flex items-center justify-center shrink-0">
              <ShieldCheck className="w-6 h-6" aria-hidden="true" />
            </span>
            <div>
              <p className="text-[12px] font-semibold text-primary-blue uppercase tracking-wide">
                CGC FINDHUB · Restricted Access
              </p>
              <h1 className="font-display text-[22px] font-bold text-deep-navy leading-tight">
                Administrator Sign-In
              </h1>
            </div>
          </div>

          <p className="text-[14px] leading-[22px] text-secondary-text mb-5">
            Sign in with an authorized City Group of Colleges administrator Google account to review
            confidential reports, verify ownership claims, and confirm physical handovers.
          </p>

          <div className="bg-primary-soft/65 text-on-primary-soft rounded-xl p-3.5 text-[13px] flex items-start gap-2.5 mb-6">
            <Lock className="w-4 h-4 mt-0.5 shrink-0 text-primary-blue" aria-hidden="true" />
            <span>
              Public students and visitors do not need an account to browse, report items, or submit
              ownership claims. This login is exclusively for the two verified campus administrators.
            </span>
          </div>

          {displayError && (
            <div
              role="alert"
              className="bg-danger-soft text-on-danger-soft border border-danger/25 rounded-xl p-3.5 text-[13px] flex items-start gap-2.5 mb-5"
            >
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-danger" aria-hidden="true" />
              <span>{displayError}</span>
            </div>
          )}

          <motion.button
            type="button"
            disabled={signingIn || authChecking}
            whileHover={prefersReducedMotion ? undefined : { y: -1, scale: 1.01 }}
            whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
            onClick={handleSignIn}
            className="w-full py-3 px-4 rounded-xl bg-deep-navy text-on-deep-navy hover:bg-primary-blue disabled:opacity-60 transition-colors font-semibold text-[14px] flex items-center justify-center gap-2.5 shadow-xs"
          >
            {signingIn || authChecking ? (
              <span
                className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin"
                aria-hidden="true"
              />
            ) : (
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            )}
            <span>
              {signingIn || authChecking
                ? 'Verifying Administrator Session…'
                : 'Continue with Authorized Google Account'}
            </span>
          </motion.button>
        </motion.div>
      </div>
    </div>
  );
};
