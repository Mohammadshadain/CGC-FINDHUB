import React, { useEffect, useState } from 'react';
import { useReducedMotion } from 'framer-motion';

export interface AnimatedCounterProps {
  value: number;
  duration?: number;
  delay?: number;
  ready?: boolean;
  className?: string;
}

const numberFormatter = new Intl.NumberFormat();

export const AnimatedCounter: React.FC<AnimatedCounterProps> = ({
  value,
  duration = 1500,
  delay = 0,
  ready = true,
  className,
}) => {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const parsedValue = Number(value);
  const safeTarget = Number.isFinite(parsedValue)
    ? Math.max(0, Math.round(parsedValue))
    : 0;

  // Support millisecond durations (e.g. 1500) as well as fractional second inputs (e.g. 1.5)
  const durationMs = duration <= 20 ? Math.max(200, duration * 1000) : Math.max(200, duration);
  const delayMs = delay > 0 && delay <= 10 ? delay * 1000 : Math.max(0, delay);

  const [displayValue, setDisplayValue] = useState<number>(() =>
    ready && (prefersReducedMotion || safeTarget === 0) ? safeTarget : 0,
  );

  useEffect(() => {
    if (!ready) {
      setDisplayValue(0);
      return;
    }

    if (prefersReducedMotion || safeTarget === 0) {
      setDisplayValue(safeTarget);
      return;
    }

    let rafId = 0;
    let delayTimerId: number | undefined;
    let cancelled = false;
    let lastRendered = 0;

    setDisplayValue(0);

    const runAnimation = () => {
      if (cancelled) return;
      const startTime = performance.now();

      const tick = (now: number) => {
        if (cancelled) return;
        const elapsed = now - startTime;
        const progress = Math.min(1, elapsed / durationMs);
        const eased = 1 - Math.pow(1 - progress, 1.6);
        const nextValue =
          progress >= 1 ? safeTarget : Math.round(safeTarget * eased);

        if (nextValue !== lastRendered) {
          lastRendered = nextValue;
          setDisplayValue(nextValue);
        }

        if (progress < 1) {
          rafId = window.requestAnimationFrame(tick);
        }
      };

      rafId = window.requestAnimationFrame(tick);
    };

    if (delayMs > 0) {
      delayTimerId = window.setTimeout(runAnimation, delayMs);
    } else {
      runAnimation();
    }

    return () => {
      cancelled = true;
      if (delayTimerId !== undefined) {
        window.clearTimeout(delayTimerId);
      }
      if (rafId) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [ready, safeTarget, durationMs, delayMs, prefersReducedMotion]);

  if (!ready) {
    return (
      <span
        aria-label="Loading statistic"
        className={`inline-block h-[0.9em] w-10 rounded-md bg-border-subtle/70 animate-pulse align-middle ${className || ''}`}
      />
    );
  }

  return <span className={className}>{numberFormatter.format(displayValue)}</span>;
};
