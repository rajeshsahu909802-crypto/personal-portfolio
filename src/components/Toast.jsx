import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, AlertTriangle, X } from 'lucide-react';

export default function Toast({ toast, onClose }) {
  const ok = toast?.type === 'success';
  return (
    <div aria-live="polite" role="status" className="pointer-events-none fixed inset-x-0 bottom-6 z-[90] flex justify-center px-4">
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 30, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20 }}
            className={`glass pointer-events-auto flex max-w-md items-start gap-3 rounded-2xl p-4 shadow-2xl ${ok ? 'border-emerald-400/50' : 'border-red-400/60'}`}
          >
            {ok ? <CheckCircle2 className="mt-0.5 shrink-0 text-emerald-400" size={20} /> : <AlertTriangle className="mt-0.5 shrink-0 text-red-400" size={20} />}
            <div className="text-sm">
              <p className="font-semibold">{toast.title}</p>
              <p className="text-muted">{toast.message}</p>
            </div>
            <button onClick={onClose} aria-label="Dismiss notification" className="rounded p-1 text-muted hover:text-fg"><X size={16} /></button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
