import { create } from 'zustand';
import type { SimState } from '../types';
import type { MissionDef } from '../missions/types';
import { physicsCompute } from '../missions/physics/model';

interface LabStore {
  /** Active mission's pure model + its default slider positions. */
  missionId: string;
  compute: (a: number, b: number) => SimState;
  defaults: { a: number; b: number };

  a: number;
  b: number;
  sim: SimState;
  burnt: boolean; // latched: stays failed until reset/replaceUnit

  /** Swap in a mission's model and jump to its safe defaults. */
  loadMission: (def: MissionDef) => void;
  setA: (v: number) => void;
  setB: (v: number) => void;
  reset: () => void;
  replaceUnit: () => void;
}

function derive(
  compute: (a: number, b: number) => SimState,
  a: number,
  b: number,
  prevBurnt: boolean,
) {
  const sim = compute(a, b);
  // Failure latches until the apparatus is reset.
  const burnt = prevBurnt || sim.status === 'burnout';
  return { a, b, sim, burnt };
}

// Initial state = physics defaults, so the app boots ready without an explicit load.
const INIT_ID = 'mission-1';
const INIT_DEFAULTS = { a: 6, b: 6 };

export const useLabStore = create<LabStore>((set, get) => ({
  missionId: INIT_ID,
  compute: physicsCompute,
  defaults: INIT_DEFAULTS,
  ...derive(physicsCompute, INIT_DEFAULTS.a, INIT_DEFAULTS.b, false),

  loadMission: (def) =>
    set({
      missionId: def.id,
      compute: def.compute,
      defaults: def.defaults,
      ...derive(def.compute, def.defaults.a, def.defaults.b, false),
    }),
  setA: (v) => {
    const { compute, b, burnt } = get();
    set(derive(compute, v, b, burnt));
  },
  setB: (v) => {
    const { compute, a, burnt } = get();
    set(derive(compute, a, v, burnt));
  },
  reset: () => {
    const { compute, defaults } = get();
    set(derive(compute, defaults.a, defaults.b, false));
  },
  // Fresh apparatus + return to safe defaults so it doesn't instantly fail again.
  replaceUnit: () => {
    const { compute, defaults } = get();
    set(derive(compute, defaults.a, defaults.b, false));
  },
}));
