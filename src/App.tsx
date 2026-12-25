import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Trophy } from 'lucide-react';
import { ACHIEVEMENTS, IDENTITY, PROJECTS, type ProjectItem } from './data/universe';
import { getBengaluruTimeInfo, type DayPhase } from './utils/bengaluruTime';
import {
  hasSeenIntroThisSession,
  loadSaveData,
  markIntroSeenThisSession,
  persistSaveData,
  type UniverseSaveData,
} from './utils/storage';
import { useReducedMotion } from './utils/useReducedMotion';
import { SpaceCanvas } from './components/SpaceCanvas';
import { CinematicIntro } from './components/CinematicIntro';
import { CursorTrail } from './components/CursorTrail';
import { Navigation } from './components/Navigation';
import { HeroSection } from './components/HeroSection';
import { AboutSection } from './components/AboutSection';
import { ProjectsSection } from './components/ProjectsSection';
import { MusicSection } from './components/MusicSection';
import { ContactSection } from './components/ContactSection';
import { UniverseMapModal } from './components/UniverseMapModal';
import { SecretRoomModal } from './components/SecretRoomModal';
import { OperatingSystem } from './components/OperatingSystem';
import { Companion, type CompanionEvent, type CompanionMood } from './components/Companion';
import { AchievementsDrawer } from './components/AchievementsDrawer';
import { PortalOverlay } from './components/PortalOverlay';

const KONAMI_SEQ = [
  'ArrowUp',
  'ArrowUp',
  'ArrowDown',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'ArrowLeft',
  'ArrowRight',
  'b',
  'a',
];

