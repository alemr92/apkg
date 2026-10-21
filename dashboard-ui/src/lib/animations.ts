import {} from 'framer-motion';

/**
 * APKG Framer Motion - Animation Presets
 * Collection of reusable animation configs for consistent microinteractions
 * 
 * Usage:
 * import { fadeInUp, slideInLeft } from '@/lib/animations';
 * 
 * <motion.div variants={fadeInUp}>Content</motion.div>
 */

// ─────────────────────────────────────────────────────────────────────────────
// FADE ANIMATIONS
// ─────────────────────────────────────────────────────────────────────────────

export const fadeIn = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: 0.3, ease: 'easeOut' }
  },
  exit: { opacity: 0, transition: { duration: 0.2 } }
};

export const fadeInUp = {
  hidden: { opacity: 0, y: 10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.3, ease: 'easeOut' }
  },
  exit: { opacity: 0, y: 10, transition: { duration: 0.2 } }
};

export const fadeInDown = {
  hidden: { opacity: 0, y: -10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.3, ease: 'easeOut' }
  },
  exit: { opacity: 0, y: -10, transition: { duration: 0.2 } }
};

// ─────────────────────────────────────────────────────────────────────────────
// SLIDE ANIMATIONS
// ─────────────────────────────────────────────────────────────────────────────

export const slideInLeft = {
  hidden: { opacity: 0, x: -20 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.3, ease: 'easeOut' }
  },
  exit: { opacity: 0, x: -20, transition: { duration: 0.2 } }
};

export const slideInRight = {
  hidden: { opacity: 0, x: 20 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.3, ease: 'easeOut' }
  },
  exit: { opacity: 0, x: 20, transition: { duration: 0.2 } }
};

// ─────────────────────────────────────────────────────────────────────────────
// SCALE ANIMATIONS
// ─────────────────────────────────────────────────────────────────────────────

export const scaleIn = {
  hidden: { opacity: 0, scale: 0.95 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: 0.3, ease: 'easeOut' }
  },
  exit: { opacity: 0, scale: 0.95, transition: { duration: 0.2 } }
};

export const scaleInCenter = {
  hidden: { opacity: 0, scale: 0.8 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: 0.3, ease: 'easeOut' }
  },
  exit: { opacity: 0, scale: 0.8, transition: { duration: 0.2 } }
};

// ─────────────────────────────────────────────────────────────────────────────
// EXPAND/COLLAPSE ANIMATIONS
// ─────────────────────────────────────────────────────────────────────────────

export const expandVertical = {
  hidden: { opacity: 0, height: 0, overflow: 'hidden' },
  visible: {
    opacity: 1,
    height: 'auto',
    overflow: 'visible',
    transition: { duration: 0.3, ease: 'easeOut' }
  },
  exit: {
    opacity: 0,
    height: 0,
    overflow: 'hidden',
    transition: { duration: 0.2 }
  }
};

export const expandHorizontal = {
  hidden: { opacity: 0, width: 0, overflow: 'hidden' },
  visible: {
    opacity: 1,
    width: 'auto',
    overflow: 'visible',
    transition: { duration: 0.3, ease: 'easeOut' }
  },
  exit: {
    opacity: 0,
    width: 0,
    overflow: 'hidden',
    transition: { duration: 0.2 }
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// STAGGER ANIMATIONS (for lists/grids)
// ─────────────────────────────────────────────────────────────────────────────

export const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.05
    }
  }
};

export const staggerItem = {
  hidden: { opacity: 0, y: 10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.3, ease: 'easeOut' }
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// GRAPH FOCUS ANIMATIONS
// ─────────────────────────────────────────────────────────────────────────────

export const graphFocus = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: 0.4, ease: 'easeOut' }
  },
  exit: { opacity: 0, transition: { duration: 0.3 } }
};

