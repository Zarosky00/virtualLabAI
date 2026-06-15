import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { MissionReport, Progress } from '../types';

interface ProgressStore extends Progress {
  addXp: (amount: number) => void;
  touchStreak: () => void;
  completeMission: (id: string, report: MissionReport) => void;
  isCompleted: (id: string) => boolean;
  setVoiceEnabled: (on: boolean) => void;
  toggleVoice: () => void;
  resetProgress: () => void;
}

function dayDiff(aISO: string, bISO: string): number {
  const a = new Date(aISO);
  const b = new Date(bISO);
  const da = Date.UTC(a.getFullYear(), a.getMonth(), a.getDate());
  const db = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate());
  return Math.round((db - da) / 86400000);
}

const initial: Progress = {
  xp: 0,
  streak: 0,
  lastActiveISO: '',
  completedMissions: [],
  voiceEnabled: true,
};

export const useProgressStore = create<ProgressStore>()(
  persist(
    (set, get) => ({
      ...initial,
      addXp: (amount) => set({ xp: get().xp + amount }),
      touchStreak: () => {
        const now = new Date().toISOString();
        const last = get().lastActiveISO;
        if (!last) {
          set({ streak: 1, lastActiveISO: now });
          return;
        }
        const diff = dayDiff(last, now);
        if (diff === 0) {
          set({ lastActiveISO: now }); // same day, unchanged streak
        } else if (diff === 1) {
          set({ streak: get().streak + 1, lastActiveISO: now });
        } else {
          set({ streak: 1, lastActiveISO: now }); // gap → reset
        }
      },
      completeMission: (id, report) => {
        const set1 = new Set(get().completedMissions);
        set1.add(id);
        set({ completedMissions: [...set1], lastReport: report });
      },
      isCompleted: (id) => get().completedMissions.includes(id),
      setVoiceEnabled: (on) => set({ voiceEnabled: on }),
      toggleVoice: () => set({ voiceEnabled: !get().voiceEnabled }),
      resetProgress: () => set({ ...initial }),
    }),
    { name: 'labmate-progress' },
  ),
);
