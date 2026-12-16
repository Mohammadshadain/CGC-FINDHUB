import React, { memo, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, type Variants } from 'framer-motion';

export interface RotatingTextProps {
  phrases?: string[];
  intervalMs?: number;
  durationSec?: number;
  className?: string;
}

const DEFAULT_PHRASES = [
  'Find It Together.',
  'Bring It Back Home.',
  'Reconnect What Matters.',
];

const ROLODEX_EASE = [0.22, 1, 0.36, 1] as const;

function isReducedMotionPreferred(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

const RotatingTextComponent: React.FC<RotatingTextProps> = ({
  phrases = DEFAULT_PHRASES,
  intervalMs = 3500,
  durationSec = 1.0,
  className = '',
}) => {
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [reducedMotion, setReducedMotion] = useState<boolean>(() =>
    isReducedMotionPreferred(),
  );

  const activePhrases = useMemo(
    () => (phrases.length > 0 ? phrases : DEFAULT_PHRASES),
    [phrases],
  );

  const longestPhrase = useMemo(
    () =>
      activePhrases.reduce(
        (longest, phrase) => (phrase.length > longest.length ? phrase : longest),
        activePhrases[0],
      ),
    [activePhrases],
  );

  const variants: Variants = useMemo(() => {
    if (reducedMotion) {
      return {
        enter: { opacity: 0 },
        center: {
          opacity: 1,
          transition: { duration: 0.35, ease: 'easeOut' },
        },
        exit: {
          opacity: 0,
          transition: { duration: 0.3, ease: 'easeIn' },
        },
      };
    }

    return {
      enter: {
        rotateX: 90,
        y: '0.45em',
        opacity: 0,
      },
      center: {
        rotateX: 0,
        y: '0em',
        opacity: [0, 0.45, 0.88, 1],
        transition: {
          rotateX: { duration: durationSec, ease: ROLODEX_EASE },
          y: { duration: durationSec, ease: ROLODEX_EASE },
          opacity: { duration: durationSec, ease: 'linear' },
        },
      },
      exit: {
        rotateX: -90,
        y: '-0.45em',
        opacity: [1, 0.92, 0.72, 0],
        transition: {
          rotateX: { duration: durationSec, ease: ROLODEX_EASE },
          y: { duration: durationSec, ease: ROLODEX_EASE },
          opacity: { duration: durationSec, ease: 'linear' },
        },
      },
    };
  }, [reducedMotion, durationSec]);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    setReducedMotion(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (activePhrases.length <= 1) return;
    const intervalId = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % activePhrases.length);
    }, intervalMs);
    return () => {
      window.clearInterval(intervalId);
    };
  }, [activePhrases.length, intervalMs]);

  const currentPhrase = activePhrases[activeIndex % activePhrases.length];

  return (
    <span
      data-testid="rotating-text"
      data-phrase-index={activeIndex}
      className={`relative inline-flex items-start justify-start text-left align-baseline max-w-full overflow-visible ${className}`}
      style={{
        perspective: '1000px',
        transformStyle: 'preserve-3d',
      }}
    >
      {/* Invisible sizer keeps space for the longest phrase so width/height never shift */}
      <span
        aria-hidden="true"
        className="invisible pointer-events-none select-none block text-left"
      >
        {longestPhrase}
      </span>

      <AnimatePresence mode="sync" initial={false}>
        <motion.span
          key={`rotating-phrase-${activeIndex}-${currentPhrase}`}
          variants={variants}
          initial="enter"
          animate="center"
          exit="exit"
          style={{
            transformOrigin: 'center center',
            transformStyle: 'preserve-3d',
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
          }}
          className="absolute left-0 top-0 inline-block w-full text-left will-change-transform"
        >
          {currentPhrase}
        </motion.span>
      </AnimatePresence>
    </span>
  );
};

export const RotatingText = memo(RotatingTextComponent);
