import type { SimState } from '../types';
import type { MissionDef } from '../missions/types';

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY as string | undefined;
// 2.5-flash has free-tier quota on the demo project (2.0-flash does not).
const MODEL = 'gemini-2.5-flash';
const ENDPOINT = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;
const TIMEOUT_MS = 6000;

const BASE_PROMPT = `You are Volt, a witty, upbeat lab buddy for a teen (13-16) — think clever friend, not teacher.
Reply in 2 SHORT sentences max. Be playful and a little funny; never lecture.
Use the exact numbers given. Plain text only: no markdown, no lists, at most one emoji.
Keep it punchy and quick to read aloud.`;

/** Quantize state into a stable cache key so repeated visits are instant. */
function cacheKey(m: MissionDef, s: SimState): string {
  return `${m.id}|${Math.round(s.a)}|${Math.round(s.b)}|${s.status}`;
}

const cache = new Map<string, string>();
let inFlight: AbortController | null = null;

function buildPrompt(m: MissionDef, s: SimState): string {
  return (
    `${BASE_PROMPT} ${m.mentor.systemNudge}\n\n` +
    `Context: ${m.mentor.buildContext(s)}`
  );
}

/**
 * Returns a mentor explanation for the active mission. Tries Gemini when a key is
 * present; falls back to the mission's templated explanation on missing key /
 * error / timeout. Never throws, never hangs.
 */
export async function getMentorExplanation(
  m: MissionDef,
  s: SimState,
): Promise<{ text: string; source: 'gemini' | 'fallback' }> {
  const key = cacheKey(m, s);
  const cached = cache.get(key);
  if (cached) return { text: cached, source: 'gemini' };

  if (!API_KEY) return { text: m.mentor.fallback(s), source: 'fallback' };

  // Abort any prior in-flight request (rapid slider drags shouldn't stack).
  if (inFlight) inFlight.abort();
  const controller = new AbortController();
  inFlight = controller;
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const res = await fetch(ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': API_KEY,
      },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: buildPrompt(m, s) }] }],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 250,
          // Disable "thinking" — otherwise it eats the output budget and truncates.
          thinkingConfig: { thinkingBudget: 0 },
        },
      }),
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!res.ok) throw new Error(`Gemini ${res.status}`);
    const data = await res.json();
    const text: string | undefined =
      data?.candidates?.[0]?.content?.parts?.map((p: any) => p.text).join('') ?? undefined;
    if (!text || !text.trim()) throw new Error('empty response');
    const cleaned = text.trim();
    cache.set(key, cleaned);
    return { text: cleaned, source: 'gemini' };
  } catch {
    clearTimeout(timer);
    return { text: m.mentor.fallback(s), source: 'fallback' };
  } finally {
    if (inFlight === controller) inFlight = null;
  }
}

export const hasGeminiKey = Boolean(API_KEY);
