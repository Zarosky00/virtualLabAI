import { useState } from 'react';
import { motion } from 'framer-motion';
import { useGameStore } from '../store/gameStore';
import { useProgressStore } from '../store/progressStore';
import { getMission } from '../missions';
import { GlassCard } from '../components/ui/GlassCard';
import { NeonButton } from '../components/ui/NeonButton';
import { Mascot } from '../components/ui/Mascot';
import { useToast } from '../components/ui/Toast';
import { sound } from '../lib/sound';

const XP_REWARD = 10;

export function Prediction() {
  const setView = useGameStore((s) => s.setView);
  const setPrediction = useGameStore((s) => s.setPrediction);
  const m = getMission(useGameStore((s) => s.missionId));
  const addXp = useProgressStore((s) => s.addXp);
  const push = useToast((s) => s.push);

  const { question, options, correct, explainRight, explainWrong } = m.prediction;

  const [picked, setPicked] = useState<number | null>(null);
  const [awarded, setAwarded] = useState(false);

  const answered = picked !== null;
  const isCorrect = picked === correct;

  function choose(i: number) {
    if (answered) return;
    setPicked(i);
    if (i === correct) {
      setPrediction('correct');
      if (!awarded) {
        addXp(XP_REWARD);
        setAwarded(true);
        push(`+${XP_REWARD} XP`, 'xp');
        sound.correct();
      }
    } else {
      setPrediction('wrong');
      sound.wrong();
    }
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <GlassCard glow className="!p-7">
        <div className="flex items-center gap-3 mb-5">
          <Mascot size={64} mood={answered ? (isCorrect ? 'celebrate' : 'alert') : 'happy'} />
          <div>
            <div className="text-xs uppercase tracking-widest text-cyan">Prediction Challenge</div>
            <h2 className="font-display text-2xl font-bold">{question}</h2>
          </div>
        </div>

        <div className="space-y-3">
          {options.map((opt, i) => {
            const isPicked = picked === i;
            const showCorrect = answered && i === correct;
            const showWrong = answered && isPicked && i !== correct;
            return (
              <motion.button
                key={i}
                onClick={() => choose(i)}
                disabled={answered}
                whileHover={!answered ? { scale: 1.02 } : {}}
                whileTap={!answered ? { scale: 0.98 } : {}}
                animate={showWrong ? { x: [0, -8, 8, -6, 6, 0] } : {}}
                transition={{ duration: 0.4 }}
                className={`w-full text-left rounded-2xl p-4 border transition-colors font-medium ${
                  showCorrect
                    ? 'bg-[rgba(61,255,162,0.15)] border-[var(--neon-green)] text-ngreen'
                    : showWrong
                      ? 'bg-[rgba(255,194,75,0.12)] border-[var(--neon-amber)] text-namber'
                      : 'glass hover:bg-white/10 border-[var(--glass-border)]'
                }`}
              >
                {opt}
                {showCorrect && ' ✓'}
              </motion.button>
            );
          })}
        </div>

        {answered && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-5 text-sm leading-relaxed"
          >
            {isCorrect ? (
              <p className="text-ngreen">{explainRight}</p>
            ) : (
              <p className="text-namber">{explainWrong}</p>
            )}
          </motion.div>
        )}

        <div className="flex gap-3 mt-6">
          <NeonButton variant="ghost" className="flex-1" onClick={() => setView('lab')}>
            ← Back to lab
          </NeonButton>
          <NeonButton className="flex-1" disabled={!answered} onClick={() => setView('mentor')}>
            Continue →
          </NeonButton>
        </div>
      </GlassCard>
    </div>
  );
}
