/**
 * Volt text-to-speech engine.
 *
 * Strategy:
 *   1. Try Google Cloud Text-to-Speech (high quality) when an API key is set.
 *   2. Fall back to the browser's native window.speechSynthesis otherwise,
 *      or whenever the GCP request fails / times out.
 *
 * The module owns a single active playback at a time. Callers get start/end
 * callbacks so UI (mouth animation, play/stop buttons) can react. Never throws.
 */

const GCP_KEY = import.meta.env.VITE_GCP_TTS_API_KEY as string | undefined;
const GCP_ENDPOINT = `https://texttospeech.googleapis.com/v1/text:synthesize?key=${GCP_KEY}`;
const GCP_TIMEOUT_MS = 7000;
// Studio voices are GCP's most human-sounding tier. Override per taste, e.g.
// 'en-US-Studio-Q' (male) or a Chirp3-HD voice like 'en-US-Chirp3-HD-Puck'.
const GCP_VOICE =
  (import.meta.env.VITE_GCP_TTS_VOICE as string | undefined) || 'en-US-Studio-O';

export const hasGcpTtsKey = Boolean(GCP_KEY);

export interface SpeakHandlers {
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (err: unknown) => void;
}

// --- single active playback handles ---------------------------------------
let currentAudio: HTMLAudioElement | null = null;
let activeToken = 0; // bumped on every speak()/stop() to invalidate stale async work

const supportsNative =
  typeof window !== 'undefined' && 'speechSynthesis' in window;

// The default native voice is usually the most robotic option available.
// Prefer modern "natural/neural" cloud voices, then known-good system voices.
const PREFERRED_VOICES = [
  'Natural',
  'Google US English',
  'Microsoft Aria',
  'Microsoft Jenny',
  'Microsoft Guy',
  'Samantha',
  'Daniel',
];

let cachedVoice: SpeechSynthesisVoice | null = null;

function pickNativeVoice(): SpeechSynthesisVoice | null {
  if (!supportsNative) return null;
  if (cachedVoice) return cachedVoice;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null; // not loaded yet — browser uses its default
  const english = voices.filter((v) => v.lang.toLowerCase().startsWith('en'));
  const pool = english.length ? english : voices;
  for (const name of PREFERRED_VOICES) {
    const hit = pool.find((v) => v.name.includes(name));
    if (hit) {
      cachedVoice = hit;
      return hit;
    }
  }
  // Online voices tend to be more natural than offline/local ones.
  cachedVoice = pool.find((v) => !v.localService) ?? pool[0];
  return cachedVoice;
}

// Warm up the (sometimes async) voice list so the first utterance can use a good one.
if (supportsNative) {
  window.speechSynthesis.getVoices();
  window.speechSynthesis.addEventListener?.('voiceschanged', () => {
    cachedVoice = null; // re-pick now that the full list is available
    pickNativeVoice();
  });
}

/** Stop any in-progress speech immediately. */
export function stopSpeaking(): void {
  activeToken++; // any pending GCP fetch resolving later will see a stale token
  if (currentAudio) {
    currentAudio.pause();
    currentAudio.src = '';
    currentAudio = null;
  }
  if (supportsNative) {
    window.speechSynthesis.cancel();
  }
}

/** True while audio is actively playing. */
export function isSpeaking(): boolean {
  if (currentAudio && !currentAudio.paused) return true;
  if (supportsNative && window.speechSynthesis.speaking) return true;
  return false;
}

/**
 * Rewrite math/unit shorthand into words so it reads naturally aloud.
 * Only used for speech — the on-screen text keeps its tidy symbols.
 */
