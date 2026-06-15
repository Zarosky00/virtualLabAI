import { create } from 'zustand';
import type { View } from '../types';

interface GameStore {
  view: View;
  /** Id of the mission currently being played. */
  missionId: string;
  /** Stack of previously visited views, enabling global back navigation. */
  history: View[];
  quizIndex: number;
  quizAnswers: (number | null)[];
  predictionResult: 'correct' | 'wrong' | null;
  /** Set when the student detours to the lab from a wrong quiz answer. */
  quizReturn: boolean;
  setView: (v: View) => void;
  /** Choose which mission to play and clear any prior run state. */
  setMission: (id: string) => void;
  /** Go back to the previously visited view, if any. */
  goBack: () => void;
  startQuiz: (count: number) => void;
  answerQuiz: (index: number, choice: number) => void;
  nextQuiz: () => void;
  setPrediction: (r: 'correct' | 'wrong') => void;
  /** Detour to the lab, remembering to come back to the current question. */
  goToLabFromQuiz: () => void;
  /** Return from the lab detour to the same question. */
  returnToQuiz: () => void;
  resetGame: () => void;
}

export const useGameStore = create<GameStore>((set, get) => ({
  view: 'welcome',
  missionId: 'mission-1',
  history: [],
  quizIndex: 0,
  quizAnswers: [],
  predictionResult: null,
  quizReturn: false,
  setView: (view) =>
    set((s) => (view === s.view ? s : { view, history: [...s.history, s.view] })),
  setMission: (missionId) =>
    set({
      missionId,
      quizIndex: 0,
      quizAnswers: [],
      predictionResult: null,
      quizReturn: false,
      history: [],
    }),
  goBack: () =>
    set((s) => {
      if (s.history.length === 0) return s;
      const history = s.history.slice();
      const prev = history.pop()!;
      return { view: prev, history };
    }),
  startQuiz: (count) =>
    set({ quizIndex: 0, quizAnswers: Array(count).fill(null) }),
  answerQuiz: (index, choice) => {
    const next = [...get().quizAnswers];
    next[index] = choice;
    set({ quizAnswers: next });
  },
  nextQuiz: () => set({ quizIndex: get().quizIndex + 1 }),
  setPrediction: (predictionResult) => set({ predictionResult }),
  goToLabFromQuiz: () =>
    set((s) => ({ quizReturn: true, view: 'lab', history: [...s.history, s.view] })),
  // Keep quizReturn true so the quiz can show a "welcome back" cue; the Quiz
  // screen clears it on mount.
  returnToQuiz: () => set({ view: 'quiz' }),
  resetGame: () =>
    set({ quizIndex: 0, quizAnswers: [], predictionResult: null, quizReturn: false, history: [] }),
}));
