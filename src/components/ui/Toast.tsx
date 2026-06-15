import { create } from 'zustand';
import { AnimatePresence, motion } from 'framer-motion';

interface ToastItem {
  id: number;
  text: string;
  kind: 'xp' | 'info' | 'error';
}

interface ToastStore {
  toasts: ToastItem[];
  push: (text: string, kind?: ToastItem['kind']) => void;
  remove: (id: number) => void;
}

let counter = 0;

export const useToast = create<ToastStore>((set, get) => ({
  toasts: [],
  push: (text, kind = 'info') => {
    const id = ++counter;
    set({ toasts: [...get().toasts, { id, text, kind }] });
    setTimeout(() => get().remove(id), 2600);
  },
  remove: (id) => set({ toasts: get().toasts.filter((t) => t.id !== id) }),
}));

const kindStyle: Record<ToastItem['kind'], string> = {
  xp: 'from-[var(--neon-green)] to-[var(--neon-cyan)] text-bg0',
  info: 'from-[var(--neon-blue)] to-[var(--neon-cyan)] text-bg0',
  error: 'from-[var(--neon-red)] to-[#ff8a5a] text-white',
};

export function ToastHost() {
  const toasts = useToast((s) => s.toasts);
  return (
    <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 flex flex-col gap-2 items-center pointer-events-none">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: -20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 360, damping: 24 }}
            className={`font-display font-semibold rounded-full px-5 py-2 shadow-lg bg-gradient-to-r ${kindStyle[t.kind]}`}
          >
            {t.text}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
