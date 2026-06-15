import { create } from 'zustand';
import { speak as ttsSpeak, stopSpeaking } from '../lib/tts';
import { useProgressStore } from './progressStore';

interface TtsStore {
  /** Identifier of the text currently playing (so each control knows if it's the active one). */
  speakingId: string | null;
  /** True between onStart and onEnd of the active utterance. */
  isSpeaking: boolean;
  /**
   * Speak `text`, tagged with `id`. Respects the persisted voiceEnabled
   * preference. Calling with the id that's already playing acts as a stop
   * (toggle). No-op when voice is disabled.
   */
  speak: (id: string, text: string) => void;
  /** Stop any current playback. */
  stop: () => void;
}

export const useTtsStore = create<TtsStore>((set, get) => ({
  speakingId: null,
  isSpeaking: false,
  speak: (id, text) => {
    // Toggle off if this exact source is already speaking.
    if (get().speakingId === id) {
      get().stop();
      return;
    }
    if (!useProgressStore.getState().voiceEnabled) return;

    set({ speakingId: id, isSpeaking: true });
    void ttsSpeak(text, {
      onStart: () => set({ speakingId: id, isSpeaking: true }),
      onEnd: () => {
        // Only clear if we're still the active speaker.
        if (get().speakingId === id) set({ speakingId: null, isSpeaking: false });
      },
      onError: () => {
        // Errors fall back to native inside the engine; keep state as speaking.
      },
    });
  },
  stop: () => {
    stopSpeaking();
    set({ speakingId: null, isSpeaking: false });
  },
}));
