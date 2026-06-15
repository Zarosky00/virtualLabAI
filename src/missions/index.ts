import type { MissionDef } from './types';
import { physicsMission } from './physics';
import { chemistryMission } from './chemistry';
import { biologyMission } from './biology';

/** Ordered list of playable missions (drives the Welcome path + HUD count). */
export const MISSIONS: MissionDef[] = [
  physicsMission,
  chemistryMission,
  biologyMission,
];

const BY_ID: Record<string, MissionDef> = Object.fromEntries(
  MISSIONS.map((m) => [m.id, m]),
);

export const DEFAULT_MISSION_ID = MISSIONS[0].id;

/** Look up a mission by id, falling back to the first mission. */
export function getMission(id: string): MissionDef {
  return BY_ID[id] ?? MISSIONS[0];
}

export type { MissionDef } from './types';
