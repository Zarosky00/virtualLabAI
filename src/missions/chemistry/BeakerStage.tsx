import { memo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLabStore } from '../../store/labStore';
import { VIEW_W, VIEW_H } from '../../lab/geometry';
import { indicatorColor } from './model';

// Beaker interior bounds (within the 520×340 stage).
const LEFT = 196;
const RIGHT = 324;
const RIM_Y = 86;
const FLOOR_Y = 286;

// Deterministic bubble lanes so positions don't jitter on slider moves.
const BUBBLES = Array.from({ length: 14 }, (_, i) => ({
  x: LEFT + 12 + ((i * 37) % (RIGHT - LEFT - 24)),
  r: 2 + (i % 3),
  dur: 1.5 + (i % 5) * 0.35,
  delay: (i % 7) * 0.22,
}));

function BeakerStageInner() {
  const sim = useLabStore((s) => s.sim);
  const burnt = useLabStore((s) => s.burnt);

  const ph = sim.extra.ph ?? 7;
  const fill = sim.extra.fill ?? 0.5;
  const heat = sim.meter01;
  const color = indicatorColor(ph);

  // Liquid surface: higher total volume → higher surface (smaller y).
  const surfaceY = 214 - fill * 96;
  const liquidH = FLOOR_Y - surfaceY;
  const activeBubbles = burnt ? 0 : Math.round(heat * BUBBLES.length);
  const steaming = !burnt && (sim.status === 'danger' || sim.status === 'bright');

  return (
    <div className="relative w-full">
      <svg
        viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
        className="w-full h-auto select-none"
        style={{ filter: 'drop-shadow(0 20px 40px rgba(0,0,0,.45))' }}
        role="img"
        aria-label="Beaker with acid and base; liquid color shows pH, bubbles show heat"
      >
        <defs>
          <clipPath id="beaker-interior">
            <path d={`M ${LEFT} ${RIM_Y} L ${LEFT} ${FLOOR_Y} Q ${LEFT} ${FLOOR_Y + 16} ${LEFT + 16} ${FLOOR_Y + 16} L ${RIGHT - 16} ${FLOOR_Y + 16} Q ${RIGHT} ${FLOOR_Y + 16} ${RIGHT} ${FLOOR_Y} L ${RIGHT} ${RIM_Y} Z`} />
          </clipPath>
          <linearGradient id="liquid-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.95" />
            <stop offset="100%" stopColor={color} stopOpacity="0.65" />
          </linearGradient>
        </defs>

        {/* hot plate */}
        <rect x={LEFT - 34} y={FLOOR_Y + 18} width={RIGHT - LEFT + 68} height={14} rx={4} fill="#1b2742" stroke="#2b3c63" strokeWidth={2} />
        <motion.rect
          x={LEFT - 24}
          y={FLOOR_Y + 21}
          width={RIGHT - LEFT + 48}
          height={5}
          rx={2.5}
          fill="#ff6a3a"
          animate={{ opacity: burnt ? 0.25 : 0.25 + heat * 0.7 }}
        />

        {/* steam */}
        <AnimatePresence>
          {(steaming || burnt) &&
            [0, 1, 2].map((i) => (
              <motion.path
                key={i}
                d={`M ${236 + i * 26} ${RIM_Y - 6} q -8 -16 4 -28 q 10 -10 0 -26`}
                fill="none"
                stroke="rgba(255,255,255,0.35)"
                strokeWidth={3}
                strokeLinecap="round"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: [0, 0.5, 0], y: -18 }}
                exit={{ opacity: 0 }}
                transition={{ repeat: Infinity, duration: 2 + i * 0.4, delay: i * 0.5, ease: 'easeOut' }}
              />
            ))}
        </AnimatePresence>

        {/* liquid */}
        <g clipPath="url(#beaker-interior)">
          <motion.rect
            x={LEFT}
            width={RIGHT - LEFT}
            animate={{ y: surfaceY, height: liquidH }}
            transition={{ type: 'spring', stiffness: 120, damping: 20 }}
            fill="url(#liquid-grad)"
          />
          {/* surface shimmer */}
          <motion.ellipse
            cx={(LEFT + RIGHT) / 2}
            rx={(RIGHT - LEFT) / 2}
            ry={5}
            animate={{ cy: surfaceY }}
            transition={{ type: 'spring', stiffness: 120, damping: 20 }}
            fill="rgba(255,255,255,0.18)"
          />
          {/* bubbles */}
          {BUBBLES.slice(0, activeBubbles).map((b, i) => (
            <motion.circle
              key={i}
              cx={b.x}
              r={b.r}
              fill="rgba(255,255,255,0.7)"
              initial={{ cy: FLOOR_Y - 6, opacity: 0 }}
              animate={{ cy: [FLOOR_Y - 6, surfaceY + 8], opacity: [0, 0.85, 0] }}
              transition={{ repeat: Infinity, duration: b.dur, delay: b.delay, ease: 'easeIn' }}
            />
          ))}
        </g>

        {/* boil-over spill */}
        <AnimatePresence>
          {burnt && (
            <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <motion.path
                d={`M ${LEFT + 4} ${RIM_Y} q -18 26 -14 64`}
                stroke={color}
                strokeWidth={8}
                strokeLinecap="round"
                fill="none"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.8 }}
              />
              <motion.path
                d={`M ${RIGHT - 4} ${RIM_Y} q 18 26 14 64`}
                stroke={color}
                strokeWidth={8}
                strokeLinecap="round"
                fill="none"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.8, delay: 0.1 }}
              />
              <ellipse cx={(LEFT + RIGHT) / 2} cy={FLOOR_Y + 40} rx={120} ry={10} fill={color} opacity={0.4} />
            </motion.g>
          )}
        </AnimatePresence>

        {/* beaker glass */}
        <path
          d={`M ${LEFT} ${RIM_Y} L ${LEFT} ${FLOOR_Y} Q ${LEFT} ${FLOOR_Y + 16} ${LEFT + 16} ${FLOOR_Y + 16} L ${RIGHT - 16} ${FLOOR_Y + 16} Q ${RIGHT} ${FLOOR_Y + 16} ${RIGHT} ${FLOOR_Y} L ${RIGHT} ${RIM_Y}`}
        fill="none"
          stroke="rgba(255,255,255,0.5)"
          strokeWidth={3}
          strokeLinejoin="round"
        />
        {/* rim + spout */}
        <path d={`M ${LEFT - 8} ${RIM_Y} L ${RIGHT + 8} ${RIM_Y}`} stroke="rgba(255,255,255,0.65)" strokeWidth={4} strokeLinecap="round" />
        <path d={`M ${RIGHT} ${RIM_Y} q 12 0 14 8`} stroke="rgba(255,255,255,0.65)" strokeWidth={4} fill="none" strokeLinecap="round" />

        {/* graduation ticks */}
        {[0.25, 0.5, 0.75].map((t) => (
          <line
            key={t}
            x1={LEFT + 6}
            x2={LEFT + 20}
            y1={FLOOR_Y - t * (FLOOR_Y - RIM_Y - 20)}
            y2={FLOOR_Y - t * (FLOOR_Y - RIM_Y - 20)}
            stroke="rgba(255,255,255,0.3)"
            strokeWidth={2}
          />
        ))}

        {/* labels */}
        <text x={(LEFT + RIGHT) / 2} y={RIM_Y - 44} textAnchor="middle" className="font-mono" fontSize="13" fill="#cfe0ff">
          pH {ph.toFixed(1)}
        </text>
        <text x={(LEFT + RIGHT) / 2} y={FLOOR_Y + 52} textAnchor="middle" className="font-mono" fontSize="12" fill="#9fb0d0">
          {(sim.secondary).toFixed(0)}°C
        </text>
      </svg>
    </div>
  );
}

export const BeakerStage = memo(BeakerStageInner);
