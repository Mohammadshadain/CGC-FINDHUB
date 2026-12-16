import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';

export interface LightBeamButtonProps {
  children: React.ReactNode;
  className?: string;
  gradientColors?: string[];
  variant?: 'primary' | 'light';
  backgroundColor?: string;
  textColor?: string;
  to?: string;
  onClick?: React.MouseEventHandler<HTMLButtonElement | HTMLAnchorElement>;
  type?: 'button' | 'submit' | 'reset';
  disabled?: boolean;
  ariaLabel?: string;
}

const DEFAULT_GRADIENT_COLORS = ['#3157D5', '#06B6D4', '#3157D5'];

function buildConicStops(colors: string[]): string {
  const palette = colors.length >= 2 ? colors : DEFAULT_GRADIENT_COLORS;
  if (palette.length === 3) {
    const [c0, c1, c2] = palette;
    return `${c0} 0deg, ${c0} 165deg, ${c1} 245deg, ${c1} 290deg, ${c2} 360deg`;
  }
  const closed = [...palette, palette[0]];
  return closed
    .map((color, idx) => {
      const deg = Math.round((idx / (closed.length - 1)) * 360);
      return `${color} ${deg}deg`;
    })
    .join(', ');
}

export const LightBeamButton: React.FC<LightBeamButtonProps> = ({
  children,
  className = '',
  gradientColors = DEFAULT_GRADIENT_COLORS,
  variant = 'primary',
  backgroundColor,
  textColor,
  to,
  onClick,
  type = 'button',
  disabled = false,
  ariaLabel,
}) => {
  const prefersReducedMotion = useReducedMotion();

  const conicGradient = useMemo(() => {
    return `conic-gradient(from var(--beam-angle), ${buildConicStops(gradientColors)})`;
  }, [gradientColors]);

  const isPrimary = variant === 'primary';
  const resolvedBg = backgroundColor ?? (isPrimary ? '#3157D5' : '#FFFFFF');
  const resolvedText = textColor ?? (isPrimary ? '#FFFFFF' : '#172554');

  const outerShadowClass = isPrimary
    ? 'shadow-[0_10px_26px_-8px_rgba(49,87,213,0.48)] hover:shadow-[0_14px_32px_-6px_rgba(6,182,212,0.42)]'
    : 'shadow-[0_8px_22px_-10px_rgba(49,87,213,0.32)] hover:shadow-[0_12px_28px_-6px_rgba(49,87,213,0.4)]';

  const innerContent = (
    <>
      {/* Subtle rotating outer ambient glow */}
      <span
        aria-hidden="true"
        className="light-beam-layer pointer-events-none absolute -inset-[2px] rounded-[14px] opacity-35 blur-[5px] transition-opacity duration-300 group-hover:opacity-65"
        style={{ backgroundImage: conicGradient }}
      />

      {/* Crisp 2px rotating conic-gradient light-beam border */}
      <span
        aria-hidden="true"
        className="light-beam-layer pointer-events-none absolute inset-0 rounded-[13px]"
        style={{ backgroundImage: conicGradient }}
      />

      {/* Configurable Inner Button Surface */}
      <span
        className={`relative z-10 flex w-full items-center justify-center gap-2 overflow-hidden rounded-[11px] px-6 py-3 text-[14px] font-semibold tracking-[-0.005em] transition-colors duration-200 whitespace-nowrap ${
          isPrimary ? 'group-hover:brightness-105' : 'group-hover:bg-[#F8FAFF]'
        }`}
        style={{
          backgroundColor: resolvedBg,
          color: resolvedText,
        }}
      >
        {/* Subtle internal radial glow */}
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 transition-opacity duration-300 ${
            isPrimary
              ? 'bg-[radial-gradient(circle_at_50%_0%,rgba(6,182,212,0.28),transparent_70%)] opacity-60 group-hover:opacity-100'
              : 'bg-[radial-gradient(circle_at_50%_0%,rgba(49,87,213,0.08),transparent_70%)] opacity-40 group-hover:opacity-100'
          }`}
        />

        {/* Hover specular shine sweep */}
        {!prefersReducedMotion && (
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute inset-y-0 -left-1/3 w-1/3 -skew-x-12 transition-transform duration-700 ease-out group-hover:translate-x-[420%] ${
              isPrimary
                ? 'bg-gradient-to-r from-transparent via-white/25 to-transparent'
                : 'bg-gradient-to-r from-transparent via-[#3157D5]/12 to-transparent'
            }`}
          />
        )}

        <span className="relative z-10 inline-flex items-center justify-center gap-2">
          {children}
        </span>
      </span>
    </>
  );

  const wrapperBaseClasses = `group relative inline-flex p-[2px] rounded-[13px] transition-shadow duration-300 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-[#06B6D4]/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#F5F7FC] ${outerShadowClass} ${
    disabled ? 'opacity-60 pointer-events-none' : ''
  }`;

  const motionProps = prefersReducedMotion
    ? {}
    : {
        whileHover: { scale: 1.03, y: -1.5 },
        whileTap: { scale: 0.97, y: 0 },
        transition: { duration: 0.2, ease: [0.16, 1, 0.3, 1] as const },
      };

  if (to) {
    return (
      <motion.div {...motionProps} className={`inline-flex ${className}`}>
        <Link
          to={to}
          onClick={onClick as React.MouseEventHandler<HTMLAnchorElement> | undefined}
          aria-label={ariaLabel}
          className={`${wrapperBaseClasses} w-full`}
        >
          {innerContent}
        </Link>
      </motion.div>
    );
  }

  return (
    <motion.button
      type={type}
      disabled={disabled}
      onClick={onClick as React.MouseEventHandler<HTMLButtonElement> | undefined}
      aria-label={ariaLabel}
      {...motionProps}
      className={`${wrapperBaseClasses} ${className}`}
    >
      {innerContent}
    </motion.button>
  );
};
