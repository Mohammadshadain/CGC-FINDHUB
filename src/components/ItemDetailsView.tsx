import React, { useMemo } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { computeSmartMatches, formatDisplayDate } from '../data/seedData';
import { ItemReport } from '../types';
import { ResilientImage } from './ResilientImage';

interface ItemDetailsViewProps {
  items: ItemReport[];
}

export const ItemDetailsView: React.FC<ItemDetailsViewProps> = ({ items }) => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const prefersReducedMotion = useReducedMotion();

  const item = items.find((i) => i.id === id || i.itemId === id) || items[0];

  const smartMatches = useMemo(() => {
    if (!item) return [];
    return computeSmartMatches(item, items);
  }, [item, items]);

  if (!item) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-28 pb-16 text-center">
        <h1 className="font-display text-[26px] font-bold text-deep-navy">Item Not Found</h1>
        <Link
          to="/lost-items"
          className="inline-block mt-4 px-5 py-2.5 rounded-xl bg-primary-blue text-on-primary-blue text-[14px] font-semibold"
        >
          Browse Lost Items
        </Link>
      </div>
    );
  }

  const isFound = item.type === 'found';

  return (
    <motion.div
      initial={prefersReducedMotion ? undefined : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28 }}
      className="max-w-7xl w-full mx-auto px-4 sm:px-6 pt-28 pb-16"
    >
      <Link
        to={isFound ? '/found-items' : '/lost-items'}
        className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-primary-blue hover:text-deep-navy mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        <span>{isFound ? 'Back to Found Items' : 'Back to Lost Items'}</span>
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Photo & Collection Privacy Notice */}
        <div className="lg:col-span-6 flex flex-col gap-6">
          <div className="group bg-surface-white border border-border-subtle rounded-[18px] p-4 shadow-xs">
            <div className="w-full aspect-[4/3] overflow-hidden rounded-xl bg-canvas-bg">
              <ResilientImage
                src={item.imageUrl}
                alt={item.itemName}
                className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-105"
                category={item.category}
                fallbackLabel={item.itemName}
              />
            </div>
          </div>

          <div className="bg-surface-white border border-border-subtle rounded-2xl p-6 flex items-start gap-4 shadow-xs">
            <span className="w-10 h-10 rounded-xl bg-primary-soft text-primary-blue inline-flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-title text-[16px] font-semibold text-deep-navy">
                Collection &amp; Privacy Notice
              </h2>
              <p className="text-[14px] leading-[22px] text-secondary-text mt-1">
                {isFound
                  ? `Held at ${item.collectionPointLabel || 'College Security Office (Main Gate)'}. Finder mobile numbers and email addresses are never shown publicly and are reviewed solely by campus administrators.`
                  : 'Reporter phone numbers and email addresses are stored privately. Anyone who recovers this belonging can submit a Found Item report.'}
              </p>
            </div>
          </div>
        </div>

        {/* Right: Item Metadata & Claim / Match CTA */}
        <div className="lg:col-span-6 flex flex-col gap-6">
          <section className="bg-surface-white border border-border-subtle rounded-[18px] p-6 sm:p-8 shadow-xs flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[13px]">
              <span className="font-mono font-semibold text-primary-blue">{item.itemId}</span>
              <span
                className={`font-semibold ${
                  item.status === 'Returned'
                    ? 'text-success'
                    : item.status === 'Claim Pending' || item.status === 'Possible Match'
                      ? 'text-warning'
                      : 'text-primary-blue'
                }`}
              >
                {isFound ? 'Found Report' : 'Lost Report'} · {item.status}
              </span>
            </div>

            <h1 className="font-display text-[28px] sm:text-[32px] leading-[1.2] font-bold text-deep-navy tracking-[-0.02em]">
              {item.itemName}
            </h1>
            <p className="text-[15px] leading-[25px] text-secondary-text text-pretty">
              {item.description}
            </p>

            <dl className="grid grid-cols-2 gap-4 pt-4 border-t border-border-subtle">
              <div>
                <dt className="text-[12px] font-medium text-secondary-text">Category</dt>
                <dd className="font-title text-[15px] font-semibold text-deep-navy mt-0.5">
                  {item.category}
                </dd>
              </div>
              <div>
                <dt className="text-[12px] font-medium text-secondary-text">Colour</dt>
                <dd className="font-title text-[15px] font-semibold text-deep-navy mt-0.5">
                  {item.colour}
                </dd>
              </div>
              {item.brand && (
                <div>
                  <dt className="text-[12px] font-medium text-secondary-text">Brand</dt>
                  <dd className="font-title text-[15px] font-semibold text-deep-navy mt-0.5">
                    {item.brand}
                  </dd>
                </div>
              )}
              <div>
                <dt className="text-[12px] font-medium text-secondary-text">
                  {isFound ? 'Found Date' : 'Lost Date'}
                </dt>
                <dd className="font-title text-[15px] font-semibold text-deep-navy tabular-nums mt-0.5">
                  {formatDisplayDate(item.eventDate)}
                </dd>
              </div>
              <div className="col-span-2">
                <dt className="text-[12px] font-medium text-secondary-text">Campus Location</dt>
                <dd className="font-title text-[15px] font-semibold text-deep-navy mt-0.5">
                  {item.location}
                </dd>
              </div>
            </dl>

            <div className="pt-4 border-t border-border-subtle flex flex-wrap items-center gap-3">
              {item.status === 'Returned' ? (
                <div className="w-full px-4 py-3 rounded-xl bg-success-soft text-on-success-soft text-[14px] font-semibold flex items-center justify-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>This item has been verified and returned to its owner.</span>
                </div>
              ) : isFound ? (
                <motion.div
                  whileHover={prefersReducedMotion ? undefined : { y: -1, scale: 1.01 }}
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
                  className="flex-1"
                >
                  <Link
                    to={`/submit-claim/${item.id}`}
                    className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-primary-blue text-on-primary-blue hover:bg-deep-navy transition-colors shadow-xs hover:shadow-md text-[14px] font-semibold"
                  >
                    <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                    <span>Claim This Item</span>
                  </Link>
                </motion.div>
              ) : (
                <motion.div
                  whileHover={prefersReducedMotion ? undefined : { y: -1, scale: 1.01 }}
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
                  className="flex-1"
                >
                  <Link
                    to={`/report-found?refItemId=${encodeURIComponent(item.id)}`}
                    className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-primary-blue text-on-primary-blue hover:bg-deep-navy transition-colors shadow-xs hover:shadow-md text-[14px] font-semibold"
                  >
                    <span>I Found This Item</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                </motion.div>
              )}
            </div>
          </section>

          {/* Smart Item Matching Preview */}
          <section className="bg-surface-white border border-border-subtle rounded-[18px] p-6 shadow-xs">
            <div className="flex items-center justify-between gap-2 mb-2">
              <h2 className="font-title text-[17px] font-semibold text-deep-navy flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-primary-blue" aria-hidden="true" />
                <span>
                  {isFound ? 'Possible Lost Report Matches' : 'Possible Found Report Matches'}
                </span>
              </h2>
            </div>
            <p className="text-[13px] leading-[21px] text-secondary-text mb-4">
              Weighted comparison across category (30%), item name (25%), location (20%), colour
              (15%), and date proximity (10%). Matches are verified manually by administrators.
            </p>

            {smartMatches.length === 0 ? (
              <div className="bg-canvas-bg border border-border-subtle rounded-xl p-4 text-[13px] text-secondary-text">
                No cross-matches above threshold yet.
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {smartMatches.map((match) => (
                  <button
                    key={match.item.id}
                    type="button"
                    onClick={() => navigate(`/items/${match.item.id}`)}
                    className="w-full text-left bg-canvas-bg border border-border-subtle hover:border-primary-blue rounded-xl p-4 flex items-center justify-between gap-4 transition-colors"
                  >
                    <div>
                      <span className="font-mono text-[12px] font-semibold text-primary-blue">
                        {match.item.itemId}
                      </span>
                      <p className="font-title text-[15px] font-semibold text-deep-navy">
                        {match.item.itemName}
                      </p>
                      <p className="text-[12px] text-secondary-text mt-0.5">
                        {match.item.location} · {formatDisplayDate(match.item.eventDate)}
                      </p>
                    </div>
                    <span
                      className={`text-[12px] font-semibold tabular-nums shrink-0 ${
                        match.label === 'High Match'
                          ? 'text-success'
                          : match.label === 'Possible Match'
                            ? 'text-warning'
                            : 'text-secondary-text'
                      }`}
                    >
                      {match.score}% · {match.label}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </motion.div>
  );
};
