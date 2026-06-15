import type { SimState, SimStatus } from '../../types';
import { clamp, clamp01 } from '../../lib/physics';

/** Ecosystem controls. */
export const LIGHT_MIN = 1;
export const LIGHT_MAX = 12;
export const WATER_MIN = 1;
export const WATER_MAX = 12;

/** Plant stress → health band (the danger axis: too much light/water wilts it). */
export function bioStatus(stress: number): SimStatus {
  if (stress >= 0.85) return 'burnout';
  if (stress >= 0.5) return 'danger';
  if (stress >= 0.25) return 'bright';
  return 'safe';
}

/**
 * Photosynthesis / plant growth. Pure model.
 * Growth follows Liebig's law of the minimum (limited by the scarcer of light
 * and water), while an excess of either stresses the plant — too much light
 * scorches, too much water drowns — until it wilts.
 */
export function biologyCompute(a: number, b: number): SimState {
  const light = clamp(a, LIGHT_MIN, LIGHT_MAX);
  const water = clamp(b, WATER_MIN, WATER_MAX);

  const l = light / LIGHT_MAX; // 0..1
  const w = water / WATER_MAX;

  const growthBase = Math.min(l, w); // the scarcer resource caps growth
  const scorch = clamp01((l - 0.75) / 0.25); // ramps up above ~9 units of light
  const drown = clamp01((w - 0.75) / 0.25); // ramps up above ~9 units of water
  const stress = clamp01(Math.max(scorch, drown));

  const growth = clamp01(growthBase * (1 - 0.6 * stress)); // 0..1
  const health = clamp01(1 - stress); // 0..1
  const growthRate = growth * 10; // g/day

  const status = bioStatus(stress);
  const meter01 = clamp01(stress / 0.95);

  return {
    a: light,
    b: water,
    primary: growthRate,
    secondary: health * 100,
    meter01,
    status,
    extra: { growth, health, stress, light: l, water: w, scorch, drown },
  };
}

/** Foliage color from health (vivid green → amber → brown). */
export function foliageColor(health: number): string {
  const h = clamp01(health);
  const green: [number, number, number] = [61, 255, 162];
  const amber: [number, number, number] = [255, 194, 75];
  const brown: [number, number, number] = [120, 78, 40];
  const [c1, c2, t] =
    h > 0.5
      ? [amber, green, (h - 0.5) / 0.5]
      : [brown, amber, h / 0.5];
  const c = c1.map((v, k) => Math.round(v + (c2[k] - v) * t));
  return `rgb(${c[0]}, ${c[1]}, ${c[2]})`;
}
