import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Moon, Sparkles, X } from 'lucide-react';
import { HIDDEN_MESSAGES } from '../data/universe';

interface SecretRoomModalProps {
  onClose: () => void;
  onTriggerMidnight: () => void;
  midnightActive: boolean;
}

export function SecretRoomModal({
  onClose,
  onTriggerMidnight,
  midnightActive,
}: SecretRoomModalProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let phase = 0;

    const resize = () => {
      canvas.width = canvas.clientWidth * Math.min(window.devicePixelRatio || 1, 2);
      canvas.height = canvas.clientHeight * Math.min(window.devicePixelRatio || 1, 2);
    };
    resize();
    window.addEventListener('resize', resize);

    const draw = () => {
      phase += 0.025;
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      const bg = ctx.createRadialGradient(w * 0.5, h * 0.5, 10, w * 0.5, h * 0.5, w * 0.55);
      bg.addColorStop(0, 'rgba(125, 104, 255, 0.25)');
      bg.addColorStop(1, 'rgba(5, 3, 18, 0.96)');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Harmonic wave ribbons
      for (let line = 0; line < 4; line++) {
        ctx.beginPath();
        for (let x = 0; x <= w; x += 6) {
          const norm = x / w;
          const amp = (20 + line * 9) * (Math.sin(norm * Math.PI));
          const y = h / 2 + Math.sin(norm * 8 + phase + line * 0.75) * amp;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle =
          line % 2 === 0 ? 'rgba(224, 122, 255, 0.52)' : 'rgba(56, 232, 255, 0.45)';
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      // Orbiting signal nodes
      for (let i = 0; i < 6; i++) {
        const ang = phase * 0.5 + (i * Math.PI) / 3;
        const nx = w / 2 + Math.cos(ang) * (w * 0.26);
        const ny = h / 2 + Math.sin(ang * 1.5) * (h * 0.28);
        ctx.beginPath();
        ctx.arc(nx, ny, 4, 0, Math.PI * 2);
        ctx.fillStyle = i % 2 === 0 ? '#e07aff' : '#38e8ff';
        ctx.fill();
      }

      rafId = requestAnimationFrame(draw);
    };
    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <motion.div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="03:00 Observatory hidden room"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        className="modal-frame secret-room-frame"
        initial={{ scale: 0.94, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div>
            <span className="eyebrow" style={{ color: '#e07aff', marginBottom: '0.45rem' }}>
              <Sparkles size={14} /> Secret Frequency Discovered
            </span>
            <h2 className="section-heading" style={{ fontSize: 'clamp(1.65rem, 3vw, 2.4rem)', margin: 0 }}>
              03:00 Observatory
            </h2>
          </div>
          <button type="button" className="icon-close-btn" onClick={onClose} aria-label="Exit secret room">
            <X size={18} />
          </button>
        </div>

        <canvas ref={canvasRef} className="secret-visualizer" aria-label="Harmonic void signal visualizer" />

        <div className="secret-logs">
          {HIDDEN_MESSAGES.map((msg) => (
            <div key={msg.id} className="secret-log-item">
              <div className="mono-meta" style={{ color: '#e07aff', marginBottom: 4 }}>
                {msg.location}
              </div>
              <strong style={{ display: 'block', marginBottom: 6 }}>{msg.title}</strong>
              <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                {msg.text}
              </p>
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.85rem', marginTop: '1.5rem', alignItems: 'center', justifyContent: 'space-between' }}>
          <p className="mono-meta" style={{ margin: 0 }}>
            Unlocked NIX chassis: <span style={{ color: '#e07aff' }}>03:00 Relay</span>
          </p>
          <button type="button" className="btn-secondary" onClick={onTriggerMidnight}>
            <Moon size={14} />
            {midnightActive ? 'Midnight Pulse Active' : 'Preview Midnight Animation'}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
