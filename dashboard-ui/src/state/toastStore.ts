import { create } from 'zustand';

/**
 * Small, dependency-free toast store inspired by Sonner.
 *
 * The workspace deliberately avoids pulling a second runtime dependency for
 * transient feedback. The store keeps the API surface minimal (push/dismiss)
 * while the `Toaster` component owns rendering, timers and accessibility.
 */

export type ToastTone = 'success' | 'error' | 'info';

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  tone: ToastTone;
  /** Milliseconds before auto-dismiss. `0` keeps the toast until dismissed. */
  duration: number;
}

export interface ToastOptions {
  description?: string;
  duration?: number;
  id?: string;
}

interface ToastState {
  toasts: ToastItem[];
  push: (item: ToastItem) => string;
  dismiss: (id: string) => void;
  clear: () => void;
}

let counter = 0;

function nextId(): string {
  counter += 1;
  return `toast-${counter}`;
}

const DEFAULT_DURATION = 4000;
const MAX_VISIBLE = 4;

export const useToastStore = create<ToastState>((set) => ({
  toasts: [],
  push: (item) => {
    set((state) => {
      const withoutDuplicate = state.toasts.filter((toast) => toast.id !== item.id);
      return { toasts: [...withoutDuplicate, item].slice(-MAX_VISIBLE) };
    });
    return item.id;
  },
  dismiss: (id) =>
    set((state) => ({ toasts: state.toasts.filter((toast) => toast.id !== id) })),
  clear: () => set({ toasts: [] }),
}));

function emit(tone: ToastTone, title: string, options: ToastOptions = {}): string {
  return useToastStore.getState().push({
    id: options.id ?? nextId(),
    title,
    description: options.description,
    tone,
    duration: options.duration ?? DEFAULT_DURATION,
  });
}

/**
 * Imperative toast helpers usable from event handlers, stores or non-React
 * modules. Mirrors the ergonomics of `toast.success('...')` from Sonner.
 */
export const toast = {
  success: (title: string, options?: ToastOptions) => emit('success', title, options),
  error: (title: string, options?: ToastOptions) => emit('error', title, options),
  info: (title: string, options?: ToastOptions) => emit('info', title, options),
  dismiss: (id: string) => useToastStore.getState().dismiss(id),
  clear: () => useToastStore.getState().clear(),
};
