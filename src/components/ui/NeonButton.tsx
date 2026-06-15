import { motion } from 'framer-motion';
import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { sound } from '../../lib/sound';

type Variant = 'primary' | 'ghost' | 'danger' | 'success';

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  variant?: Variant;
}

const styles: Record<Variant, string> = {
  primary:
    'text-bg0 bg-gradient-to-r from-[var(--neon-cyan)] to-[var(--neon-blue)] shadow-[0_0_24px_rgba(34,227,255,.45)]',
  success:
    'text-bg0 bg-gradient-to-r from-[var(--neon-green)] to-[var(--neon-cyan)] shadow-[0_0_24px_rgba(61,255,162,.4)]',
  danger:
    'text-white bg-gradient-to-r from-[var(--neon-red)] to-[#ff8a5a] shadow-[0_0_24px_rgba(255,90,110,.4)]',
  ghost:
    'text-text0 bg-white/5 border border-[var(--glass-border)] hover:bg-white/10',
};

export function NeonButton({ children, variant = 'primary', className = '', onClick, ...rest }: Props) {
  return (
    <motion.button
      whileHover={{ scale: 1.04, y: -1 }}
      whileTap={{ scale: 0.96 }}
      transition={{ type: 'spring', stiffness: 400, damping: 22 }}
      onClick={(e) => {
        sound.click();
        onClick?.(e);
      }}
      className={`font-display font-semibold rounded-2xl px-6 py-3 select-none disabled:opacity-50 disabled:cursor-not-allowed ${styles[variant]} ${className}`}
      {...(rest as any)}
    >
      {children}
    </motion.button>
  );
}
