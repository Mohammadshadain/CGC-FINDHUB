import React from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  Building2,
  ClipboardCheck,
  Clock,
  FilePlus2,
  Lock,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';

export const HowItWorksPage: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();

  const steps = [
    {
      num: '01',
      icon: FilePlus2,
      title: 'Submit a Lost or Found Report',
      detail:
        'Report missing or found items immediately—no student registration or password required. Upload a photo via Cloudinary, select the campus location, and provide your private contact details.',
    },
    {
      num: '02',
      icon: Sparkles,
      title: 'Weighted Smart Matching',
      detail:
        'CGC FINDHUB compares opposite reports using weighted scoring across Category (30%), Item Name (25%), Location (20%), Colour (15%), and Date Proximity (10%) to surface potential matches.',
    },
    {
      num: '03',
      icon: Lock,
      title: 'Confidential Ownership Claim',
      detail:
        'Legitimate owners submit a claim with identifying evidence not shown publicly—such as serial suffixes, lockscreen details, or inner pocket contents. Claims stay strictly private to administrators.',
    },
    {
      num: '04',
      icon: ClipboardCheck,
      title: 'Admin Review & Physical Handover',
      detail:
        'Authorized campus administrators verify proof, approve the claim, and separately confirm physical handover at the collection desk before marking the item Returned.',
    },
  ];

  return (
    <motion.div
      initial={prefersReducedMotion ? undefined : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28 }}
      className="max-w-7xl mx-auto px-4 sm:px-6 pt-28 pb-16"
    >
      <div className="max-w-2xl mb-10">
        <p className="text-[13px] font-semibold text-primary-blue mb-2">Platform Workflow</p>
        <h1 className="font-display text-[32px] sm:text-[40px] leading-[1.15] font-bold text-deep-navy tracking-[-0.02em]">
          How CGC FINDHUB Works
        </h1>
        <p className="text-[16px] leading-[26px] text-secondary-text mt-3">
          Designed for fast public reporting and strict administrative ownership verification across
          City Group of Colleges.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {steps.map((step) => {
          const Icon = step.icon;
          return (
            <div
              key={step.num}
              className="bg-surface-white border border-border-subtle rounded-2xl p-6 sm:p-8 shadow-xs flex flex-col gap-3"
            >
              <div className="flex items-center justify-between">
                <span className="w-11 h-11 rounded-xl bg-primary-soft text-primary-blue inline-flex items-center justify-center">
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </span>
                <span className="font-mono text-[13px] font-semibold text-secondary-text">
                  Step {step.num}
                </span>
              </div>
              <h2 className="font-title text-[20px] font-bold text-deep-navy mt-1">
                {step.title}
              </h2>
              <p className="text-[14px] leading-[23px] text-secondary-text">{step.detail}</p>
            </div>
          );
        })}
      </div>

      <div className="mt-10 bg-primary-soft/70 border border-border-subtle rounded-2xl p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-title text-[18px] font-bold text-deep-navy">
            Ready to report or claim an item?
          </h2>
          <p className="text-[14px] text-secondary-text mt-1">
            Submit directly without creating an account and receive an instant reference code.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            to="/report-lost"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-primary-blue text-on-primary-blue text-[14px] font-semibold hover:bg-deep-navy transition-colors"
          >
            <span>Report Lost Item</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
          <Link
            to="/report-found"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-surface-white border border-border-subtle text-deep-navy text-[14px] font-semibold hover:bg-primary-soft transition-colors"
          >
            <span>Report Found Item</span>
          </Link>
        </div>
      </div>
    </motion.div>
  );
};

