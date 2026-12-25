import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Eye, EyeOff, Sparkles, X } from 'lucide-react';
import { COMPANION_SKINS } from '../data/universe';
import { loadCompanionPosition, saveCompanionPosition } from '../utils/storage';
import type { DayPhase } from '../utils/bengaluruTime';

export type CompanionMood = 'curious' | 'excited' | 'confused' | 'sleepy' | 'surprised' | 'happy';

export interface CompanionEvent {
  seq: number;
  mood: CompanionMood;
  text: string;
}

interface CompanionProps {
  enabled: boolean;
  onToggleEnabled: () => void;
  unlockedSkins: string[];
  activeSkinId: string;
  onSelectSkin: (skinId: string) => void;
  onInteract: () => void;
  onOpenProjects: () => void;
  onOpenMap: () => void;
  onOpenSecret: () => void;
  externalEvent: CompanionEvent | null;
  dayPhase: DayPhase;
  openSignal: number;
  reducedMotion: boolean;
}

const DEFAULT_MARGIN = 20;
const BOT_SIZE = 78;

function clampPos(x: number, y: number) {
  const maxX = Math.max(DEFAULT_MARGIN, window.innerWidth - BOT_SIZE - DEFAULT_MARGIN);
  const maxY = Math.max(82, window.innerHeight - BOT_SIZE - DEFAULT_MARGIN);
  return {
    x: Math.min(Math.max(DEFAULT_MARGIN, x), maxX),
    y: Math.min(Math.max(82, y), maxY),
  };
}

