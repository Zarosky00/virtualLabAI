import { WIRE_PATH } from './geometry';

interface Props {
  energized: number; // 0..1 glow intensity ∝ current
}

/** The conductor loop. A dim base path + a brighter energized overlay. */
export function Wire({ energized }: Props) {
  return (
    <g>
      <path d={WIRE_PATH} fill="none" stroke="#1b2742" strokeWidth={10} strokeLinejoin="round" />
      <path
        d={WIRE_PATH}
        fill="none"
        stroke="var(--neon-blue)"
        strokeWidth={4}
        strokeLinejoin="round"
        style={{
          opacity: 0.25 + energized * 0.6,
          filter: `drop-shadow(0 0 ${4 + energized * 8}px rgba(79,124,255,${0.4 + energized * 0.5}))`,
        }}
      />
    </g>
  );
}
