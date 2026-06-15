import { lazy, createElement as h } from 'react';
import type { MissionDef } from '../types';
import type { QuizQuestion } from '../../types';
import {
  VOLTAGE_MIN,
  VOLTAGE_MAX,
  RESISTANCE_MIN,
  RESISTANCE_MAX,
} from '../../lib/physics';
import { physicsCompute } from './model';
import { CircuitStage } from './Stage';

const quiz: QuizQuestion[] = [
  {
    q: 'If voltage increases and resistance stays the same, current…',
    options: ['Increases', 'Decreases', 'Stays the same'],
    answer: 0,
    tag: 'concept',
  },
  {
    q: 'V = 6 V, R = 12 Ω. What is the current?',
    options: ['0.5 A', '2 A', '72 A'],
    answer: 0,
    tag: 'numeric',
  },
  {
    q: 'Which setting keeps the bulb safest?',
    options: ['High V, low R', 'Low V, high R', 'Max V, min R'],
    answer: 1,
    tag: 'application',
  },
  {
    q: "Ohm's Law is written as…",
    options: ['I = V · R', 'I = V / R', 'I = R / V'],
    answer: 1,
    tag: 'concept',
  },
  {
    q: 'More resistance (same voltage) means the bulb gets…',
    options: ['Brighter', 'Dimmer', 'Hotter'],
    answer: 1,
    tag: 'concept',
  },
];

const BRIEF =
  "Hey, I'm Volt! Let's light this bulb without turning it into toast. Nudge the voltage and resistance, keep it in the safe zone, and try not to start any fires. Ready?";

export const physicsMission: MissionDef = {
  id: 'mission-1',
  index: 1,
  subject: "Physics · Ohm's Law",
  title: 'Make the Bulb Glow Safely',
  emoji: '💡',
  accent: '#22e3ff',

  briefText: BRIEF,
  info: {
    goal: 'Light the bulb without burning it out',
    concept: "Ohm's Law — I = V / R",
    realWorld: 'Every device that draws current',
  },

  controls: [
    { label: 'Voltage', unit: 'V', min: VOLTAGE_MIN, max: VOLTAGE_MAX, step: 0.5 },
    { label: 'Resistance', unit: 'Ω', min: RESISTANCE_MIN, max: RESISTANCE_MAX, step: 0.5 },
  ],
  defaults: { a: 6, b: 6 },
  compute: physicsCompute,

  formula: (s) =>
    h(
      'span',
      null,
      h('span', { className: 'text-text1' }, 'I = V / R = '),
      h('span', { className: 'text-cyan' }, s.a.toFixed(1)),
      h('span', { className: 'text-text1' }, ' / '),
      h('span', { className: 'text-cyan' }, s.b.toFixed(1)),
      h('span', { className: 'text-text1' }, ' = '),
      h('span', { className: 'text-ngreen font-bold' }, s.primary.toFixed(2)),
      h('span', { className: 'text-text1' }, ' A'),
    ),
  primaryReadout: { label: 'Current', unit: 'A', decimals: 2 },
  secondaryReadout: { label: 'Power', unit: 'W', decimals: 1 },

  meter: {
    title: 'Safety',
    labels: {
      safe: 'Safe',
      bright: 'Bright',
      danger: 'Too much current!',
      burnout: '💥 Burnout',
    },
    readout: (s) =>
      `P = ${s.secondary.toFixed(1)} W` +
      (s.status === 'danger' ? ' — near the limit' : s.status === 'burnout' ? ' — exceeded burnout!' : ''),
  },

  Stage: CircuitStage,
  Graph: lazy(() => import('./Graph')),
  failure: { message: '💥 The bulb burned out — too much power!', action: 'Replace bulb' },

  prediction: {
    question: 'What happens if resistance increases?',
    options: ['Current increases', 'Current decreases', 'Current stays the same'],
    correct: 1,
    explainRight:
      'Exactly — higher resistance throttles the current. With V fixed, I = V / R falls as R rises.',
    explainWrong: h(
      'span',
      null,
      'Not quite. Higher resistance ',
      h('strong', null, 'reduces'),
      ' current (I = V / R). Crank the resistance slider in the lab and watch the current drop — see it yourself!',
    ),
  },

  quiz,
  tagLabel: {
    concept: "Ohm's Law concepts",
    numeric: 'numeric calculation',
    application: 'applying it safely',
  },

  mentor: {
    systemNudge: "End with a snappy Ohm's Law nudge (I = V / R).",
    buildContext: (s) =>
      `voltage=${s.a}V, resistance=${s.b}Ω, current=${s.primary.toFixed(2)}A, ` +
      `power=${s.secondary.toFixed(1)}W, status=${s.status}. The student just adjusted the circuit. ` +
      `Explain what is happening to the bulb and how to make it safer.`,
    fallback: (s) => {
      const v = s.a;
      const r = s.b;
      const i = s.primary.toFixed(2);
      switch (s.status) {
        case 'burnout':
          return `Yikes — ${v}V through ${r} ohms shoved ${i}A in and the bulb went pop. Dial the voltage down or add resistance; remember I equals V over R.`;
        case 'danger':
          return `Easy, daredevil — ${i}A at ${v}V and ${r} ohms is one nudge from a meltdown. Less voltage or more resistance, because I equals V over R.`;
        case 'bright':
          return `Blazing bright! ${i}A at ${v}V and ${r} ohms is right on the edge, so don't get greedy. I equals V over R.`;
        default:
          return `Smooth — ${i}A at ${v}V and ${r} ohms keeps the bulb glowing happily. Crank the voltage and watch current climb: I equals V over R.`;
      }
    },
  },

  report: {
    learned: [
      "Ohm's Law: I = V / R — current rises with voltage, falls with resistance.",
      'Power P = V · I drives heat; too much power burns the bulb out.',
      'The safety meter maps real power to safe / bright / danger / burnout.',
    ],
    reviseFor: (t) =>
      t === 'numeric'
        ? "Practice plugging numbers into I = V / R until it's automatic."
        : t === 'application'
          ? 'Revisit which settings keep power low (low V, high R) to stay safe.'
          : 'Review how current responds when V or R changes.',
    masteredTip: "You've got the fundamentals — try the Chemistry mission next.",
    nextMissionLabel: 'Mix a Safe Reaction — Acid–Base Neutralization',
  },
};
