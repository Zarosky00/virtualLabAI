import { motion } from 'framer-motion';

interface Props {
  value: number; // 0..1
  className?: string;
  color?: string;
}

export function ProgressBar({ value, className = '', color = 'var(--neon-cyan)' }: Props) {
  return (
    <div className={`h-2 rounded-full bg-white/10 overflow-hidden ${className}`}>
      <motion.div
        className="h-full rounded-full"
        style={{ background: `linear-gradient(90deg, var(--neon-blue), ${color})` }}
        initial={false}
        animate={{ width: `${Math.max(0, Math.min(1, value)) * 100}%` }}
        transition={{ type: 'spring', stiffness: 200, damping: 26 }}
      />
    </div>
  );
}
