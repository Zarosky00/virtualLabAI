import { motion } from 'framer-motion';
import type { SimStatus } from '../types';

interface Props {
  /** 0..1 needle position across the meter. */
  meter01: number;
  status: SimStatus;
  title: string;
  /** Per-band status label. */
  labels: Record<SimStatus, string>;
  /** Trailing readout line (e.g. "P = 6.0 W" or "T = 80°C — almost boiling"). */
  readout: string;
}

const COLOR: Record<SimStatus, string> = {
  safe: 'var(--neon-green)',
  bright: 'var(--neon-amber)',
  danger: '#ff8a3a',
  burnout: 'var(--neon-red)',
};

export function SafetyMeter({ meter01, status, title, labels, readout }: Props) {
  const pos = Math.min(1, Math.max(0, meter01));

  return (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-sm font-medium text-text1">{title}</span>
        <motion.span
          key={status}
          initial={{ scale: 0.85, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="font-display font-bold text-sm"
          style={{ color: COLOR[status] }}
        >
          {labels[status]}
        </motion.span>
      </div>
      <div className="relative h-4 rounded-full overflow-visible">
        <div
          className="absolute inset-0 rounded-full"
          style={{
            background:
              'linear-gradient(90deg, var(--neon-green) 0%, var(--neon-amber) 55%, #ff8a3a 78%, var(--neon-red) 100%)',
          }}
        />
        {/* needle */}
        <motion.div
          className="absolute top-1/2 w-1.5 h-7 rounded-full bg-white shadow-lg"
          style={{ translateY: '-50%', boxShadow: '0 0 10px rgba(255,255,255,.9)' }}
          animate={{ left: `calc(${pos * 100}% - 3px)` }}
          transition={{ type: 'spring', stiffness: 220, damping: 22 }}
        />
      </div>
      <div
        className="mt-2 text-xs font-mono"
        style={{ color: status === 'danger' || status === 'burnout' ? COLOR[status] : 'var(--text-1)' }}
      >
        {readout}
      </div>
    </div>
  );
}
