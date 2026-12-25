import { useEffect, useState } from 'react';
import { Compass, Menu, Monitor, Trophy, X } from 'lucide-react';
import { IDENTITY } from '../data/universe';
import { LiveClock } from './LiveClock';

interface NavigationProps {
  activeSection: string;
  achievementCount: number;
  totalAchievements: number;
  onNavigate: (sectionId: string) => void;
  onOpenMap: () => void;
  onOpenOS: () => void;
  onOpenAchievements: () => void;
}

const LINKS = [
  { id: 'home', label: 'HOME' },
  { id: 'about', label: 'ABOUT' },
  { id: 'projects', label: 'PROJECTS' },
  { id: 'music', label: 'MUSIC' },
  { id: 'contact', label: 'CONTACT' },
];

export function Navigation({
  activeSection,
  achievementCount,
  totalAchievements,
  onNavigate,
  onOpenMap,
  onOpenOS,
  onOpenAchievements,
}: NavigationProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLink = (id: string) => {
    setMobileOpen(false);
    onNavigate(id);
  };

  return (
    <>
      <header className={`site-nav ${scrolled ? 'scrolled' : ''}`}>
        <div className="nav-inner">
          <a
            href="#home"
            className="nav-brand"
            onClick={(e) => {
              e.preventDefault();
              handleLink('home');
            }}
          >
            <span className="nav-brand-dot" aria-hidden="true" />
            <span>{IDENTITY.displayName}</span>
          </a>

          <nav className="nav-links" aria-label="Main navigation">
            {LINKS.map((link) => (
              <a
                key={link.id}
                href={`#${link.id}`}
                className={`nav-link ${activeSection === link.id ? 'active' : ''}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleLink(link.id);
                }}
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="nav-actions">
            <LiveClock
              format="short"
              prefix="BLR "
              className="nav-clock-pill"
              title="Bengaluru local time (IST)"
            />
            <button type="button" className="nav-tool-btn" onClick={onOpenMap} aria-label="Open Universe Map">
              <Compass size={14} /> <span>Map</span>
            </button>
            <button type="button" className="nav-tool-btn" onClick={onOpenOS} aria-label="Launch Personal OS mode">
              <Monitor size={14} /> <span>OS</span>
            </button>
            <button
              type="button"
              className="nav-tool-btn"
              onClick={onOpenAchievements}
              aria-label="Open Achievements"
            >
              <Trophy size={14} />
              <span>
                {achievementCount}/{totalAchievements}
              </span>
            </button>
            <button
              type="button"
              className="nav-mobile-toggle"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X size={19} /> : <Menu size={19} />}
            </button>
          </div>
        </div>
      </header>

      {mobileOpen && (
        <div className="nav-mobile-drawer" role="dialog" aria-label="Mobile navigation">
          {LINKS.map((link) => (
            <a
              key={link.id}
              href={`#${link.id}`}
              onClick={(e) => {
                e.preventDefault();
                handleLink(link.id);
              }}
            >
              <span>{link.label}</span>
              <span className="mono-meta">{activeSection === link.id ? 'ACTIVE' : '→'}</span>
            </a>
          ))}
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onOpenMap();
            }}
          >
            <span>UNIVERSE MAP</span>
            <Compass size={15} />
          </button>
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onOpenOS();
            }}
          >
            <span>PIYUSH OS</span>
            <Monitor size={15} />
          </button>
        </div>
      )}
    </>
  );
}
