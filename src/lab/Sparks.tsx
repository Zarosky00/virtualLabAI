import { motion } from 'framer-motion';
import { BULB } from './geometry';

interface Props {
  show: boolean; // danger / burnout
  intense?: boolean; // burnout
}

/** Warning sparks near the bulb during danger/burnout. */
export function Sparks({ show, intense = false }: Props) {
  if (!show) return null;
  const n = intense ? 8 : 4;
  const sparks = Array.from({ length: n }, (_, i) => i);
  return (
    <g>
      {sparks.map((i) => {
        const angle = (i / n) * Math.PI * 2;
        const dx = Math.cos(angle) * (intense ? 30 : 20);
        const dy = Math.sin(angle) * (intense ? 30 : 20);
        return (
          <motion.line
            key={i}
            x1={BULB.x}
            y1={BULB.y - 4}
            x2={BULB.x + dx}
            y2={BULB.y - 4 + dy}
            stroke={intense ? 'var(--neon-red)' : 'var(--neon-amber)'}
            strokeWidth={2}
            strokeLinecap="round"
            initial={{ opacity: 0, pathLength: 0 }}
            animate={{ opacity: [0, 1, 0], pathLength: [0, 1, 1] }}
            transition={{
              repeat: Infinity,
              duration: intense ? 0.5 : 0.9,
              delay: i * 0.07,
              ease: 'easeOut',
            }}
          />
        );
      })}
    </g>
  );
}
