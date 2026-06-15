import type { SimState, SimStatus } from '../../types';
import { clamp, clamp01 } from '../../lib/physics';

/** Titration controls (mL of each reagent). */
export const ACID_MIN = 1;
export const ACID_MAX = 12;
export const BASE_MIN = 1;
export const BASE_MAX = 12;

const ROOM_TEMP = 24; // °C
export const BOIL_TEMP = 95; // °C — the beaker boils over here (the "burnout")
const HEAT_PER_ML = 6.4; // °C released per mL neutralized (exothermic)

/** Temperature → safety band (the danger axis is heat, like power in physics). */
export function chemStatus(temp: number): SimStatus {
  if (temp >= BOIL_TEMP) return 'burnout';
  if (temp >= 80) return 'danger';
  if (temp >= 55) return 'bright';
  return 'safe';
}

/**
 * Acid–base neutralization. Pure model.
 * pH drifts from 7 with the acid/base imbalance; the reaction is exothermic, so
 * the more that neutralizes, the hotter it gets — until it boils over.
 */
export function chemistryCompute(a: number, b: number): SimState {
  const acid = clamp(a, ACID_MIN, ACID_MAX);
  const base = clamp(b, BASE_MIN, BASE_MAX);

  const total = acid + base;
  const excess = base - acid; // + → basic, − → acidic
  const ph = clamp(7 + 6 * (excess / total), 0, 14);

  const neutralized = Math.min(acid, base); // mL that actually reacts
  const temp = ROOM_TEMP + neutralized * HEAT_PER_ML;

  const status = chemStatus(temp);
  const meter01 = clamp01((temp - ROOM_TEMP) / ((BOIL_TEMP - ROOM_TEMP) * 1.15));

  return {
    a: acid,
    b: base,
    primary: ph,
    secondary: temp,
    meter01,
    status,
    extra: {
      ph,
      temp,
      neutralized,
      excess,
      total,
      fill: clamp01(total / (ACID_MAX + BASE_MAX)),
    },
  };
}

/** Universal-indicator color for a given pH (red → green → violet). */
const STOPS: Array<[number, [number, number, number]]> = [
  [0, [255, 77, 77]],
  [3, [255, 140, 60]],
  [5, [255, 226, 75]],
  [7, [61, 255, 162]],
  [9, [79, 140, 255]],
  [11, [110, 90, 255]],
  [14, [176, 124, 255]],
];

export function indicatorColor(ph: number): string {
  const p = clamp(ph, 0, 14);
  for (let i = 1; i < STOPS.length; i++) {
    const [p1, c1] = STOPS[i - 1];
    const [p2, c2] = STOPS[i];
    if (p <= p2) {
      const t = (p - p1) / (p2 - p1);
      const c = c1.map((v, k) => Math.round(v + (c2[k] - v) * t));
      return `rgb(${c[0]}, ${c[1]}, ${c[2]})`;
    }
  }
  return 'rgb(176, 124, 255)';
}
