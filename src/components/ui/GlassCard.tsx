import { motion } from 'framer-motion';
import type { ReactNode } from 'react';

interface Props {
  children: ReactNode;
  className?: string;
  glow?: boolean;
  animate?: boolean;
}

export function GlassCard({ children, className = '', glow = false, animate = true }: Props) {
  const base = `glass p-5 sm:p-6 ${glow ? 'shadow-glow' : ''} ${className}`;
  if (!animate) return <div className={base}>{children}</div>;
  return (
    <motion.div
      initial={{ opacity: 0, y: 16, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: 'spring', stiffness: 260, damping: 24 }}
      className={base}
    >
      {children}
    </motion.div>
  );
}
