import { BATTERY } from './geometry';

interface Props {
  voltage: number;
}

/** Battery straddling the left edge of the loop, with +/- terminals. */
export function Battery({ voltage }: Props) {
  const { x, y } = BATTERY;
  return (
    <g>
      {/* body */}
      <rect x={x - 16} y={y - 34} width={32} height={68} rx={6} fill="#0e1830" stroke="#2b3c63" strokeWidth={2} />
      <rect x={x - 16} y={y - 34} width={32} height={20} rx={6} fill="#22324f" />
      {/* terminal plates on the wire */}
      <rect x={x - 22} y={y - 30} width={8} height={3} fill="#cfe0ff" />
      <rect x={x - 22} y={y + 27} width={8} height={3} fill="#cfe0ff" />
      {/* + / - */}
      <text x={x} y={y - 18} textAnchor="middle" fontSize="14" fill="var(--neon-amber)" fontWeight="700">
        +
      </text>
      <text x={x} y={y + 30} textAnchor="middle" fontSize="16" fill="var(--neon-cyan)" fontWeight="700">
        −
      </text>
      {/* label */}
      <text x={x} y={y + 6} textAnchor="middle" fontSize="11" fill="#cfe0ff" className="font-mono">
        {voltage.toFixed(0)}V
      </text>
    </g>
  );
}
