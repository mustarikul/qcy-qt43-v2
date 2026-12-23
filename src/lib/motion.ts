import type { Transition } from 'framer-motion';
import type { MotionScheme } from '../types';

/**
 * Material 3 Expressive Motion Physics System (m3.material.io/styles/motion)
 * Uses physics-based spring tokens split into:
 * - Spatial springs: position, scale, morphing, container transforms (allow gentle overshoot in Expressive)
 * - Effects springs: color, opacity, luminance transitions (critically damped, zero overshoot)
 */
export interface M3SpringSet {
  spatialFast: Transition;
  spatialDefault: Transition;
  spatialSlow: Transition;
  effectsFast: Transition;
  effectsDefault: Transition;
  effectsSlow: Transition;
  shapeMorph: Transition;
  sheet: Transition;
}

export const M3_SPRINGS: Record<MotionScheme, M3SpringSet> = {
  expressive: {
    spatialFast: { type: 'spring', stiffness: 700, damping: 28, mass: 0.85 },
    spatialDefault: { type: 'spring', stiffness: 420, damping: 24, mass: 0.95 },
    spatialSlow: { type: 'spring', stiffness: 260, damping: 22, mass: 1.05 },
    effectsFast: { type: 'spring', stiffness: 1200, damping: 68, mass: 0.8 },
    effectsDefault: { type: 'spring', stiffness: 800, damping: 58, mass: 0.9 },
    effectsSlow: { type: 'spring', stiffness: 480, damping: 46, mass: 1 },
    shapeMorph: { type: 'spring', stiffness: 520, damping: 22, mass: 0.8 },
    sheet: { type: 'spring', stiffness: 360, damping: 30, mass: 1 },
  },
  standard: {
    spatialFast: { type: 'spring', stiffness: 900, damping: 52, mass: 0.85 },
    spatialDefault: { type: 'spring', stiffness: 600, damping: 46, mass: 0.95 },
    spatialSlow: { type: 'spring', stiffness: 380, damping: 38, mass: 1 },
    effectsFast: { type: 'spring', stiffness: 1400, damping: 75, mass: 0.8 },
    effectsDefault: { type: 'spring', stiffness: 900, damping: 64, mass: 0.9 },
    effectsSlow: { type: 'spring', stiffness: 540, damping: 50, mass: 1 },
    shapeMorph: { type: 'spring', stiffness: 700, damping: 48, mass: 0.85 },
    sheet: { type: 'spring', stiffness: 480, damping: 44, mass: 1 },
  },
};

export function getSprings(scheme: MotionScheme): M3SpringSet {
  return M3_SPRINGS[scheme];
}
