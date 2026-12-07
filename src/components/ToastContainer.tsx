import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';
import type { ToastItem } from '../types/waste';

interface ToastContainerProps {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}

const STYLES: Record<ToastItem['type'], string> = {
  success:
    'border-emerald-500/30 bg-white/95 text-slate-900 dark:bg-slate-900/95 dark:text-slate-100',
  info: 'border-sky-500/30 bg-white/95 text-slate-900 dark:bg-slate-900/95 dark:text-slate-100',
  warning:
    'border-amber-500/40 bg-white/95 text-slate-900 dark:bg-slate-900/95 dark:text-slate-100',
  error:
    'border-rose-500/40 bg-white/95 text-slate-900 dark:bg-slate-900/95 dark:text-slate-100',
};

function ToastIcon({ type }: { type: ToastItem['type'] }) {
  switch (type) {
    case 'success':
      return <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-500" />;
    case 'warning':
      return <AlertTriangle className="h-5 w-5 shrink-0 text-amber-500" />;
    case 'error':
      return <AlertCircle className="h-5 w-5 shrink-0 text-rose-500" />;
    default:
      return <Info className="h-5 w-5 shrink-0 text-sky-500" />;
  }
}

export function ToastContainer({ toasts, onDismiss }: ToastContainerProps) {
  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed right-4 bottom-4 z-50 flex w-full max-w-sm flex-col gap-2.5 sm:right-6 sm:bottom-6"
    >
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            transition={{ duration: 0.2 }}
            className={`pointer-events-auto flex items-start gap-3 rounded-2xl border p-3.5 shadow-xl backdrop-blur-md ${STYLES[toast.type]}`}
          >
            <ToastIcon type={toast.type} />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold leading-snug">{toast.title}</p>
              {toast.message && (
                <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                  {toast.message}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Dismiss notification"
              className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            >
              <X className="h-4 w-4" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
