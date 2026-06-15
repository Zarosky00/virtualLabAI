import { motion } from 'framer-motion';
import { useProgressStore } from '../../store/progressStore';
import { ProgressBar } from '../ui/ProgressBar';
import { VoiceControls } from '../ui/VoiceControls';

interface Props {
  /** 0..1 progress through the current mission flow. */
  missionProgress?: number;
}

export function TopHUD({ missionProgress = 0 }: Props) {
  const xp = useProgressStore((s) => s.xp);
  const streak = useProgressStore((s) => s.streak);
  const completed = useProgressStore((s) => s.completedMissions.length);

  return (
    <motion.div
      initial={{ y: -30, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 240, damping: 26 }}
      className="glass !rounded-2xl px-4 py-2.5 flex items-center gap-4 sm:gap-6"
    >
      <div className="flex items-center gap-2">
        <span className="text-cyan text-lg">⚡</span>
        <span className="font-display font-bold">{xp}</span>
        <span className="text-text1 text-xs">XP</span>
      </div>
      <div className="flex items-center gap-1.5">
        <span className="text-lg">🔥</span>
        <span className="font-display font-bold">{streak}</span>
      </div>
      <div className="hidden sm:flex items-center gap-1.5 text-text1 text-sm">
        <span>✅</span>
        <span className="font-mono">{completed}/3</span>
      </div>
      <div className="flex-1 min-w-[60px]">
        <ProgressBar value={missionProgress} />
      </div>
      <VoiceControls id="global" text="" toggleOnly />
    </motion.div>
  );
}
