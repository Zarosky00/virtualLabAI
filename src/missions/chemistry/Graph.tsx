import { useMemo } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  ReferenceDot,
  ReferenceLine,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import type { SimState } from '../../types';
import { BASE_MAX } from './model';

/** Titration curve: pH as base is added, for the current acid amount. */
export default function TitrationGraph({ state }: { state: SimState }) {
  const acid = state.a;
  const base = state.b;
  const ph = state.primary;

  const data = useMemo(() => {
    const pts = [];
    for (let v = 0; v <= BASE_MAX; v += 0.5) {
      const total = acid + v || 1;
      const p = Math.max(0, Math.min(14, 7 + 6 * ((v - acid) / total)));
      pts.push({ base: v, ph: p });
    }
    return pts;
  }, [acid]);

  return (
    <div className="h-28 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 6, right: 8, bottom: 0, left: -18 }}>
          <CartesianGrid stroke="rgba(255,255,255,0.06)" />
          <XAxis dataKey="base" tick={{ fill: '#9fb0d0', fontSize: 10 }} stroke="rgba(255,255,255,0.15)" />
          <YAxis domain={[0, 14]} ticks={[0, 7, 14]} tick={{ fill: '#9fb0d0', fontSize: 10 }} stroke="rgba(255,255,255,0.15)" />
          <ReferenceLine y={7} stroke="rgba(61,255,162,0.4)" strokeDasharray="3 3" />
          <Line type="monotone" dataKey="ph" stroke="var(--neon-cyan)" strokeWidth={2} dot={false} isAnimationActive={false} />
          <ReferenceDot x={base} y={ph} r={5} fill="var(--neon-amber)" stroke="#fff" strokeWidth={1.5} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
