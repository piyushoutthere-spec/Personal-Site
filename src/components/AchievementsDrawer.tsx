import { motion } from 'framer-motion';
import { Lock, Trophy, X } from 'lucide-react';
import { ACHIEVEMENTS } from '../data/universe';

interface AchievementsDrawerProps {
  unlockedIds: string[];
  onClose: () => void;
}

export function AchievementsDrawer({ unlockedIds, onClose }: AchievementsDrawerProps) {
  return (
    <motion.div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Exploration Achievements"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        className="modal-frame"
        style={{ maxWidth: 780 }}
        initial={{ scale: 0.94, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div>
            <span className="eyebrow" style={{ marginBottom: '0.4rem' }}>
              <Trophy size={14} /> Optional Discoveries
            </span>
            <h2 className="section-heading" style={{ fontSize: 'clamp(1.6rem, 3vw, 2.2rem)', margin: 0 }}>
              Achievements ({unlockedIds.length}/{ACHIEVEMENTS.length})
            </h2>
          </div>
          <button type="button" className="icon-close-btn" onClick={onClose} aria-label="Close achievements">
            <X size={18} />
          </button>
        </div>

        <div className="achievement-grid">
          {ACHIEVEMENTS.map((ach) => {
            const unlocked = unlockedIds.includes(ach.id);
            return (
              <div key={ach.id} className={`achievement-item ${unlocked ? 'unlocked' : ''}`}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                  <strong style={{ fontSize: '0.96rem' }}>{ach.title}</strong>
                  {unlocked ? <Trophy size={14} color="var(--accent)" /> : <Lock size={14} color="var(--text-muted)" />}
                </div>
                <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--text-secondary)', lineHeight: 1.55 }}>
                  {unlocked ? ach.description : ach.hint}
                </p>
              </div>
            );
          })}
        </div>
      </motion.div>
    </motion.div>
  );
}
