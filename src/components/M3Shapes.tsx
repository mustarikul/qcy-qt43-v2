import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, X } from 'lucide-react';
import type { M3SpringSet } from '../lib/motion';

/**
 * M3 Expressive scalloped cookie silhouette SVG path (12-lobe soft polygon)
 * Inspired by m3.material.io/styles/shape/overview-principles
 */
export function SoftCookieShape({
  className = '',
  style,
}: {
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <svg
      viewBox="0 0 100 100"
      className={className}
      style={style}
      aria-hidden="true"
      fill="currentColor"
    >
      <path d="M50 3 C57 3 61 11 67 13 C73 15 81 11 86 16 C91 21 87 29 89 35 C91 41 97 45 97 50 C97 55 91 59 89 65 C87 71 91 79 86 84 C81 89 73 85 67 87 C61 89 57 97 50 97 C43 97 39 89 33 87 C27 85 19 89 14 84 C9 79 13 71 11 65 C9 59 3 55 3 50 C3 45 9 41 11 35 C13 29 9 21 14 16 C19 11 27 15 33 13 C39 11 43 3 50 3 Z" />
    </svg>
  );
}

/**
 * M3 Expressive signature Wavy Linear Progress Indicator
 * Shows battery level with a smooth animated sinusoidal wave track.
 */
export function WavyBatteryBar({
  value,
  charging = false,
  className = '',
  colorClass = 'text-md-primary',
  lowWarning = false,
}: {
  value: number;
  charging?: boolean;
  className?: string;
  colorClass?: string;
  lowWarning?: boolean;
}) {
  const clamped = Math.max(0, Math.min(100, value));
  const strokeColor = lowWarning ? 'var(--md-error)' : 'currentColor';
  const showWave = clamped > 4 && (charging || clamped > 0);

  return (
    <div
      className={`relative h-4 w-full overflow-hidden flex items-center ${colorClass} ${className}`}
      role="progressbar"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      {/* Flat remaining track */}
      <div
        className="absolute right-0 h-[4px] rounded-full bg-md-outline-variant/50 transition-all duration-300"
        style={{ width: `calc(${Math.max(0, 100 - clamped)}% - ${clamped > 0 && clamped < 100 ? 6 : 0}px)` }}
      />

      {/* Active wavy portion */}
      <div
        className="relative h-4 overflow-hidden transition-[width] duration-300 ease-out"
        style={{ width: `${clamped}%` }}
      >
        {showWave ? (
          <svg
            className={`h-4 w-[calc(100%+32px)] max-w-none ${charging ? 'm3-wave-animate' : ''}`}
            viewBox="0 0 288 16"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              d="M0 8 Q8 2 16 8 T32 8 T48 8 T64 8 T80 8 T96 8 T112 8 T128 8 T144 8 T160 8 T176 8 T192 8 T208 8 T224 8 T240 8 T256 8 T272 8 T288 8"
              fill="none"
              stroke={strokeColor}
              strokeWidth="3.5"
              strokeLinecap="round"
            />
          </svg>
        ) : (
          <div className="h-[4px] w-full rounded-full mt-[6px]" style={{ backgroundColor: strokeColor }} />
        )}
      </div>

      {/* End stop dot indicator (M3 Expressive stop marker) */}
      {clamped < 98 && (
        <span
          className="absolute right-0 h-[5px] w-[5px] rounded-full shrink-0"
          style={{ backgroundColor: lowWarning ? 'var(--md-error)' : 'var(--md-primary)' }}
          aria-hidden="true"
        />
      )}
    </div>
  );
}

/**
 * M3 Expressive Switch with spring-morphing thumb and icon detent
 */
