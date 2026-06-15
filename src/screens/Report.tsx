import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { useGameStore } from '../store/gameStore';
import { useProgressStore } from '../store/progressStore';
import { useLabStore } from '../store/labStore';
import { getMission } from '../missions';
import { GlassCard } from '../components/ui/GlassCard';
import { NeonButton } from '../components/ui/NeonButton';
import { Mascot } from '../components/ui/Mascot';
import { useToast } from '../components/ui/Toast';
import { copyReport, downloadReport } from '../lib/storage';
import { sound } from '../lib/sound';
import type { MissionReport, QuizTag } from '../types';

const QUIZ_XP = 8;
const PREDICTION_XP = 10;
const COMPLETION_BONUS = 20;

export function Report() {
  const setView = useGameStore((s) => s.setView);
  const m = getMission(useGameStore((s) => s.missionId));
  const answers = useGameStore((s) => s.quizAnswers);
  const predictionResult = useGameStore((s) => s.predictionResult);
  const resetGame = useGameStore((s) => s.resetGame);

  const addXp = useProgressStore((s) => s.addXp);
  const touchStreak = useProgressStore((s) => s.touchStreak);
  const completeMission = useProgressStore((s) => s.completeMission);

  const resetLab = useLabStore((s) => s.reset);
  const push = useToast((s) => s.push);

  const report: MissionReport = useMemo(() => {
    const quiz = m.quiz;
    const score = answers.reduce<number>(
      (acc, a, i) => acc + (quiz[i] && a === quiz[i].answer ? 1 : 0),
      0,
    );
    // weak areas: tag(s) with the most wrong answers
    const wrongByTag: Record<string, number> = {};
    quiz.forEach((q, i) => {
      if (answers[i] !== q.answer) wrongByTag[q.tag] = (wrongByTag[q.tag] ?? 0) + 1;
    });
    const maxWrong = Math.max(0, ...Object.values(wrongByTag));
    const weakTags = Object.entries(wrongByTag)
      .filter(([, n]) => n === maxWrong && maxWrong > 0)
      .map(([t]) => t as QuizTag);

    const predictXp = predictionResult === 'correct' ? PREDICTION_XP : 0;
    const xpEarned = score * QUIZ_XP + predictXp + COMPLETION_BONUS;

    return {
      missionId: m.id,
      score,
      total: quiz.length,
      xpEarned,
      learned: m.report.learned,
      weakAreas: weakTags.map((t) => m.tagLabel[t]),
      reviseSuggestions: weakTags.length
        ? weakTags.map((t) => m.report.reviseFor(t))
        : [m.report.masteredTip],
      completedAtISO: new Date().toISOString(),
    };
  }, [answers, predictionResult, m]);

  // Persist once on mount.
  const saved = useRef(false);
  useEffect(() => {
    if (saved.current) return;
    saved.current = true;
    addXp(COMPLETION_BONUS); // quiz/prediction XP already added live
    touchStreak();
    completeMission(m.id, report);
    sound.correct();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [copied, setCopied] = useState(false);
  const pct = Math.round((report.score / report.total) * 100);

  function tryAgain() {
    resetGame();
    resetLab();
    setView('lab');
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <GlassCard glow className="!p-7">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 220, damping: 16 }}
          className="flex flex-col items-center text-center gap-2 mb-6"
        >
          <Mascot size={88} mood="celebrate" />
          <div className="text-xs uppercase tracking-widest text-ngreen">Mission Complete</div>
          <h2 className="font-display text-3xl font-bold">Nice work! 🎉</h2>
        </motion.div>

        {/* score ring + xp */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="glass !bg-white/[0.03] !rounded-2xl p-5 flex flex-col items-center">
            <ScoreRing pct={pct} />
            <div className="mt-2 text-sm text-text1">
              {report.score}/{report.total} correct
            </div>
          </div>
          <div className="glass !bg-white/[0.03] !rounded-2xl p-5 flex flex-col items-center justify-center">
            <div className="text-xs text-text1 uppercase tracking-wider">XP earned</div>
            <div className="font-display text-4xl font-bold text-cyan">+{report.xpEarned}</div>
            <div className="text-lg mt-1">🔥 streak updated</div>
          </div>
        </div>

        <Section title="What you learned" items={report.learned} />
        {report.weakAreas.length > 0 && (
          <Section title="Weak areas" items={report.weakAreas} tone="amber" />
        )}
        <Section title="What to revise next" items={report.reviseSuggestions} tone="cyan" />

        <div className="glass !bg-white/[0.03] !rounded-xl p-3 mt-4 text-sm">
          <span className="text-text1">Suggested next mission: </span>
          <span className="text-cyan font-medium">{m.report.nextMissionLabel}</span>
        </div>

        <div className="flex flex-wrap gap-3 mt-6">
          <NeonButton
            variant="ghost"
            onClick={async () => {
              const ok = await copyReport(report);
              setCopied(ok);
              push(ok ? 'Report copied' : 'Copy failed', ok ? 'info' : 'error');
            }}
          >
            {copied ? 'Copied ✓' : 'Copy report'}
          </NeonButton>
          <NeonButton variant="ghost" onClick={() => downloadReport(report)}>
            Download
          </NeonButton>
          <NeonButton variant="ghost" onClick={tryAgain}>
            Try again
          </NeonButton>
          <NeonButton className="flex-1" onClick={() => { resetGame(); setView('welcome'); }}>
            Back to missions →
          </NeonButton>
        </div>
      </GlassCard>
    </div>
  );
}

function Section({
  title,
  items,
  tone = 'default',
}: {
  title: string;
  items: string[];
  tone?: 'default' | 'amber' | 'cyan';
}) {
  const color = tone === 'amber' ? 'text-namber' : tone === 'cyan' ? 'text-cyan' : 'text-text0';
  return (
    <div className="mb-4">
      <h3 className="font-display font-semibold mb-2">{title}</h3>
      <ul className="space-y-1.5">
        {items.map((it, i) => (
          <li key={i} className={`text-sm flex gap-2 ${color}`}>
            <span className="opacity-60">•</span>
            <span className="text-text0/90">{it}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function ScoreRing({ pct }: { pct: number }) {
  const r = 34;
  const c = 2 * Math.PI * r;
  return (
    <svg width="90" height="90" viewBox="0 0 90 90">
      <circle cx="45" cy="45" r={r} fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="8" />
      <motion.circle
        cx="45"
        cy="45"
        r={r}
        fill="none"
        stroke="var(--neon-green)"
        strokeWidth="8"
        strokeLinecap="round"
        transform="rotate(-90 45 45)"
        strokeDasharray={c}
        initial={{ strokeDashoffset: c }}
        animate={{ strokeDashoffset: c * (1 - pct / 100) }}
        transition={{ duration: 1, ease: 'easeOut' }}
      />
      <text x="45" y="45" textAnchor="middle" dominantBaseline="central" className="font-display" fontSize="20" fontWeight="700" fill="#eaf2ff">
        {pct}%
      </text>
    </svg>
  );
}
