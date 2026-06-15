import { motion, AnimatePresence } from 'framer-motion';
import { BULB } from './geometry';
import { displayGlow } from '../lib/physics';

interface Props {
  brightness: number; // 0..1
  burnt: boolean;
  status: string;
}

const glowColor = (status: string) =>
  status === 'danger' ? 'var(--neon-amber)' : status === 'burnout' ? 'var(--neon-red)' : 'var(--neon-cyan)';

/** Incandescent bulb on the right edge. Glow + halo scale with power; pops on burnout. */
export function Bulb({ brightness, burnt, status }: Props) {
  const { x, y } = BULB;
  const glow = burnt ? 0 : displayGlow(brightness);
  const color = status === 'danger' ? 'var(--neon-amber)' : 'var(--neon-amber)';
  const filament = burnt ? '#5b3a3a' : `rgba(255, ${200 - Math.round(glow * 60)}, ${120 - Math.round(glow * 120)}, 1)`;

  return (
    <g>
      {/* outer halo */}
      {!burnt && (
        <motion.circle
          cx={x}
          cy={y}
          r={34}
          fill={glowColor(status)}
          animate={{ opacity: glow * 0.5, scale: 0.8 + glow * 0.7 }}
          transition={{ type: 'spring', stiffness: 120, damping: 18 }}
          style={{ transformOrigin: `${x}px ${y}px`, filter: 'blur(8px)' }}
        />
      )}
      {/* leads to wire */}
      <line x1={x} y1={y - 40} x2={x} y2={y - 26} stroke="#1b2742" strokeWidth={8} />
      <line x1={x} y1={y + 26} x2={x} y2={y + 40} stroke="#1b2742" strokeWidth={8} />

      {/* glass envelope */}
      <motion.circle
        cx={x}
        cy={y - 4}
        r={22}
        fill={burnt ? 'rgba(60,40,40,0.25)' : `rgba(255,240,200,${0.06 + glow * 0.5})`}
        stroke={burnt ? '#5b3a3a' : 'rgba(255,255,255,0.35)'}
        strokeWidth={2}
        animate={{ scale: burnt ? 1 : 1 + glow * 0.04 }}
        transition={{ type: 'spring', stiffness: 120, damping: 16 }}
        style={{ transformOrigin: `${x}px ${y - 4}px` }}
      />
      {/* screw base */}
      <rect x={x - 9} y={y + 16} width={18} height={12} rx={2} fill="#39465f" />
      <line x1={x - 9} y1={y + 20} x2={x + 9} y2={y + 20} stroke="#222c40" strokeWidth={1.5} />
      <line x1={x - 9} y1={y + 24} x2={x + 9} y2={y + 24} stroke="#222c40" strokeWidth={1.5} />

      {/* filament */}
      {!burnt ? (
        <path
          d={`M ${x - 8} ${y + 6} L ${x - 4} ${y - 8} L ${x} ${y + 2} L ${x + 4} ${y - 8} L ${x + 8} ${y + 6}`}
          fill="none"
          stroke={filament}
          strokeWidth={2}
          strokeLinecap="round"
          style={{ filter: glow > 0.1 ? `drop-shadow(0 0 ${glow * 10}px ${color})` : 'none' }}
        />
      ) : (
        // snapped filament
        <g stroke="#5b3a3a" strokeWidth={2} strokeLinecap="round">
          <path d={`M ${x - 8} ${y + 6} L ${x - 4} ${y - 6}`} fill="none" />
          <path d={`M ${x + 8} ${y + 6} L ${x + 3} ${y - 4}`} fill="none" />
        </g>
      )}

      {/* smoke puff on burnout */}
      <AnimatePresence>
        {burnt && (
          <motion.g
            initial={{ opacity: 0, y: 0, scale: 0.4 }}
            animate={{ opacity: [0, 0.5, 0], y: -40, scale: 1.6 }}
            transition={{ duration: 2.2, ease: 'easeOut' }}
          >
            <circle cx={x} cy={y - 18} r={8} fill="rgba(180,180,190,0.5)" />
            <circle cx={x - 6} cy={y - 24} r={6} fill="rgba(180,180,190,0.4)" />
            <circle cx={x + 6} cy={y - 26} r={5} fill="rgba(180,180,190,0.35)" />
          </motion.g>
        )}
      </AnimatePresence>
    </g>
  );
}
