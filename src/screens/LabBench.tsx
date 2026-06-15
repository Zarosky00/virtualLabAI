import { Suspense, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useLabStore } from '../store/labStore';
import { useGameStore } from '../store/gameStore';
import { getMission } from '../missions';
import { SafetyMeter } from '../lab/SafetyMeter';
import { Slider } from '../components/ui/Slider';
import { GlassCard } from '../components/ui/GlassCard';
import { NeonButton } from '../components/ui/NeonButton';
import { AnimatedNumber } from '../components/ui/AnimatedNumber';
import { sound } from '../lib/sound';

export function LabBench() {
  const missionId = useGameStore((s) => s.missionId);
  const m = getMission(missionId);

  const loadedId = useLabStore((s) => s.missionId);
  const loadMission = useLabStore((s) => s.loadMission);
  // Swap the model in when arriving at a different mission's lab.
  useEffect(() => {
    if (loadedId !== missionId) loadMission(m);
  }, [missionId, loadedId, loadMission, m]);

  const sim = useLabStore((s) => s.sim);
  const burnt = useLabStore((s) => s.burnt);
  const setA = useLabStore((s) => s.setA);
  const setB = useLabStore((s) => s.setB);
  const replaceUnit = useLabStore((s) => s.replaceUnit);

  const setView = useGameStore((s) => s.setView);
  const quizReturn = useGameStore((s) => s.quizReturn);
  const returnToQuiz = useGameStore((s) => s.returnToQuiz);

  const [ctrlA, ctrlB] = m.controls;
  const Stage = m.Stage;
  const Graph = m.Graph;
  // Guard against a one-frame mismatch right after switching missions.
  const ready = loadedId === missionId;

  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      {quizReturn && (
        <div className="max-w-6xl mx-auto mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[rgba(34,227,255,0.1)] border border-[rgba(34,227,255,0.35)] px-4 py-3">
          <span className="text-sm text-cyan">
            🧪 Experiment freely — drag the sliders to see {m.info.concept} in action, then head back
            to your quiz question.
          </span>
          <NeonButton variant="primary" onClick={returnToQuiz}>
            ← Back to the question
          </NeonButton>
        </div>
      )}
      <div className="grid lg:grid-cols-[1.4fr_1fr] gap-5">
        {/* Lab stage */}
        <GlassCard className="!p-4 sm:!p-6 flex flex-col">
          <div className="flex items-center justify-between mb-2">
            <h2 className="font-display font-semibold text-lg">Lab Bench</h2>
            <span className="text-xs text-text1">Drag the sliders → watch it respond</span>
          </div>
          <div className="flex-1 flex items-center">{ready && <Stage />}</div>

          <AnimatePresence>
            {burnt && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="mt-3 flex items-center justify-between gap-3 rounded-xl bg-[rgba(255,90,110,0.12)] border border-[rgba(255,90,110,0.4)] p-3"
              >
                <span className="text-sm text-nred font-medium">{m.failure.message}</span>
                <NeonButton variant="danger" onClick={() => { sound.click(); replaceUnit(); }}>
                  {m.failure.action}
                </NeonButton>
              </motion.div>
            )}
          </AnimatePresence>
        </GlassCard>

        {/* Controls + readouts */}
        <div className="flex flex-col gap-4">
          <GlassCard className="space-y-5">
            <Slider
              label={ctrlA.label}
              unit={ctrlA.unit}
              value={sim.a}
              min={ctrlA.min}
              max={ctrlA.max}
              step={ctrlA.step}
              disabled={burnt}
              onChange={setA}
            />
            <Slider
              label={ctrlB.label}
              unit={ctrlB.unit}
              value={sim.b}
              min={ctrlB.min}
              max={ctrlB.max}
              step={ctrlB.step}
              disabled={burnt}
              onChange={setB}
            />

            {/* live formula */}
            <div className="font-mono text-sm bg-black/30 rounded-xl p-3 border border-[var(--glass-border)] overflow-x-auto">
              {m.formula(sim)}
            </div>

            {/* big primary readout */}
            <div className="flex items-end justify-between">
              <div>
                <div className="text-xs text-text1 uppercase tracking-wider">{m.primaryReadout.label}</div>
                <div className="font-display text-4xl font-bold text-cyan leading-none">
                  <AnimatedNumber value={sim.primary} decimals={m.primaryReadout.decimals} />
                  {m.primaryReadout.unit && <span className="text-xl text-text1 ml-1">{m.primaryReadout.unit}</span>}
                </div>
              </div>
              <div className="text-right">
                <div className="text-xs text-text1 uppercase tracking-wider">{m.secondaryReadout.label}</div>
                <div className="font-mono text-lg">
                  <AnimatedNumber value={sim.secondary} decimals={m.secondaryReadout.decimals} />
                  {m.secondaryReadout.unit && <span className="ml-1">{m.secondaryReadout.unit}</span>}
                </div>
              </div>
            </div>

            <SafetyMeter
              meter01={sim.meter01}
              status={sim.status}
              title={m.meter.title}
              labels={m.meter.labels}
              readout={m.meter.readout(sim)}
            />
          </GlassCard>

          <GlassCard className="!p-4">
            <div className="text-xs text-text1 uppercase tracking-wider mb-1">Live chart</div>
            <Suspense fallback={<div className="h-28 grid place-items-center text-text1 text-sm">Loading chart…</div>}>
              {ready && <Graph state={sim} />}
            </Suspense>
          </GlassCard>

          <div className="flex gap-3">
            {quizReturn ? (
              <NeonButton className="flex-1" onClick={returnToQuiz}>
                ← Back to the question
              </NeonButton>
            ) : (
              <>
                <NeonButton variant="ghost" className="flex-1" onClick={() => setView('brief')}>
                  ← Back
                </NeonButton>
                <NeonButton className="flex-1" onClick={() => setView('prediction')}>
                  Predict →
                </NeonButton>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
