import { motion } from 'framer-motion';
import { useTtsStore } from '../../store/ttsStore';

interface Props {
  size?: number;
  mood?: 'happy' | 'alert' | 'celebrate';
}

/** "Volt" — a friendly glowing spark orb mentor. */
export function Mascot({ size = 96, mood = 'happy' }: Props) {
  const speaking = useTtsStore((s) => s.isSpeaking);

  const eyeY = mood === 'alert' ? 26 : 28;
  const mouth =
    mood === 'celebrate'
      ? 'M22 40 q10 12 20 0'
      : mood === 'alert'
        ? 'M24 42 q8 -5 16 0'
        : 'M24 40 q8 7 16 0';

  // Open-mouth shape used while talking. Same command structure (single
  // quadratic) as the closed mouths so framer-motion can interpolate the
  // numbers smoothly — just a deeper curve to read as an open "talking" mouth.
  const mouthOpen =
    mood === 'celebrate'
      ? 'M22 38 q10 18 20 0'
      : mood === 'alert'
        ? 'M24 40 q8 12 16 0'
        : 'M24 38 q8 15 16 0';

  return (
    <motion.svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{
        scale: 1,
        opacity: 1,
        y: [0, -4, 0],
      }}
      transition={{
        y: { repeat: Infinity, duration: 3, ease: 'easeInOut' },
        scale: { type: 'spring', stiffness: 260, damping: 18 },
      }}
      style={{ filter: 'drop-shadow(0 0 18px rgba(34,227,255,.6))' }}
    >
      <defs>
        <radialGradient id="volt-body" cx="50%" cy="42%" r="58%">
          <stop offset="0%" stopColor="#d9fbff" />
          <stop offset="45%" stopColor="#22e3ff" />
          <stop offset="100%" stopColor="#4f7cff" />
        </radialGradient>
      </defs>
      <circle cx="32" cy="32" r="22" fill="url(#volt-body)" />
      {/* sparks halo */}
      <g opacity="0.8" stroke="#bff8ff" strokeWidth="2" strokeLinecap="round">
        <line x1="32" y1="4" x2="32" y2="10" />
        <line x1="56" y1="20" x2="51" y2="23" />
        <line x1="8" y1="20" x2="13" y2="23" />
      </g>
      {/* eyes */}
      <motion.g
        animate={{ scaleY: [1, 1, 0.1, 1] }}
        transition={{ repeat: Infinity, duration: 4, times: [0, 0.92, 0.96, 1] }}
        style={{ transformOrigin: 'center' }}
      >
        <circle cx="25" cy={eyeY} r="3.4" fill="#07101f" />
        <circle cx="39" cy={eyeY} r="3.4" fill="#07101f" />
      </motion.g>
      {/* mouth — morphs between closed (mood) and open while speaking */}
      <motion.path
        stroke="#07101f"
        strokeWidth="3"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
        animate={speaking ? { d: [mouth, mouthOpen, mouth] } : { d: mouth }}
        transition={
          speaking
            ? { repeat: Infinity, duration: 0.32, ease: 'easeInOut' }
            : { duration: 0.2 }
        }
      />
    </motion.svg>
  );
}