function normalizeForSpeech(text: string): string {
  return text
    .replace(/Ω/g, ' ohms')
    .replace(/\s*=\s*/g, ' equals ')
    .replace(/V\s*\/\s*R/gi, 'V over R')
    .replace(/(\d)\s*\/\s*(\d)/g, '$1 divided by $2')
    .replace(/(\d(?:\.\d+)?)\s*V\b/g, '$1 volts')
    .replace(/(\d(?:\.\d+)?)\s*A\b/g, '$1 amps')
    .replace(/(\d(?:\.\d+)?)\s*W\b/g, '$1 watts')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

async function synthesizeWithGcp(
  text: string,
  signal: AbortSignal,
): Promise<string> {
  const res = await fetch(GCP_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      input: { text },
      voice: { languageCode: 'en-US', name: GCP_VOICE },
      audioConfig: {
        audioEncoding: 'MP3',
        // Slightly slower + a touch lower reads warmer and less robotic.
        pitch: -1.0,
        speakingRate: 0.96,
        // Richer EQ so it doesn't sound thin/synthetic on laptop speakers.
        effectsProfileId: ['headphone-class-device'],
      },
    }),
    signal,
  });
  if (!res.ok) throw new Error(`GCP TTS ${res.status}`);
  const data = await res.json();
  const audioContent: string | undefined = data?.audioContent;
  if (!audioContent) throw new Error('GCP TTS: empty audioContent');
  return audioContent; // base64-encoded MP3
}

function playBase64Mp3(
  base64: string,
  token: number,
  handlers: SpeakHandlers,
): void {
  const audio = new Audio(`data:audio/mp3;base64,${base64}`);
  currentAudio = audio;
  audio.onended = () => {
    if (token !== activeToken) return;
    currentAudio = null;
    handlers.onEnd?.();
  };
  audio.onerror = () => {
    if (token !== activeToken) return;
    currentAudio = null;
    // Last-ditch fallback to native if the data URL fails to play.
    speakNative(audioTextCache.get(token) ?? '', token, handlers);
  };
  void audio.play().catch((err) => {
    if (token !== activeToken) return;
    handlers.onError?.(err);
    speakNative(audioTextCache.get(token) ?? '', token, handlers);
  });
}

// Keep the original text around so an audio-play failure can retry natively.
const audioTextCache = new Map<number, string>();

function speakNative(
  text: string,
  token: number,
  handlers: SpeakHandlers,
): void {
  if (!supportsNative || !text) {
    handlers.onEnd?.();
    return;
  }
  // Cancel anything queued so we don't stack utterances.
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  const voice = pickNativeVoice();
  if (voice) u.voice = voice;
  u.lang = 'en-US';
  // A hair slower with a slightly lifted pitch reads friendlier, less flat.
  u.rate = 0.98;
  u.pitch = 1.1;
  u.onend = () => {
    if (token !== activeToken) return;
    handlers.onEnd?.();
  };
  u.onerror = () => {
    if (token !== activeToken) return;
    handlers.onEnd?.();
  };
  window.speechSynthesis.speak(u);
}

/**
 * Speak `text` aloud. Tries GCP first (if keyed), falls back to native.
 * Cancels any previous playback. Resolves immediately; use handlers for
 * lifecycle (onStart fires once audio actually begins).
 */
export async function speak(
  text: string,
  handlers: SpeakHandlers = {},
): Promise<void> {
  const trimmed = normalizeForSpeech(text ?? '');
  if (!trimmed) return;

  stopSpeaking(); // cancel previous + bump token
  const token = activeToken;
  audioTextCache.set(token, trimmed);
  // Keep the cache from growing unbounded.
  if (audioTextCache.size > 8) {
    const oldest = audioTextCache.keys().next().value;
    if (oldest !== undefined) audioTextCache.delete(oldest);
  }

  handlers.onStart?.();

  if (!hasGcpTtsKey) {
    speakNative(trimmed, token, handlers);
    return;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), GCP_TIMEOUT_MS);
  try {
    const base64 = await synthesizeWithGcp(trimmed, controller.signal);
    clearTimeout(timer);
    if (token !== activeToken) return; // superseded while awaiting
    playBase64Mp3(base64, token, handlers);
  } catch (err) {
    clearTimeout(timer);
    if (token !== activeToken) return;
    handlers.onError?.(err);
    speakNative(trimmed, token, handlers); // graceful fallback
  }
}