export const graphNodeHighlight = {
  initial: { scale: 1, opacity: 0.7 },
  highlight: {
    scale: 1.15,
    opacity: 1,
    transition: { duration: 0.2, ease: 'easeOut' }
  },
  unhighlight: {
    scale: 1,
    opacity: 0.7,
    transition: { duration: 0.2 }
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// LOADING STATE ANIMATIONS
// ─────────────────────────────────────────────────────────────────────────────

export const loadingPulse = {
  initial: { opacity: 0.6 },
  animate: {
    opacity: [0.6, 1, 0.6],
    transition: {
      duration: 1.5,
      repeat: Infinity,
      ease: 'easeInOut'
    }
  }
};

export const loadingSpinner = {
  animate: {
    rotate: 360,
    transition: {
      duration: 1,
      repeat: Infinity,
      ease: 'linear'
    }
  }
};

export const skeletonPulse = {
  animate: {
    backgroundColor: ['#f3f4f6', '#e5e7eb', '#f3f4f6'],
    transition: {
      duration: 1.5,
      repeat: Infinity,
      ease: 'easeInOut'
    }
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// TOAST NOTIFICATION ANIMATIONS
// ─────────────────────────────────────────────────────────────────────────────

export const toastSlideIn = {
  hidden: { opacity: 0, y: 20, x: 0 },
  visible: {
    opacity: 1,
    y: 0,
    x: 0,
    transition: { duration: 0.3, ease: 'easeOut' }
  },
  exit: {
    opacity: 0,
    y: 20,
    x: 100,
    transition: { duration: 0.2 }
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// HOVER EFFECTS
// ─────────────────────────────────────────────────────────────────────────────

export const hoverScale = {
  whileHover: { scale: 1.05 },
  whileTap: { scale: 0.98 },
  transition: { type: 'spring', stiffness: 400, damping: 17 }
};

export const hoverGlow = {
  whileHover: {
    boxShadow: '0 0 20px rgba(99, 102, 241, 0.5)',
    transition: { duration: 0.2 }
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// MODAL/DIALOG ANIMATIONS
// ─────────────────────────────────────────────────────────────────────────────

export const modalBackdrop = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: 0.2 }
  },
  exit: { opacity: 0, transition: { duration: 0.2 } }
};

export const modalContent = {
  hidden: { opacity: 0, scale: 0.95, y: 20 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: {
      duration: 0.3,
      ease: 'easeOut',
      type: 'spring',
      stiffness: 300,
      damping: 30
    }
  },
  exit: {
    opacity: 0,
    scale: 0.95,
    y: 20,
    transition: { duration: 0.2 }
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// PANEL ANIMATIONS
// ─────────────────────────────────────────────────────────────────────────────

export const sidePanel = {
  hidden: { opacity: 0, x: 400 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.3, ease: 'easeOut' }
  },
  exit: {
    opacity: 0,
    x: 400,
    transition: { duration: 0.2 }
  }
};

export const panelExpand = {
  collapsed: { height: 0, opacity: 0, overflow: 'hidden' },
  expanded: {
    height: 'auto',
    opacity: 1,
    overflow: 'visible',
    transition: { duration: 0.3, ease: 'easeOut' }
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// TIMING PRESETS
// ─────────────────────────────────────────────────────────────────────────────

export const timings = {
  fast: 0.15,      // 150ms - micro interactions
  normal: 0.2,     // 200ms - standard transitions
  slow: 0.3        // 300ms - complex animations
};

// ─────────────────────────────────────────────────────────────────────────────
// EASING PRESETS
// ─────────────────────────────────────────────────────────────────────────────

export const easeings = {
  easeOut: 'easeOut',           // Fast start, slow end
  easeIn: 'easeIn',             // Slow start, fast end
  easeInOut: 'easeInOut',       // Slow start and end
  linear: 'linear',             // Constant speed
  circOut: 'circOut',           // Smooth easing
  backOut: 'backOut'            // Slight overshoot
};

// ─────────────────────────────────────────────────────────────────────────────
// UTILITY: Spring Physics
// ─────────────────────────────────────────────────────────────────────────────

export const springConfig = {
  subtle: { type: 'spring', stiffness: 400, damping: 30 },
  standard: { type: 'spring', stiffness: 300, damping: 20 },
  bouncy: { type: 'spring', stiffness: 200, damping: 10 }
};
