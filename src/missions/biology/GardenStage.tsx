import { memo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLabStore } from '../../store/labStore';
import { VIEW_W, VIEW_H } from '../../lab/geometry';
import { foliageColor } from './model';

const GROUND_Y = 270;
const BASE_X = 268;
const SUN = { x: 432, y: 74 };

// Deterministic falling-water lanes.
const DROPS = Array.from({ length: 8 }, (_, i) => ({
  x: 150 + i * 22,
  dur: 1.1 + (i % 4) * 0.25,
  delay: (i % 6) * 0.2,
}));

function GardenStageInner() {
  const sim = useLabStore((s) => s.sim);
  const burnt = useLabStore((s) => s.burnt);

  const growth = sim.extra.growth ?? 0;
  const health = sim.extra.health ?? 1;
  const light = sim.extra.light ?? 0.5; // 0..1
  const water = sim.extra.water ?? 0.5;
  const drown = sim.extra.drown ?? 0;
  const scorch = sim.extra.scorch ?? 0;

  const leafColor = foliageColor(burnt ? Math.min(health, 0.2) : health);
  const stemH = 36 + growth * 150;
  const topY = GROUND_Y - stemH;
  const leafCount = Math.max(1, Math.round(growth * 5) + 1);
  const blooming = !burnt && growth > 0.6 && health > 0.7;

  // Wilt: droop the whole plant when failing (scorched or drowned).
  const droop = burnt ? (drown > scorch ? 16 : -10) : 0;

  // Sun intensity from light; reddens when scorching.
  const rayLen = 10 + light * 18;
  const sunColor = scorch > 0.4 ? '#ff7a3a' : '#ffc24b';
  const sunR = 24 + scorch * 8;

  const drops = burnt ? 0 : Math.round(water * DROPS.length);
  const soil = `rgb(${Math.round(74 - water * 30)}, ${Math.round(54 - water * 18)}, ${Math.round(36 - water * 10)})`;

  return (
    <div className="relative w-full">
      <svg
        viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
        className="w-full h-auto select-none"
        style={{ filter: 'drop-shadow(0 20px 40px rgba(0,0,0,.45))' }}
        role="img"
        aria-label="A plant in soil with sun and water; it grows with balanced light and water"
      >
        {/* sun + rays */}
        <g>
          {Array.from({ length: 10 }, (_, i) => {
            const ang = (i / 10) * Math.PI * 2;
            return (
              <motion.line
                key={i}
                x1={SUN.x + Math.cos(ang) * (sunR + 5)}
                y1={SUN.y + Math.sin(ang) * (sunR + 5)}
                x2={SUN.x + Math.cos(ang) * (sunR + 5 + rayLen)}
                y2={SUN.y + Math.sin(ang) * (sunR + 5 + rayLen)}
                stroke={sunColor}
                strokeWidth={3}
                strokeLinecap="round"
                animate={{ opacity: [0.35, 0.7 * light + 0.2, 0.35] }}
                transition={{ repeat: Infinity, duration: 2.4, delay: i * 0.08 }}
              />
            );
          })}
          <circle cx={SUN.x} cy={SUN.y} r={sunR} fill={sunColor} opacity={0.9} style={{ filter: 'blur(0.4px)' }} />
          <circle cx={SUN.x} cy={SUN.y} r={sunR} fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth={1.5} />
        </g>

        {/* falling water */}
        {DROPS.slice(0, drops).map((d, i) => (
          <motion.path
            key={i}
            d="M 0 0 q 3 5 0 9 q -3 -4 0 -9 Z"
            fill="#4f9cff"
            opacity={0.8}
            initial={{ x: d.x, y: 60 }}
            animate={{ y: [60, GROUND_Y - 14], opacity: [0, 0.85, 0] }}
            transition={{ repeat: Infinity, duration: d.dur, delay: d.delay, ease: 'easeIn' }}
          />
        ))}

        {/* ground + soil */}
        <rect x={0} y={GROUND_Y} width={VIEW_W} height={VIEW_H - GROUND_Y} fill={soil} />
        <ellipse cx={BASE_X} cy={GROUND_Y} rx={86} ry={16} fill="rgba(0,0,0,0.25)" />

        {/* drown puddle */}
        <AnimatePresence>
          {drown > 0.4 && (
            <motion.ellipse
              cx={BASE_X}
              cy={GROUND_Y + 8}
              initial={{ opacity: 0, rx: 0 }}
              animate={{ opacity: 0.55, rx: 40 + drown * 50 }}
              exit={{ opacity: 0 }}
              ry={9}
              fill="#3a72c8"
            />
          )}
        </AnimatePresence>

        {/* the plant */}
        <motion.g
          style={{ transformOrigin: `${BASE_X}px ${GROUND_Y}px` }}
          animate={{ rotate: droop }}
          transition={{ type: 'spring', stiffness: 80, damping: 14 }}
        >
          {/* stem */}
          <motion.path
            d={`M ${BASE_X} ${GROUND_Y} C ${BASE_X - 6} ${GROUND_Y - stemH * 0.5}, ${BASE_X + 6} ${GROUND_Y - stemH * 0.8}, ${BASE_X} ${topY}`}
            fill="none"
            stroke={foliageColor(burnt ? Math.min(health, 0.3) : Math.max(health, 0.55))}
            strokeWidth={6}
            strokeLinecap="round"
            initial={false}
            animate={{ d: `M ${BASE_X} ${GROUND_Y} C ${BASE_X - 6} ${GROUND_Y - stemH * 0.5}, ${BASE_X + 6} ${GROUND_Y - stemH * 0.8}, ${BASE_X} ${topY}` }}
            transition={{ type: 'spring', stiffness: 90, damping: 16 }}
          />

          {/* leaves */}
          {Array.from({ length: leafCount }, (_, i) => {
            const t = (i + 1) / (leafCount + 1);
            const ly = GROUND_Y - stemH * t;
            const side = i % 2 === 0 ? 1 : -1;
            const wilt = burnt ? 18 * side : 0;
            return (
              <motion.ellipse
                key={i}
                cx={BASE_X + side * 20}
                cy={ly}
                rx={20}
                ry={9}
                fill={leafColor}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1, rotate: side * -22 + wilt }}
                transition={{ type: 'spring', stiffness: 200, damping: 18, delay: i * 0.05 }}
                style={{ transformOrigin: `${BASE_X}px ${ly}px` }}
              />
            );
          })}

          {/* flower */}
          <AnimatePresence>
            {blooming && (
              <motion.g initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0, opacity: 0 }}>
                {Array.from({ length: 6 }, (_, i) => {
                  const ang = (i / 6) * Math.PI * 2;
                  return (
                    <ellipse
                      key={i}
                      cx={BASE_X + Math.cos(ang) * 11}
                      cy={topY + Math.sin(ang) * 11}
                      rx={8}
                      ry={5}
                      fill="#ff8ad1"
                      style={{ transformOrigin: `${BASE_X}px ${topY}px`, transform: `rotate(${(i / 6) * 360}deg)` }}
                    />
                  );
                })}
                <circle cx={BASE_X} cy={topY} r={7} fill="#ffe24b" />
              </motion.g>
            )}
          </AnimatePresence>

          {/* sprout cap when tiny */}
          {!blooming && (
            <circle cx={BASE_X} cy={topY} r={5} fill={leafColor} />
          )}
        </motion.g>

        {/* labels */}
        <text x={BASE_X} y={GROUND_Y + 44} textAnchor="middle" className="font-mono" fontSize="12" fill="#9fb0d0">
          {(sim.primary).toFixed(1)} g/day · {Math.round(sim.secondary)}% health
        </text>
      </svg>
    </div>
  );
}

export const GardenStage = memo(GardenStageInner);
