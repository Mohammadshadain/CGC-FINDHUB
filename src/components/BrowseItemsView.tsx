import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  MapPin,
  PackageOpen,
  PlusCircle,
  Search,
} from 'lucide-react';
import {
  CAMPUS_CATEGORIES,
  CAMPUS_LOCATIONS,
  formatDisplayDate,
} from '../data/seedData';
import { ItemReport, ItemType } from '../types';
import { ResilientImage } from './ResilientImage';

interface BrowseItemsViewProps {
  mode: ItemType;
  items: ItemReport[];
  loading?: boolean;
}

const PAGE_SIZE = 6;

export const BrowseItemsView: React.FC<BrowseItemsViewProps> = ({
  mode,
  items,
  loading = false,
}) => {
  const [searchParams] = useSearchParams();
  const initialCat = searchParams.get('category') || 'All Categories';

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(initialCat);
  const [selectedLocation, setSelectedLocation] = useState('All Locations');
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('All Statuses');
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [searchFocused, setSearchFocused] = useState(false);

  const prefersReducedMotion = useReducedMotion();
  const navigate = useNavigate();

  useEffect(() => {
    const cat = searchParams.get('category');
    setSelectedCategory(cat || 'All Categories');
    setVisibleCount(PAGE_SIZE);
  }, [mode, searchParams]);

  const isLostMode = mode === 'lost';

  const filteredItems = useMemo(() => {
    const filtered = items.filter((item) => {
      if (item.type !== mode) return false;
      if (selectedCategory !== 'All Categories' && item.category !== selectedCategory) {
        return false;
      }
      if (
        selectedLocation !== 'All Locations' &&
        !item.location.toLowerCase().includes(selectedLocation.toLowerCase())
      ) {
        return false;
      }
      if (selectedDate && item.eventDate !== selectedDate) {
        return false;
      }
      if (selectedStatus !== 'All Statuses' && item.status !== selectedStatus) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        const hay = `${item.itemName} ${item.brand} ${item.description} ${item.itemId} ${item.colour} ${item.location} ${item.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return filtered.sort((a, b) => {
      const da = a.createdAtMs || Date.parse(a.eventDate) || 0;
      const db = b.createdAtMs || Date.parse(b.eventDate) || 0;
      return sortOrder === 'newest' ? db - da : da - db;
    });
  }, [
    items,
    mode,
    selectedCategory,
    selectedLocation,
    selectedDate,
    selectedStatus,
    searchQuery,
    sortOrder,
  ]);

  const paginatedItems = filteredItems.slice(0, visibleCount);
  const hasMore = visibleCount < filteredItems.length;

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    selectedCategory !== 'All Categories' ||
    selectedLocation !== 'All Locations' ||
    selectedDate !== '' ||
    selectedStatus !== 'All Statuses';

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All Categories');
    setSelectedLocation('All Locations');
    setSelectedDate('');
    setSelectedStatus('All Statuses');
    setSortOrder('newest');
    setVisibleCount(PAGE_SIZE);
  };

  const quickCategories = ['All Categories', ...CAMPUS_CATEGORIES.slice(0, 6)];

  return (
    <motion.div
      initial={prefersReducedMotion ? undefined : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
      className="max-w-7xl w-full mx-auto px-4 sm:px-6 pt-28 pb-16"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-surface-white border border-border-subtle mb-3">
            <Link
              to="/lost-items"
              className={`relative px-3.5 py-1.5 rounded-lg text-[13px] font-semibold transition-colors ${
                isLostMode
                  ? 'bg-primary-blue text-on-primary-blue'
                  : 'text-secondary-text hover:text-deep-navy'
              }`}
            >
              Lost Items
            </Link>
            <Link
              to="/found-items"
              className={`relative px-3.5 py-1.5 rounded-lg text-[13px] font-semibold transition-colors ${
                !isLostMode
                  ? 'bg-primary-blue text-on-primary-blue'
                  : 'text-secondary-text hover:text-deep-navy'
              }`}
            >
              Found Items
            </Link>
          </div>
          <h1 className="font-display text-[32px] leading-[40px] font-bold text-deep-navy tracking-[-0.02em]">
            {isLostMode ? 'Browse Lost Items' : 'Browse Found Items'}
          </h1>
          <p className="text-[14px] leading-[22px] text-secondary-text mt-1">
            {isLostMode
              ? 'Check missing campus belongings reported by students and faculty.'
              : 'Browse found items held on campus and submit a confidential ownership claim.'}
          </p>
        </div>

        <motion.div
          whileHover={prefersReducedMotion ? undefined : { y: -1, scale: 1.02 }}
          whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
        >
          <Link
            to={isLostMode ? '/report-lost' : '/report-found'}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary-blue text-on-primary-blue hover:bg-deep-navy shadow-xs hover:shadow-md transition-colors text-[14px] font-semibold whitespace-nowrap"
          >
            <PlusCircle className="w-4 h-4" aria-hidden="true" />
            <span>{isLostMode ? 'Report Lost Item' : 'Report Found Item'}</span>
          </Link>
        </motion.div>
      </div>

      {/* Search & Filters */}
      <section className="bg-surface-white border border-border-subtle rounded-2xl p-5 sm:p-6 shadow-xs mb-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4 items-end">
          <div className="lg:col-span-4">
            <label className="flex flex-col gap-1">
              <span className="text-[12px] font-medium text-secondary-text">
                Search by Item Name or ID
              </span>
              <div className="relative flex items-center">
                <Search
                  className={`w-4 h-4 absolute left-3 pointer-events-none transition-colors ${
                    searchFocused ? 'text-primary-blue' : 'text-secondary-text'
                  }`}
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onFocus={() => setSearchFocused(true)}
                  onBlur={() => setSearchFocused(false)}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setVisibleCount(PAGE_SIZE);
                  }}
                  placeholder="Backpack, calculator, CGC-LST-1001..."
                  className="w-full pl-9 pr-4 py-2 rounded-xl border border-border-subtle bg-surface-white text-deep-navy text-[14px] transition-all focus:outline-none focus:ring-3 focus:ring-primary-blue/15 focus:border-primary-blue"
                />
              </div>
            </label>
          </div>

          <div className="lg:col-span-2">
            <label className="flex flex-col gap-1">
              <span className="text-[12px] font-medium text-secondary-text">Category</span>
              <select
                value={selectedCategory}
                onChange={(e) => {
                  setSelectedCategory(e.target.value);
                  setVisibleCount(PAGE_SIZE);
                }}
                className="w-full px-3 py-2 rounded-xl border border-border-subtle bg-surface-white text-deep-navy text-[14px] focus:outline-none focus:ring-3 focus:ring-primary-blue/15 focus:border-primary-blue"
              >
                <option value="All Categories">All Categories</option>
                {CAMPUS_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="lg:col-span-2">
            <label className="flex flex-col gap-1">
              <span className="text-[12px] font-medium text-secondary-text">Location</span>
              <select
                value={selectedLocation}
                onChange={(e) => {
                  setSelectedLocation(e.target.value);
                  setVisibleCount(PAGE_SIZE);
                }}
                className="w-full px-3 py-2 rounded-xl border border-border-subtle bg-surface-white text-deep-navy text-[14px] focus:outline-none focus:ring-3 focus:ring-primary-blue/15 focus:border-primary-blue"
              >
                <option value="All Locations">All Locations</option>
                {CAMPUS_LOCATIONS.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="lg:col-span-2">
            <label className="flex flex-col gap-1">
              <span className="text-[12px] font-medium text-secondary-text">Date</span>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => {
                  setSelectedDate(e.target.value);
                  setVisibleCount(PAGE_SIZE);
                }}
                className="w-full px-3 py-2 rounded-xl border border-border-subtle bg-surface-white text-deep-navy text-[14px] focus:outline-none focus:ring-3 focus:ring-primary-blue/15 focus:border-primary-blue"
              />
            </label>
          </div>

          <div className="lg:col-span-2 grid grid-cols-2 gap-2">
            <label className="flex flex-col gap-1">
              <span className="text-[12px] font-medium text-secondary-text">Status</span>
              <select
                value={selectedStatus}
                onChange={(e) => {
                  setSelectedStatus(e.target.value);
                  setVisibleCount(PAGE_SIZE);
                }}
                className="w-full px-2.5 py-2 rounded-xl border border-border-subtle bg-surface-white text-deep-navy text-[13px] focus:outline-none focus:ring-3 focus:ring-primary-blue/15 focus:border-primary-blue"
              >
                <option value="All Statuses">All</option>
                <option value="Active">Active</option>
                <option value="Possible Match">Possible Match</option>
                <option value="Claim Pending">Claim Pending</option>
                <option value="Returned">Returned</option>
              </select>
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-[12px] font-medium text-secondary-text">Sort</span>
              <select
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value as 'newest' | 'oldest')}
                className="w-full px-2.5 py-2 rounded-xl border border-border-subtle bg-surface-white text-deep-navy text-[13px] focus:outline-none focus:ring-3 focus:ring-primary-blue/15 focus:border-primary-blue"
              >
                <option value="newest">Newest</option>
                <option value="oldest">Oldest</option>
              </select>
            </label>
          </div>
        </div>

        {/* Category Quick Filter Tabs */}
        <div className="mt-4 pt-4 border-t border-border-subtle flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {quickCategories.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setSelectedCategory(cat);
                    setVisibleCount(PAGE_SIZE);
                  }}
                  className={`relative px-3 py-1.5 rounded-lg text-[12px] font-semibold transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-primary-soft text-primary-blue'
                      : 'text-secondary-text hover:text-deep-navy hover:bg-canvas-bg'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3 text-[13px]">
            <span className="text-secondary-text tabular-nums">
              {filteredItems.length} result{filteredItems.length === 1 ? '' : 's'}
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="text-primary-blue font-semibold hover:text-deep-navy transition-colors"
              >
                Reset
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Skeleton Loading State */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div
              key={n}
              className="bg-surface-white border border-border-subtle rounded-2xl overflow-hidden animate-pulse"
            >
              <div className="aspect-[4/3] bg-canvas-bg" />
              <div className="p-6 flex flex-col gap-3">
                <div className="h-3 w-24 bg-border-subtle rounded" />
                <div className="h-5 w-3/4 bg-border-subtle rounded" />
                <div className="h-3.5 w-1/2 bg-border-subtle rounded" />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <AnimatePresence mode="wait">
          {filteredItems.length === 0 ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="bg-surface-white border border-border-subtle rounded-2xl p-12 text-center shadow-xs"
            >
              <div className="w-14 h-14 rounded-2xl bg-primary-soft text-primary-blue inline-flex items-center justify-center mb-4">
                <PackageOpen className="w-7 h-7" aria-hidden="true" />
              </div>
              <h2 className="font-title text-[18px] font-semibold text-deep-navy">
                No matching {isLostMode ? 'lost' : 'found'} items
              </h2>
              <p className="text-[14px] text-secondary-text mt-1 max-w-md mx-auto">
                Adjust your search filters or log a new report directly.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="px-4 py-2 rounded-xl border border-border-subtle bg-surface-white text-deep-navy text-[14px] font-semibold hover:bg-primary-soft transition-colors"
                  >
                    Clear Filters
                  </button>
                )}
                <Link
                  to={isLostMode ? '/report-lost' : '/report-found'}
                  className="px-4 py-2 rounded-xl bg-primary-blue text-on-primary-blue text-[14px] font-semibold hover:bg-deep-navy transition-colors"
                >
                  {isLostMode ? 'Report Lost Item' : 'Report Found Item'}
                </Link>
              </div>
            </motion.div>
          ) : (
            <div key="results">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
                {paginatedItems.map((item, idx) => (
                  <motion.article
                    key={item.id}
                    initial={prefersReducedMotion ? undefined : { opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25, delay: Math.min(idx * 0.04, 0.2) }}
                    whileHover={
                      prefersReducedMotion
                        ? undefined
                        : {
                            y: -5,
                            scale: 1.015,
                            transition: { duration: 0.24, ease: [0.16, 1, 0.3, 1] },
                          }
                    }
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
                    <div className="p-5 flex-1 flex flex-col gap-1.5">
                      <div className="flex items-center justify-between text-[12px]">
                        <span className="font-mono font-semibold text-primary-blue">
                          {item.itemId}
                        </span>
                        <span className="font-medium text-secondary-text tabular-nums">
                          {formatDisplayDate(item.eventDate)}
                        </span>
                      </div>
                      <h2 className="font-title text-[17px] font-semibold text-deep-navy">
                        {item.itemName}
                      </h2>
                      <p className="text-[13px] text-secondary-text">
                        {item.category} · {item.colour}
                        {item.brand ? ` · ${item.brand}` : ''}
                      </p>
                      <p className="text-[13px] text-secondary-text flex items-center gap-1.5 mt-0.5">
                        <MapPin className="w-3.5 h-3.5 text-primary-blue shrink-0" aria-hidden="true" />
                        <span className="truncate">{item.location}</span>
                      </p>
                      <footer className="mt-auto pt-3.5 border-t border-border-subtle flex items-center justify-between gap-2">
                        <span
                          className={`text-[12px] font-semibold whitespace-nowrap ${
                            item.status === 'Returned'
                              ? 'text-success'
                              : item.status === 'Possible Match' || item.status === 'Claim Pending'
                                ? 'text-warning'
                                : 'text-primary-blue'
                          }`}
                        >
                          {item.status}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[13px] font-semibold text-primary-blue group-hover:text-deep-navy transition-colors whitespace-nowrap">
                          <span>View Details</span>
                          <ArrowRight
                            className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                            aria-hidden="true"
                          />
                        </span>
                      </footer>
                    </div>
                  </motion.article>
                ))}
              </div>

              {hasMore && (
                <div className="mt-10 flex justify-center">
                  <button
                    type="button"
                    onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                    className="px-6 py-2.5 rounded-xl bg-surface-white border border-border-subtle text-[14px] font-semibold text-deep-navy hover:bg-primary-soft hover:border-primary-blue/40 transition-colors shadow-xs"
                  >
                    Load More Reports ({filteredItems.length - visibleCount} remaining)
                  </button>
                </div>
              )}
            </div>
          )}
        </AnimatePresence>
      )}
    </motion.div>
  );
};
