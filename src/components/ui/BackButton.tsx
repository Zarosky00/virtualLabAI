import { motion } from 'framer-motion';
import { sound } from '../../lib/sound';

interface Props {
  onClick: () => void;
}

/** Global back-navigation control shown in the mission HUD. */
export function BackButton({ onClick }: Props) {
  return (
    <motion.button
      type="button"
      aria-label="Go back"
      initial={{ x: -20, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      whileHover={{ scale: 1.06, x: -2 }}
      whileTap={{ scale: 0.94 }}
      transition={{ type: 'spring', stiffness: 320, damping: 24 }}
      onClick={() => {
        sound.click();
        onClick();
      }}
      className="glass !rounded-2xl shrink-0 h-full px-3.5 py-2.5 flex items-center gap-1.5 text-text0 hover:text-cyan select-none"
    >
      <span className="text-lg leading-none">←</span>
      <span className="hidden sm:inline font-display font-semibold text-sm">Back</span>
    </motion.button>
  );
}
