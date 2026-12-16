import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Lock,
  ShieldCheck,
} from 'lucide-react';
import { ClaimRecord, ItemReport } from '../types';

export interface PublicClaimPayload {
  itemDocId: string;
  itemId: string;
  itemTitle: string;
  claimantName: string;
  claimantMobile: string;
  claimantEmail: string;
  proofDescription: string;
  identifyingFeatures: string;
  additionalEvidence: string;
}

interface SubmitClaimPageProps {
  items: ItemReport[];
  onSubmitClaim: (payload: PublicClaimPayload) => Promise<ClaimRecord>;
}

export const SubmitClaimPage: React.FC<SubmitClaimPageProps> = ({
  items,
  onSubmitClaim,
}) => {
  const { itemId: routeItemId } = useParams<{ itemId?: string }>();
  const prefersReducedMotion = useReducedMotion();

  const claimableFoundItems = useMemo(
    () => items.filter((i) => i.type === 'found' && i.status !== 'Returned'),
    [items],
  );

  const initialMatched = routeItemId
    ? claimableFoundItems.find((i) => i.id === routeItemId || i.itemId === routeItemId)
    : claimableFoundItems[0];

  const [selectedDocId, setSelectedDocId] = useState(initialMatched?.id || '');
  const [claimantName, setClaimantName] = useState('');
  const [claimantMobile, setClaimantMobile] = useState('');
  const [claimantEmail, setClaimantEmail] = useState('');
  const [proofDescription, setProofDescription] = useState('');
  const [identifyingFeatures, setIdentifyingFeatures] = useState('');
  const [additionalEvidence, setAdditionalEvidence] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedClaim, setSubmittedClaim] = useState<ClaimRecord | null>(null);

  const selectedItem =
    claimableFoundItems.find((i) => i.id === selectedDocId) || initialMatched;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItem) {
      setError('Please select a valid Found Item to claim.');
      return;
    }
    if (claimantName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    const mobileDigits = claimantMobile.replace(/[^0-9]/g, '');
    if (mobileDigits.length < 7 || mobileDigits.length > 15) {
      setError('Please enter a valid contact number.');
      return;
    }
    if (proofDescription.trim().length < 10) {
      setError(
        'Please provide at least 10 characters of private proof not visible on the public listing.',
      );
      return;
    }
    if (identifyingFeatures.trim().length < 2) {
      setError('Please list unique identifying features of the item.');
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      const created = await onSubmitClaim({
        itemDocId: selectedItem.id,
        itemId: selectedItem.itemId,
        itemTitle: selectedItem.itemName,
        claimantName: claimantName.trim(),
        claimantMobile: claimantMobile.trim(),
        claimantEmail: claimantEmail.trim(),
        proofDescription: proofDescription.trim(),
        identifyingFeatures: identifyingFeatures.trim(),
        additionalEvidence: additionalEvidence.trim(),
      });
      setSubmittedClaim(created);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit ownership claim.');
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedClaim) {
    return (
      <motion.div
        initial={prefersReducedMotion ? undefined : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-2xl mx-auto px-4 sm:px-6 pt-28 pb-16"
      >
        <div className="bg-surface-white border border-border-subtle rounded-2xl p-8 shadow-sm text-center flex flex-col items-center gap-4">
          <span className="w-14 h-14 rounded-2xl bg-success-soft text-success inline-flex items-center justify-center">
            <CheckCircle2 className="w-8 h-8" aria-hidden="true" />
          </span>
          <h1 className="font-display text-[26px] font-bold text-deep-navy">
            Ownership Claim Submitted
          </h1>
          <p className="text-[14px] leading-[22px] text-secondary-text max-w-md">
            Your private verification proof has been queued for campus administrator review. Keep
            your claim reference ID for collection desk verification.
          </p>

          <div className="w-full bg-canvas-bg border border-border-subtle rounded-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="text-left">
              <span className="text-[12px] font-medium text-secondary-text block">
                Claim Reference ID
              </span>
              <span className="font-mono text-[20px] font-bold text-primary-blue">
                {submittedClaim.claimId}
              </span>
            </div>
            <div className="text-left sm:text-right">
              <span className="text-[12px] font-medium text-secondary-text block">
                Current Status
              </span>
              <span className="text-[14px] font-semibold text-warning">
                {submittedClaim.status}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              to="/found-items"
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-primary-blue text-on-primary-blue text-[14px] font-semibold hover:bg-deep-navy transition-colors"
            >
              <span>Browse Found Items</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <Link
              to="/"
              className="px-5 py-2.5 rounded-xl bg-surface-white border border-border-subtle text-deep-navy text-[14px] font-semibold hover:bg-primary-soft transition-colors"
            >
              Return Home
            </Link>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={prefersReducedMotion ? undefined : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28 }}
      className="max-w-3xl mx-auto px-4 sm:px-6 pt-28 pb-16"
    >
      <Link
        to={selectedItem ? `/items/${selectedItem.id}` : '/found-items'}
        className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-primary-blue hover:text-deep-navy mb-5 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        <span>Back to Found Item</span>
      </Link>

      <div className="bg-surface-white border border-border-subtle rounded-2xl shadow-sm overflow-hidden">
        <div className="p-6 sm:p-8 border-b border-border-subtle">
          <p className="text-[12px] font-semibold text-primary-blue mb-1">
            Confidential Verification · No Account Required
          </p>
          <h1 className="font-display text-[26px] sm:text-[30px] font-bold text-deep-navy tracking-[-0.02em]">
            Submit an Ownership Claim
          </h1>
          <p className="text-[14px] text-secondary-text mt-1">
            Provide private evidence that is not visible in the public listing so campus
            administrators can verify your ownership.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 sm:p-8 flex flex-col gap-5">
          <div className="bg-primary-soft/65 text-on-primary-soft rounded-xl p-4 text-[13px] flex items-start gap-2.5">
            <Lock className="w-4 h-4 mt-0.5 shrink-0 text-primary-blue" aria-hidden="true" />
            <span>
              All claim submissions are strictly private and accessible only to authorized CGC
              FINDHUB administrators. Submitting a claim never marks an item returned automatically;
              physical handover is verified separately in person.
            </span>
          </div>

          <label className="flex flex-col gap-1.5">
            <span className="text-[12px] font-medium text-secondary-text">
              Found Item Reference *
            </span>
            <select
              value={selectedDocId}
              onChange={(e) => setSelectedDocId(e.target.value)}
              required
              className="px-3.5 py-2.5 rounded-xl border border-border-subtle text-[14px] text-deep-navy bg-surface-white focus:outline-none focus:ring-3 focus:ring-primary-blue/15 focus:border-primary-blue"
            >
              {claimableFoundItems.length === 0 ? (
                <option value="">No active found items available to claim</option>
              ) : (
                claimableFoundItems.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.itemId} — {item.itemName} ({item.location})
                  </option>
                ))
              )}
            </select>
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="text-[12px] font-medium text-secondary-text">
                Claimant Name *
              </span>
              <input
                type="text"
                required
                maxLength={80}
                value={claimantName}
                onChange={(e) => setClaimantName(e.target.value)}
                placeholder="Your Full Name"
                className="px-3.5 py-2.5 rounded-xl border border-border-subtle text-[14px] text-deep-navy focus:outline-none focus:ring-3 focus:ring-primary-blue/15 focus:border-primary-blue"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-[12px] font-medium text-secondary-text">
                Contact Number *
              </span>
              <input
                type="tel"
                required
                maxLength={25}
                value={claimantMobile}
                onChange={(e) => setClaimantMobile(e.target.value)}
                placeholder="+91 98765 43210"
                className="px-3.5 py-2.5 rounded-xl border border-border-subtle text-[14px] text-deep-navy focus:outline-none focus:ring-3 focus:ring-primary-blue/15 focus:border-primary-blue"
              />
            </label>

            <label className="flex flex-col gap-1.5 sm:col-span-2">
              <span className="text-[12px] font-medium text-secondary-text">
                Email Address (Optional)
              </span>
              <input
                type="email"
                maxLength={120}
                value={claimantEmail}
                onChange={(e) => setClaimantEmail(e.target.value)}
                placeholder="name@cgc.edu.in"
                className="px-3.5 py-2.5 rounded-xl border border-border-subtle text-[14px] text-deep-navy focus:outline-none focus:ring-3 focus:ring-primary-blue/15 focus:border-primary-blue"
              />
            </label>
          </div>

          <label className="flex flex-col gap-1.5">
            <span className="text-[12px] font-medium text-secondary-text">
              Private Proof Description *
            </span>
            <textarea
              rows={3}
              required
              maxLength={1000}
              value={proofDescription}
              onChange={(e) => setProofDescription(e.target.value)}
              placeholder="Describe confidential details not listed publicly (e.g., exact contents inside, serial number digits, lockscreen image, ID card number)..."
              className="px-3.5 py-2.5 rounded-xl border border-border-subtle text-[14px] text-deep-navy focus:outline-none focus:ring-3 focus:ring-primary-blue/15 focus:border-primary-blue"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-[12px] font-medium text-secondary-text">
              Unique Identifying Features *
            </span>
            <input
              type="text"
              required
              maxLength={500}
              value={identifyingFeatures}
              onChange={(e) => setIdentifyingFeatures(e.target.value)}
              placeholder="e.g. Scuff mark near USB port, initials engraved inside flap..."
              className="px-3.5 py-2.5 rounded-xl border border-border-subtle text-[14px] text-deep-navy focus:outline-none focus:ring-3 focus:ring-primary-blue/15 focus:border-primary-blue"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-[12px] font-medium text-secondary-text">
              Additional Evidence (Optional)
            </span>
            <input
              type="text"
              maxLength={500}
              value={additionalEvidence}
              onChange={(e) => setAdditionalEvidence(e.target.value)}
              placeholder="e.g. Purchase receipt available to show at Security Desk"
              className="px-3.5 py-2.5 rounded-xl border border-border-subtle text-[14px] text-deep-navy focus:outline-none focus:ring-3 focus:ring-primary-blue/15 focus:border-primary-blue"
            />
          </label>

          {error && (
            <div className="bg-danger-soft text-on-danger-soft rounded-xl px-4 py-3 text-[13px] font-medium">
              {error}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-end gap-3 pt-4 border-t border-border-subtle">
            <Link
              to="/found-items"
              className="px-4 py-2.5 rounded-xl border border-border-subtle text-[14px] font-semibold text-deep-navy hover:bg-canvas-bg transition-colors"
            >
              Cancel
            </Link>
            <motion.button
              type="submit"
              whileHover={prefersReducedMotion ? undefined : { y: -1, scale: 1.02 }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
              disabled={submitting || !selectedItem}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-primary-blue text-on-primary-blue text-[14px] font-semibold hover:bg-deep-navy disabled:opacity-60 transition-colors shadow-xs"
            >
              {submitting ? (
                <span
                  className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin"
                  aria-hidden="true"
                />
              ) : (
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              )}
              <span>{submitting ? 'Submitting Claim…' : 'Submit Ownership Claim'}</span>
            </motion.button>
          </div>
        </form>
      </div>
    </motion.div>
  );
};
