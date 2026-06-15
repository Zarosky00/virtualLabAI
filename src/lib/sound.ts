/**
 * Tiny Web Audio synth for micro-feedback. No assets, respects muted state.
 * Lazily creates an AudioContext on first user-triggered sound.
 */
let ctx: AudioContext | null = null;
let muted = false;

function ac(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (muted) return null;
  if (!ctx) {
    const AC = window.AudioContext || (window as any).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

function blip(freq: number, durMs: number, type: OscillatorType = 'sine', gain = 0.06) {
  const c = ac();
  if (!c) return;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, c.currentTime);
  g.gain.exponentialRampToValueAtTime(gain, c.currentTime + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + durMs / 1000);
  osc.connect(g).connect(c.destination);
  osc.start();
  osc.stop(c.currentTime + durMs / 1000 + 0.02);
}

export const sound = {
  setMuted(m: boolean) {
    muted = m;
  },
  isMuted() {
    return muted;
  },
  correct() {
    blip(660, 90, 'triangle');
    setTimeout(() => blip(990, 120, 'triangle'), 90);
  },
  wrong() {
    blip(180, 160, 'sawtooth', 0.05);
  },
  xp() {
    blip(880, 70, 'sine');
  },
  burnout() {
    blip(120, 320, 'sawtooth', 0.08);
  },
  click() {
    blip(520, 40, 'square', 0.03);
  },
};
