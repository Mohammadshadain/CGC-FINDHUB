import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Lock,
  ShieldCheck,
} from 'lucide-react';
import { CAMPUS_CATEGORIES, CAMPUS_LOCATIONS } from '../data/seedData';
import {
  CollectionOption,
  ItemCategory,
  ItemReport,
  ItemType,
} from '../types';
import { CloudinaryImageUploader } from './CloudinaryImageUploader';

export interface PublicReportPayload {
  type: ItemType;
  itemName: string;
  category: ItemCategory;
  brand: string;
  colour: string;
  eventDate: string;
  location: string;
  description: string;
  imageUrl: string;
  reporterName: string;
  reporterMobile: string;
  reporterEmail: string;
  collectionOption: CollectionOption;
  collectionLocationDetails: string;
}

interface ReportFormPageProps {
  mode: ItemType;
  allItems: ItemReport[];
  onSubmitReport: (payload: PublicReportPayload) => Promise<ItemReport>;
}

export const ReportFormPage: React.FC<ReportFormPageProps> = ({
  mode,
  allItems,
  onSubmitReport,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const [searchParams] = useSearchParams();
  const prefillId = searchParams.get('refItemId');
  const prefillItem = prefillId ? allItems.find((i) => i.id === prefillId) : undefined;

  const isLost = mode === 'lost';
  const [itemName, setItemName] = useState(prefillItem ? prefillItem.itemName : '');
  const [category, setCategory] = useState<ItemCategory>(
    prefillItem ? prefillItem.category : 'Electronics',
  );
  const [brand, setBrand] = useState(prefillItem ? prefillItem.brand : '');
  const [colour, setColour] = useState(prefillItem ? prefillItem.colour : '');
  const [eventDate, setEventDate] = useState('2026-12-16');
  const [location, setLocation] = useState(
    prefillItem ? prefillItem.location : CAMPUS_LOCATIONS[0],
  );
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [isUploading, setIsUploading] = useState(false);

  const [reporterName, setReporterName] = useState('');
  const [reporterMobile, setReporterMobile] = useState('');
  const [reporterEmail, setReporterEmail] = useState('');

  const [collectionOption, setCollectionOption] = useState<CollectionOption>(
    isLost ? 'lost_report' : 'security_office',
  );
  const [collectionLocationDetails, setCollectionLocationDetails] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedItem, setSubmittedItem] = useState<ItemReport | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isUploading) {
      setError('Please wait for the photograph upload to finish.');
      return;
    }
    if (itemName.trim().length < 2) {
      setError('Please enter a valid item name.');
      return;
    }
    if (colour.trim().length < 2) {
      setError('Please specify the primary colour.');
      return;
    }
    if (location.trim().length < 2) {
      setError('Please enter the campus location.');
      return;
    }
    if (description.trim().length < 5) {
      setError('Please provide a public physical description (at least 5 characters).');
      return;
    }
    if (reporterName.trim().length < 2) {
      setError(isLost ? 'Please enter your full name.' : 'Please enter the finder name.');
      return;
    }
    const mobileDigits = reporterMobile.replace(/[^0-9]/g, '');
    if (mobileDigits.length < 7 || mobileDigits.length > 15) {
      setError('Please enter a valid mobile contact number (7–15 digits).');
      return;
    }
    if (
      !isLost &&
      collectionOption === 'other_approved' &&
      collectionLocationDetails.trim().length < 3
    ) {
      setError('Please enter the approved collection location details.');
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      const created = await onSubmitReport({
        type: mode,
        itemName: itemName.trim(),
        category,
        brand: brand.trim(),
        colour: colour.trim(),
        eventDate,
        location: location.trim(),
        description: description.trim(),
        imageUrl: imageUrl.trim(),
        reporterName: reporterName.trim(),
        reporterMobile: reporterMobile.trim(),
        reporterEmail: reporterEmail.trim(),
        collectionOption: isLost ? 'lost_report' : collectionOption,
        collectionLocationDetails:
          !isLost && collectionOption === 'other_approved'
            ? collectionLocationDetails.trim()
            : '',
      });
      setSubmittedItem(created);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit report.');
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedItem) {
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
            {isLost ? 'Lost Item Report Submitted' : 'Found Item Report Submitted'}
          </h1>
          <p className="text-[14px] leading-[22px] text-secondary-text max-w-md">
            Your listing is now live on CGC FINDHUB. Your mobile number and email address are kept
            strictly confidential for campus administrators.
          </p>

          <div className="w-full bg-canvas-bg border border-border-subtle rounded-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="text-left">
              <span className="text-[12px] font-medium text-secondary-text block">
                Reference Report ID
              </span>
              <span className="font-mono text-[20px] font-bold text-primary-blue">
                {submittedItem.itemId}
              </span>
            </div>
            <div className="text-left sm:text-right">
              <span className="text-[12px] font-medium text-secondary-text block">
                Status
              </span>
              <span className="text-[14px] font-semibold text-deep-navy">
                {submittedItem.status}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              to={`/items/${submittedItem.id}`}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-primary-blue text-on-primary-blue text-[14px] font-semibold hover:bg-deep-navy transition-colors"
            >
              <span>View Item Details</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <Link
              to={isLost ? '/lost-items' : '/found-items'}
              className="px-5 py-2.5 rounded-xl bg-surface-white border border-border-subtle text-deep-navy text-[14px] font-semibold hover:bg-primary-soft transition-colors"
            >
              Browse {isLost ? 'Lost' : 'Found'} Listings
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
        to={isLost ? '/lost-items' : '/found-items'}
        className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-primary-blue hover:text-deep-navy mb-5 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        <span>Back to {isLost ? 'Lost Items' : 'Found Items'}</span>
      </Link>

      <div className="bg-surface-white border border-border-subtle rounded-2xl shadow-sm overflow-hidden">
        <div className="p-6 sm:p-8 border-b border-border-subtle flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-[12px] font-semibold text-primary-blue mb-1">
              Public Campus Submission · No Login Required
            </p>
            <h1 className="font-display text-[26px] sm:text-[30px] font-bold text-deep-navy tracking-[-0.02em]">
              {isLost ? 'Report a Lost Item' : 'Report a Found Item'}
            </h1>
            <p className="text-[14px] text-secondary-text mt-1">
              {isLost
                ? 'Provide clear details to help campus finders and administrators match your missing belonging.'
                : 'Log where the item was recovered and choose how it is being held for safe return.'}
            </p>
          </div>
          <div className="inline-flex p-1 rounded-xl bg-canvas-bg border border-border-subtle">
            <Link
              to="/report-lost"
              className={`px-3.5 py-1.5 rounded-lg text-[13px] font-semibold transition-colors ${
                isLost
                  ? 'bg-primary-blue text-on-primary-blue'
                  : 'text-secondary-text hover:text-deep-navy'
              }`}
            >
              Lost Item
            </Link>
            <Link
              to="/report-found"
              className={`px-3.5 py-1.5 rounded-lg text-[13px] font-semibold transition-colors ${
                !isLost
                  ? 'bg-primary-blue text-on-primary-blue'
                  : 'text-secondary-text hover:text-deep-navy'
              }`}
            >
              Found Item
            </Link>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 sm:p-8 flex flex-col gap-6">
          {/* Item Details */}
          <div>
            <h2 className="font-title text-[16px] font-semibold text-deep-navy mb-4">
              Item Information
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="flex flex-col gap-1.5 sm:col-span-2">
                <span className="text-[12px] font-medium text-secondary-text">
                  Item Name *
                </span>
                <input
                  type="text"
                  required
                  maxLength={120}
                  value={itemName}
                  onChange={(e) => setItemName(e.target.value)}
                  placeholder="e.g. Casio fx-991EX Scientific Calculator"
                  className="px-3.5 py-2.5 rounded-xl border border-border-subtle text-[14px] text-deep-navy focus:outline-none focus:ring-3 focus:ring-primary-blue/15 focus:border-primary-blue"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-[12px] font-medium text-secondary-text">Category *</span>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as ItemCategory)}
                  className="px-3.5 py-2.5 rounded-xl border border-border-subtle text-[14px] text-deep-navy bg-surface-white focus:outline-none focus:ring-3 focus:ring-primary-blue/15 focus:border-primary-blue"
                >
                  {CAMPUS_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-[12px] font-medium text-secondary-text">
                  Brand (Optional)
                </span>
                <input
                  type="text"
                  maxLength={80}
                  value={brand}
                  onChange={(e) => setBrand(e.target.value)}
                  placeholder="e.g. Dell, Apple, Casio"
                  className="px-3.5 py-2.5 rounded-xl border border-border-subtle text-[14px] text-deep-navy focus:outline-none focus:ring-3 focus:ring-primary-blue/15 focus:border-primary-blue"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-[12px] font-medium text-secondary-text">Colour *</span>
                <input
                  type="text"
                  required
                  maxLength={40}
                  value={colour}
                  onChange={(e) => setColour(e.target.value)}
                  placeholder="e.g. Navy Blue, Matte Black"
                  className="px-3.5 py-2.5 rounded-xl border border-border-subtle text-[14px] text-deep-navy focus:outline-none focus:ring-3 focus:ring-primary-blue/15 focus:border-primary-blue"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-[12px] font-medium text-secondary-text">
                  {isLost ? 'Lost Date *' : 'Found Date *'}
                </span>
                <input
                  type="date"
                  required
                  value={eventDate}
                  onChange={(e) => setEventDate(e.target.value)}
                  className="px-3.5 py-2.5 rounded-xl border border-border-subtle text-[14px] text-deep-navy focus:outline-none focus:ring-3 focus:ring-primary-blue/15 focus:border-primary-blue"
                />
              </label>

              <label className="flex flex-col gap-1.5 sm:col-span-2">
                <span className="text-[12px] font-medium text-secondary-text">
                  {isLost ? 'Lost Location *' : 'Found Location *'}
                </span>
                <input
                  type="text"
                  required
                  list="campus-locations-datalist"
                  maxLength={120}
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Central Library, Block A Cafeteria..."
                  className="px-3.5 py-2.5 rounded-xl border border-border-subtle text-[14px] text-deep-navy focus:outline-none focus:ring-3 focus:ring-primary-blue/15 focus:border-primary-blue"
                />
                <datalist id="campus-locations-datalist">
                  {CAMPUS_LOCATIONS.map((loc) => (
                    <option key={loc} value={loc} />
                  ))}
                </datalist>
              </label>

              <label className="flex flex-col gap-1.5 sm:col-span-2">
                <span className="text-[12px] font-medium text-secondary-text">
                  Item Description * (publicly visible — keep private serial numbers confidential)
                </span>
                <textarea
                  rows={3}
                  required
                  maxLength={1000}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe visible characteristics and where on campus it was last seen..."
                  className="px-3.5 py-2.5 rounded-xl border border-border-subtle text-[14px] text-deep-navy focus:outline-none focus:ring-3 focus:ring-primary-blue/15 focus:border-primary-blue"
                />
              </label>

              <div className="sm:col-span-2">
                <CloudinaryImageUploader
                  imageUrl={imageUrl}
                  onImageUploaded={setImageUrl}
                  onUploadingStateChange={setIsUploading}
                />
              </div>
            </div>
          </div>

          {/* Found Item Custody Selection */}
          {!isLost && (
            <div className="pt-5 border-t border-border-subtle">
              <h2 className="font-title text-[16px] font-semibold text-deep-navy mb-3">
                Current Item Location &amp; Custody *
              </h2>
              <div className="grid grid-cols-1 gap-2.5">
                {[
                  {
                    value: 'with_finder' as const,
                    label: 'Item is currently with the finder',
                    sub: 'Administrators will coordinate handover using your confidential contact info.',
                  },
                  {
                    value: 'security_office' as const,
                    label: 'Item has been deposited at the college security office',
                    sub: 'Held safely at the Main Gate Security Office for verification.',
                  },
                  {
                    value: 'other_approved' as const,
                    label: 'Item is deposited at another approved location',
                    sub: 'Specify the library reception, department office, or block desk below.',
                  },
                ].map((opt) => (
                  <label
                    key={opt.value}
                    className={`flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer transition-colors ${
                      collectionOption === opt.value
                        ? 'border-primary-blue bg-primary-soft/50'
                        : 'border-border-subtle bg-canvas-bg hover:border-primary-blue/40'
                    }`}
                  >
                    <input
                      type="radio"
                      name="collectionOption"
                      checked={collectionOption === opt.value}
                      onChange={() => setCollectionOption(opt.value)}
                      className="mt-1 accent-primary-blue"
                    />
                    <div>
                      <span className="text-[14px] font-semibold text-deep-navy block">
                        {opt.label}
                      </span>
                      <span className="text-[12px] text-secondary-text">{opt.sub}</span>
                    </div>
                  </label>
                ))}
              </div>

              {collectionOption === 'other_approved' && (
                <label className="flex flex-col gap-1.5 mt-3">
                  <span className="text-[12px] font-medium text-secondary-text">
                    Approved Collection Location Details *
                  </span>
                  <input
                    type="text"
                    required
                    maxLength={240}
                    value={collectionLocationDetails}
                    onChange={(e) => setCollectionLocationDetails(e.target.value)}
                    placeholder="e.g. Central Library Front Reception Desk (Ground Floor)"
                    className="px-3.5 py-2.5 rounded-xl border border-border-subtle text-[14px] text-deep-navy focus:outline-none focus:ring-3 focus:ring-primary-blue/15 focus:border-primary-blue"
                  />
                </label>
              )}
            </div>
          )}

          {/* Confidential Contact Information */}
          <div className="pt-5 border-t border-border-subtle">
            <div className="flex items-center justify-between gap-2 mb-3">
              <h2 className="font-title text-[16px] font-semibold text-deep-navy">
                {isLost ? 'Reporter Contact Details' : 'Finder Contact Details'}
              </h2>
              <span className="inline-flex items-center gap-1 text-[12px] font-medium text-primary-blue">
                <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Private · Admin Only</span>
              </span>
            </div>
            <div className="bg-primary-soft/60 text-on-primary-soft rounded-xl p-3.5 text-[13px] flex items-start gap-2.5 mb-4">
              <ShieldCheck className="w-4 h-4 mt-0.5 shrink-0 text-primary-blue" aria-hidden="true" />
              <span>
                Your name, mobile number, and email address are stored privately and are never shown
                on public listings.
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="text-[12px] font-medium text-secondary-text">
                  {isLost ? 'Reporter Name *' : 'Finder Name *'}
                </span>
                <input
                  type="text"
                  required
                  maxLength={80}
                  value={reporterName}
                  onChange={(e) => setReporterName(e.target.value)}
                  placeholder="Full Name"
                  className="px-3.5 py-2.5 rounded-xl border border-border-subtle text-[14px] text-deep-navy focus:outline-none focus:ring-3 focus:ring-primary-blue/15 focus:border-primary-blue"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-[12px] font-medium text-secondary-text">
                  {isLost ? 'Reporter Mobile Number *' : 'Finder Mobile Number *'}
                </span>
                <input
                  type="tel"
                  required
                  maxLength={25}
                  value={reporterMobile}
                  onChange={(e) => setReporterMobile(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="px-3.5 py-2.5 rounded-xl border border-border-subtle text-[14px] text-deep-navy focus:outline-none focus:ring-3 focus:ring-primary-blue/15 focus:border-primary-blue"
                />
              </label>

              <label className="flex flex-col gap-1.5 sm:col-span-2">
                <span className="text-[12px] font-medium text-secondary-text">
                  Optional Email Address
                </span>
                <input
                  type="email"
                  maxLength={120}
                  value={reporterEmail}
                  onChange={(e) => setReporterEmail(e.target.value)}
                  placeholder="name@cgc.edu.in"
                  className="px-3.5 py-2.5 rounded-xl border border-border-subtle text-[14px] text-deep-navy focus:outline-none focus:ring-3 focus:ring-primary-blue/15 focus:border-primary-blue"
                />
              </label>
            </div>
          </div>

          {error && (
            <div className="bg-danger-soft text-on-danger-soft rounded-xl px-4 py-3 text-[13px] font-medium">
              {error}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-end gap-3 pt-4 border-t border-border-subtle">
            <Link
              to={isLost ? '/lost-items' : '/found-items'}
              className="px-4 py-2.5 rounded-xl border border-border-subtle text-[14px] font-semibold text-deep-navy hover:bg-canvas-bg transition-colors"
            >
              Cancel
            </Link>
            <motion.button
              type="submit"
              whileHover={prefersReducedMotion ? undefined : { y: -1, scale: 1.02 }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
              disabled={submitting || isUploading}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-primary-blue text-on-primary-blue text-[14px] font-semibold hover:bg-deep-navy disabled:opacity-60 transition-colors shadow-xs"
            >
              {submitting && (
                <span
                  className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin"
                  aria-hidden="true"
                />
              )}
              <span>
                {submitting
                  ? 'Publishing Report…'
                  : isLost
                    ? 'Submit Lost Item Report'
                    : 'Submit Found Item Report'}
              </span>
            </motion.button>
          </div>
        </form>
      </div>
    </motion.div>
  );
};
