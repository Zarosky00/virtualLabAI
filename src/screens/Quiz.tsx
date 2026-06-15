import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useGameStore } from '../store/gameStore';
import { useProgressStore } from '../store/progressStore';
import { getMission } from '../missions';
import { GlassCard } from '../components/ui/GlassCard';
import { NeonButton } from '../components/ui/NeonButton';
import { ProgressBar } from '../components/ui/ProgressBar';
import { useToast } from '../components/ui/Toast';
import { sound } from '../lib/sound';

const XP_PER_CORRECT = 8;

export function Quiz() {
  const setView = useGameStore((s) => s.setView);
  const m = getMission(useGameStore((s) => s.missionId));
  const quiz = m.quiz;
  const quizIndex = useGameStore((s) => s.quizIndex);
  const answers = useGameStore((s) => s.quizAnswers);
  const quizReturn = useGameStore((s) => s.quizReturn);
  const startQuiz = useGameStore((s) => s.startQuiz);
  const answerQuiz = useGameStore((s) => s.answerQuiz);
  const nextQuiz = useGameStore((s) => s.nextQuiz);
  const goToLabFromQuiz = useGameStore((s) => s.goToLabFromQuiz);
  const addXp = useProgressStore((s) => s.addXp);
  const push = useToast((s) => s.push);

  const [picked, setPicked] = useState<number | null>(null);
  // Capture whether we arrived back from a lab detour, then clear the flag.
  const [justReturned] = useState(quizReturn);

  // Initialize answer array on first mount; clear any lab-detour flag.
  useEffect(() => {
    if (answers.length !== quiz.length) startQuiz(quiz.length);
    if (quizReturn) useGameStore.setState({ quizReturn: false });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const q = quiz[quizIndex];
  const answered = picked !== null;
  const isLast = quizIndex === quiz.length - 1;

  function choose(i: number) {
    if (answered) return;
    setPicked(i);
    answerQuiz(quizIndex, i);
    if (i === q.answer) {
      addXp(XP_PER_CORRECT);
      push(`+${XP_PER_CORRECT} XP`, 'xp');
      sound.correct();
    } else {
      sound.wrong();
    }
  }

  function advance() {
    if (isLast) {
      setView('report');
    } else {
      nextQuiz();
      setPicked(null);
    }
  }

  if (!q) return null;

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <div className="mb-4 flex items-center gap-3">
        <span className="text-sm text-text1 font-mono">
          {quizIndex + 1}/{quiz.length}
        </span>
        <ProgressBar value={(quizIndex + (answered ? 1 : 0)) / quiz.length} className="flex-1" />
      </div>

      {justReturned && !answered && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-4 rounded-xl bg-[rgba(34,227,255,0.1)] border border-[rgba(34,227,255,0.35)] px-4 py-2.5 text-sm text-cyan"
        >
          🧪 Welcome back! Now that you've tested it in the lab, give this question another go.
        </motion.div>
      )}

      <AnimatePresence mode="wait">
        <motion.div
          key={quizIndex}
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -24 }}
          transition={{ type: 'spring', stiffness: 260, damping: 26 }}
        >
          <GlassCard glow className="!p-7">
            <div className="text-xs uppercase tracking-widest text-cyan mb-2">{q.tag}</div>
            <h2 className="font-display text-xl sm:text-2xl font-bold mb-5">{q.q}</h2>

            <div className="space-y-3">
              {q.options.map((opt, i) => {
                const showCorrect = answered && i === q.answer;
                const showWrong = answered && picked === i && i !== q.answer;
                return (
                  <motion.button
                    key={i}
                    onClick={() => choose(i)}
                    disabled={answered}
                    whileHover={!answered ? { scale: 1.02 } : {}}
                    whileTap={!answered ? { scale: 0.98 } : {}}
                    animate={showWrong ? { x: [0, -8, 8, -6, 6, 0] } : {}}
                    className={`w-full text-left rounded-2xl p-4 border font-medium ${
                      showCorrect
                        ? 'bg-[rgba(61,255,162,0.15)] border-[var(--neon-green)] text-ngreen'
                        : showWrong
                          ? 'bg-[rgba(255,90,110,0.12)] border-[var(--neon-red)] text-nred'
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
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-6 space-y-3">
                {picked !== q.answer && (
                  <>
                    <p className="text-sm text-namber">
                      Not quite. Head into the lab, experiment with the sliders, then come back and
                      try this question again.
                    </p>
                    <NeonButton variant="success" className="w-full" onClick={goToLabFromQuiz}>
                      🧪 Test it in the lab
                    </NeonButton>
                  </>
                )}
                <NeonButton
                  variant={picked === q.answer ? 'primary' : 'ghost'}
                  className="w-full"
                  onClick={advance}
                >
                  {picked === q.answer
                    ? isLast
                      ? 'See your report →'
                      : 'Next question →'
                    : isLast
                      ? 'Skip & see report →'
                      : 'Skip to next question →'}
                </NeonButton>
              </motion.div>
            )}
          </GlassCard>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
