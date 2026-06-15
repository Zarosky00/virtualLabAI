import type { SimState } from '../../types';
import { computePhysics, BURNOUT_POWER } from '../../lib/physics';

/** Wraps the existing Ohm's-Law model into the generic SimState shape. */
export function physicsCompute(a: number, b: number): SimState {
  const p = computePhysics(a, b);
  return {
    a: p.voltage,
    b: p.resistance,
    primary: p.current,
    secondary: p.power,
    meter01: Math.min(1, p.power / (BURNOUT_POWER * 1.15)),
    status: p.status,
    extra: {
      voltage: p.voltage,
      resistance: p.resistance,
      current: p.current,
      power: p.power,
      brightness: p.brightness,
      heat: p.heat,
    },
  };
}
