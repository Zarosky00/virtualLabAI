import type { PhysicsState, SafetyStatus } from '../types';

/** Bulb model constants (single-loop circuit; bulb resistance folded into R). */
export const RATED_POWER = 18; // W — comfortable operating power
export const BURNOUT_POWER = 30; // W — filament fails at/above this

export const VOLTAGE_MIN = 1;
export const VOLTAGE_MAX = 12;
export const RESISTANCE_MIN = 1;
export const RESISTANCE_MAX = 20;

export const clamp = (v: number, lo: number, hi: number): number =>
  Math.min(hi, Math.max(lo, v));

export const clamp01 = (v: number): number => clamp(v, 0, 1);

/** Classify safety band from instantaneous power. */
export function safetyStatus(power: number): SafetyStatus {
  if (power >= BURNOUT_POWER) return 'burnout';
  if (power >= RATED_POWER) return 'danger';
  if (power >= 0.6 * RATED_POWER) return 'bright';
  return 'safe';
}

/**
 * Pure physics model. Side-effect free — the heart of the app.
 * I = V / R, P = V·I. Brightness/heat are normalized perceptual mappings.
 */
export function computePhysics(voltage: number, resistance: number): PhysicsState {
  const v = clamp(voltage, VOLTAGE_MIN, VOLTAGE_MAX);
  const r = clamp(resistance, RESISTANCE_MIN, RESISTANCE_MAX);

  const current = v / r; // I = V / R (A)
  const power = current * v; // P = V·I = I²R (W)
  const brightness = clamp01(power / RATED_POWER);
  const heat = clamp01(power / BURNOUT_POWER);
  const status = safetyStatus(power);

  return { voltage: v, resistance: r, current, power, brightness, heat, status };
}

/** Perceptual glow: gentle gamma so low currents still produce a faint glow. */
export function displayGlow(brightness: number): number {
  return Math.pow(clamp01(brightness), 0.6);
}

/** Particle speed factor (0..1) proportional to current, clamped. */
export function particleSpeed(current: number): number {
  return clamp01(current / VOLTAGE_MAX); // max current ≈ 12A at V=12,R=1
}

/** Particle density (count) proportional to current. */
export function particleCount(current: number, max = 24): number {
  return Math.round(clamp(4 + (current / VOLTAGE_MAX) * (max - 4), 4, max));
}
