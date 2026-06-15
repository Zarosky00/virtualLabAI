export type SafetyStatus = 'safe' | 'bright' | 'danger' | 'burnout';

export interface PhysicsState {
  voltage: number;
  resistance: number;
  current: number;
  power: number;
  brightness: number;
  heat: number;
  status: SafetyStatus;
}

/** Four safety/quality bands, shared across every mission's meter. */
export type SimStatus = SafetyStatus;

/**
 * Mission-agnostic simulation state. Every mission's `compute(a, b)` produces this
 * shape so the shared screens (lab, mentor, meter) can render any subject.
 * - `a`/`b` are the two slider controls.
 * - `primary` is the headline "goal" metric (current / pH / growth).
 * - `secondary` is the supporting readout (power / temperature / health).
 * - `meter01` is the 0..1 safety-meter needle position.
 * - `extra` carries mission-specific numbers the visualization needs.
 */
export interface SimState {
  a: number;
  b: number;
  primary: number;
  secondary: number;
  meter01: number;
  status: SimStatus;
  extra: Record<string, number>;
}

export type QuizTag = 'concept' | 'numeric' | 'application';

export interface QuizQuestion {
  q: string;
  options: string[];
  answer: number;
  tag: QuizTag;
}

export interface MissionReport {
  missionId: string;
  score: number; // quiz correct count
  total: number;
  xpEarned: number;
  learned: string[];
  weakAreas: string[];
  reviseSuggestions: string[];
  completedAtISO: string;
}

export interface Progress {
  xp: number;
  streak: number;
  lastActiveISO: string;
  completedMissions: string[];
  lastReport?: MissionReport;
  /** Whether Volt reads text aloud (TTS). Persisted across sessions. */
  voiceEnabled: boolean;
}

export type View =
  | 'welcome'
  | 'brief'
  | 'lab'
  | 'prediction'
  | 'mentor'
  | 'quiz'
  | 'report';
