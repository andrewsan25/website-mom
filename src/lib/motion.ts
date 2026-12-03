import type { Transition } from 'framer-motion'

/** Signature spring used across the interface. */
export const spring: Transition = { type: 'spring', stiffness: 360, damping: 24 }

export const softSpring: Transition = { type: 'spring', stiffness: 260, damping: 28 }

export const fadeUp = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -6 },
}
