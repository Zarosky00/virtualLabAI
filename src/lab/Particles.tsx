import { useMemo } from 'react';
import { WIRE_PATH } from './geometry';
import { particleCount, particleSpeed } from '../lib/physics';

interface Props {
  current: number;
  active: boolean; // false on burnout → flow stops
}

const prefersReduced =
  typeof window !== 'undefined' &&
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/**
 * Electron flow. SVG circles ride the wire path via SMIL <animateMotion> with
 * an mpath reference — coordinates align with the wire automatically and the
 * browser animates them off the React thread (no JS per frame).
 * Speed ∝ current (shorter dur), density ∝ current (more circles).
 */
export function Particles({ current, active }: Props) {
  const maxParticles = prefersReduced ? 8 : 24;
  const count = active ? particleCount(current, maxParticles) : 0;
  const speed = particleSpeed(current); // 0..1
  // Map speed to a loop duration: fast current → short duration.
  const dur = useMemo(() => 6 - speed * 5, [speed]); // 6s (slow) → 1s (fast)

  const dots = useMemo(
    () => Array.from({ length: count }, (_, i) => i),
    [count],
  );

  if (count === 0) return null;

  return (
    <g>
      <path id="wire-track" d={WIRE_PATH} fill="none" stroke="none" />
      {dots.map((i) => (
        <circle key={i} r={3.2} fill="#bff8ff" style={{ filter: 'drop-shadow(0 0 4px var(--neon-cyan))' }}>
          <animateMotion
            dur={`${dur}s`}
            repeatCount="indefinite"
            begin={`-${((i / count) * dur).toFixed(3)}s`}
            keyPoints="0;1"
            keyTimes="0;1"
            calcMode="linear"
            rotate="auto"
          >
            <mpath href="#wire-track" />
          </animateMotion>
        </circle>
      ))}
    </g>
  );
}
