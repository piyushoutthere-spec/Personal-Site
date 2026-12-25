import { AnimatePresence, motion } from 'framer-motion';

interface PortalOverlayProps {
  pulseKey: number;
  label?: string | null;
}

export function PortalOverlay({ pulseKey, label }: PortalOverlayProps) {
  return (
    <AnimatePresence>
      {pulseKey > 0 && (
        <motion.div
          key={pulseKey}
          className="portal-overlay"
          aria-hidden="true"
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 0.95, 0] }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
        >
          <motion.div
            className="portal-ring"
            initial={{ scale: 0.04, opacity: 0.9 }}
            animate={{ scale: 1.5, opacity: 0 }}
            transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
          />
          {label && (
            <motion.span
              style={{
                position: 'fixed',
                fontFamily: 'var(--font-mono)',
                fontSize: '0.78rem',
                letterSpacing: '0.28em',
                color: '#dffcff',
                textTransform: 'uppercase',
              }}
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: [0, 1, 0], scale: 1.04 }}
              transition={{ duration: 0.65 }}
            >
              {label}
            </motion.span>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
