import type { QuizQuestion } from '../types';

export const quiz: QuizQuestion[] = [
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

export const TAG_LABEL: Record<QuizQuestion['tag'], string> = {
  concept: 'Ohm\'s Law concepts',
  numeric: 'numeric calculation',
  application: 'applying it safely',
};
