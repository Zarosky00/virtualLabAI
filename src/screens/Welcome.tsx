import { motion } from 'framer-motion';
import { useGameStore } from '../store/gameStore';
import { useProgressStore } from '../store/progressStore';
import { Mascot } from '../components/ui/Mascot';
import { NeonButton } from '../components/ui/NeonButton';
import { MISSIONS } from '../missions';

export function Welcome() {
  const setView = useGameStore((s) => s.setView);
  const setMission = useGameStore((s) => s.setMission);
  const isCompleted = useProgressStore((s) => s.isCompleted);

  function start(id: string) {
    setMission(id);
    setView('brief');
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 sm:py-12">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col items-center text-center gap-3 mb-10"
      >
        <Mascot size={84} mood="happy" />
        <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight">
          LabMate <span className="text-cyan">AI</span>
        </h1>
        <p className="text-text1 max-w-xl">
          Interactive STEM labs — interact, predict, experiment, and get instant AI-mentored
          feedback. Zero hardware, all in your browser.
        </p>
      </motion.div>

      {/* winding mission path */}
      <div className="relative">
        <svg
          className="absolute inset-0 w-full h-full pointer-events-none"
          preserveAspectRatio="none"
          viewBox="0 0 100 100"
        >
          <path
            d="M 18 12 C 70 18, 30 45, 78 52 C 30 60, 70 82, 22 90"
            fill="none"
            stroke="rgba(79,124,255,0.3)"
            strokeWidth="0.8"
            strokeDasharray="2 2"
          />
        </svg>

        <div className="relative flex flex-col gap-6">
          {MISSIONS.map((m, i) => {
            const done = isCompleted(m.id);
            const align = i % 2 === 0 ? 'sm:self-start' : 'sm:self-end';
            return (
              <motion.div
                key={m.id}
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + i * 0.12, type: 'spring', stiffness: 220, damping: 22 }}
                className={`glass w-full sm:w-[58%] p-5 ${align} shadow-glow`}
                style={{ boxShadow: `0 0 22px ${m.accent}33` }}
              >
                <div className="flex items-center gap-4">
                  <motion.div
                    className="text-4xl"
                    animate={{ scale: [1, 1.12, 1] }}
                    transition={{ repeat: Infinity, duration: 2.4, ease: 'easeInOut', delay: i * 0.3 }}
                  >
                    {m.emoji}
                  </motion.div>
                  <div className="flex-1">
                    <div className="text-xs uppercase tracking-wider" style={{ color: m.accent }}>
                      {m.subject}
                    </div>
                    <div className="font-display font-semibold text-lg">{m.title}</div>
                    {done ? (
                      <div className="text-xs text-ngreen mt-1">✓ Completed — replay anytime</div>
                    ) : (
                      <div className="text-xs text-cyan mt-1">Ready — jump in</div>
                    )}
                  </div>
                  <NeonButton onClick={() => start(m.id)} variant={done ? 'ghost' : 'primary'}>
                    {done ? 'Replay' : 'Start'}
                  </NeonButton>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
