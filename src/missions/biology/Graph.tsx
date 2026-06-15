import { useMemo } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  ReferenceDot,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import type { SimState } from '../../types';
import { LIGHT_MAX, WATER_MAX } from './model';

/** Growth-rate response to sunlight, at the current water level. */
export default function GrowthGraph({ state }: { state: SimState }) {
  const light = state.a;
  const water = state.b;
  const growthRate = state.primary;

  const data = useMemo(() => {
    const w = water / WATER_MAX;
    const pts = [];
    for (let lv = 0; lv <= LIGHT_MAX; lv += 1) {
      const l = lv / LIGHT_MAX;
      const base = Math.min(l, w);
      const scorch = Math.max(0, Math.min(1, (l - 0.75) / 0.25));
      const drown = Math.max(0, Math.min(1, (w - 0.75) / 0.25));
      const stress = Math.max(scorch, drown);
      const g = Math.max(0, Math.min(1, base * (1 - 0.6 * stress))) * 10;
      pts.push({ light: lv, growth: g });
    }
    return pts;
  }, [water]);

  return (
    <div className="h-28 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 6, right: 8, bottom: 0, left: -18 }}>
          <CartesianGrid stroke="rgba(255,255,255,0.06)" />
          <XAxis dataKey="light" tick={{ fill: '#9fb0d0', fontSize: 10 }} stroke="rgba(255,255,255,0.15)" />
          <YAxis domain={[0, 10]} tick={{ fill: '#9fb0d0', fontSize: 10 }} stroke="rgba(255,255,255,0.15)" />
          <Line type="monotone" dataKey="growth" stroke="var(--neon-green)" strokeWidth={2} dot={false} isAnimationActive={false} />
          <ReferenceDot x={light} y={growthRate} r={5} fill="var(--neon-amber)" stroke="#fff" strokeWidth={1.5} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