export default function App() {
  const reducedMotion = useReducedMotion();

  const [showIntro, setShowIntro] = useState<boolean>(() => !hasSeenIntroThisSession());
  const [overridePhase, setOverridePhase] = useState<DayPhase | null>(null);
  const [timeInfo, setTimeInfo] = useState(() => getBengaluruTimeInfo(null));
  const [activeSection, setActiveSection] = useState('home');
  const [selectedProjectId, setSelectedProjectId] = useState<ProjectItem['id']>('game-jam');

  const [mapOpen, setMapOpen] = useState(false);
  const [osOpen, setOsOpen] = useState(false);
  const [secretOpen, setSecretOpen] = useState(false);
  const [achievementsOpen, setAchievementsOpen] = useState(false);
  const [overdrive, setOverdrive] = useState(false);
  const [midnightPreview, setMidnightPreview] = useState(false);

  const [portalState, setPortalState] = useState<{ key: number; label: string | null }>({
    key: 0,
    label: null,
  });

  const [save, setSave] = useState<UniverseSaveData>(() => loadSaveData());
  const [toast, setToast] = useState<{ id: string; title: string } | null>(null);
  const [companionEvent, setCompanionEvent] = useState<CompanionEvent | null>(null);
  const [companionOpenSignal, setCompanionOpenSignal] = useState(0);

  const seqRef = useRef<string[]>([]);
  const toastTimerRef = useRef<number | null>(null);

  // Sync save data to localStorage
  useEffect(() => {
    persistSaveData(save);
  }, [save]);

  // Real Bengaluru IST phase sync (checks every 30s so the whole app never re-renders every second)
  useEffect(() => {
    const sync = () => {
      const next = getBengaluruTimeInfo(overridePhase);
      setTimeInfo((prev) =>
        prev.phase === next.phase &&
        prev.isMidnightWindow === next.isMidnightWindow &&
        prev.formattedDate === next.formattedDate
          ? prev
          : next
      );
    };
    sync();
    const id = window.setInterval(sync, 30000);
    return () => window.clearInterval(id);
  }, [overridePhase]);

  // Update CSS custom properties smoothly for Bengaluru time-of-day
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--sky-top', timeInfo.skyTop);
    root.style.setProperty('--sky-bottom', timeInfo.skyBottom);
    if (!overdrive) {
      root.style.setProperty('--accent', timeInfo.accent);
    }
  }, [timeInfo, overdrive]);

  // Subtle midnight discovery trigger
  const isMidnightActive = timeInfo.isMidnightWindow || midnightPreview;

  const pingCompanion = useCallback((text: string, mood: CompanionMood = 'happy') => {
    setCompanionEvent({ seq: Date.now() + Math.random(), mood, text });
  }, []);

  const unlockAchievement = useCallback(
    (achId: string, skinToUnlock?: string) => {
      setSave((prev) => {
        const alreadyAch = prev.achievements.includes(achId);
        const alreadySkin = !skinToUnlock || prev.unlockedSkins.includes(skinToUnlock);
        if (alreadyAch && alreadySkin) return prev;

        const nextAch = alreadyAch ? prev.achievements : [...prev.achievements, achId];
        const nextSkins =
          skinToUnlock && !prev.unlockedSkins.includes(skinToUnlock)
            ? [...prev.unlockedSkins, skinToUnlock]
            : prev.unlockedSkins;

        if (!alreadyAch) {
          const def = ACHIEVEMENTS.find((a) => a.id === achId);
          if (def) {
            setToast({ id: `${achId}-${Date.now()}`, title: def.title });
            if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
            toastTimerRef.current = window.setTimeout(() => setToast(null), 3800);
          }
        }

        return {
          ...prev,
          achievements: nextAch,
          unlockedSkins: nextSkins,
        };
      });
    },
    []
  );

  useEffect(() => {
    if (isMidnightActive) {
      unlockAchievement('night-owl');
    }
  }, [isMidnightActive, unlockAchievement]);

  // Console welcome Easter egg
  useEffect(() => {
    console.info(
      '%cPIYUSH // DIGITAL UNIVERSE',
      'color:#38e8ff;font-size:14px;font-weight:bold;background:#040816;padding:6px 10px;border-radius:6px;'
    );
    console.info('Shortcuts: [M] Universe Map · [O] Personal OS · [C] NIX Companion · [Ctrl+Shift+O] Secret Room');
  }, []);

  // Scrollspy for active navigation indicator
  useEffect(() => {
    const ids = ['home', 'about', 'projects', 'music', 'contact'];
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible?.target.id) {
          setActiveSection(visible.target.id);
        }
      },
      { rootMargin: '-32% 0px -48% 0px', threshold: [0.1, 0.4, 0.7] }
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  const triggerPortal = useCallback(
    (label: string) => {
      if (reducedMotion) return;
      setPortalState({ key: Date.now(), label });
    },
    [reducedMotion]
  );

  const navigateToSection = useCallback(
    (sectionId: string, portalLabel?: string) => {
      if (portalLabel) triggerPortal(portalLabel);
      const target = document.getElementById(sectionId);
      if (target) {
        target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
      }
      setActiveSection(sectionId);
    },
    [reducedMotion, triggerPortal]
  );

  const handleOpenMap = useCallback(() => {
    setMapOpen(true);
    unlockAchievement('explorer', 'indigo-drift');
    pingCompanion('Universe Map online! Pick a sector to warp.', 'excited');
  }, [unlockAchievement, pingCompanion]);

  const handleOpenOS = useCallback(() => {
    triggerPortal('Booting Piyush OS');
    setOsOpen(true);
    pingCompanion('Switching interface to Piyush OS shell.', 'curious');
  }, [triggerPortal, pingCompanion]);

  const handleOpenSecret = useCallback(() => {
    triggerPortal('Entering 03:00 Observatory');
    setSecretOpen(true);
    unlockAchievement('hidden-world', 'midnight-echo');
    pingCompanion('Whoa... you found the secret observatory!', 'surprised');
  }, [triggerPortal, unlockAchievement, pingCompanion]);

  const handleSelectProject = useCallback(
    (id: ProjectItem['id']) => {
      setSelectedProjectId(id);
      const proj = PROJECTS.find((p) => p.id === id);
      if (proj) {
        pingCompanion(`Locked onto ${proj.name} — ${proj.planetSector}.`, 'curious');
      }
    },
    [pingCompanion]
  );

  const handleIntroComplete = useCallback(() => {
    markIntroSeenThisSession();
    setShowIntro(false);
  }, []);

  const handleSelectSkin = useCallback(
    (skinId: string) => {
      setSave((prev) => ({ ...prev, activeSkin: skinId }));
      if (skinId !== 'core-cyan') {
        unlockAchievement('collector');
        pingCompanion('New chassis online! How do I look?', 'excited');
      }
    },
    [unlockAchievement, pingCompanion]
  );

  const handleAddGuestbook = useCallback((author: string, message: string) => {
    const entry = {
      id: `gb-${Date.now()}`,
      author,
      message,
      createdAt: new Intl.DateTimeFormat('en-IN', {
        timeZone: 'Asia/Kolkata',
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      }).format(new Date()),
    };
    setSave((prev) => ({ ...prev, guestbook: [entry, ...prev.guestbook].slice(0, 30) }));
    pingCompanion(`Transmission logged from ${author}!`, 'happy');
  }, [pingCompanion]);

  // Global keyboard shortcuts & Konami code
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const typing =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.isContentEditable;

      if (e.key === 'Escape') {
        setMapOpen(false);
        setOsOpen(false);
        setSecretOpen(false);
        setAchievementsOpen(false);
        return;
      }

      if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'o') {
        e.preventDefault();
        handleOpenSecret();
        return;
      }

      if (typing) return;

      // Track Konami Code
      const normalized = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      seqRef.current = [...seqRef.current, normalized].slice(-KONAMI_SEQ.length);
      if (seqRef.current.join(',') === KONAMI_SEQ.join(',')) {
        seqRef.current = [];
        setOverdrive((prev) => {
          const next = !prev;
          triggerPortal(next ? 'Overdrive Engaged' : 'Overdrive Restored');
          pingCompanion(
            next
              ? 'Konami Override active! Enter the code again to revert.'
              : 'Systems back to standard midnight orbit.',
            next ? 'excited' : 'happy'
          );
          return next;
        });
        unlockAchievement('konami', 'solar-pulse');
        return;
      }

      if (e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key.toLowerCase() === 'm') {
        setMapOpen((v) => {
          if (!v) unlockAchievement('explorer', 'indigo-drift');
          return !v;
        });
      } else if (e.key.toLowerCase() === 'o') {
        setOsOpen((v) => !v);
      } else if (e.key.toLowerCase() === 'c') {
        setCompanionOpenSignal((s) => s + 1);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleOpenSecret, pingCompanion, triggerPortal, unlockAchievement]);

  return (
    <div
      className="universe-root"
      data-overdrive={overdrive ? 'true' : 'false'}
      data-midnight={isMidnightActive ? 'true' : 'false'}
    >
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>

      <SpaceCanvas timeInfo={timeInfo} reducedMotion={reducedMotion} overdrive={overdrive} />
      <div className="universe-grain" aria-hidden="true" />
      <CursorTrail enabled={!reducedMotion} overdrive={overdrive} />

      <AnimatePresence>
        {showIntro && (
          <CinematicIntro onComplete={handleIntroComplete} reducedMotion={reducedMotion} />
        )}
      </AnimatePresence>

      <Navigation
        activeSection={activeSection}
        achievementCount={save.achievements.length}
        totalAchievements={ACHIEVEMENTS.length}
        onNavigate={(id) => navigateToSection(id)}
        onOpenMap={handleOpenMap}
        onOpenOS={handleOpenOS}
        onOpenAchievements={() => setAchievementsOpen(true)}
      />

      <main id="main-content">
        <HeroSection
          timeInfo={timeInfo}
          overridePhase={overridePhase}
          onChangePhase={setOverridePhase}
          onExploreProjects={() => navigateToSection('projects', 'Entering Orbital Sector')}
          onContact={() => navigateToSection('contact')}
          onOpenMap={handleOpenMap}
          reducedMotion={reducedMotion}
        />

        <AboutSection
          clockShort={timeInfo.formattedTime.slice(0, 5)}
          onOpenProjects={(pid) => {
            if (pid) handleSelectProject(pid);
            navigateToSection('projects', 'Opening Project Orbit');
          }}
          onOpenOS={handleOpenOS}
          onOpenSecret={handleOpenSecret}
          onDiscoverDeskNote={(noteTitle) => {
            unlockAchievement('desk-signal');
            pingCompanion(`Found desk note: "${noteTitle}"!`, 'surprised');
          }}
          onPingCompanion={(txt) => pingCompanion(txt, 'happy')}
        />

        <ProjectsSection
          selectedId={selectedProjectId}
          onSelectProject={handleSelectProject}
          reducedMotion={reducedMotion}
        />

        <MusicSection />

        <ContactSection guestbook={save.guestbook} onAddGuestbookEntry={handleAddGuestbook} />
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <span>
            {IDENTITY.displayName} · @{IDENTITY.username} · {IDENTITY.location}
          </span>

          <div className="footer-shortcuts">
            <span>
              <span className="kbd-chip">M</span> Map
            </span>
            <span>
              <span className="kbd-chip">O</span> OS
            </span>
            <span>
              <span className="kbd-chip">C</span> NIX
            </span>
            <button
              type="button"
              onClick={() => setShowIntro(true)}
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--accent)',
                fontFamily: 'inherit',
                fontSize: 'inherit',
                cursor: 'pointer',
                padding: 0,
              }}
            >
              Replay Intro
            </button>
            {overdrive && (
              <button
                type="button"
                onClick={() => setOverdrive(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#e07aff',
                  fontFamily: 'inherit',
                  fontSize: 'inherit',
                  cursor: 'pointer',
                  padding: 0,
                }}
              >
                Reset Overdrive
              </button>
            )}
          </div>
        </div>
      </footer>

      <Companion
        enabled={save.companionEnabled}
        onToggleEnabled={() => setSave((prev) => ({ ...prev, companionEnabled: !prev.companionEnabled }))}
        unlockedSkins={save.unlockedSkins}
        activeSkinId={save.activeSkin}
        onSelectSkin={handleSelectSkin}
        onInteract={() => unlockAchievement('first-contact')}
        onOpenProjects={() => navigateToSection('projects', 'Routing to Projects')}
        onOpenMap={handleOpenMap}
        onOpenSecret={handleOpenSecret}
        externalEvent={companionEvent}
        dayPhase={timeInfo.phase}
        openSignal={companionOpenSignal}
        reducedMotion={reducedMotion}
      />

      <PortalOverlay pulseKey={portalState.key} label={portalState.label} />

      <AnimatePresence>
        {mapOpen && (
          <UniverseMapModal
            onClose={() => setMapOpen(false)}
            onNavigateSection={(id, label) => navigateToSection(id, label)}
            onSelectProject={handleSelectProject}
            onOpenSecret={handleOpenSecret}
            onOpenOS={handleOpenOS}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {secretOpen && (
          <SecretRoomModal
            onClose={() => setSecretOpen(false)}
            onTriggerMidnight={() => {
              setMidnightPreview((v) => !v);
              unlockAchievement('night-owl');
            }}
            midnightActive={isMidnightActive}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {osOpen && (
          <OperatingSystem
            clockText={timeInfo.formattedTime}
            onClose={() => setOsOpen(false)}
            onOpenSecret={handleOpenSecret}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {achievementsOpen && (
          <AchievementsDrawer
            unlockedIds={save.achievements}
            onClose={() => setAchievementsOpen(false)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            className="achievement-toast"
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 30 }}
          >
            <Trophy size={18} color="var(--accent)" />
            <div>
              <div className="mono-meta" style={{ color: 'var(--accent)', fontSize: '0.64rem' }}>
                DISCOVERY UNLOCKED
              </div>
              <strong style={{ fontSize: '0.92rem' }}>{toast.title}</strong>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
