import React, { useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FilePlus2,
  MapPin,
  Package,
  SearchX,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { formatShortDate } from '../data/seedData';
import { ItemCategory, ItemReport } from '../types';
import { AnimatedCounter } from './AnimatedCounter';
import { Hero3DScene } from './Hero3DScene';
import { LightBeamButton } from './LightBeamButton';
import { ResilientImage } from './ResilientImage';
import { RotatingText } from './RotatingText';

interface HomeViewProps {
  items: ItemReport[];
  loading?: boolean;
}

const HERO_PHRASES = [
  'Find It Together.',
  'Bring It Back Home.',
  'Reconnect What Matters.',
];

export const HomeView: React.FC<HomeViewProps> = ({ items, loading = false }) => {
  const prefersReducedMotion = useReducedMotion();
  const navigate = useNavigate();
  const statsSectionRef = useRef<HTMLElement | null>(null);
  const statsInView = useInView(statsSectionRef, { once: true, amount: 0.15 });

  const totalCount = items.length;
  const lostCount = items.filter((i) => i.type === 'lost').length;
  const foundCount = items.filter((i) => i.type === 'found').length;
  const returnedCount = items.filter((i) => i.status === 'Returned').length;

  const featuredItems = items.slice(0, 4);

  const cardHover = prefersReducedMotion
    ? undefined
    : {
        y: -5,
        scale: 1.015,
        transition: { duration: 0.24, ease: [0.16, 1, 0.3, 1] as const },
      };

  const statCards = [
    {
      label: 'Total Reports',
      value: totalCount,
      icon: FilePlus2,
      iconBg: 'bg-primary-soft text-primary-blue',
    },
    {
      label: 'Lost Items',
      value: lostCount,
      icon: SearchX,
      iconBg: 'bg-danger-soft text-on-danger-soft',
    },
    {
      label: 'Found Items',
      value: foundCount,
      icon: Package,
      iconBg: 'bg-primary-soft text-primary-blue',
    },
    {
      label: 'Returned to Owners',
      value: returnedCount,
      icon: CheckCircle2,
      iconBg: 'bg-success-soft text-on-success-soft',
    },
  ];

  const howItWorksSteps = [
    {
      icon: FilePlus2,
      title: '01. Report Directly',
      desc: 'Log a lost or found belonging in under a minute without creating an account.',
    },
    {
      icon: Sparkles,
      title: '02. Smart Item Matching',
      desc: 'Weighted matching compares category, name, colour, campus location, and date.',
    },
    {
      icon: ClipboardCheck,
      title: '03. Submit Ownership Claim',
      desc: 'Provide private identifying details visible strictly to campus administrators.',
    },
    {
      icon: ShieldCheck,
      title: '04. Verified Handover',
      desc: 'Administrators verify proof and confirm physical return at the collection desk.',
    },
  ];

  const handleBrowseCategory = (category: ItemCategory) => {
    navigate(`/lost-items?category=${encodeURIComponent(category)}`);
  };

  return (
    <div>
      {/* Hero Section: Seamlessly shares canvas with transparent top navbar (zero dividing border) */}
      <section className="relative bg-gradient-to-b from-primary-soft/65 via-canvas-bg to-canvas-bg pt-28 pb-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <motion.div
              initial={prefersReducedMotion ? undefined : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6 flex flex-col gap-5"
            >
              <div className="inline-flex items-center gap-2 text-[13px] font-medium text-primary-blue">
                <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Connecting the CGC community through a smarter Lost &amp; Found experience.</span>
              </div>

              <h1 className="font-display text-[32px] sm:text-[44px] xl:text-[48px] leading-[1.15] tracking-[-0.025em] font-bold text-[#172554] text-left overflow-visible">
                <span>Lost Something? Let&apos;s </span>
                <RotatingText
                  phrases={HERO_PHRASES}
                  intervalMs={3500}
                  durationSec={1.0}
                  className="text-[#3157D5]"
                />
              </h1>

              <p className="text-[16px] leading-[26px] text-secondary-text max-w-xl text-pretty">
                Your campus belongings deserve a second chance. Report lost items, share found
                belongings and help reconnect people with what matters.
              </p>

              <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3.5 pt-2">
                <LightBeamButton
                  to="/report-lost"
                  variant="primary"
                  backgroundColor="#3157D5"
                  textColor="#FFFFFF"
                  gradientColors={['#3157D5', '#06B6D4', '#3157D5']}
                  className="w-full sm:w-auto"
                >
                  <span>Report Lost Item</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </LightBeamButton>

                <LightBeamButton
                  to="/report-found"
                  variant="light"
                  backgroundColor="#FFFFFF"
                  textColor="#172554"
                  gradientColors={['#3157D5', '#06B6D4', '#3157D5']}
                  className="w-full sm:w-auto"
                >
                  <span>Report Found Item</span>
                </LightBeamButton>
              </div>
            </motion.div>

            <motion.div
              initial={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6"
            >
              <Hero3DScene onSelectCategory={handleBrowseCategory} />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Live Statistics */}
      <section ref={statsSectionRef} className="max-w-7xl mx-auto px-4 sm:px-6 pb-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 items-stretch">
          {statCards.map((stat, idx) => {
            const Icon = stat.icon;
            return (
              <motion.article
                key={stat.label}
                initial={prefersReducedMotion ? undefined : { opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.32, delay: idx * 0.05 }}
                whileHover={cardHover}
                className="group bg-surface-white border border-border-subtle hover:border-primary-blue/35 rounded-2xl p-6 shadow-xs hover:shadow-[0_14px_28px_-14px_rgba(23,37,84,0.14)] h-full flex flex-col justify-between transition-colors duration-200"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[14px] font-semibold text-secondary-text">
                    {stat.label}
                  </span>
                  <span
                    className={`w-9 h-9 rounded-xl inline-flex items-center justify-center transition-transform duration-200 group-hover:scale-110 ${stat.iconBg}`}
                  >
                    <Icon className="w-4 h-4" aria-hidden="true" />
                  </span>
                </div>
                <p className="font-headline text-[32px] leading-[40px] font-bold text-deep-navy tabular-nums mt-4">
                  <AnimatedCounter
                    value={stat.value}
                    duration={1500}
                    delay={idx * 120}
                    ready={!loading && statsInView}
                  />
                </p>
              </motion.article>
            );
          })}
        </div>
      </section>

      {/* How It Works */}
      <section className="bg-surface-white border-y border-border-subtle py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div className="max-w-2xl">
              <h2 className="font-headline text-[28px] sm:text-[32px] leading-[36px] sm:leading-[40px] font-bold text-deep-navy tracking-[-0.02em]">
                How CGC FINDHUB Works
              </h2>
              <p className="text-[15px] leading-[24px] text-secondary-text mt-1">
                A transparent, privacy-first workflow from report submission to verified physical handover.
              </p>
            </div>
            <Link
              to="/how-it-works"
              className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-primary-blue hover:text-deep-navy transition-colors"
            >
              <span>Full Verification Guide</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 items-stretch">
            {howItWorksSteps.map((step, idx) => {
              const Icon = step.icon;
              return (
                <motion.div
                  key={step.title}
                  initial={prefersReducedMotion ? undefined : { opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.32, delay: idx * 0.06 }}
                  whileHover={cardHover}
                  className="group bg-canvas-bg border border-border-subtle hover:border-primary-blue/35 rounded-2xl p-6 flex flex-col gap-2.5 hover:shadow-[0_14px_28px_-14px_rgba(23,37,84,0.12)] transition-colors duration-200"
                >
                  <span className="w-10 h-10 rounded-xl bg-primary-blue text-on-primary-blue inline-flex items-center justify-center transition-transform duration-200 group-hover:scale-105">
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <h3 className="font-title text-[16px] font-semibold text-deep-navy mt-1">
                    {step.title}
                  </h3>
                  <p className="text-[14px] leading-[22px] text-secondary-text">{step.desc}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Recently Reported Items */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="font-headline text-[28px] sm:text-[32px] leading-[36px] sm:leading-[40px] font-bold text-deep-navy tracking-[-0.02em]">
              Recently Reported Items
            </h2>
            <p className="text-[14px] leading-[22px] text-secondary-text mt-1">
              Public listings hide all reporter phone numbers, emails, and private ownership details.
            </p>
          </div>
          <Link
            to="/lost-items"
            className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-primary-blue hover:text-deep-navy transition-colors"
          >
            <span>Browse All Reports</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 items-stretch">
          {featuredItems.map((item, idx) => {
            const isLost = item.type === 'lost';
            return (
              <motion.article
                key={item.id}
                initial={prefersReducedMotion ? undefined : { opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.32, delay: idx * 0.05 }}
                whileHover={cardHover}
                onClick={() => navigate(`/items/${item.id}`)}
                className="group cursor-pointer bg-surface-white border border-border-subtle hover:border-primary-blue/45 rounded-2xl overflow-hidden shadow-xs hover:shadow-[0_16px_32px_-14px_rgba(23,37,84,0.16)] flex flex-col h-full transition-colors duration-200"
              >
                <div className="relative aspect-[4/3] bg-canvas-bg overflow-hidden">
                  <ResilientImage
                    src={item.imageUrl}
                    alt={item.itemName}
                    className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-105"
                    category={item.category}
                    fallbackLabel={item.itemName}
                  />
                </div>
                <div className="p-4 flex-1 flex flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-2 text-[12px]">
                    <span className="font-mono font-semibold text-primary-blue">
                      {item.itemId}
                    </span>
                    <span className="font-medium text-secondary-text tabular-nums">
                      {formatShortDate(item.eventDate)}
                    </span>
                  </div>
                  <h3 className="font-title text-[16px] font-semibold text-deep-navy line-clamp-1">
                    {item.itemName}
                  </h3>
                  <p className="text-[13px] text-secondary-text line-clamp-1">
                    {isLost ? 'Lost' : 'Found'} · {item.category} · {item.location}
                  </p>
                  <footer className="mt-auto pt-3 border-t border-border-subtle flex items-center justify-between gap-2">
                    <span
                      className={`text-[12px] font-semibold ${
                        item.status === 'Returned'
                          ? 'text-success'
                          : item.status === 'Claim Pending' || item.status === 'Possible Match'
                            ? 'text-warning'
                            : 'text-primary-blue'
                      }`}
                    >
                      {item.status}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[13px] font-semibold text-primary-blue group-hover:text-deep-navy transition-colors whitespace-nowrap">
                      <span>View Details</span>
                      <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                    </span>
                  </footer>
                </div>
              </motion.article>
            );
          })}
        </div>
      </section>

      {/* Collection Desk Callout */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-14">
        <div className="bg-surface-white border border-border-subtle rounded-2xl p-8 shadow-xs grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 flex flex-col gap-3">
            <h2 className="font-headline text-[22px] font-bold text-deep-navy">
              Campus Security &amp; Collection Desk
            </h2>
            <p className="text-[14px] leading-[22px] text-secondary-text">
              Found belongings handed in across City Group of Colleges are logged at the Main Gate
              Security Office or Central Library Reception. Claimants submit confidential ownership
              proof online and collect approved items in person.
            </p>
            <div className="flex flex-wrap items-center gap-6 pt-2 text-[13px] font-medium text-deep-navy">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-primary-blue" aria-hidden="true" />
                <span>Mon–Sat, 8:00 AM – 6:30 PM</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-primary-blue" aria-hidden="true" />
                <span>Main Gate Security Office &amp; Central Library Desk</span>
              </span>
            </div>
          </div>
          <div className="lg:col-span-4 flex flex-wrap lg:justify-end gap-3">
            <Link
              to="/submit-claim"
              className="px-4 py-2.5 rounded-xl bg-primary-blue text-on-primary-blue text-[13px] font-semibold hover:bg-deep-navy transition-colors whitespace-nowrap"
            >
              Submit Claim
            </Link>
            <Link
              to="/contact"
              className="px-4 py-2.5 rounded-xl bg-surface-white border border-border-subtle text-deep-navy text-[13px] font-semibold hover:bg-primary-soft transition-colors whitespace-nowrap"
            >
              Contact &amp; Help
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
