# LabMate AI — Implementation Guide

> **Duolingo for STEM labs.** An AI-powered, mission-based virtual science lab that lets students *interact, predict, experiment, and get instant feedback* — entirely in the browser, with zero hardware.

**Tagline:** *"This is an interactive STEM learning game powered by AI — not another AI text generator."*

---

## 0. Read this first — the 5 principles that win the hackathon

These are the decisions that separate a polished product from a laggy demo. Everything below follows from them.

1. **The simulation is the star, the AI is the mentor.** The student spends 90% of their time touching sliders and watching a circuit react. The AI only *narrates and explains what the student already did*. It must never block, never gate, never feel like a chatbot.
2. **The physics is real.** Brightness, heat, current, and the safety meter are all derived from actual equations (Ohm's Law + power dissipation). A judge can poke at it and it holds up. This is the cheapest credibility multiplier available.
3. **"Smooth, not laggy" is an architecture choice made on day one** (see §7 Performance Contract). We animate only `transform`/`opacity`, run particles on a single `requestAnimationFrame` loop decoupled from React, and never re-render the tree on every slider tick.
4. **It works with no API key.** Gemini is progressive enhancement. A rich, hand-authored fallback mentor makes the demo bulletproof on conference Wi-Fi.
5. **One mission, fully polished** beats three half-built ones. Mission 1 (Ohm's Law) is shipped end-to-end; Missions 2 & 3 are gorgeous *locked* cards that sell the vision.

---

## 1. Product overview

### Problem
Students in small towns and low-resource schools learn STEM only from textbooks — no labs, no equipment, no demonstrations. Science feels abstract and intimidating.

### Solution
LabMate AI turns each concept into a **short, interactive lab mission**. Students manipulate lightweight visual lab objects (battery, wires, bulb, sliders, particles), *predict* outcomes, *experiment*, and receive *instant AI-mentored feedback* — gamified with XP, streaks, and a mission map.

### Experience formula
**Duolingo** (gamified, bite-sized, rewarding) **+ PhET** (real interactive physics) **+ futuristic mini-lab** (neon glow, glassmorphism, 2.5D depth).

### MVP scope (what we actually build)
**Mission 1: "Make the Bulb Glow Safely"** — teaches **Ohm's Law** (`I = V / R`) and power dissipation, end-to-end across 7 screens.

---

## 2. Tech stack

| Layer | Choice | Why |
|---|---|---|
| Framework | **React 18 + Vite + TypeScript** | Fast HMR, tiny prod bundle, strict typing for the physics model |
| Styling | **Tailwind CSS** + CSS variables (design tokens) | Rapid, consistent, themeable |
| Animation | **Framer Motion** | Spring physics, layout animations, gesture support |
| State | **Zustand** | Tiny (~1KB), no boilerplate, selector-based re-renders (key for perf) |
| Charts | **Recharts** (or hand-rolled SVG) | I–V curve, quiz results |
| AI | **Gemini API** via `VITE_GEMINI_API_KEY` (`gemini-2.0-flash`) | Contextual mentor; graceful fallback when absent |
| Persistence | **localStorage** (wrapped) | Progress, XP, completed missions, last report |
| Sound (optional) | **Web Audio API** (tiny synth blips) | Micro-feedback; respects `prefers-reduced-motion`/muted |
| Deploy | **Vercel** | Zero-config Vite preset |

> **Why Zustand over Context:** a voltage slider fires dozens of updates/second. Context re-renders every consumer; Zustand selectors re-render *only* the components that read the changed slice. This is the single biggest "no-lag" lever in the app.

---

## 3. The physics model (the credibility engine)

A pure, typed, side-effect-free module. **This is the heart of the app — build and unit-test it first.**

```
src/lib/physics.ts
```

### Inputs
- `voltage` ∈ [1, 12] V
- `resistance` ∈ [1, 20] Ω
- Bulb model constants: `RATED_POWER` (e.g. 6 W), `BURNOUT_POWER` (e.g. 9 W), internal bulb resistance is folded into the resistor for MVP simplicity (single-loop circuit).

### Derived values
```ts
const current = voltage / resistance;          // I = V / R  (Amps)
const power   = current * voltage;             // P = V·I = I²R (Watts)
const brightness = clamp01(power / RATED_POWER); // 0..1, perceptual glow
const heat = clamp01(power / BURNOUT_POWER);     // 0..1, drives safety meter

type SafetyStatus = 'safe' | 'bright' | 'danger' | 'burnout';
```

### Safety bands (drives meter color, sparks, and burnout)
| Status | Condition | UI |
|---|---|---|
| `safe` | `power < 0.6 · RATED` | Green meter, calm particles |
| `bright` | `0.6·RATED ≤ power < RATED` | Yellow meter, fast bright glow |
| `danger` | `RATED ≤ power < BURNOUT` | Orange meter, warning pulse, sparks |
| `burnout` | `power ≥ BURNOUT` | Red flash, bulb pops, particles stop |

> **The burnout state is the secret weapon.** It makes the safety meter *mean something* — there's a real failure the student must avoid. A "Try again / Replace bulb" button resets it. This is the moment judges remember.

### Perceptual mapping (so it *looks* right)
- Real bulb brightness ≈ non-linear in power. Apply a gentle gamma: `displayGlow = brightness ** 0.6` so low currents still produce a visible faint glow.
- Particle **speed** ∝ `current` (clamped); particle **density** ∝ `current`. More current = visibly faster, denser electron flow.

**Test it:** Vitest cases — `V=12,R=1 → I=12` (burnout), `V=6,R=6 → I=1` (safe), `V=12,R=20 → dim`. Lock the bands.

---

## 4. Information architecture & screen flow

Single-page app with a lightweight view state machine (no router needed for MVP, but `react-router` is fine if preferred).

```
WELCOME (Mission Map)
   └─► MISSION_BRIEF
          └─► LAB_BENCH  ◄──────────────┐  (free experimentation, always returnable)
                 └─► PREDICTION          │
                        └─► (back to LAB to test) ─┘
                 └─► MENTOR_EXPLANATION
                        └─► QUIZ (5 questions)
                               └─► REPORT / COMPLETION
                                      └─► back to WELCOME (Mission 1 now ✓, XP saved)
```

App-level state machine:
```ts
type View = 'welcome' | 'brief' | 'lab' | 'prediction' | 'mentor' | 'quiz' | 'report';
```

A persistent slim **top HUD** (XP, streak 🔥, mission progress bar) is visible on all in-mission screens to keep the gamified feel constant.

---

## 5. Screen-by-screen spec

### 5.1 Welcome / Mission Map
- Duolingo-style winding **path** of 3 mission nodes (SVG path + positioned cards).
- **Mission 1** — *Make the Bulb Glow Safely* — **unlocked**, pulsing glow ring, "Start" CTA.
- **Mission 2** — *Mix a Safe Reaction* (chemistry) — **locked** card with padlock + "Coming soon" + preview blur.
- **Mission 3** — *Build a Mini Ecosystem* (biology) — **locked**.
- Top HUD: total XP, streak, missions completed (read from localStorage).
- Subtle animated background: drifting neon particles / circuit grid (CSS, GPU-only).

### 5.2 Mission Brief
- Playful glass mission card: **Mission / Goal / Real-world use**.
- **AI Mentor character** (an SVG mascot — a friendly glowing "spark" orb with eyes, e.g. "Volt" 🔆). Speech bubble:
  > "Let's run a safe virtual experiment. Adjust the controls and observe what happens."
- Mentor uses a typewriter reveal (cheap, delightful). CTA: **Enter the Lab →**

### 5.3 Interactive Lab Bench ⭐ (the centerpiece)
The largest, most polished screen. Layout: **lab stage** (left/center) + **control & readout panel** (right; bottom-sheet on mobile).

**Lab stage (SVG scene, 2.5D):**
- **Battery** (left) with +/− terminals, voltage label.
- **Wire path** — a single SVG `<path>` loop connecting battery → resistor → bulb → back.
- **Resistor** — zig-zag SVG, color bands; subtly heats (reddens) with power.
- **Bulb** — glass envelope + filament; filament glow + outer halo scale with `displayGlow`; **burnout** = filament snaps + smoke puff.
- **Electric particles** — small glowing dots animated *along the wire path* (see §6). Speed/density ∝ current.
- **Sparks** — appear at `danger`/`burnout` near the bulb.

**Control & readout panel (glass card):**
- **Voltage slider** 1–12 V (custom-styled, large hit area, haptic-feel spring).
- **Resistance slider** 1–20 Ω.
- **Live formula card**: `I = V / R = 12 / 6 = 2.00 A` (numbers update live, monospace).
- **Live current** big readout with animated number tween.
- **Safety meter**: horizontal gradient bar (green→yellow→orange→red) with a needle; status label `Safe / Bright / Too much current! / 💥 Burnout`.
- **Reset / Replace bulb** button (shown on burnout).
- Tiny **I–V mini-graph** (Recharts) plotting the current point on the line — bonus "wow".

### 5.4 Prediction Challenge
- Modal/overlay over a dimmed lab: **"What happens if resistance increases?"**
- Options: *Current increases / Current decreases / Current stays the same* (answer: decreases).
- Instant feedback:
  - **Correct** → green burst, confetti-lite, **+10 XP** toast, mentor: "Exactly — higher resistance throttles the current."
  - **Wrong** → gentle orange shake (not red/punishing), inline correction + a "see it yourself" nudge to crank R in the lab.
- Reinforces the *predict-then-test* learning loop.

### 5.5 AI Mentor Explanation
- **Not a chatbot.** A mentor *panel* that reads the student's **current `voltage`/`resistance`/`status`** and explains *what just happened*.
- Calls Gemini with a structured prompt (see §8). Streams tokens in for liveliness.
- **Fallback** (no key / error / offline): a templated explanation assembled from the live values — indistinguishable in quality for the demo.
- Example output:
  > "You set 9 V across 3 Ω, pushing 3 A through the circuit — that's why the bulb flared bright and the safety meter spiked. Drop the voltage or raise resistance to stay in the safe zone. That's Ohm's Law: current rises with voltage and falls with resistance."

### 5.6 Mini Quiz (5 questions)
- One question per screen, progress bar, instant feedback, **+XP per correct**.
- Mix: conceptual (Ohm's Law direction), numeric (`V=10,R=5 → I=?`), and a "which is safest setting" applied question.
- Tracks per-question correctness to compute a **weak area** (e.g. "numeric calculation" vs "concept").
- End-of-quiz: score, XP earned, animated result ring.

### 5.7 Lab Report / Completion
- Polished glass **completion card**:
  - ✅ Mission completed banner + mascot celebration.
  - Final score, **XP earned**, streak updated.
  - **What you learned** (bulleted, generated from performance).
  - **Weak areas** + **What to revise**.
  - **Suggested next mission**: Series Circuit / Power Formula / Parallel Circuit.
- Buttons: **Copy report** (clipboard), **Download report** (`.txt`/`.md` blob), **Try again**.
- On reaching this screen: persist `mission-1` as completed, add XP, bump streak in localStorage.

---

## 6. Animation & particle strategy (the "alive" feeling)

### Electric particles — the right way (no lag)
**Do NOT** render N particles as N React components updating via state. Instead:

**Option A (recommended — simplest, smoothest): SVG `offset-path` / `<animateMotion>` or CSS `offset-path`.**
- Lay particles as `<circle>`s, animate along the wire path using CSS `offset-path: path(...)` with `offset-distance` 0→100%.
- Control speed via `animation-duration` (a CSS var driven by current); control density by toggling how many are visible. **Zero JS per frame.** GPU-composited.

**Option B (Canvas, for max control):** one `<canvas>` overlay, a single `requestAnimationFrame` loop, particle positions parameterized along the path. The loop reads current/speed from a **ref** (not React state) so slider changes never re-render or restart the loop.

> **Rule:** the particle system reads physics values from a `ref`/store-subscription, never from props that re-mount it. Changing the slider updates a number; the running loop picks it up next frame.

### Framer Motion usage
- Screen transitions: `AnimatePresence` with `mode="wait"`, spring presets.
- Bulb glow / safety needle: `animate` on `transform: scale` and `opacity` + filter `drop-shadow` (cheap).
- Number readouts: `useSpring` + `useTransform` for smooth value tweening.
- Cards/buttons: `whileHover`/`whileTap` micro-interactions.
- **Respect `prefers-reduced-motion`** — gate particle/confetti intensity.

### What we animate (and what we never animate)
- ✅ Animate: `transform` (translate/scale/rotate), `opacity`, `filter: drop-shadow`, SVG `offset-distance`.
- ❌ Never animate in hot paths: `width/height/top/left/margin`, box-shadow on large areas every frame, layout-triggering properties.

---

## 7. Performance Contract ("premium & smooth, not buggy/laggy")

This is a hard checklist. Treat violations as bugs.

1. **State isolation:** sliders write to a Zustand store; only the readout, bulb, meter, and particle-controller *subscribe to the slices they need* via selectors. The lab stage SVG container does **not** re-render on every tick.
2. **Throttle the expensive, not the cheap:** physics calc is O(1) and runs on every change (fine). Gemini calls are **debounced 700ms** + cached by `(V,R)` bucket. I–V graph updates are throttled to ~30fps if needed.
3. **Particles off the React thread:** single rAF/CSS loop reading from a ref (see §6). Cap at **~24 particles**; scale count down on mobile / low-power.
4. **GPU compositing:** apply `will-change: transform, opacity` to animated nodes (sparingly), use `transform: translateZ(0)` to promote layers where needed.
5. **Memoization:** `React.memo` heavy SVG sub-components; `useMemo` derived display strings; stable callback refs.
6. **No layout thrash:** read DOM measurements once (e.g., path length) on mount, store in ref.
7. **Bundle discipline:** lazy-load Recharts and the quiz/report screens with `React.lazy` + `Suspense`. Tree-shake Framer Motion (`m` + `LazyMotion` if size matters).
8. **Asset weight:** **no GLB/FBX**. All visuals are inline SVG / CSS gradients. Total JS target < ~250KB gzipped.
9. **60fps budget:** dragging a slider must stay at 60fps on a mid laptop and a 2-year-old phone. Profile with React DevTools "Highlight updates" — only intended nodes should flash.
10. **Debounce/AbortController** on Gemini so rapid slider drags don't stack requests; abort in-flight on new request.

---

## 8. Gemini integration (with bulletproof fallback)

```
src/lib/mentor.ts
```

### Behavior
1. On entering the Mentor screen (or on "Explain this" tap), build a **structured prompt** from live state.
2. If `import.meta.env.VITE_GEMINI_API_KEY` exists → call Gemini `gemini-2.0-flash` (REST, streaming).
3. On **missing key / network error / timeout (4s)** → use the **templated fallback** immediately. The user never sees a broken state or a spinner that hangs.
4. Debounce + cache results by quantized `(V,R,status)` so repeated visits are instant and don't burn quota.

### Prompt shape (keeps AI on-rails, short, mentor-toned)
```
System/instruction:
"You are Volt, a friendly STEM lab mentor for a student aged 13–16.
Explain in 2–3 short sentences, warm and encouraging, no markdown headers.
Use the exact numbers given. End with one Ohm's Law takeaway."

Context (filled live):
voltage=9V, resistance=3Ω, current=3.00A, power=27W, status=danger.
The student just changed the voltage slider.

Task: Explain what is happening to the bulb and the circuit, and how to make it safer.
```

### Fallback template (example logic)
```ts
function fallbackExplanation(s: PhysicsState): string {
  const dir = s.status === 'danger' || s.status === 'burnout'
    ? "That's too much current — ease off the voltage or add resistance."
    : s.status === 'safe'
      ? "Nice — the bulb glows in the safe zone."
      : "Bright! You're near the limit.";
  return `You set ${s.voltage}V across ${s.resistance}Ω, pushing ${s.current.toFixed(2)}A `
       + `through the circuit (P = ${s.power.toFixed(1)}W). ${dir} `
       + `Remember Ohm's Law: current rises with voltage and falls with resistance (I = V / R).`;
}
```

> **Security note:** `VITE_*` vars are exposed in the client bundle (this is expected for a hackathon demo). Do not ship a production-secret key; use a restricted/free-tier key. Document this in the README.

---

## 9. State, types & persistence

### Core types
```ts
// src/types.ts
export interface PhysicsState {
  voltage: number; resistance: number;
  current: number; power: number;
  brightness: number; heat: number;
  status: 'safe' | 'bright' | 'danger' | 'burnout';
}

export interface Progress {
  xp: number;
  streak: number;
  lastActiveISO: string;
  completedMissions: string[];   // e.g. ['mission-1']
  lastReport?: MissionReport;
}

export interface MissionReport {
  missionId: string;
  score: number;          // quiz correct / total
  xpEarned: number;
  learned: string[];
  weakAreas: string[];
  reviseSuggestions: string[];
  completedAtISO: string;
}
```

### Stores (Zustand)
- `useLabStore` — `voltage`, `resistance`, derived physics (recomputed in a selector or on set), `reset()`, `replaceBulb()`.
- `useProgressStore` — XP/streak/completed, hydrated from localStorage, persisted via Zustand `persist` middleware.
- `useGameStore` — current `view`, quiz index/answers, prediction result.

### localStorage
- Use Zustand `persist` middleware (key `labmate-progress`) — handles hydration + write automatically.
- Streak logic: if `lastActiveISO` is yesterday → streak++, if today → unchanged, else reset to 1.

---

## 10. Project structure

```
labmate-ai/
├─ .env.local.example
├─ index.html
├─ package.json
├─ tailwind.config.ts
├─ vite.config.ts
├─ tsconfig.json
├─ README.md
├─ implementation.md            ← this file
└─ src/
   ├─ main.tsx
   ├─ App.tsx                    ← view state machine + AnimatePresence
   ├─ index.css                  ← Tailwind + design tokens (CSS vars)
   ├─ types.ts
   ├─ lib/
   │  ├─ physics.ts              ← pure model (BUILD FIRST + test)
   │  ├─ physics.test.ts
   │  ├─ mentor.ts               ← Gemini call + fallback
   │  ├─ storage.ts              ← localStorage helpers / report export
   │  └─ sound.ts                ← optional Web Audio blips
   ├─ store/
   │  ├─ labStore.ts
   │  ├─ progressStore.ts
   │  └─ gameStore.ts
   ├─ data/
   │  └─ quiz.ts                 ← 5 questions + weak-area tags
   ├─ components/
   │  ├─ hud/TopHUD.tsx          ← XP / streak / progress
   │  ├─ ui/GlassCard.tsx
   │  ├─ ui/NeonButton.tsx
   │  ├─ ui/Slider.tsx           ← custom styled range
   │  ├─ ui/AnimatedNumber.tsx
   │  ├─ ui/Mascot.tsx           ← "Volt" SVG mentor
   │  ├─ ui/Toast.tsx            ← XP toasts
   │  └─ ui/ProgressBar.tsx
   ├─ lab/
   │  ├─ LabStage.tsx            ← SVG scene composition
   │  ├─ Battery.tsx
   │  ├─ Wire.tsx                ← path + length ref
   │  ├─ Resistor.tsx
   │  ├─ Bulb.tsx                ← glow + burnout
   │  ├─ Particles.tsx           ← CSS offset-path / canvas loop
   │  ├─ Sparks.tsx
   │  ├─ SafetyMeter.tsx
   │  └─ IVGraph.tsx             ← Recharts (lazy)
   └─ screens/
      ├─ Welcome.tsx
      ├─ MissionBrief.tsx
      ├─ LabBench.tsx
      ├─ Prediction.tsx
      ├─ MentorExplanation.tsx
      ├─ Quiz.tsx
      └─ Report.tsx
```

---

## 11. Design system (premium look)

### Tokens (`index.css` CSS variables)
```css
:root {
  --bg-0:#070b18; --bg-1:#0d1424; --bg-2:#131c33;   /* deep lab night */
  --neon-cyan:#22e3ff; --neon-blue:#4f7cff;
  --neon-green:#3dffa2; --neon-amber:#ffc24b; --neon-red:#ff5a6e;
  --glass: rgba(255,255,255,0.06);
  --glass-border: rgba(255,255,255,0.12);
  --text-0:#eaf2ff; --text-1:#9fb0d0;
  --radius: 20px;
  --glow-cyan: 0 0 24px rgba(34,227,255,.45);
}
```

### Visual language
- **Background:** deep navy gradient + faint animated circuit-grid SVG + slow drifting particles (GPU-only).
- **Glassmorphism panels:** `background: var(--glass); backdrop-filter: blur(16px); border: 1px solid var(--glass-border); border-radius: var(--radius);`
- **Neon accents:** cyan/blue primary; green=safe, amber=bright, red=danger (consistent with safety bands).
- **Depth (2.5D):** layered shadows, inner highlights, subtle parallax on the lab stage, drop-shadow glows on active elements.
- **Typography:** display font for headings (e.g. *Sora* / *Space Grotesk*), `Inter` for body, `JetBrains Mono` for live formula/numbers.
- **Micro-interactions everywhere:** hover lifts, tap springs, XP toasts, number tweens, mascot blinks.

### Responsive
- **Desktop:** lab stage center, controls right.
- **Tablet:** lab stage top, controls below.
- **Mobile:** lab stage full-width top, controls as a sticky bottom sheet; sliders large; safety meter compact. Reduce particle count to ~10.
- Use Tailwind breakpoints; test at 360px, 768px, 1280px.

---

## 12. Quiz content (`data/quiz.ts`)

```ts
export const quiz = [
  { q: "If voltage increases and resistance stays the same, current…",
    options: ["Increases","Decreases","Stays the same"], answer: 0, tag: "concept" },
  { q: "V = 10V, R = 5Ω. What is the current?",
    options: ["0.5 A","2 A","50 A"], answer: 1, tag: "numeric" },
  { q: "Which keeps the bulb safest?",
    options: ["High V, low R","Low V, high R","Max V, min R"], answer: 1, tag: "application" },
  { q: "Ohm's Law is written as…",
    options: ["I = V·R","I = V / R","I = R / V"], answer: 1, tag: "concept" },
  { q: "More resistance means the bulb gets…",
    options: ["Brighter","Dimmer","Hotter"], answer: 1, tag: "concept" },
];
```
Weak-area = the `tag` with the most wrong answers → drives report "what to revise".

---

## 13. Build order (so it's always demoable)

> Each milestone leaves a runnable, demo-able app. Never have a broken `main`.

1. **Scaffold:** Vite + TS + Tailwind + Framer Motion + Zustand. Tokens & `GlassCard`/`NeonButton`. *(Runs: empty themed shell.)*
2. **Physics core:** `physics.ts` + Vitest tests. *(Verified math.)*
3. **Lab Bench (static→reactive):** SVG scene, sliders wired to `labStore`, live formula + current readout + safety meter. *(The wow screen works.)*
4. **Bulb + particles + sparks + burnout:** glow scaling, particle speed/density, danger sparks, burnout/replace. *(It feels alive.)*
5. **View machine + screens shell:** Welcome map, Brief, transitions, TopHUD. *(Full flow navigable.)*
6. **Prediction + Quiz** with XP/feedback. *(Gamified loop closes.)*
7. **Mentor:** fallback first, then Gemini + streaming + debounce/cache. *(AI value, demo-safe.)*
8. **Report + localStorage persistence + export/copy.** *(Mission completes & saves.)*
9. **Polish pass:** responsive, reduced-motion, sound, perf profiling against §7, mobile particle scaling.
10. **Deploy to Vercel**, write README + `.env.local.example`, record a 60s demo clip.

---

## 14. `.env.local.example`
```
VITE_GEMINI_API_KEY=your_api_key_here
```
README must state: *the app is fully functional without a key* (fallback mentor), and that `VITE_*` keys are client-exposed — use a restricted free-tier key for demos.

---

## 15. Acceptance checklist (definition of done)

**Functionality**
- [ ] Sliders drive real `I = V/R`; current/power/brightness/heat all consistent.
- [ ] Safety meter transitions safe→bright→danger→burnout correctly; burnout pops bulb; replace resets.
- [ ] Particles speed/density track current; stop on burnout.
- [ ] Prediction: correct (+10 XP, green) / wrong (gentle correction) both work.
- [ ] Mentor explains live values; works **with and without** API key; never hangs.
- [ ] 5-question quiz with instant feedback, XP, progress, weak-area detection.
- [ ] Report: score/XP/learned/weak/next; copy + download + try-again all work.
- [ ] Progress, XP, streak persist across reload (localStorage); Mission 1 shows ✓.

**Quality (premium & smooth)**
- [ ] 60fps slider drag on mid laptop **and** a phone (profiled).
- [ ] No tree-wide re-renders on slider move (DevTools highlight check).
- [ ] No animated layout properties in hot paths.
- [ ] Fully responsive at 360 / 768 / 1280px; mobile bottom-sheet controls.
- [ ] `prefers-reduced-motion` honored.
- [ ] No console errors; Gemini failures degrade silently to fallback.
- [ ] JS < ~250KB gzipped; no 3D asset files; fast first load.

**Pitch**
- [ ] Missions 2 & 3 are attractive locked cards selling the roadmap.
- [ ] One-line problem statement lands in the first 5 seconds.
- [ ] 60-second demo: map → lab (drag → bulb glows → push to burnout) → predict → mentor → quiz → report.

---

## 16. Stretch (only if time remains — do not jeopardize the core)
- Sound design (Web Audio blips for correct/wrong/burnout).
- "Challenge mode": hit an exact target current within bounds for bonus XP.
- I–V curve trace that draws as you sweep voltage.
- Shareable report image (html-to-canvas) for social proof.
- Optional Three.js: *only* a simple primitive bulb if it adds depth without weight — skip if it risks perf.

---

### One-line north star
**Make a student in a town with no lab drag a slider, watch electrons speed up, see a bulb glow then pop, and *understand Ohm's Law in 30 seconds* — then get told "nice work, +10 XP."**
