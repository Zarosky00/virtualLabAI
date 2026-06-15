import { lazy, createElement as h } from 'react';
import type { MissionDef } from '../types';
import type { QuizQuestion } from '../../types';
import {
  LIGHT_MIN,
  LIGHT_MAX,
  WATER_MIN,
  WATER_MAX,
  biologyCompute,
} from './model';
import { GardenStage } from './GardenStage';

const quiz: QuizQuestion[] = [
  {
    q: 'Plants make their own food using light, water and CO₂. This process is…',
    options: ['Respiration', 'Photosynthesis', 'Digestion'],
    answer: 1,
    tag: 'concept',
  },
  {
    q: 'Growth is capped by whichever resource is scarcest. With lots of light but almost no water, growth is…',
    options: ['High', 'Low', 'Unaffected'],
    answer: 1,
    tag: 'concept',
  },
  {
    q: 'If you keep cranking the sunlight far past the sweet spot, the plant…',
    options: ['Grows forever', 'Scorches and slows', 'Turns blue'],
    answer: 1,
    tag: 'application',
  },
  {
    q: 'Too much water for too long causes…',
    options: ['Faster growth', 'Root rot / drowning', 'More flowers'],
    answer: 1,
    tag: 'concept',
  },
  {
    q: 'Which combo grows the plant best without wilting it?',
    options: ['Max light, max water', 'Balanced, moderate light & water', 'Almost no light or water'],
    answer: 1,
    tag: 'application',
  },
];

const BRIEF =
  "Volt, your friendly garden gnome! This little sprout wants to grow up big and strong. Balance the sunlight and water — too little and it sleeps, too much and it scorches or drowns. Find its happy place!";

export const biologyMission: MissionDef = {
  id: 'mission-3',
  index: 3,
  subject: 'Biology · Photosynthesis',
  title: 'Build a Mini Ecosystem',
  emoji: '🌱',
  accent: '#3dffa2',

  briefText: BRIEF,
  info: {
    goal: 'Grow the plant without scorching or drowning it',
    concept: 'Photosynthesis + limiting factors',
    realWorld: 'Farming, gardening, crop yields',
  },

  controls: [
    { label: 'Sunlight', unit: '', min: LIGHT_MIN, max: LIGHT_MAX, step: 0.5 },
    { label: 'Water', unit: '', min: WATER_MIN, max: WATER_MAX, step: 0.5 },
  ],
  defaults: { a: 6, b: 6 },
  compute: biologyCompute,

  formula: (s) =>
    h(
      'span',
      null,
      h('span', { className: 'text-text1' }, 'Growth ∝ min(Light, Water) = min('),
      h('span', { className: 'text-cyan' }, s.a.toFixed(1)),
      h('span', { className: 'text-text1' }, ', '),
      h('span', { className: 'text-cyan' }, s.b.toFixed(1)),
      h('span', { className: 'text-text1' }, ') → '),
      h('span', { className: 'text-ngreen font-bold' }, s.primary.toFixed(1)),
      h('span', { className: 'text-text1' }, ' g/day'),
    ),
  primaryReadout: { label: 'Growth', unit: 'g/day', decimals: 1 },
  secondaryReadout: { label: 'Health', unit: '%', decimals: 0 },

  meter: {
    title: 'Plant stress',
    labels: {
      safe: 'Healthy',
      bright: 'Flourishing',
      danger: 'Stressed',
      burnout: '🥀 Wilted',
    },
    readout: (s) =>
      `Health ${Math.round(s.secondary)}%` +
      (s.status === 'danger' ? ' — under stress' : s.status === 'burnout' ? ' — it wilted!' : ''),
  },

  Stage: GardenStage,
  Graph: lazy(() => import('./Graph')),
  failure: { message: '🥀 The plant wilted — too much sun or water!', action: 'Re-plant' },

  prediction: {
    question: 'What happens to growth if you keep increasing the sunlight?',
    options: ['It rises forever', 'It rises, then drops as it scorches', 'It has no effect'],
    correct: 1,
    explainRight:
      'Exactly — up to a point more light boosts photosynthesis, but past the sweet spot the leaves scorch and growth falls off.',
    explainWrong: h(
      'span',
      null,
      'Not quite. More light helps ',
      h('strong', null, 'only up to a point'),
      ' — beyond the sweet spot the leaves scorch and growth ',
      h('strong', null, 'drops'),
      '. Push the sunlight slider to the max in the lab and watch it wilt.',
    ),
  },

  quiz,
  tagLabel: {
    concept: 'photosynthesis concepts',
    numeric: 'reading growth values',
    application: 'balancing the ecosystem',
  },

  mentor: {
    systemNudge: 'End with a snappy growing nudge (balance light and water; the scarcest one caps growth).',
    buildContext: (s) =>
      `sunlight=${s.a}/12, water=${s.b}/12, growth=${s.primary.toFixed(1)} g/day, health=${Math.round(s.secondary)}%, ` +
      `status=${s.status}. The student just adjusted the plant's light and water. ` +
      `Explain what is happening to the plant and how to help it grow without scorching or drowning.`,
    fallback: (s) => {
      const g = s.primary.toFixed(1);
      const hp = Math.round(s.secondary);
      switch (s.status) {
        case 'burnout':
          return `Oh no — at ${hp}% health it wilted! Ease the sunlight and water back toward the middle; balance is everything.`;
        case 'danger':
          return `It's stressed at ${hp}% health. Dial down whichever is maxed — too much light scorches, too much water drowns. Keep them balanced.`;
        case 'bright':
          return `Flourishing at ${g} g/day! You're near the sweet spot; nudge light and water together and don't overdo either.`;
        default:
          return `Looking healthy at ${hp}%, growing ${g} g/day. Raise light and water together toward the middle to speed it up — the scarcest one caps growth.`;
      }
    },
  },

  report: {
    learned: [
      'Photosynthesis turns light + water + CO₂ into the sugars a plant grows on.',
      "Liebig's law of the minimum: growth is capped by whichever resource is scarcest.",
      'Too much light scorches and too much water drowns — there is a sweet spot, not "more is better".',
    ],
    reviseFor: (t) =>
      t === 'numeric'
        ? 'Practice reading growth: it peaks at the balanced sweet spot, not the extremes.'
        : t === 'application'
          ? 'Remember: balance light and water; back off whichever is maxed out.'
          : 'Review how the scarcest resource and over-supply each limit growth.',
    masteredTip: "You've completed every LabMate mission — replay any to push your XP higher!",
    nextMissionLabel: 'Replay any mission to beat your score',
  },
};
