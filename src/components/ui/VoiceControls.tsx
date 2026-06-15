import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { useProgressStore } from '../../store/progressStore';
import { useTtsStore } from '../../store/ttsStore';
import { sound } from '../../lib/sound';

interface Props {
  /** Unique id for the text this control speaks (lets it show play vs. stop). */
  id: string;
  /** The text to read aloud. */
  text: string;
  /** Hide the play/stop button and only show the global on/off toggle. */
  toggleOnly?: boolean;
  /** Automatically read `text` aloud when it becomes available (if voice on). */
  autoPlay?: boolean;
  className?: string;
}

const iconBtn =
  'inline-flex items-center justify-center w-9 h-9 rounded-full bg-white/5 ' +
  'border border-[var(--glass-border)] text-text0 hover:bg-white/10 ' +
  'transition-colors disabled:opacity-40 disabled:cursor-not-allowed select-none';

/**
 * Voice controls for Volt:
 *  - A speaker toggle that enables/disables TTS globally (persisted).
 *  - A play/stop button for the specific `text` (hidden in toggleOnly mode).
 */
export function VoiceControls({
  id,
  text,
  toggleOnly = false,
  autoPlay = false,
  className = '',
}: Props) {
  const voiceEnabled = useProgressStore((s) => s.voiceEnabled);
  const toggleVoice = useProgressStore((s) => s.toggleVoice);

  const speakingId = useTtsStore((s) => s.speakingId);
  const speak = useTtsStore((s) => s.speak);
  const stop = useTtsStore((s) => s.stop);

  const isThisSpeaking = speakingId === id;

  // Auto-read when enabled. Deferred a tick so it runs *after* App's
  // stop-on-screen-change effect (which fires on the same commit). Cleanup
  // stops playback when this control leaves the screen.
  useEffect(() => {
    if (toggleOnly || !autoPlay || !voiceEnabled || !text) return;
    const t = setTimeout(() => speak(id, text), 0);
    return () => {
      clearTimeout(t);
      if (useTtsStore.getState().speakingId === id) stop();
    };
  }, [id, text, autoPlay, toggleOnly, voiceEnabled, speak, stop]);

  const handleToggle = () => {
    sound.click();
    if (voiceEnabled) stop(); // turning off → silence anything playing
    toggleVoice();
  };

  const handlePlayStop = () => {
    sound.click();
    if (isThisSpeaking) stop();
    else speak(id, text);
  };

  return (
    <div className={`flex items-center gap-1.5 ${className}`}>
      <motion.button
        whileTap={{ scale: 0.9 }}
        onClick={handleToggle}
        aria-pressed={voiceEnabled}
        aria-label={voiceEnabled ? 'Mute Volt voice' : 'Unmute Volt voice'}
        title={voiceEnabled ? 'Voice on' : 'Voice off'}
        className={`${iconBtn} ${voiceEnabled ? 'text-cyan' : ''}`}
      >
        {voiceEnabled ? '🔊' : '🔇'}
      </motion.button>

      {!toggleOnly && (
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={handlePlayStop}
          disabled={!voiceEnabled || !text}
          aria-label={isThisSpeaking ? 'Stop reading' : 'Read aloud'}
          title={isThisSpeaking ? 'Stop' : 'Read aloud'}
          className={iconBtn}
        >
          {isThisSpeaking ? '⏹' : '▶'}
        </motion.button>
      )}
    </div>
  );
}
