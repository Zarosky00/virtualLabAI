import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useLabStore } from '../store/labStore';
import { useGameStore } from '../store/gameStore';
import { getMission } from '../missions';
import { GlassCard } from '../components/ui/GlassCard';
import { NeonButton } from '../components/ui/NeonButton';
import { Mascot } from '../components/ui/Mascot';
import { Typewriter } from '../components/ui/Typewriter';
import { VoiceControls } from '../components/ui/VoiceControls';
import { getMentorExplanation } from '../lib/mentor';

export function MentorExplanation() {
  const setView = useGameStore((s) => s.setView);
  const m = getMission(useGameStore((s) => s.missionId));
  const sim = useLabStore((s) => s.sim);

  const [ctrlA, ctrlB] = m.controls;
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);
  const [source, setSource] = useState<'gemini' | 'fallback'>('fallback');

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    getMentorExplanation(m, sim).then((res) => {
      if (cancelled) return;
      setText(res.text);
      setSource(res.source);
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fmt = (v: number, d: number, unit: string) => `${v.toFixed(d)}${unit ? ' ' + unit : ''}`;

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <GlassCard glow className="!p-7">
        <div className="flex items-center gap-3 mb-5">
          <Mascot size={72} mood={sim.status === 'safe' ? 'happy' : 'alert'} />
          <div className="flex-1">
            <div className="text-xs uppercase tracking-widest text-cyan">Mentor · Volt</div>
            <h2 className="font-display text-2xl font-bold">Here's what just happened</h2>
          </div>
          <VoiceControls id="mentor" text={loading ? '' : text} autoPlay={!loading} />
        </div>

        {/* live state chips */}
        <div className="flex flex-wrap gap-2 mb-4 font-mono text-xs">
          <Chip>{fmt(sim.a, 1, ctrlA.unit)}</Chip>
          <Chip>{fmt(sim.b, 1, ctrlB.unit)}</Chip>
          <Chip>{fmt(sim.primary, m.primaryReadout.decimals, m.primaryReadout.unit)}</Chip>
          <Chip>{fmt(sim.secondary, m.secondaryReadout.decimals, m.secondaryReadout.unit)}</Chip>
          <Chip>{sim.status}</Chip>
        </div>

        <div className="glass !bg-white/[0.03] !rounded-2xl p-4 min-h-[96px]">
          {loading ? (
            <div className="flex items-center gap-2 text-text1">
              <motion.span
                animate={{ opacity: [0.3, 1, 0.3] }}
                transition={{ repeat: Infinity, duration: 1.2 }}
              >
                Volt is cooking up a hot take…
              </motion.span>
            </div>
          ) : (
            <p className="leading-relaxed text-text0">
              <Typewriter text={text} speed={16} />
            </p>
          )}
        </div>

        <div className="mt-3 text-[11px] text-text1/70">
          {source === 'gemini' ? '✨ Explained live by Gemini' : '💡 Mentor (offline fallback)'}
        </div>

        <div className="flex gap-3 mt-6">
          <NeonButton variant="ghost" className="flex-1" onClick={() => setView('lab')}>
            ← Tweak the lab
          </NeonButton>
          <NeonButton className="flex-1" onClick={() => setView('quiz')}>
            Take the quiz →
          </NeonButton>
        </div>
      </GlassCard>
    </div>
  );
}

function Chip({ children }: { children: React.ReactNode }) {
  return (
    <span className="px-2.5 py-1 rounded-full bg-white/5 border border-[var(--glass-border)] text-text1">
      {children}
    </span>
  );
}