export const AboutPage: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      initial={prefersReducedMotion ? undefined : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28 }}
      className="max-w-5xl mx-auto px-4 sm:px-6 pt-28 pb-16 flex flex-col gap-8"
    >
      <div>
        <p className="text-[13px] font-semibold text-primary-blue mb-2">
          City Group of Colleges
        </p>
        <h1 className="font-display text-[32px] sm:text-[40px] leading-[1.15] font-bold text-deep-navy tracking-[-0.02em]">
          About CGC FINDHUB
        </h1>
        <p className="text-[16px] leading-[26px] text-secondary-text mt-3">
          CGC FINDHUB is the centralized Smart Lost &amp; Found Item Management Platform built for
          students, faculty, and campus security personnel at City Group of Colleges.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-surface-white border border-border-subtle rounded-2xl p-6 shadow-xs">
          <ShieldCheck className="w-6 h-6 text-primary-blue mb-3" aria-hidden="true" />
          <h2 className="font-title text-[17px] font-bold text-deep-navy">
            Zero-Exposure Privacy
          </h2>
          <p className="text-[14px] leading-[22px] text-secondary-text mt-1.5">
            Personal mobile numbers, email addresses, and claim proof are isolated in protected
            Firestore collections accessible solely to authorized campus administrators.
          </p>
        </div>

        <div className="bg-surface-white border border-border-subtle rounded-2xl p-6 shadow-xs">
          <Building2 className="w-6 h-6 text-primary-blue mb-3" aria-hidden="true" />
          <h2 className="font-title text-[17px] font-bold text-deep-navy">
            Frictionless Public Access
          </h2>
          <p className="text-[14px] leading-[22px] text-secondary-text mt-1.5">
            Any student, staff member, or visitor can immediately report lost items, turn in found
            belongings, or submit ownership claims without creating an account.
          </p>
        </div>

        <div className="bg-surface-white border border-border-subtle rounded-2xl p-6 shadow-xs">
          <ClipboardCheck className="w-6 h-6 text-primary-blue mb-3" aria-hidden="true" />
          <h2 className="font-title text-[17px] font-bold text-deep-navy">
            Two-Stage Return Audit
          </h2>
          <p className="text-[14px] leading-[22px] text-secondary-text mt-1.5">
            Approving a claim and confirming physical handover are distinct administrative actions,
            guaranteeing every returned item is verified in person.
          </p>
        </div>
      </div>
    </motion.div>
  );
};

export const ContactPage: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      initial={prefersReducedMotion ? undefined : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28 }}
      className="max-w-5xl mx-auto px-4 sm:px-6 pt-28 pb-16 flex flex-col gap-8"
    >
      <div>
        <p className="text-[13px] font-semibold text-primary-blue mb-2">
          Campus Collection &amp; Support
        </p>
        <h1 className="font-display text-[32px] sm:text-[40px] leading-[1.15] font-bold text-deep-navy tracking-[-0.02em]">
          Contact &amp; Help Desk
        </h1>
        <p className="text-[16px] leading-[26px] text-secondary-text mt-3">
          Need to deposit a found belonging or pick up an approved claim? Visit our designated campus
          collection desks during working hours.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-surface-white border border-border-subtle rounded-2xl p-6 sm:p-8 shadow-xs flex flex-col gap-4">
          <h2 className="font-title text-[18px] font-bold text-deep-navy">
            Main Gate Security &amp; Lost Property Office
          </h2>
          <div className="flex flex-col gap-3 text-[14px] text-secondary-text">
            <p className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-primary-blue shrink-0 mt-1" aria-hidden="true" />
              <span>Main Gate Security Desk, City Group of Colleges Campus</span>
            </p>
            <p className="flex items-start gap-2.5">
              <Clock className="w-4 h-4 text-primary-blue shrink-0 mt-1" aria-hidden="true" />
              <span>Monday – Saturday, 8:00 AM to 6:30 PM</span>
            </p>
            <p className="flex items-start gap-2.5">
              <Phone className="w-4 h-4 text-primary-blue shrink-0 mt-1" aria-hidden="true" />
              <span>Campus Security Ext. 104 / Lost &amp; Found Desk</span>
            </p>
            <p className="flex items-start gap-2.5">
              <Mail className="w-4 h-4 text-primary-blue shrink-0 mt-1" aria-hidden="true" />
              <span>Bring your official College ID card when collecting approved claims.</span>
            </p>
          </div>
        </div>

        <div className="bg-surface-white border border-border-subtle rounded-2xl p-6 sm:p-8 shadow-xs flex flex-col gap-4">
          <h2 className="font-title text-[18px] font-bold text-deep-navy">
            Secondary Campus Drop Desks
          </h2>
          <ul className="flex flex-col gap-3 text-[14px] text-secondary-text">
            <li>
              <strong className="text-deep-navy font-semibold block">
                Central Library Front Reception
              </strong>
              For laptops, calculators, books, and study hall items.
            </li>
            <li>
              <strong className="text-deep-navy font-semibold block">
                Academic Block B Administrative Counter
              </strong>
              For exam hall stationery, ID cards, and seminar hall items.
            </li>
            <li>
              <strong className="text-deep-navy font-semibold block">
                Sports Complex Guard Station
              </strong>
              For keys, backpacks, and athletic accessories recovered on the grounds.
            </li>
          </ul>
        </div>
      </div>
    </motion.div>
  );
};
