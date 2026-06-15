import { RESISTOR } from './geometry';

interface Props {
  heat: number; // 0..1 — reddens with power
}

/** Zig-zag resistor on the top edge; reddens as it heats. */
export function Resistor({ heat }: Props) {
  const { x, y } = RESISTOR;
  const w = 88;
  const left = x - w / 2;
  // zig-zag path
  const zig = `M ${left} ${y} l 10 -10 l 12 20 l 12 -20 l 12 20 l 12 -20 l 12 20 l 10 -10`;
  const red = Math.round(heat * 255);
  return (
    <g>
      {/* lead segments */}
      <line x1={left - 8} y1={y} x2={left} y2={y} stroke="#1b2742" strokeWidth={8} />
      <line x1={left + w} y1={y} x2={left + w + 8} y2={y} stroke="#1b2742" strokeWidth={8} />
      <path
        d={zig}
        fill="none"
        stroke={`rgb(${180 + Math.round(heat * 75)}, ${180 - Math.round(heat * 120)}, ${120 - Math.round(heat * 110)})`}
        strokeWidth={4}
        strokeLinejoin="round"
        strokeLinecap="round"
        style={{ filter: heat > 0.5 ? `drop-shadow(0 0 ${heat * 8}px rgba(${red},80,40,.8))` : 'none' }}
      />
      <text x={x} y={y - 18} textAnchor="middle" fontSize="11" fill="#9fb0d0" className="font-mono">
        R
      </text>
    </g>
  );
}