export function Companion({
  enabled,
  onToggleEnabled,
  unlockedSkins,
  activeSkinId,
  onSelectSkin,
  onInteract,
  onOpenProjects,
  onOpenMap,
  onOpenSecret,
  externalEvent,
  dayPhase,
  openSignal,
  reducedMotion,
}: CompanionProps) {
  const [pos, setPos] = useState(() => {
    const saved = loadCompanionPosition();
    if (saved) return clampPos(saved.x, saved.y);
    return clampPos(window.innerWidth - BOT_SIZE - 26, window.innerHeight - BOT_SIZE - 28);
  });
  const hasCustomPosRef = useRef<boolean>(loadCompanionPosition() !== null);

  const [panelOpen, setPanelOpen] = useState(false);
  const [mood, setMood] = useState<CompanionMood>(dayPhase === 'night' ? 'sleepy' : 'curious');
  const [bubble, setBubble] = useState<string | null>(null);
  const [blinking, setBlinking] = useState(false);
  const [dancing, setDancing] = useState(false);
  const [recharging, setRecharging] = useState(false);

  const dragRef = useRef<{ startX: number; startY: number; origX: number; origY: number; moved: boolean } | null>(null);
  const bubbleTimerRef = useRef<number | null>(null);
  const activeSkin = COMPANION_SKINS.find((s) => s.id === activeSkinId) ?? COMPANION_SKINS[0];

  const speak = (text: string, nextMood: CompanionMood, duration = 3600) => {
    setMood(nextMood);
    setBubble(text);
    if (bubbleTimerRef.current) window.clearTimeout(bubbleTimerRef.current);
    bubbleTimerRef.current = window.setTimeout(() => setBubble(null), duration);
  };

  // Keep inside viewport on resize; re-anchor to corner if user has not manually dragged NIX
  useEffect(() => {
    const onResize = () => {
      if (!hasCustomPosRef.current) {
        setPos(clampPos(window.innerWidth - BOT_SIZE - 26, window.innerHeight - BOT_SIZE - 28));
      } else {
        setPos((p) => clampPos(p.x, p.y));
      }
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Respond to external universe events (project opened, secret found, desk note, Konami)
  useEffect(() => {
    if (!externalEvent) return;
    setRecharging(false);
    speak(externalEvent.text, externalEvent.mood, 4000);
  }, [externalEvent]);

  // Open panel via keyboard shortcut signal
  useEffect(() => {
    if (openSignal > 0 && enabled) {
      setPanelOpen((o) => !o);
      onInteract();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openSignal]);

  // Natural blinking & rare autonomous idle behavior
  useEffect(() => {
    if (!enabled || reducedMotion) return;
    const blinkInterval = window.setInterval(() => {
      if (Math.random() > 0.35) {
        setBlinking(true);
        window.setTimeout(() => setBlinking(false), 150);
      }
    }, 3400);

    const idleInterval = window.setInterval(() => {
      if (panelOpen || dancing || recharging) return;
      const roll = Math.random();
      if (roll < 0.22) {
        setMood(dayPhase === 'night' ? 'sleepy' : 'curious');
      } else if (roll < 0.32) {
        speak(
          dayPhase === 'night'
            ? 'Quiet hours in Bengaluru... stars look sharp.'
            : 'Scanning orbital paths. Try pressing M.',
          dayPhase === 'night' ? 'sleepy' : 'happy',
          3200
        );
      }
    }, 18000);

    return () => {
      window.clearInterval(blinkInterval);
      window.clearInterval(idleInterval);
    };
  }, [enabled, reducedMotion, panelOpen, dancing, recharging, dayPhase]);

  useEffect(() => {
    return () => {
      if (bubbleTimerRef.current) window.clearTimeout(bubbleTimerRef.current);
    };
  }, []);

  const onPointerDown = (e: ReactPointerEvent<HTMLButtonElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origX: pos.x,
      origY: pos.y,
      moved: false,
    };
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (!dragRef.current) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    if (Math.abs(dx) > 5 || Math.abs(dy) > 5) {
      dragRef.current.moved = true;
    }
    const next = clampPos(dragRef.current.origX + dx, dragRef.current.origY + dy);
    setPos(next);
  };

  const onPointerUp = () => {
    if (!dragRef.current) return;
    const wasMoved = dragRef.current.moved;
    dragRef.current = null;
    saveCompanionPosition(pos);
    if (!wasMoved) {
      setPanelOpen((v) => !v);
      setRecharging(false);
      onInteract();
    } else {
      hasCustomPosRef.current = true;
      speak('New perch locked in.', 'surprised', 2200);
      onInteract();
    }
  };

  const runCommand = (cmd: string) => {
    onInteract();
    setRecharging(false);
    setDancing(false);
    switch (cmd) {
      case 'hello':
        speak("Hey! I'm NIX — Piyush's orbital buddy. Drag me anywhere.", 'happy');
        break;
      case 'explore':
        speak('Pulling up the Universe Map!', 'excited');
        setPanelOpen(false);
        onOpenMap();
        break;
      case 'projects':
        speak('Routing you to the project planets.', 'curious');
        setPanelOpen(false);
        onOpenProjects();
        break;
      case 'dance':
        setDancing(true);
        speak('Zero-gravity boogie engaged.', 'excited', 2800);
        window.setTimeout(() => setDancing(false), 2600);
        break;
      case 'sleep':
        setRecharging(true);
        speak('Entering low-power recharge dock... zzz', 'sleepy', 3600);
        break;
      case 'surprise': {
        const surprises = [
          () => {
            speak('Detected a faint signal... opening the 03:00 Observatory.', 'surprised', 3400);
            setPanelOpen(false);
            onOpenSecret();
          },
          () => speak('Hint: try ↑ ↑ ↓ ↓ ← → ← → B A.', 'confused', 4200),
          () => speak('Check the sticky notes on Piyush’s coding desk!', 'excited', 4000),
        ];
        surprises[Math.floor(Math.random() * surprises.length)]();
        break;
      }
      default:
        break;
    }
  };

  if (!enabled) {
    return (
      <button
        type="button"
        className="companion-restore-btn"
        onClick={onToggleEnabled}
        aria-label="Enable companion NIX"
      >
        <Eye size={14} /> Summon NIX
      </button>
    );
  }

  const renderEyes = () => {
    if (blinking || mood === 'sleepy' || recharging) {
      return (
        <>
          <line x1="25" y1="36" x2="34" y2="36" stroke={activeSkin.core} strokeWidth="2.8" strokeLinecap="round" />
          <line x1="44" y1="36" x2="53" y2="36" stroke={activeSkin.core} strokeWidth="2.8" strokeLinecap="round" />
        </>
      );
    }
    if (mood === 'excited' || mood === 'happy') {
      return (
        <>
          <path d="M25 38 Q29.5 31 34 38" fill="none" stroke={activeSkin.core} strokeWidth="2.8" strokeLinecap="round" />
          <path d="M44 38 Q48.5 31 53 38" fill="none" stroke={activeSkin.core} strokeWidth="2.8" strokeLinecap="round" />
        </>
      );
    }
    if (mood === 'surprised') {
      return (
        <>
          <circle cx="29.5" cy="36" r="4.8" fill={activeSkin.core} />
          <circle cx="48.5" cy="36" r="4.8" fill={activeSkin.core} />
        </>
      );
    }
    if (mood === 'confused') {
      return (
        <>
          <circle cx="29.5" cy="36" r="3.4" fill={activeSkin.core} />
          <rect x="44" y="34.5" width="9" height="3.2" rx="1.6" fill={activeSkin.core} />
        </>
      );
    }
    return (
      <>
        <rect x="26" y="32" width="7" height="8" rx="3.5" fill={activeSkin.core} />
        <rect x="45" y="32" width="7" height="8" rx="3.5" fill={activeSkin.core} />
      </>
    );
  };

  const panelOnRight = pos.x > window.innerWidth * 0.45;

  return (
    <div
      className="companion-anchor"
      style={{ left: pos.x, top: pos.y }}
      aria-label="Interactive companion NIX"
    >
      <AnimatePresence>
        {bubble && !panelOpen && (
          <motion.div
            className="companion-bubble"
            style={panelOnRight ? { right: 0 } : { left: 0, right: 'auto', borderRadius: '12px 12px 12px 4px' }}
            initial={{ opacity: 0, y: 8, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4 }}
          >
            {bubble}
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {panelOpen && (
          <motion.div
            className="companion-panel"
            style={panelOnRight ? { right: 0 } : { left: 0, right: 'auto' }}
            initial={{ opacity: 0, y: 12, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.95 }}
            role="dialog"
            aria-label="NIX companion controls"
          >
            <div className="companion-panel-head">
              <span>
                <Sparkles size={12} style={{ verticalAlign: '-2px', marginRight: 5 }} />
                NIX · {recharging ? 'recharging' : mood}
              </span>
              <div style={{ display: 'flex', gap: 6 }}>
                <button
                  type="button"
                  onClick={onToggleEnabled}
                  aria-label="Hide companion"
                  style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: 2 }}
                  title="Hide NIX"
                >
                  <EyeOff size={14} />
                </button>
                <button
                  type="button"
                  onClick={() => setPanelOpen(false)}
                  aria-label="Close NIX menu"
                  style={{ background: 'transparent', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', padding: 2 }}
                >
                  <X size={14} />
                </button>
              </div>
            </div>

            <div className="companion-commands">
              <button type="button" className="companion-cmd-btn" onClick={() => runCommand('hello')}>Hello</button>
              <button type="button" className="companion-cmd-btn" onClick={() => runCommand('explore')}>Explore</button>
              <button type="button" className="companion-cmd-btn" onClick={() => runCommand('projects')}>Projects</button>
              <button type="button" className="companion-cmd-btn" onClick={() => runCommand('dance')}>Dance</button>
              <button type="button" className="companion-cmd-btn" onClick={() => runCommand('sleep')}>Sleep</button>
              <button type="button" className="companion-cmd-btn" onClick={() => runCommand('surprise')}>Surprise me</button>
            </div>

            <div style={{ borderTop: '1px solid var(--line-subtle)', paddingTop: '0.65rem' }}>
              <span className="mono-meta" style={{ fontSize: '0.64rem', letterSpacing: '0.12em', textTransform: 'uppercase' }}>
                Chassis Skins ({unlockedSkins.length}/{COMPANION_SKINS.length})
              </span>
              <div className="companion-skins">
                {COMPANION_SKINS.map((skin) => {
                  const unlocked = unlockedSkins.includes(skin.id);
                  return (
                    <button
                      key={skin.id}
                      type="button"
                      disabled={!unlocked}
                      className={`skin-swatch ${activeSkinId === skin.id ? 'active' : ''}`}
                      onClick={() => onSelectSkin(skin.id)}
                      title={unlocked ? skin.name : `Locked: ${skin.unlockHint}`}
                    >
                      <span className="skin-dot" style={{ background: skin.core }} />
                      {skin.name}
                    </button>
                  );
                })}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        type="button"
        className="companion-bot-btn"
        aria-label="Open NIX companion (drag to move)"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        animate={
          reducedMotion
            ? undefined
            : dancing
            ? { y: [0, -14, 0, -10, 0], rotate: [0, -12, 12, -8, 0] }
            : recharging
            ? { y: [0, 2, 0] }
            : { y: [0, -7, 0] }
        }
        transition={
          dancing
            ? { duration: 0.7, repeat: 3, ease: 'easeInOut' }
            : { duration: 3.4, repeat: Infinity, ease: 'easeInOut' }
        }
        style={{
          borderRadius: '50%',
          boxShadow: `0 8px 22px -4px ${activeSkin.glow}`,
        }}
      >
        <svg viewBox="0 0 78 78" width="100%" height="100%" aria-hidden="true">
          {/* Ambient orbital halo */}
          <ellipse
            cx="39"
            cy="63"
            rx={recharging ? '19' : '15'}
            ry="4.2"
            fill="none"
            stroke={activeSkin.core}
            strokeWidth="1.4"
            opacity={recharging ? '0.85' : '0.45'}
          />
          {/* Side floating fins */}
          <rect x="7" y="31" width="6" height="16" rx="3" fill={activeSkin.accent} opacity="0.85" />
          <rect x="65" y="31" width="6" height="16" rx="3" fill={activeSkin.accent} opacity="0.85" />
          {/* Antenna */}
          <line x1="39" y1="10" x2="39" y2="17" stroke={activeSkin.accent} strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="39" cy="8.5" r="3.4" fill={activeSkin.core} />
          {/* Main chassis */}
          <rect
            x="15"
            y="18"
            width="48"
            height="38"
            rx="16"
            fill={activeSkin.shell}
            stroke={activeSkin.core}
            strokeWidth="2.2"
          />
          {/* Visor screen */}
          <rect x="20" y="25" width="38" height="22" rx="9" fill="#040816" stroke={activeSkin.accent} strokeWidth="1" opacity="0.96" />
          {/* Expressive eyes */}
          {renderEyes()}
          {/* Tiny mouth indicator */}
          {mood === 'happy' || mood === 'excited' ? (
            <path d="M35 42 Q39 45 43 42" fill="none" stroke={activeSkin.core} strokeWidth="1.6" strokeLinecap="round" />
          ) : mood === 'surprised' ? (
            <circle cx="39" cy="43" r="1.8" fill={activeSkin.core} />
          ) : null}
        </svg>
      </motion.button>
    </div>
  );
}
