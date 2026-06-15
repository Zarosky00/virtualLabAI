import { motion } from 'framer-motion';
import { useGameStore } from '../store/gameStore';
import { getMission } from '../missions';
import { Mascot } from '../components/ui/Mascot';
import { GlassCard } from '../components/ui/GlassCard';
import { NeonButton } from '../components/ui/NeonButton';
import { Typewriter } from '../components/ui/Typewriter';
import { VoiceControls } from '../components/ui/VoiceControls';

export function MissionBrief() {
  const setView = useGameStore((s) => s.setView);
  const m = getMission(useGameStore((s) => s.missionId));

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 sm:py-12">
      <GlassCard glow className="!p-7">
        <div className="flex items-start gap-4">
          <Mascot size={88} />
          <div className="flex-1">
            <div className="flex items-center justify-between gap-2 mb-1">
              <div className="text-xs uppercase tracking-widest" style={{ color: m.accent }}>
                Mission {m.index} · {m.subject}
              </div>
              <VoiceControls id="brief" text={m.briefText} autoPlay />
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold mb-4">{m.title}</h2>

            <div className="glass !bg-white/[0.03] !rounded-2xl p-4 mb-4 relative">
              <div className="absolute -left-2 top-5 w-3 h-3 rotate-45 bg-white/[0.03] border-l border-b border-[var(--glass-border)]" />
              <p className="text-text0 leading-relaxed">
                <Typewriter text={m.briefText} />
              </p>
            </div>

            <div className="grid sm:grid-cols-3 gap-3 mb-6">
              <Info label="Goal" value={m.info.goal} />
              <Info label="Concept" value={m.info.concept} />
              <Info label="Real-world use" value={m.info.realWorld} />
            </div>

            <motion.div whileHover={{ x: 2 }}>
              <NeonButton onClick={() => setView('lab')}>Enter the Lab →</NeonButton>
            </motion.div>
          </div>
        </div>
      </GlassCard>
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="glass !bg-white/[0.03] !rounded-xl p-3">
      <div className="text-[11px] uppercase tracking-wider text-text1 mb-1">{label}</div>
      <div className="text-sm font-medium">{value}</div>
    </div>
  );
}
