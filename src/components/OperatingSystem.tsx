import { useState, type FormEvent } from 'react';
import { motion } from 'framer-motion';
import {
  Disc3,
  ExternalLink,
  FolderGit2,
  Mail,
  Terminal,
  User,
  X,
} from 'lucide-react';
import { CURRENTLY_EXPLORING, IDENTITY, PROJECTS } from '../data/universe';

type OSApp = 'PROJECTS.exe' | 'ABOUT.exe' | 'MUSIC.exe' | 'ARCHIVE.exe' | 'CONTACT.exe';

interface OperatingSystemProps {
  clockText: string;
  onClose: () => void;
  onOpenSecret: () => void;
}

const APPS: Array<{ id: OSApp; icon: typeof FolderGit2 }> = [
  { id: 'PROJECTS.exe', icon: FolderGit2 },
  { id: 'ABOUT.exe', icon: User },
  { id: 'MUSIC.exe', icon: Disc3 },
  { id: 'ARCHIVE.exe', icon: Terminal },
  { id: 'CONTACT.exe', icon: Mail },
];

export function OperatingSystem({ clockText, onClose, onOpenSecret }: OperatingSystemProps) {
  const [activeApp, setActiveApp] = useState<OSApp>('PROJECTS.exe');
  const [cmdInput, setCmdInput] = useState('');
  const [logs, setLogs] = useState<string[]>([
    'PIYUSH-OS // ARCHIVE SHELL v1.0',
    'Type "help" for available commands.',
  ]);

  const handleTerminal = (e: FormEvent) => {
    e.preventDefault();
    const raw = cmdInput.trim().toLowerCase();
    if (!raw) return;
    setCmdInput('');

    let reply = '';
    if (raw === 'help') {
      reply = 'Commands: help, projects, about, exploring, secret, date, clear, exit';
    } else if (raw === 'projects') {
      reply = PROJECTS.map((p) => `${p.index} — ${p.name} [${p.status}] (${p.tech.join(', ')})`).join('\n');
    } else if (raw === 'about') {
      reply = `${IDENTITY.name} (@${IDENTITY.username}) · ${IDENTITY.location}\n${IDENTITY.shortIntro}`;
    } else if (raw === 'exploring') {
      reply = CURRENTLY_EXPLORING.map((c) => `${c.category}: ${c.items.map((i) => i.title).join(', ')}`).join('\n');
    } else if (raw === 'date') {
      reply = `Bengaluru IST: ${clockText}`;
    } else if (raw === 'secret') {
      reply = 'Frequency unlocked → opening 03:00 Observatory...';
      window.setTimeout(() => {
        onClose();
        onOpenSecret();
      }, 450);
    } else if (raw === 'clear') {
      setLogs(['Terminal cleared. Type "help" to list commands.']);
      return;
    } else if (raw === 'exit') {
      onClose();
      return;
    } else {
      reply = `Unknown command "${raw}". Try "help".`;
    }

    setLogs((prev) => [...prev, `> ${raw}`, reply]);
  };

  return (
    <motion.div
      className="os-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Piyush Personal Operating System"
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.98 }}
    >
      <div className="os-topbar">
        <span style={{ color: 'var(--accent)' }}>PIYUSH // PERSONAL OS</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <span>BLR {clockText}</span>
          <button type="button" className="btn-ghost" onClick={onClose} style={{ padding: '0.32rem 0.7rem' }}>
            <X size={13} /> Exit OS
          </button>
        </div>
      </div>

      <div className="os-workspace">
        <div className="os-launcher-rail" role="tablist" aria-label="OS Applications">
          {APPS.map(({ id, icon: Icon }) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={activeApp === id}
              className={`os-app-btn ${activeApp === id ? 'active' : ''}`}
              onClick={() => setActiveApp(id)}
            >
              <Icon size={16} />
              <span>{id}</span>
            </button>
          ))}
        </div>

        <div className="os-window">
          <div className="os-window-bar">
            <span>{activeApp}</span>
            <span>READY</span>
          </div>

          <div className="os-window-body">
            {activeApp === 'PROJECTS.exe' && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.1rem' }}>
                {PROJECTS.map((proj) => (
                  <div
                    key={proj.id}
                    style={{
                      border: '1px solid var(--line-subtle)',
                      borderRadius: '10px',
                      overflow: 'hidden',
                      background: 'rgba(10, 18, 40, 0.7)',
                    }}
                  >
                    <img
                      src={proj.screenshots[0].src}
                      alt={proj.screenshots[0].alt}
                      style={{ width: '100%', aspectRatio: '16/9', objectFit: 'cover', display: 'block' }}
                    />
                    <div style={{ padding: '0.9rem' }}>
                      <div className="mono-meta" style={{ color: 'var(--accent)' }}>
                        {proj.index} · {proj.status}
                      </div>
                      <h4 style={{ fontFamily: 'var(--font-display)', margin: '0.3rem 0 0.45rem' }}>{proj.name}</h4>
                      <p style={{ margin: '0 0 0.85rem', fontSize: '0.84rem', color: 'var(--text-secondary)', lineHeight: 1.55 }}>
                        {proj.subtitle}
                      </p>
                      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                        <a href={proj.liveUrl} target="_blank" rel="noopener noreferrer" className="btn-primary" style={{ padding: '0.45rem 0.85rem', fontSize: '0.68rem' }}>
                          Live <ExternalLink size={12} />
                        </a>
                        <a href={proj.githubUrl} target="_blank" rel="noopener noreferrer" className="btn-secondary" style={{ padding: '0.45rem 0.85rem', fontSize: '0.68rem' }}>
                          GitHub
                        </a>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeApp === 'ABOUT.exe' && (
              <div style={{ maxWidth: 680 }}>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.8rem', marginTop: 0 }}>
                  {IDENTITY.name} (@{IDENTITY.username})
                </h3>
                {IDENTITY.aboutParagraphs.map((p) => (
                  <p key={p} style={{ color: 'var(--text-secondary)', lineHeight: 1.75 }}>
                    {p}
                  </p>
                ))}
                <div className="tech-row" style={{ marginTop: '1.25rem' }}>
                  {IDENTITY.interests.map((i) => (
                    <span className="tech-tag" key={i}>
                      {i}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {activeApp === 'MUSIC.exe' && (
              <div style={{ maxWidth: 640 }}>
                <p className="mono-meta" style={{ marginTop: 0, color: 'var(--accent)' }}>
                  SPOTIFY MODULE · {IDENTITY.featuredArtist.toUpperCase()}
                </p>
                <iframe
                  className="spotify-frame"
                  title="Spotify player inside Piyush OS"
                  src={IDENTITY.spotifyEmbedUrl}
                  allow="encrypted-media; clipboard-write; fullscreen; picture-in-picture"
                  loading="lazy"
                />
              </div>
            )}

            {activeApp === 'ARCHIVE.exe' && (
              <div>
                <div className="os-terminal-log">
                  {logs.map((line, i) => (
                    <div key={i} style={{ marginBottom: 6 }}>
                      {line}
                    </div>
                  ))}
                </div>
                <form className="os-terminal-input" onSubmit={handleTerminal}>
                  <span style={{ color: 'var(--accent)', fontFamily: 'var(--font-mono)' }}>$</span>
                  <input
                    type="text"
                    value={cmdInput}
                    onChange={(e) => setCmdInput(e.target.value)}
                    placeholder="Type help, projects, secret..."
                    aria-label="Terminal command input"
                    autoFocus
                  />
                </form>
              </div>
            )}

            {activeApp === 'CONTACT.exe' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem', maxWidth: 520 }}>
                <a className="contact-link-row" href={`mailto:${IDENTITY.email}`}>
                  <span>Email</span>
                  <span className="contact-link-val">{IDENTITY.email}</span>
                </a>
                <a className="contact-link-row" href={IDENTITY.socials.github} target="_blank" rel="noopener noreferrer">
                  <span>GitHub</span>
                  <span className="contact-link-val">piyushoutthere-spec</span>
                </a>
                <a className="contact-link-row" href={IDENTITY.socials.instagram} target="_blank" rel="noopener noreferrer">
                  <span>Instagram</span>
                  <span className="contact-link-val">@lookin4piyush</span>
                </a>
                <a className="contact-link-row" href={IDENTITY.socials.slack} target="_blank" rel="noopener noreferrer">
                  <span>Slack</span>
                  <span className="contact-link-val">Hack Club</span>
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
