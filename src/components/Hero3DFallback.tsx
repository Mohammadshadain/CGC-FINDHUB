import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Backpack,
  BadgeCheck,
  KeyRound,
  Package,
  Smartphone,
  Wallet,
} from 'lucide-react';
import { ItemCategory } from '../types';

interface Hero3DFallbackProps {
  onSelectCategory?: (category: ItemCategory) => void;
  isLoading?: boolean;
}

interface OrbitBadgeConfig {
  label: string;
  category: ItemCategory;
  icon: React.ComponentType<{ className?: string }>;
  startDeg: number;
  orbitDurationSec: number;
  radiusFactor: number;
  floatDurationSec: number;
  floatDelaySec: number;
  tiltDeg: number;
}

const ORBIT_BADGES: OrbitBadgeConfig[] = [
  {
    label: 'ID Cards',
    category: 'Documents / ID Cards',
    icon: BadgeCheck,
    startDeg: -90,
    orbitDurationSec: 22.8,
    radiusFactor: 1.01,
    floatDurationSec: 3.9,
    floatDelaySec: -2.4,
    tiltDeg: 2.5,
  },
  {
    label: 'Phones',
    category: 'Electronics',
    icon: Smartphone,
    startDeg: -18,
    orbitDurationSec: 21.8,
    radiusFactor: 0.99,
    floatDurationSec: 4.3,
    floatDelaySec: -1.6,
    tiltDeg: -3.1,
  },
  {
    label: 'Wallets',
    category: 'Wallets',
    icon: Wallet,
    startDeg: 54,
    orbitDurationSec: 22.4,
    radiusFactor: 1.0,
    floatDurationSec: 3.5,
    floatDelaySec: -3.0,
    tiltDeg: 3.0,
  },
  {
    label: 'Keys',
    category: 'Keys',
    icon: KeyRound,
    startDeg: 126,
    orbitDurationSec: 21.4,
    radiusFactor: 0.98,
    floatDurationSec: 4.6,
    floatDelaySec: -0.9,
    tiltDeg: -2.6,
  },
  {
    label: 'Backpacks',
    category: 'Bags',
    icon: Backpack,
    startDeg: 198,
    orbitDurationSec: 22.1,
    radiusFactor: 1.02,
    floatDurationSec: 3.7,
    floatDelaySec: -0.4,
    tiltDeg: 2.8,
  },
];

