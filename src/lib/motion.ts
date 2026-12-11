import type { Transition, Variants } from "framer-motion";

export const SPRING_BOUNCY = {
  type: "spring" as const,
  stiffness: 440,
  damping: 24,
  mass: 0.9,
} satisfies Transition;

export const SPRING_SNAPPY = {
  type: "spring" as const,
  stiffness: 520,
  damping: 32,
} satisfies Transition;

export const SPRING_SMOOTH = {
  type: "spring" as const,
  stiffness: 300,
  damping: 28,
} satisfies Transition;

export const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const;

export const TAB_TRANSITION: Variants = {
  initial: { opacity: 0, y: 10 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.22, ease: EASE_OUT_EXPO },
  },
  exit: {
    opacity: 0,
    y: -6,
    transition: { duration: 0.14, ease: EASE_OUT_EXPO },
  },
};

export const MODAL_BACKDROP: Variants = {
  initial: { opacity: 0 },
  animate: {
    opacity: 1,
    transition: { duration: 0.18, ease: "easeOut" },
  },
  exit: {
    opacity: 0,
    transition: { duration: 0.14, ease: "easeIn" },
  },
};

export const MODAL_PANEL: Variants = {
  initial: { opacity: 0, scale: 0.94, y: 14 },
  animate: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: SPRING_BOUNCY,
  },
  exit: {
    opacity: 0,
    scale: 0.96,
    y: 8,
    transition: { duration: 0.14, ease: EASE_OUT_EXPO },
  },
};

export const STAGGER_CONTAINER: Variants = {
  initial: {},
  animate: {
    transition: {
      staggerChildren: 0.045,
      delayChildren: 0.03,
    },
  },
};

export const STAGGER_ITEM: Variants = {
  initial: { opacity: 0, y: 10, scale: 0.98 },
  animate: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: SPRING_SMOOTH,
  },
};

export const EXERCISE_SLIDE: Variants = {
  initial: (direction: number = 1) => ({
    opacity: 0,
    x: direction >= 0 ? 32 : -32,
  }),
  animate: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.24, ease: EASE_OUT_EXPO },
  },
  exit: (direction: number = 1) => ({
    opacity: 0,
    x: direction >= 0 ? -32 : 32,
    transition: { duration: 0.16, ease: EASE_OUT_EXPO },
  }),
};
