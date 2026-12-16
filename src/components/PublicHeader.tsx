import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Menu, PackageSearch, ShieldCheck, X } from 'lucide-react';

interface PublicHeaderProps {
  isAdmin: boolean;
}

export const PublicHeader: React.FC<PublicHeaderProps> = ({ isAdmin }) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const prefersReducedMotion = useReducedMotion();
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 14);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  const navItems: { label: string; to: string }[] = [
    { label: 'Home', to: '/' },
    { label: 'Lost Items', to: '/lost-items' },
    { label: 'Found Items', to: '/found-items' },
    { label: 'How It Works', to: '/how-it-works' },
    { label: 'About', to: '/about' },
    { label: 'Contact', to: '/contact' },
    ...(isAdmin ? [{ label: 'Admin Dashboard', to: '/admin/dashboard' }] : []),
  ];

  const isHomeTop = location.pathname === '/' && !scrolled;

  return (
    <header
      className={`fixed top-0 inset-x-0 z-40 transition-all duration-300 ${
        scrolled
          ? 'bg-surface-white/92 backdrop-blur-md shadow-[0_10px_30px_-14px_rgba(23,37,84,0.14)]'
          : isHomeTop
            ? 'bg-transparent'
            : 'bg-canvas-bg/92 backdrop-blur-sm'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-[72px] flex items-center justify-between gap-4 lg:gap-8">
        {/* Left: Brand Logo */}
        <Link
          to="/"
          className="group flex items-center gap-2.5 shrink-0 focus-visible:outline-2 focus-visible:outline-primary-blue rounded-xl"
        >
          <motion.span
            whileHover={prefersReducedMotion ? undefined : { scale: 1.07, rotate: -4 }}
            whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
            transition={{ duration: 0.18 }}
            className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-primary-blue text-on-primary-blue shadow-xs"
          >
            <PackageSearch className="w-5 h-5" aria-hidden="true" />
          </motion.span>
          <span className="font-title text-[16px] font-bold tracking-tight text-deep-navy whitespace-nowrap group-hover:text-primary-blue transition-colors">
            CGC FINDHUB
          </span>
        </Link>

        {/* Center: Navigation Links */}
        <nav aria-label="Primary" className="hidden lg:flex items-center gap-5 xl:gap-6">
          {navItems.map((item) => {
            const isActive =
              item.to === '/'
                ? location.pathname === '/'
                : location.pathname.startsWith(item.to);

            return (
              <NavLink
                key={item.to}
                to={item.to}
                className="group relative py-2 text-[14px] font-semibold whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-primary-blue rounded"
              >
                <motion.span
                  whileHover={prefersReducedMotion ? undefined : { y: -1.5 }}
                  transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                  className={`inline-block transition-colors duration-200 ${
                    isActive
                      ? 'text-primary-blue'
                      : 'text-deep-navy/80 group-hover:text-primary-blue'
                  }`}
                >
                  {item.label}
                </motion.span>

                {!isActive && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute left-0 right-0 bottom-0.5 h-[2px] bg-primary-blue/75 origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-200 rounded-full"
                  />
                )}

                {isActive && (
                  <motion.span
                    layoutId="navbar-active-indicator"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="pointer-events-none absolute left-0 right-0 bottom-0.5 h-[2px] bg-primary-blue rounded-full"
                  />
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Right: Primary CTA + Mobile Toggle */}
        <div className="flex items-center gap-2.5 shrink-0">
          <motion.div
            whileHover={prefersReducedMotion ? undefined : { scale: 1.03, y: -1 }}
            whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
            transition={{ duration: 0.16 }}
            className="hidden sm:block"
          >
            <Link
              to="/report-lost"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-primary-blue text-on-primary-blue hover:bg-deep-navy transition-colors shadow-xs hover:shadow-md text-[13px] font-semibold whitespace-nowrap"
            >
              <span>Report Lost</span>
            </Link>
          </motion.div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-xl bg-surface-white/90 border border-border-subtle text-deep-navy hover:bg-primary-soft transition-colors shadow-2xs"
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Menu className="w-5 h-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Smooth Responsive Mobile Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={prefersReducedMotion ? undefined : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="lg:hidden bg-surface-white/96 backdrop-blur-md shadow-lg overflow-hidden border-t border-border-subtle"
          >
            <div className="px-4 py-4 flex flex-col gap-1.5">
              {navItems.map((item) => {
                const isActive =
                  item.to === '/'
                    ? location.pathname === '/'
                    : location.pathname.startsWith(item.to);
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={`px-3.5 py-2.5 rounded-xl text-[14px] font-semibold transition-colors flex items-center justify-between ${
                      isActive
                        ? 'bg-primary-soft text-primary-blue'
                        : 'text-deep-navy hover:bg-canvas-bg hover:text-primary-blue'
                    }`}
                  >
                    <span>{item.label}</span>
                    {item.to.startsWith('/admin') && (
                      <ShieldCheck className="w-4 h-4 text-primary-blue" aria-hidden="true" />
                    )}
                  </Link>
                );
              })}
              <div className="grid grid-cols-2 gap-2.5 pt-3 mt-1 border-t border-border-subtle">
                <Link
                  to="/report-lost"
                  className="text-center px-3 py-2.5 rounded-xl bg-primary-blue text-on-primary-blue text-[13px] font-semibold"
                >
                  Report Lost
                </Link>
                <Link
                  to="/report-found"
                  className="text-center px-3 py-2.5 rounded-xl bg-canvas-bg border border-border-subtle text-deep-navy text-[13px] font-semibold"
                >
                  Report Found
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
