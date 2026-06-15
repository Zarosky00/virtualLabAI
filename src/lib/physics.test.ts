import { describe, it, expect } from 'vitest';
import {
  computePhysics,
  safetyStatus,
  displayGlow,
  particleCount,
  RATED_POWER,
  BURNOUT_POWER,
} from './physics';

describe('computePhysics — Ohm\'s Law', () => {
  it('V=12, R=1 → I=12A, burnout', () => {
    const s = computePhysics(12, 1);
    expect(s.current).toBeCloseTo(12, 5);
    expect(s.power).toBeCloseTo(144, 5);
    expect(s.status).toBe('burnout');
  });

  it('V=6, R=6 → I=1A, power=6W → safe (well under rated)', () => {
    const s = computePhysics(6, 6);
    expect(s.current).toBeCloseTo(1, 5);
    expect(s.power).toBeCloseTo(6, 5);
    expect(s.status).toBe('safe');
  });

  it('V=6, R=12 → I=0.5A, power=3W → safe', () => {
    const s = computePhysics(6, 12);
    expect(s.current).toBeCloseTo(0.5, 5);
    expect(s.power).toBeCloseTo(3, 5);
    expect(s.status).toBe('safe');
  });

  it('V=4, R=20 → dim/safe glow', () => {
    const s = computePhysics(4, 20);
    expect(s.current).toBeCloseTo(0.2, 5);
    expect(s.power).toBeCloseTo(0.8, 5);
    expect(s.status).toBe('safe');
    expect(s.brightness).toBeLessThan(0.5);
  });

  it('V=12, R=20 → I=0.6A, P=7.2W → safe (now has headroom)', () => {
    const s = computePhysics(12, 20);
    expect(s.current).toBeCloseTo(0.6, 5);
    expect(s.power).toBeCloseTo(7.2, 5);
    expect(s.status).toBe('safe');
  });
});

describe('safetyStatus bands', () => {
  it('classifies the four bands by power', () => {
    expect(safetyStatus(0.5 * RATED_POWER)).toBe('safe');
    expect(safetyStatus(0.6 * RATED_POWER)).toBe('bright');
    expect(safetyStatus(RATED_POWER)).toBe('danger');
    expect(safetyStatus(BURNOUT_POWER)).toBe('burnout');
    expect(safetyStatus(BURNOUT_POWER + 1)).toBe('burnout');
  });
});

describe('clamping inputs', () => {
  it('clamps out-of-range voltage/resistance', () => {
    const s = computePhysics(999, 0);
    expect(s.voltage).toBe(12);
    expect(s.resistance).toBe(1);
  });
});

describe('perceptual mappings', () => {
  it('displayGlow is monotonic and lifts low brightness', () => {
    expect(displayGlow(0)).toBe(0);
    expect(displayGlow(1)).toBeCloseTo(1, 5);
    expect(displayGlow(0.1)).toBeGreaterThan(0.1); // gamma lift
  });

  it('particleCount grows with current and is bounded', () => {
    expect(particleCount(0)).toBeGreaterThanOrEqual(4);
    expect(particleCount(12)).toBeLessThanOrEqual(24);
    expect(particleCount(6)).toBeGreaterThan(particleCount(1));
  });
});
