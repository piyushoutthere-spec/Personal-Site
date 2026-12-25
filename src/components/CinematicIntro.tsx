import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { FastForward } from 'lucide-react';
import { IDENTITY } from '../data/universe';

interface CinematicIntroProps {
  onComplete: () => void;
  reducedMotion: boolean;
}

const LETTERS = IDENTITY.displayName.split('');

export function CinematicIntro({ onComplete, reducedMotion }: CinematicIntroProps) {
  const [burst, setBurst] = useState(false);

  useEffect(() => {
    if (reducedMotion) {
      onComplete();
      return;
    }

    const burstTimer = window.setTimeout(() => setBurst(true), 2950);
    const doneTimer = window.setTimeout(() => onComplete(), 3850);
    return () => {
      window.clearTimeout(burstTimer);
      window.clearTimeout(doneTimer);
    };
  }, [onComplete, reducedMotion]);

  return (
    <motion.div
      className="intro-overlay"
      role="dialog"
      aria-label="Cinematic introduction"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.55, ease: 'easeOut' } }}
    >
      <div className="intro-particles" aria-hidden="true" />

      <div className="intro-core-wrap" aria-hidden="true">
        <motion.div
          className="intro-ring intro-ring-3"
          initial={{ scale: 0.2, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1.1, delay: 0.45, ease: [0.22, 1, 0.36, 1] }}
        />
        <motion.div
          className="intro-ring intro-ring-2"
          initial={{ scale: 0.3, opacity: 0, rotate: -48 }}
          animate={{ scale: 1, opacity: 1, rotate: -24 }}
          transition={{ duration: 1.0, delay: 0.65, ease: [0.22, 1, 0.36, 1] }}
        />
        <motion.div
          className="intro-ring intro-ring-1"
          initial={{ scale: 0.4, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.9, delay: 0.55, ease: [0.22, 1, 0.36, 1] }}
        />
        <motion.div
          className="intro-orb"
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: [0, 1.12, 1], opacity: 1 }}
          transition={{ duration: 1.05, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>

      <div className="intro-wordmark">
        <div className="intro-letters" aria-label={IDENTITY.displayName}>
          {LETTERS.map((ch, idx) => (
            <motion.span
              key={`${ch}-${idx}`}
              initial={{ opacity: 0, y: 24, filter: 'blur(8px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              transition={{
                duration: 0.45,
                delay: 1.05 + idx * 0.11,
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              {ch}
            </motion.span>
          ))}
        </div>

        <motion.p
          className="intro-tagline"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 1.85, ease: 'easeOut' }}
        >
          {IDENTITY.tagline}
        </motion.p>
      </div>

      <AnimatePresence>
        {burst && (
          <motion.div
            className="intro-light-burst"
            aria-hidden="true"
            initial={{ scale: 0.05, opacity: 0 }}
            animate={{ scale: 1.75, opacity: [0, 0.95, 0] }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          />
        )}
      </AnimatePresence>

      <button type="button" className="intro-skip" onClick={onComplete}>
        Skip Intro <FastForward size={14} />
      </button>
    </motion.div>
  );
}
