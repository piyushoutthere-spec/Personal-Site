import { motion } from 'framer-motion';
import { ArrowDownRight, ArrowRight, Compass, Mail } from 'lucide-react';
import { IDENTITY } from '../data/universe';
import type { BengaluruTimeInfo, DayPhase } from '../utils/bengaluruTime';
import { LiveClock } from './LiveClock';

interface HeroSectionProps {
  timeInfo: BengaluruTimeInfo;
  overridePhase: DayPhase | null;
  onChangePhase: (phase: DayPhase | null) => void;
  onExploreProjects: () => void;
  onContact: () => void;
  onOpenMap: () => void;
  reducedMotion: boolean;
}

const PHASES: Array<{ id: DayPhase | null; label: string }> = [
  { id: null, label: 'Auto' },
  { id: 'morning', label: 'AM' },
  { id: 'afternoon', label: 'Day' },
  { id: 'evening', label: 'Dusk' },
  { id: 'night', label: 'Night' },
];

export function HeroSection({
  timeInfo,
  overridePhase,
  onChangePhase,
  onExploreProjects,
  onContact,
  onOpenMap,
  reducedMotion,
}: HeroSectionProps) {
  return (
    <section id="home" className="hero-section">
      <div className="container">
        <div className="hero-grid">
          <motion.div
            initial={reducedMotion ? undefined : { opacity: 0, y: 20 }}
            animate={reducedMotion ? undefined : { opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="hero-meta-strip">
              <span>
                <span className="hero-status-dot" aria-hidden="true" />
                @{IDENTITY.username}
              </span>
              <span>{IDENTITY.location}</span>
              <span>{timeInfo.phaseLabel}</span>
            </div>

            <h1 className="hero-title">{IDENTITY.displayName}</h1>
            <p className="hero-tagline">{IDENTITY.tagline}</p>
            <p className="hero-intro">{IDENTITY.shortIntro}</p>

            <div className="hero-cta-row">
              <button type="button" className="btn-primary" onClick={onExploreProjects}>
                Explore Projects <ArrowRight size={15} />
              </button>
              <button type="button" className="btn-secondary" onClick={onContact}>
                <Mail size={15} /> Contact Me
              </button>
              <button type="button" className="btn-ghost" onClick={onOpenMap}>
                <Compass size={14} /> Open Map
              </button>
            </div>
          </motion.div>

          <motion.aside
            className="hero-telemetry"
            aria-label="Local time and atmosphere controls"
            initial={reducedMotion ? undefined : { opacity: 0, x: 16 }}
            animate={reducedMotion ? undefined : { opacity: 1, x: 0 }}
            transition={{ duration: 0.75, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="telemetry-block">
              <span className="telemetry-label">Bengaluru Local Time · IST</span>
              <LiveClock className="telemetry-clock" />
              <span className="mono-meta">{timeInfo.formattedDate}</span>
            </div>

            <div className="telemetry-block">
              <span className="telemetry-label">Atmosphere Cycle</span>
              <span className="telemetry-value">
                {timeInfo.phaseLabel} ({overridePhase ? 'preview' : 'live'})
              </span>
              <div className="hero-phase-controls" role="group" aria-label="Atmosphere lighting preview">
                {PHASES.map((p) => (
                  <button
                    key={p.label}
                    type="button"
                    className={`phase-chip ${overridePhase === p.id ? 'active' : ''}`}
                    onClick={() => onChangePhase(p.id)}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
          </motion.aside>
        </div>
      </div>

      <a
        href="#about"
        className="hero-scroll-hint"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById('about')?.scrollIntoView({ behavior: 'smooth' });
        }}
      >
        Scroll into orbit <ArrowDownRight size={13} />
      </a>
    </section>
  );
}
