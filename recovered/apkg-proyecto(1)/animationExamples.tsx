import { motion, AnimatePresence } from 'framer-motion';
import {
  fadeInUp,
  staggerContainer,
  staggerItem,
  loadingSpinner,
  toastSlideIn,
  sidePanel,
  panelExpand,
  modalContent,
  modalBackdrop,
  hoverScale
} from '@/lib/animations';

/**
 * APKG Framer Motion - Component Examples
 * Practical examples of animation patterns for common dashboard scenarios
 */

// ─────────────────────────────────────────────────────────────────────────────
// Example 1: Panel Expand/Collapse (e.g., Filter Panel)
// ─────────────────────────────────────────────────────────────────────────────

interface CollapsiblePanelProps {
  title: string;
  isOpen: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}

export function CollapsiblePanel({
  title,
  isOpen,
  onToggle,
  children
}: CollapsiblePanelProps) {
  return (
    <div className="border border-slate-200 rounded-lg overflow-hidden">
      <button
        onClick={onToggle}
        className="w-full px-4 py-3 flex items-center justify-between bg-slate-50 hover:bg-slate-100 transition"
      >
        <span className="font-semibold text-slate-900">{title}</span>
        <motion.div
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.2 }}
        >
          ↓
        </motion.div>
      </button>

      <motion.div
        variants={panelExpand}
        initial={isOpen ? 'expanded' : 'collapsed'}
        animate={isOpen ? 'expanded' : 'collapsed'}
      >
        <div className="px-4 py-3 bg-white">{children}</div>
      </motion.div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Example 2: Loading Skeleton with Pulse
// ─────────────────────────────────────────────────────────────────────────────

export function SkeletonLoader() {
  return (
    <div className="space-y-3">
      {[1, 2, 3].map((i) => (
        <motion.div
          key={i}
          animate={{ backgroundColor: ['#f3f4f6', '#e5e7eb', '#f3f4f6'] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          className="h-12 rounded-lg"
        />
      ))}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Example 3: Entity List with Stagger Animation
// ─────────────────────────────────────────────────────────────────────────────

interface EntityListProps {
  entities: Array<{ id: string; name: string; type: string }>;
  onEntityClick: (id: string) => void;
}

export function EntityList({ entities, onEntityClick }: EntityListProps) {
  return (
    <motion.div
      variants={staggerContainer}
      initial="hidden"
      animate="visible"
      className="space-y-2"
    >
      {entities.map((entity) => (
        <motion.button
          key={entity.id}
          variants={staggerItem}
          onClick={() => onEntityClick(entity.id)}
          className="w-full px-4 py-2 text-left bg-slate-50 hover:bg-indigo-50 rounded-lg transition"
          {...hoverScale}
        >
          <div className="font-medium text-slate-900">{entity.name}</div>
          <div className="text-xs text-slate-500">{entity.type}</div>
        </motion.button>
      ))}
    </motion.div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Example 4: Side Panel (Entity Detail)
// ─────────────────────────────────────────────────────────────────────────────

interface SidePanelProps {
  isOpen: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}

export function SidePanel({ isOpen, title, onClose, children }: SidePanelProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/20 z-40"
          />

          {/* Panel */}
          <motion.div
            variants={sidePanel}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="fixed right-0 top-0 bottom-0 w-96 bg-white shadow-2xl z-50 overflow-y-auto"
          >
            <div className="sticky top-0 px-6 py-4 border-b border-slate-200 bg-white">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
                <button
                  onClick={onClose}
                  className="text-slate-500 hover:text-slate-700"
                >
                  ✕
                </button>
              </div>
            </div>
            <div className="px-6 py-4">{children}</div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Example 5: Toast Notification
// ─────────────────────────────────────────────────────────────────────────────

interface ToastProps {
  message: string;
  type: 'success' | 'error' | 'info';
  onClose: () => void;
}

export function Toast({ message, type, onClose }: ToastProps) {
  const typeStyles = {
    success: 'bg-green-50 text-green-800 border-green-200',
    error: 'bg-red-50 text-red-800 border-red-200',
    info: 'bg-blue-50 text-blue-800 border-blue-200'
  };

  return (
    <motion.div
      variants={toastSlideIn}
      initial="hidden"
      animate="visible"
      exit="exit"
      className={`fixed bottom-4 right-4 px-4 py-3 rounded-lg border ${typeStyles[type]} max-w-md`}
      onAnimationComplete={() => {
        setTimeout(onClose, 3000); // Auto-dismiss after 3s
      }}
    >
      {message}
    </motion.div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Example 6: Modal Dialog with Backdrop
// ─────────────────────────────────────────────────────────────────────────────

interface ModalProps {
  isOpen: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}

export function Modal({ isOpen, title, onClose, children }: ModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            variants={modalBackdrop}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={onClose}
            className="fixed inset-0 bg-black/30 z-40"
          />

          {/* Content */}
          <motion.div
            variants={modalContent}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white rounded-lg shadow-xl z-50 max-w-md w-full mx-4"
          >
            <div className="px-6 py-4 border-b border-slate-200">
              <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
            </div>
            <div className="px-6 py-4">{children}</div>
            <div className="px-6 py-4 bg-slate-50 flex gap-3 justify-end rounded-b-lg">
              <button
                onClick={onClose}
                className="px-4 py-2 text-slate-700 hover:bg-slate-100 rounded-lg transition"
              >
                Cancel
              </button>
              <button className="px-4 py-2 bg-indigo-600 text-white hover:bg-indigo-700 rounded-lg transition">
                Confirm
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Example 7: KPI Card with Entrance Animation
// ─────────────────────────────────────────────────────────────────────────────

interface KPICardProps {
  label: string;
  value: string | number;
  change: number;
  icon: React.ReactNode;
}

export function KPICard({ label, value, change, icon }: KPICardProps) {
  return (
    <motion.div
      variants={fadeInUp}
      initial="hidden"
      animate="visible"
      className="px-6 py-4 bg-white border border-slate-200 rounded-lg"
      {...hoverScale}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium text-slate-500">{label}</p>
          <h3 className="mt-2 text-3xl font-bold text-slate-900">{value}</h3>
          <p className={`mt-2 text-sm font-medium ${change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            {change >= 0 ? '+' : ''}{change}%
          </p>
        </div>
        <div className="text-3xl text-indigo-600">{icon}</div>
      </div>
    </motion.div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Example 8: Graph Focus Transition
// ─────────────────────────────────────────────────────────────────────────────

interface GraphFocusProps {
  isFocused: boolean;
  highlightedNodeId?: string;
  children: React.ReactNode;
}

export function GraphFocus({
  isFocused,
  highlightedNodeId,
  children
}: GraphFocusProps) {
  return (
    <motion.div
      animate={{
        opacity: isFocused ? 1 : 0.5,
        filter: isFocused ? 'blur(0px)' : 'blur(2px)'
      }}
      transition={{ duration: 0.3 }}
      className="relative"
    >
      {children}

      {highlightedNodeId && (
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="absolute inset-0 border-2 border-indigo-500 rounded-lg pointer-events-none"
        />
      )}
    </motion.div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Example 9: Loading Spinner
// ─────────────────────────────────────────────────────────────────────────────

export function LoadingSpinner() {
  return (
    <motion.div
      variants={loadingSpinner}
      animate="animate"
      className="w-8 h-8 border-3 border-slate-200 border-t-indigo-600 rounded-full"
    />
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Example 10: Page Transition (Route Changes)
// ─────────────────────────────────────────────────────────────────────────────

export function PageTransition({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.3 }}
    >
      {children}
    </motion.div>
  );
}