export const Hero3DFallback: React.FC<Hero3DFallbackProps> = ({
  onSelectCategory,
  isLoading = false,
}) => {
  const prefersReducedMotion = Boolean(useReducedMotion());

  return (
    <div
      data-testid="hero-orbital-illustration"
      className="hero-orbit-stage relative w-full h-[380px] sm:h-[450px] lg:h-[460px] rounded-[18px] bg-gradient-to-br from-surface-white via-primary-soft/55 to-surface-white border border-border-subtle/80 shadow-[0_24px_60px_-24px_rgba(23,37,84,0.16)] overflow-hidden flex items-center justify-center select-none"
    >
      {/* Subtle architectural grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-35"
        style={{
          backgroundImage:
            'radial-gradient(rgba(49, 87, 213, 0.16) 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }}
      />

      {/* Subtle low-opacity elliptical orbital guide rings */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-[#3157D5]/16"
        style={{
          width: 'calc(var(--orbit-rx) * 2)',
          height: 'calc(var(--orbit-rx) * 2 * var(--orbit-aspect))',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-[#3157D5]/10"
        style={{
          width: 'calc(var(--orbit-rx) * 1.56)',
          height: 'calc(var(--orbit-rx) * 1.56 * var(--orbit-aspect))',
        }}
      />

      {/* Stationary Central CGC FINDHUB Logo & Collection Vault Anchor */}
      <motion.div
        data-testid="hero-central-vault"
        animate={prefersReducedMotion ? undefined : { y: [0, -4, 0] }}
        transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut' }}
        className="relative z-10 flex flex-col items-center text-center px-2 max-w-[116px] sm:max-w-[168px]"
      >
        <div className="w-[74px] h-[62px] sm:w-24 sm:h-20 xl:w-[104px] xl:h-[86px] rounded-2xl bg-gradient-to-b from-primary-blue to-deep-navy text-white shadow-[0_18px_36px_-12px_rgba(49,87,213,0.5)] flex flex-col items-center justify-center border border-white/20">
          <Package className="w-6 h-6 sm:w-8 sm:h-8 mb-0.5 sm:mb-1" aria-hidden="true" />
          <span className="text-[9px] sm:text-[10.5px] font-semibold tracking-wider uppercase opacity-90">
            CGC FINDHUB
          </span>
        </div>
        <p className="mt-2 sm:mt-3 text-[10px] sm:text-[12px] font-semibold text-deep-navy leading-tight">
          {isLoading ? 'Loading Campus Scene…' : 'Campus Lost & Found Collection Vault'}
        </p>
        <p className="hidden sm:block text-[11px] text-secondary-text mt-0.5 leading-tight">
          Select a category to browse reports
        </p>
      </motion.div>

      {/* Elliptically Orbiting Category Cards (Upright & Interactive) */}
      {ORBIT_BADGES.map((badge) => {
        const Icon = badge.icon;
        const armStyle = {
          '--orbit-start': `${badge.startDeg}deg`,
          '--orbit-end': `${badge.startDeg + 360}deg`,
          '--orbit-neg-start': `${-badge.startDeg}deg`,
          '--orbit-neg-end': `${-badge.startDeg - 360}deg`,
          '--orbit-duration': `${badge.orbitDurationSec}s`,
          '--orbit-factor': `${badge.radiusFactor}`,
          '--float-duration': `${badge.floatDurationSec}s`,
          '--float-delay': `${badge.floatDelaySec}s`,
          '--float-tilt-a': `${-badge.tiltDeg}deg`,
          '--float-tilt-b': `${badge.tiltDeg}deg`,
          animation: prefersReducedMotion ? 'none' : undefined,
        } as React.CSSProperties;

        return (
          <div
            key={badge.label}
            aria-hidden="false"
            className="pointer-events-none absolute left-1/2 top-1/2 w-0 h-0 z-20 hover:z-30 focus-within:z-30"
            style={{ transform: 'scaleY(var(--orbit-aspect))' }}
          >
            <div className="hero-orbit-arm pointer-events-none absolute left-0 top-0 w-0 h-0" style={armStyle}>
              <div
                className="pointer-events-none absolute left-0 top-0 w-0 h-0"
                style={{ transform: 'translateX(calc(var(--orbit-rx) * var(--orbit-factor, 1)))' }}
              >
                <div
                  className="hero-orbit-counter pointer-events-none absolute left-0 top-0 w-0 h-0"
                  style={
                    prefersReducedMotion
                      ? {
                          animation: 'none',
                          transform: `rotate(${-badge.startDeg}deg)`,
                        }
                      : undefined
                  }
                >
                  <div
                    className="pointer-events-none absolute left-0 top-0 w-0 h-0"
                    style={{ transform: 'scaleY(var(--orbit-inv-aspect))' }}
                  >
                    <div
                      className="pointer-events-none absolute left-0 top-0"
                      style={{ transform: 'translate(-50%, -50%)' }}
                    >
                      <div
                        className="hero-orbit-float pointer-events-none"
                        style={
                          prefersReducedMotion
                            ? { animation: 'none', transform: 'none' }
                            : undefined
                        }
                      >
                        <button
                          type="button"
                          data-testid={`orbit-card-${badge.label.toLowerCase().replace(/\s+/g, '-')}`}
                          onClick={() => onSelectCategory?.(badge.category)}
                          className="pointer-events-auto group inline-flex items-center gap-1 sm:gap-1.5 xl:gap-2 px-2 py-1 sm:px-2.5 sm:py-1.5 xl:px-3.5 xl:py-2 rounded-xl bg-surface-white/95 border border-border-subtle shadow-[0_6px_18px_-8px_rgba(23,37,84,0.18)] hover:scale-[1.09] hover:border-[#3157D5] hover:shadow-[0_16px_34px_-10px_rgba(49,87,213,0.38),0_0_0_3px_rgba(49,87,213,0.14)] focus-visible:outline-none focus-visible:scale-[1.09] focus-visible:border-[#3157D5] focus-visible:shadow-[0_16px_34px_-10px_rgba(49,87,213,0.38),0_0_0_3px_rgba(49,87,213,0.16)] active:scale-[1.03] transition-[transform,scale,box-shadow,border-color] duration-200 ease-out text-[10.5px] sm:text-[11.5px] xl:text-[12.5px] font-semibold text-deep-navy whitespace-nowrap cursor-pointer"
                        >
                          <span className="w-4 h-4 sm:w-5 sm:h-5 xl:w-6 xl:h-6 rounded-md sm:rounded-lg bg-primary-soft text-primary-blue group-hover:bg-[#3157D5] group-hover:text-white inline-flex items-center justify-center transition-colors duration-200 shrink-0">
                            <Icon className="w-2.5 h-2.5 sm:w-3 sm:h-3 xl:w-3.5 xl:h-3.5" aria-hidden="true" />
                          </span>
                          <span>{badge.label}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

