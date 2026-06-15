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
import { VOLTAGE_MAX } from '../../lib/physics';
import type { SimState } from '../../types';

/** I–V line for the current resistance, with the live operating point marked. */
export default function IVGraph({ state }: { state: SimState }) {
  const voltage = state.a;
  const resistance = state.b;
  const current = state.primary;

  const data = useMemo(() => {
    const pts = [];
    for (let v = 0; v <= VOLTAGE_MAX; v += 1) {
      pts.push({ v, i: v / resistance });
    }
    return pts;
  }, [resistance]);

  return (
    <div className="h-28 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 6, right: 8, bottom: 0, left: -18 }}>
          <CartesianGrid stroke="rgba(255,255,255,0.06)" />
          <XAxis
            dataKey="v"
            tick={{ fill: '#9fb0d0', fontSize: 10 }}
            stroke="rgba(255,255,255,0.15)"
          />
          <YAxis tick={{ fill: '#9fb0d0', fontSize: 10 }} stroke="rgba(255,255,255,0.15)" />
          <Line
            type="monotone"
            dataKey="i"
            stroke="var(--neon-cyan)"
            strokeWidth={2}
            dot={false}
            isAnimationActive={false}
          />
          <ReferenceDot x={voltage} y={current} r={5} fill="var(--neon-amber)" stroke="#fff" strokeWidth={1.5} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
