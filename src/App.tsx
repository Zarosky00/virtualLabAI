import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useGameStore } from './store/gameStore';
import { useTtsStore } from './store/ttsStore';
import { TopHUD } from './components/hud/TopHUD';
import { BackButton } from './components/ui/BackButton';
import { ToastHost } from './components/ui/Toast';
import { Welcome } from './screens/Welcome';
import { MissionBrief } from './screens/MissionBrief';
import { LabBench } from './screens/LabBench';
import { Prediction } from './screens/Prediction';
import { MentorExplanation } from './screens/MentorExplanation';
import { Quiz } from './screens/Quiz';
import { Report } from './screens/Report';
import type { View } from './types';

// Progress through the in-mission flow, for the HUD bar.
const FLOW_PROGRESS: Record<View, number> = {
  welcome: 0,
  brief: 0.1,
  lab: 0.3,
  prediction: 0.5,
  mentor: 0.65,
  quiz: 0.85,
  report: 1,
};

const SCREENS: Record<View, React.ComponentType> = {
  welcome: Welcome,
  brief: MissionBrief,
  lab: LabBench,
  prediction: Prediction,
  mentor: MentorExplanation,
  quiz: Quiz,
  report: Report,
};

export default function App() {
  const view = useGameStore((s) => s.view);
  const goBack = useGameStore((s) => s.goBack);
  const canGoBack = useGameStore((s) => s.history.length > 0);
  const Screen = SCREENS[view];
  const inMission = view !== 'welcome';

  // Stop any of Volt's speech when the screen changes.
  const stopVoice = useTtsStore((s) => s.stop);
  useEffect(() => {
    stopVoice();
  }, [view, stopVoice]);

  return (
    <div className="relative min-h-full">
      <div className="circuit-grid" aria-hidden />
      <ToastHost />

      <div className="relative z-10">
        {inMission && (
          <div className="sticky top-0 z-20 px-4 pt-3 pb-2 backdrop-blur-sm">
            <div className="max-w-6xl mx-auto flex items-stretch gap-2 sm:gap-3">
              {canGoBack && <BackButton onClick={goBack} />}
              <div className="flex-1 min-w-0">
                <TopHUD missionProgress={FLOW_PROGRESS[view]} />
              </div>
            </div>
          </div>
        )}

        <AnimatePresence mode="wait">
          <motion.main
            key={view}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ type: 'spring', stiffness: 260, damping: 28 }}
          >
            <Screen />
          </motion.main>
        </AnimatePresence>

        <footer className="relative z-10 text-center text-xs text-text1/50 py-6">
          LabMate AI · Interactive STEM learning · Powered by real physics + Gemini
        </footer>
      </div>
    </div>
  );
}
