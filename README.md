# LabMate AI 🔆

> **Duolingo for STEM labs.** An AI-mentored, mission-based virtual science lab. Students *interact, predict, experiment, and get instant feedback* — entirely in the browser, with zero hardware.

Three fully-interactive lab missions across **Physics, Chemistry, and Biology** — each a real simulation with an AI mentor, prediction challenge, quiz, and a saved progress report.

- ⚡ **Physics — "Make the Bulb Glow Safely"** — Ohm's Law (`I = V / R`) and power dissipation; push it too far and the bulb burns out.
- 🧪 **Chemistry — "Mix a Safe Reaction"** — control a reaction and watch it respond.
- 🌱 **Biology — "Build a Mini Ecosystem"** — balance an ecosystem and observe the outcome.

---

## ✨ What makes it special

- **Real physics, not a text generator.** Brightness, current, power, heat, and the safety meter are all derived from actual equations (Ohm's Law + `P = V·I`). Push it too far and the bulb genuinely **burns out**.
- **The simulation is the star; the AI is the mentor.** Volt (the mascot) narrates *what the student just did* using their live circuit values — it never blocks or gates.
- **Works with no API key.** Gemini is progressive enhancement; a rich hand-authored fallback mentor keeps the demo bulletproof on any Wi-Fi.
- **Voice-enabled.** Volt can read explanations aloud via text-to-speech, with on-screen voice controls.
- **Smooth by design.** Zustand selectors prevent tree-wide re-renders on slider drags; particles animate via SVG motion paths (off the React thread); only `transform`/`opacity`/`filter` animate in hot paths.
- **Gamified.** XP, streaks, a mission map, prediction rewards, an animated score ring, and a downloadable report — all persisted in `localStorage`.

## 🧱 Tech stack

React 18 · Vite · TypeScript · Tailwind CSS · Framer Motion · Zustand · Recharts · Gemini (`gemini-2.5-flash`)

## 🚀 Getting started

```bash
npm install
npm run dev      # http://localhost:5173
```

### Optional: enable the live Gemini mentor

```bash
cp .env.local.example .env.local
# then set VITE_GEMINI_API_KEY=...
```

> The app is **fully functional without a key** — it falls back to a templated mentor that uses the live circuit values. `VITE_*` keys are exposed in the client bundle, so use a **restricted, free-tier** key for demos only.

### Other commands

```bash
npm run build    # type-check + production build
npm run preview  # preview the production build
npm run test     # run the physics unit tests (Vitest)
```

## 🎮 The flow

`Mission Map → Brief → Lab Bench → Prediction → AI Mentor → Quiz → Report`

1. **Lab Bench** — drag voltage (1–12 V) and resistance (1–20 Ω). Watch electrons speed up, the bulb glow, the resistor heat, and the safety meter swing. Push past 9 W → 💥 burnout → *Replace bulb*.
2. **Prediction** — "What happens if resistance increases?" Predict, then verify in the lab.
3. **Mentor** — Volt explains your exact `V / R / I / P / status` (Gemini or fallback).
4. **Quiz** — 5 questions; weak-area detection drives the report.
5. **Report** — score ring, XP, what you learned, what to revise, copy/download. Progress saved.

## 🗂️ Project structure

```
src/
├─ lib/        physics.ts (+ tests), mentor.ts (Gemini + fallback), storage.ts, sound.ts, tts.ts
├─ store/      labStore, progressStore (persisted), gameStore, ttsStore  (Zustand)
├─ missions/   physics/ · chemistry/ · biology/  (each: model + stage + graph)
├─ lab/        LabStage, Battery, Wire, Resistor, Bulb, Particles, Sparks, SafetyMeter, IVGraph
├─ components/ ui/* (GlassCard, NeonButton, Slider, Mascot, VoiceControls, Toast…), hud/TopHUD
└─ screens/    Welcome, MissionBrief, LabBench, Prediction, MentorExplanation, Quiz, Report
```

## 🧪 The physics (`src/lib/physics.ts`)

```
I = V / R              current (A)
P = V · I = I²R        power (W)
brightness = P / 6W    (rated power)        → perceptual glow (gamma 0.6)
heat       = P / 9W    (burnout power)      → safety meter
```

| Status | Condition | UI |
|---|---|---|
| safe | `P < 0.6·RATED` | green, calm |
| bright | `0.6·RATED ≤ P < RATED` | yellow, bright glow |
| danger | `RATED ≤ P < BURNOUT` | orange, sparks |
| burnout | `P ≥ BURNOUT` | red flash, bulb pops |

Unit-tested with Vitest — `npm run test`.

## ☁️ Deploy (Vercel)

Zero-config: import the repo, framework preset **Vite**. Add `VITE_GEMINI_API_KEY` as an env var if you want the live mentor (optional).

---

Built for a hackathon — three polished, fully-playable missions spanning Physics, Chemistry, and Biology.
