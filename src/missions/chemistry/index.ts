import { lazy, createElement as h } from 'react';
import type { MissionDef } from '../types';
import type { QuizQuestion } from '../../types';
import {
  ACID_MIN,
  ACID_MAX,
  BASE_MIN,
  BASE_MAX,
  chemistryCompute,
} from './model';
import { BeakerStage } from './BeakerStage';

const quiz: QuizQuestion[] = [
  {
    q: 'A solution with pH 7 is…',
    options: ['Acidic', 'Neutral', 'Basic'],
    answer: 1,
    tag: 'concept',
  },
  {
    q: 'Equal amounts of acid and base react to give roughly…',
    options: ['pH 1 (very acidic)', 'pH 7 (neutral)', 'pH 14 (very basic)'],
    answer: 1,
    tag: 'numeric',
  },
  {
    q: 'Adding far more base than acid pushes the pH…',
    options: ['Down toward 0', 'Up toward 14', 'It stays at 7'],
    answer: 1,
    tag: 'concept',
  },
  {
    q: 'The reaction heats the beaker. A reaction that releases heat is…',
    options: ['Endothermic', 'Exothermic', 'Photothermic'],
    answer: 1,
    tag: 'concept',
  },
  {
    q: 'Which mix is safest (closest to neutral, not boiling over)?',
    options: ['Acid 12, Base 12', 'Acid 6, Base 6', 'Acid 1, Base 12'],
    answer: 1,
    tag: 'application',
  },
];

const BRIEF =
  "Volt here, lab coat on! We're neutralizing an acid with a base — aim for a calm green pH 7. Pour too much of both and it'll heat up and boil right over the rim. Easy does it!";

export const chemistryMission: MissionDef = {
  id: 'mission-2',
  index: 2,
  subject: 'Chemistry · Acid–Base',
  title: 'Mix a Safe Reaction',
  emoji: '🧪',
  accent: '#b07cff',

  briefText: BRIEF,
  info: {
    goal: 'Neutralize to pH 7 without boiling over',
    concept: 'Neutralization — H⁺ + OH⁻ → H₂O',
    realWorld: 'Antacids, soil pH, water treatment',
  },

  controls: [
    { label: 'Acid', unit: 'mL', min: ACID_MIN, max: ACID_MAX, step: 0.5 },
    { label: 'Base', unit: 'mL', min: BASE_MIN, max: BASE_MAX, step: 0.5 },
  ],
  defaults: { a: 6, b: 6 },
  compute: chemistryCompute,

  formula: (s) =>
    h(
      'span',
      null,
      h('span', { className: 'text-text1' }, 'H⁺ + OH⁻ → H₂O  ·  pH = '),
      h('span', { className: 'text-ngreen font-bold' }, s.primary.toFixed(1)),
      h('span', { className: 'text-text1' }, '  ('),
      h('span', { className: 'text-cyan' }, s.a.toFixed(1)),
      h('span', { className: 'text-text1' }, ' mL acid, '),
      h('span', { className: 'text-cyan' }, s.b.toFixed(1)),
      h('span', { className: 'text-text1' }, ' mL base)'),
    ),
  primaryReadout: { label: 'pH', unit: '', decimals: 1 },
  secondaryReadout: { label: 'Temp', unit: '°C', decimals: 0 },

  meter: {
    title: 'Reaction heat',
    labels: {
      safe: 'Cool & calm',
      bright: 'Warming up',
      danger: 'Near boiling!',
      burnout: '💥 Boiled over',
    },
    readout: (s) =>
      `T = ${s.secondary.toFixed(0)}°C` +
      (s.status === 'danger' ? ' — almost boiling' : s.status === 'burnout' ? ' — boiled over!' : ''),
  },

  Stage: BeakerStage,
  Graph: lazy(() => import('./Graph')),
  failure: { message: '💥 The reaction boiled over — too much heat!', action: 'Fresh beaker' },

  prediction: {
    question: 'What happens to the pH as you add more base?',
    options: ['pH rises (more basic)', 'pH falls (more acidic)', 'pH stays at 7'],
    correct: 0,
    explainRight:
      'Right — extra base leaves unreacted OH⁻ ions, so the solution turns basic and the pH climbs toward 14.',
    explainWrong: h(
      'span',
      null,
      'Not quite. Extra base means leftover ',
      h('strong', null, 'OH⁻'),
      ' ions, which push the pH ',
      h('strong', null, 'up'),
      ' (more basic). Slide the base up in the lab and watch the color shift blue–violet.',
    ),
  },

  quiz,
  tagLabel: {
    concept: 'acid–base concepts',
    numeric: 'reading the pH scale',
    application: 'mixing it safely',
  },

  mentor: {
    systemNudge: 'End with a snappy neutralization nudge (acid + base → salt + water, aim for pH 7).',
    buildContext: (s) =>
      `acid=${s.a}mL, base=${s.b}mL, pH=${s.primary.toFixed(1)}, temperature=${s.secondary.toFixed(0)}°C, ` +
      `status=${s.status}. The student just adjusted the mix. ` +
      `Explain what is happening in the beaker (acidity and heat) and how to reach a safe neutral pH.`,
    fallback: (s) => {
      const ph = s.primary.toFixed(1);
      const t = s.secondary.toFixed(0);
      switch (s.status) {
        case 'burnout':
          return `Whoa — ${t}°C and it boiled clean over the rim! Use smaller amounts of acid and base; you still want them balanced for pH 7.`;
        case 'danger':
          return `Careful, it's at ${t}°C and hissing. Ease off the volumes — keep acid and base balanced and you'll land near pH 7 without the drama.`;
        case 'bright':
          return `Warming up at ${t}°C with pH ${ph}. You're reacting nicely; nudge toward equal acid and base to settle on a calm neutral 7.`;
        default:
          return `Nice and cool at ${t}°C, pH ${ph}. Balance the acid and base evenly and you'll hit that sweet green pH 7 — acid plus base makes salt and water.`;
      }
    },
  },

  report: {
    learned: [
      'Neutralization: acid + base → salt + water, with pH 7 right in the middle of the 0–14 scale.',
      'Excess acid drops pH toward 0; excess base raises it toward 14.',
      'The reaction is exothermic — too much of both releases enough heat to boil over.',
    ],
    reviseFor: (t) =>
      t === 'numeric'
        ? 'Practice reading the pH scale: 0 acidic, 7 neutral, 14 basic.'
        : t === 'application'
          ? 'Remember balanced + modest amounts keep you neutral and cool.'
          : 'Review how adding acid vs base moves the pH up or down.',
    masteredTip: "You've mastered neutralization — try the Biology mission next.",
    nextMissionLabel: 'Build a Mini Ecosystem — Photosynthesis & growth',
  },
};