export function M3Switch({
  checked,
  onChange,
  springs,
  label,
  disabled = false,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  springs: M3SpringSet;
  label: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-[32px] w-[52px] shrink-0 items-center rounded-full border-2 p-[2px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-md-primary ${
        checked
          ? 'bg-md-primary border-md-primary'
          : 'bg-md-container-highest border-md-outline'
      } ${disabled ? 'opacity-45 cursor-not-allowed' : 'cursor-pointer'}`}
    >
      <motion.span
        layout
        transition={springs.spatialFast}
        initial={false}
        animate={{
          x: checked ? 20 : 0,
          width: checked ? 24 : 18,
          height: checked ? 24 : 18,
        }}
        whileTap={disabled ? undefined : { scaleX: 1.24, scaleY: 0.92 }}
        className={`flex items-center justify-center rounded-full shadow-sm ${
          checked
            ? 'bg-md-on-primary text-md-primary'
            : 'bg-md-outline text-md-container-lowest ml-[2px]'
        }`}
      >
        <AnimatePresence mode="wait" initial={false}>
          {checked && (
            <motion.span
              key="check"
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              transition={springs.effectsFast}
            >
              <Check className="h-3.5 w-3.5 stroke-[3]" />
            </motion.span>
          )}
        </AnimatePresence>
      </motion.span>
    </button>
  );
}

/**
 * Adaptive M3 Expressive Bottom Sheet (mobile) / Centered Dialog (desktop)
 */
export function M3Sheet({
  open,
  onClose,
  title,
  subtitle,
  springs,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  springs: M3SpringSet;
  children: React.ReactNode;
}) {
  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center lg:items-center lg:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={title}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={springs.effectsDefault}
            onClick={onClose}
            className="absolute inset-0 bg-black/45 backdrop-blur-[2px]"
          />

          <motion.div
            initial={{ y: 80, opacity: 0, scale: 0.96 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 64, opacity: 0, scale: 0.97 }}
            transition={springs.sheet}
            drag="y"
            dragConstraints={{ top: 0, bottom: 260 }}
            dragElastic={{ top: 0, bottom: 0.55 }}
            onDragEnd={(_, info) => {
              if (info.offset.y > 95 || info.velocity.y > 500) {
                onClose();
              }
            }}
            className="relative z-10 w-full max-w-lg rounded-t-[28px] lg:rounded-[28px] bg-md-container-low text-md-on-surface shadow-2xl max-h-[88vh] flex flex-col overflow-hidden"
          >
            {/* Mobile drag handle */}
            <div className="flex justify-center pt-3 pb-1 lg:hidden">
              <div className="h-1 w-9 rounded-full bg-md-outline-variant" />
            </div>

            <div className="flex items-start justify-between gap-4 px-6 pt-3 pb-4 lg:pt-6">
              <div className="min-w-0">
                <h2 className="font-display text-xl font-semibold tracking-tight text-md-on-surface">
                  {title}
                </h2>
                {subtitle && (
                  <p className="mt-0.5 text-sm text-md-on-surface-variant">{subtitle}</p>
                )}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-md-container-high text-md-on-surface-variant hover:text-md-on-surface hover:bg-md-container-highest transition-colors active:scale-95"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="overflow-y-auto px-6 pb-8">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

/**
 * Resilient generated-image wrapper with studio CSS fallback
 */
export function ProductImage({
  src,
  alt,
  className = '',
  fallbackIcon,
}: {
  src: string;
  alt: string;
  className?: string;
  fallbackIcon?: React.ReactNode;
}) {
  const [failed, setFailed] = React.useState(false);

  if (failed) {
    return (
      <div
        className={`flex items-center justify-center bg-md-container-high text-md-on-surface-variant ${className}`}
        role="img"
        aria-label={alt}
      >
        {fallbackIcon}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

/**
 * Transparent hardware cutout layered over a dynamically tinted Material outline mask.
 * Eliminates white image boxes in both Light and Dark themes.
 */
export function CutoutStickerImage({
  src,
  outlineSrc,
  alt,
  className = '',
  outlineColor = 'var(--md-primary-container)',
}: {
  src: string;
  outlineSrc: string;
  alt: string;
  className?: string;
  outlineColor?: string;
}) {
  return (
    <div className={`relative flex items-center justify-center select-none ${className}`}>
      {/* Dynamic Material tinted cutout silhouette border */}
      <div
        aria-hidden="true"
        className="absolute inset-0 w-full h-full pointer-events-none transition-colors duration-300"
        style={{
          backgroundColor: outlineColor,
          WebkitMaskImage: `url(${outlineSrc})`,
          maskImage: `url(${outlineSrc})`,
          WebkitMaskSize: 'contain',
          maskSize: 'contain',
          WebkitMaskRepeat: 'no-repeat',
          maskRepeat: 'no-repeat',
          WebkitMaskPosition: 'center',
          maskPosition: 'center',
        }}
      />
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        className="relative z-10 w-full h-full object-contain drop-shadow-[0_6px_14px_rgba(0,0,0,0.22)]"
      />
    </div>
  );
}
