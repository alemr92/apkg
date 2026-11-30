import { create } from 'zustand';

/**
 * Small, dependency-free toast store inspired by Sonner.
 *
 * The workspace deliberately avoids pulling a second runtime dependency for
 * transient feedback. The store keeps the API surface minimal (push/dismiss)
 * while the `Toaster` component owns rendering, timers and accessibility.
 */

export type ToastTone = 'success' | 'error' | 'info' | 'loading';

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

/** Messages for `toast.promise`, resolved when the promise settles. */
export interface ToastPromiseOptions<T> {
  loading: string;
  success: string | ((value: T) => string);
  error: string | ((error: unknown) => string);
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
  /**
   * Track a promise with one toast that starts as loading and is replaced in
   * place by the success or error state, so a slow action never leaves the
   * user guessing or stacks a second notification. The returned promise keeps
   * the original value and rejection.
   */
  promise: <T>(promise: Promise<T>, options: ToastPromiseOptions<T>): Promise<T> => {
    const id = options.id ?? nextId();
    const base = { id, description: options.description };
    const duration = options.duration ?? DEFAULT_DURATION;

    emit('loading', options.loading, { ...base, duration: 0 });

    return promise.then(
      (value) => {
        const title =
          typeof options.success === 'function' ? options.success(value) : options.success;
        emit('success', title, { ...base, duration });
        return value;
      },
      (error: unknown) => {
        const title =
          typeof options.error === 'function' ? options.error(error) : options.error;
        emit('error', title, { ...base, duration });
        throw error;
      },
    );
  },
  dismiss: (id: string) => useToastStore.getState().dismiss(id),
  clear: () => useToastStore.getState().clear(),
};
