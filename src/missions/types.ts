import type { ReactNode, ComponentType, LazyExoticComponent } from 'react';
import type { QuizQuestion, QuizTag, SimState, SimStatus } from '../types';

/** One slider control (maps to either `a` or `b` of the sim state). */
export interface ControlDef {
  label: string;
  unit: string;
  min: number;
  max: number;
  step: number;
}

/** The two-line readout shown for a derived quantity. */
export interface ReadoutDef {
  label: string;
  unit: string;
  decimals: number;
}

/** Prediction-challenge content. */
export interface PredictionDef {
  question: string;
  options: string[];
  correct: number;
  explainRight: ReactNode;
  explainWrong: ReactNode;
}

/** AI-mentor hooks: how to prompt Gemini and how to fall back offline. */
export interface MentorDef {
  /** Appended to the base system prompt — a subject-specific closing nudge. */
  systemNudge: string;
  /** One-line factual context (the live numbers) handed to the model. */
  buildContext: (s: SimState) => string;
  /** Deterministic, hand-authored explanation used when Gemini is unavailable. */
  fallback: (s: SimState) => string;
}

/** Report-screen copy. */
export interface ReportDef {
  learned: string[];
  /** Revision tip for a weak quiz tag. */
  reviseFor: (tag: QuizTag) => string;
  /** Shown when the student aced it. */
  masteredTip: string;
  nextMissionLabel: string;
}

/** Everything a single mission needs to drive the shared 7-step flow. */
export interface MissionDef {
  id: string;
  index: number;
  /** Eyebrow label, e.g. "Physics · Ohm's Law". */
  subject: string;
  title: string;
  emoji: string;
  /** Accent color (CSS color string) for subject-flavored chrome. */
  accent: string;

  /** Volt's spoken intro on the brief screen. */
  briefText: string;
  info: { goal: string; concept: string; realWorld: string };

  /** [control A, control B] — drive sim.a and sim.b. */
  controls: [ControlDef, ControlDef];
  defaults: { a: number; b: number };
  /** Pure model: side-effect free, returns the full sim state. */
  compute: (a: number, b: number) => SimState;

  /** Live formula line rendered in the lab. */
  formula: (s: SimState) => ReactNode;
  primaryReadout: ReadoutDef;
  secondaryReadout: ReadoutDef;

  /** Safety-meter labels per band + a trailing readout string. */
  meter: {
    title: string;
    labels: Record<SimStatus, string>;
    readout: (s: SimState) => string;
  };

  /** Lab visualization — reads the active lab store. */
  Stage: ComponentType;
  /** Lazy-loaded chart (recharts). */
  Graph: LazyExoticComponent<ComponentType<{ state: SimState }>>;
  /** Latched-failure banner copy + reset-button label. */
  failure: { message: string; action: string };

  prediction: PredictionDef;
  quiz: QuizQuestion[];
  tagLabel: Record<QuizTag, string>;
  mentor: MentorDef;
  report: ReportDef;
}
