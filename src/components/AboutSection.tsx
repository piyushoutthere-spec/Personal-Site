import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, StickyNote, Terminal } from 'lucide-react';
import {
  CURRENTLY_EXPLORING,
  HIDDEN_MESSAGES,
  IDENTITY,
  TIMELINE_MILESTONES,
  type ProjectItem,
} from '../data/universe';

interface AboutSectionProps {
  onOpenProjects: (projectId?: ProjectItem['id']) => void;
  onOpenOS: () => void;
  onOpenSecret: () => void;
  onDiscoverDeskNote: (noteTitle: string) => void;
  onPingCompanion: (text: string) => void;
  clockShort: string;
}

export function AboutSection({
  onOpenProjects,
  onOpenOS,
  onOpenSecret,
  onDiscoverDeskNote,
  onPingCompanion,
  clockShort,
}: AboutSectionProps) {
  const [deskState, setDeskState] = useState<{ title: string; body: string }>({
    title: 'Interactive Workspace',
    body: 'Click the monitor, keyboard, mouse, notes, desk lamp, or NIX dock pad to interact.',
  });
  const [keyPulse, setKeyPulse] = useState(0);
  const [noteStep, setNoteStep] = useState(0);
  const [activeMilestoneId, setActiveMilestoneId] = useState(TIMELINE_MILESTONES[0].id);

  const handleMonitor = () => {
    setDeskState({
      title: 'Monitor · Launching Orbit',
      body: 'Switching view straight to your 4 project planets.',
    });
    onOpenProjects();
  };

  const handleKeyboard = () => {
    setKeyPulse((k) => k + 1);
    setDeskState({
      title: 'Keyboard · Input Signal',
      body: 'Keystroke pulse sent. Tip: press O or click OS in the top bar to open Piyush OS.',
    });
    onPingCompanion('Click-clack! Nice mechanical rhythm.');
  };

  const handleMouse = () => {
    setDeskState({
      title: 'Mouse · Navigation Ready',
      body: 'Cursor trails respond to pointer movement. Press M anytime for the Universe Map.',
    });
  };

  const handleNote = () => {
    const deskNotes = HIDDEN_MESSAGES.filter((m) => m.id.startsWith('msg-desk'));
    const chosen = deskNotes[noteStep % deskNotes.length];
    setNoteStep((n) => n + 1);
    setDeskState({
      title: `${chosen.location} · ${chosen.title}`,
      body: chosen.text,
    });
    onDiscoverDeskNote(chosen.title);
  };

  const handleLamp = () => {
    setDeskState({
      title: 'Desk Lamp · Hidden Frequency',
      body: 'Wait... something is humming beneath the lamp. Opening the 03:00 Observatory.',
    });
    onOpenSecret();
  };

  const handleCompanionPad = () => {
    setDeskState({
      title: 'NIX Recharge Pad',
      body: 'Pinged NIX to check in from its resting dock.',
    });
    onPingCompanion('Dock check complete! Battery at 100% stardust.');
  };

  return (
    <section id="about" className="section-shell section-hairline">
      <div className="container">
        <div className="about-layout">
          <div>
            <span className="eyebrow">01 / Identity</span>
            <h2 className="section-heading">Building to explore what is possible.</h2>
            <div className="about-copy">
              {IDENTITY.aboutParagraphs.map((para) => (
                <p key={para}>{para}</p>
              ))}
            </div>
          </div>

          <div>
            <span className="mono-meta" style={{ textTransform: 'uppercase', letterSpacing: '0.18em' }}>
              Core Interests
            </span>
            <ul className="interest-list">
              {IDENTITY.interests.map((interest) => (
                <li key={interest}>{interest}</li>
              ))}
            </ul>
          </div>
        </div>

        {/* Currently Exploring */}
        <div className="exploring-band" aria-label="Currently exploring">
          {CURRENTLY_EXPLORING.map((col) => (
            <div className="exploring-col" key={col.category}>
              <h3>{col.category}</h3>
              {col.items.map((item) => (
                <div className="exploring-item" key={item.title}>
                  <strong>{item.title}</strong>
                  <span>{item.detail}</span>
                </div>
              ))}
            </div>
          ))}
        </div>

        {/* Interactive Coding Desk */}
        <div id="coding-desk" className="desk-wrap">
          <div className="desk-header">
            <div>
              <span className="eyebrow">Personal Space</span>
              <h3 className="section-heading" style={{ fontSize: 'clamp(1.65rem, 3.2vw, 2.5rem)', margin: 0 }}>
                The Coding Desk
              </h3>
            </div>
            <button type="button" className="btn-ghost" onClick={onOpenOS}>
              <Terminal size={14} /> Boot Piyush OS
            </button>
          </div>

          <div className="desk-stage">
            <div className="desk-grid-floor" aria-hidden="true" />

            <svg
              viewBox="0 0 920 330"
              className="desk-svg-scene"
              role="img"
              aria-label="Interactive digital coding desk with monitor, keyboard, mouse, notes, lamp, and companion dock"
            >
              {/* Desk surface */}
              <polygon
                points="65,220 855,220 905,315 15,315"
                fill="rgba(12, 22, 48, 0.92)"
                stroke="rgba(56, 232, 255, 0.28)"
                strokeWidth="1.5"
              />
              <rect x="65" y="218" width="790" height="5" fill="rgba(56, 232, 255, 0.35)" />

              {/* Desk lamp (hidden secret trigger!) */}
              <g
                className="desk-interactive"
                role="button"
                tabIndex={0}
                aria-label="Inspect desk lamp"
                onClick={handleLamp}
                onKeyDown={(e) => e.key === 'Enter' && handleLamp()}
              >
                <ellipse cx="145" cy="236" rx="34" ry="8" fill="#13254c" stroke="#4f8cff" strokeWidth="1.2" />
                <path d="M145 232 L130 148 L192 98" fill="none" stroke="#6f9dff" strokeWidth="5" strokeLinecap="round" />
                <polygon points="175,86 226,105 204,132 162,108" fill="#1b2c59" stroke="#e07aff" strokeWidth="1.6" />
                <polygon points="168,112 208,132 230,224 115,224" fill="url(#lampBeam)" opacity="0.28" />
              </g>

              {/* Monitor (opens Projects) */}
              <g
                className="desk-interactive"
                role="button"
                tabIndex={0}
                aria-label="Click monitor to open projects"
                onClick={handleMonitor}
                onKeyDown={(e) => e.key === 'Enter' && handleMonitor()}
              >
                <rect x="434" y="192" width="52" height="32" rx="4" fill="#16284d" stroke="#38e8ff" strokeWidth="1.2" />
                <ellipse cx="460" cy="227" rx="64" ry="9" fill="#112244" stroke="#38e8ff" strokeWidth="1.2" />
                <rect x="275" y="42" width="370" height="156" rx="12" fill="#060c1d" stroke="#38e8ff" strokeWidth="2.2" />
                <rect x="289" y="56" width="342" height="128" rx="6" fill="#09152f" />
                {/* Code bars inside screen */}
                <text x="308" y="84" fill="#38e8ff" fontSize="13" fontFamily="JetBrains Mono, monospace">
                  &gt; universe.projects // BLR {clockShort}
                </text>
                <rect x="308" y="98" width="142" height="9" rx="3" fill="rgba(79,140,255,0.45)" />
                <rect x="308" y="116" width="210" height="9" rx="3" fill="rgba(56,232,255,0.32)" />
                <rect x="308" y="134" width="174" height="9" rx="3" fill="rgba(166,142,255,0.38)" />
                <rect x="308" y="156" width="118" height="18" rx="9" fill="rgba(56,232,255,0.18)" stroke="#38e8ff" />
                <text x="322" y="169" fill="#e6fbff" fontSize="10" fontFamily="JetBrains Mono, monospace">
                  OPEN ORBIT →
                </text>
                <circle cx="578" cy="126" r="28" fill="none" stroke="rgba(56,232,255,0.45)" strokeWidth="1.4" />
                <circle cx="578" cy="126" r="10" fill="#38e8ff" opacity="0.8" />
                <ellipse cx="578" cy="126" rx="40" ry="12" fill="none" stroke="#7d68ff" strokeWidth="1.2" transform="rotate(-18 578 126)" />
              </g>

              {/* Sticky Notes (hidden messages) */}
              <g
                className="desk-interactive"
                role="button"
                tabIndex={0}
                aria-label="Click sticky notes to reveal a message"
                onClick={handleNote}
                onKeyDown={(e) => e.key === 'Enter' && handleNote()}
              >
                <rect x="664" y="124" width="136" height="148" fill="transparent" />
                <polygon points="670,136 732,128 738,186 676,194" fill="#182c58" stroke="#38e8ff" strokeWidth="1.5" />
                <line x1="686" y1="154" x2="722" y2="149" stroke="#8defff" strokeWidth="2" />
                <line x1="688" y1="168" x2="718" y2="164" stroke="#8defff" strokeWidth="1.6" opacity="0.7" />
                <polygon points="712,238 784,238 796,268 720,268" fill="#211842" stroke="#e07aff" strokeWidth="1.4" />
                <line x1="728" y1="252" x2="774" y2="252" stroke="#f0a8ff" strokeWidth="1.8" />
              </g>

              {/* Keyboard */}
              <g
                className="desk-interactive"
                role="button"
                tabIndex={0}
                aria-label="Click keyboard for keystroke animation"
                onClick={handleKeyboard}
                onKeyDown={(e) => e.key === 'Enter' && handleKeyboard()}
              >
                <polygon
                  points="322,250 598,250 618,292 302,292"
                  fill={keyPulse % 2 === 1 ? '#173062' : '#0f1d3e'}
                  stroke={keyPulse % 2 === 1 ? '#38e8ff' : '#4f8cff'}
                  strokeWidth="1.6"
                />
                {[0, 1, 2].map((row) =>
                  Array.from({ length: 12 }).map((_, col) => (
                    <rect
                      key={`${row}-${col}`}
                      x={328 + col * 22 - row * 3}
                      y={257 + row * 10}
                      width="17"
                      height="6"
                      rx="1.5"
                      fill={(row + col + keyPulse) % 5 === 0 ? '#38e8ff' : 'rgba(130,178,255,0.28)'}
                    />
                  ))
                )}
              </g>

              {/* Mouse */}
              <g
                className="desk-interactive"
                role="button"
                tabIndex={0}
                aria-label="Click mouse"
                onClick={handleMouse}
                onKeyDown={(e) => e.key === 'Enter' && handleMouse()}
              >
                <ellipse cx="668" cy="272" rx="18" ry="22" fill="#101f40" stroke="#38e8ff" strokeWidth="1.5" />
                <line x1="668" y1="255" x2="668" y2="268" stroke="#38e8ff" strokeWidth="2" />
              </g>

              {/* Companion Recharge Pad */}
              <g
                className="desk-interactive"
                role="button"
                tabIndex={0}
                aria-label="Ping NIX companion pad"
                onClick={handleCompanionPad}
                onKeyDown={(e) => e.key === 'Enter' && handleCompanionPad()}
              >
                <ellipse cx="218" cy="274" rx="46" ry="16" fill="#091834" stroke="#38e8ff" strokeWidth="1.6" />
                <ellipse cx="218" cy="274" rx="28" ry="9" fill="none" stroke="#4f8cff" strokeDasharray="5 5" />
                <circle cx="218" cy="274" r="5" fill="#38e8ff" />
              </g>

              <defs>
                <linearGradient id="lampBeam" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#e07aff" stopOpacity="0.65" />
                  <stop offset="100%" stopColor="#38e8ff" stopOpacity="0" />
                </linearGradient>
              </defs>
            </svg>

            <div className="desk-readout">
              <div className="desk-message-box">
                <strong>
                  <StickyNote size={12} style={{ verticalAlign: '-2px', marginRight: 5 }} />
                  {deskState.title}
                </strong>
                <span>{deskState.body}</span>
              </div>
              <span className="mono-meta">Click any object on the desk</span>
            </div>
          </div>
        </div>

        {/* Personal Timeline */}
        <div className="timeline-wrap">
          <span className="eyebrow">Journey Log</span>
          <h3 className="section-heading" style={{ fontSize: 'clamp(1.65rem, 3.2vw, 2.5rem)', margin: 0 }}>
            Development Timeline
          </h3>
          <p className="section-lead" style={{ marginTop: '0.5rem' }}>
            Every milestone below uses verified repository timestamps from GitHub.
          </p>

          <div className="timeline-track">
            {TIMELINE_MILESTONES.map((ms) => {
              const active = ms.id === activeMilestoneId;
              return (
                <button
                  key={ms.id}
                  type="button"
                  className={`timeline-node ${active ? 'active' : ''}`}
                  onClick={() => setActiveMilestoneId(ms.id)}
                >
                  <div className="timeline-node-head">
                    <span className="timeline-node-date">{ms.date}</span>
                    <span className="timeline-node-kind">{ms.kind}</span>
                  </div>
                  <div className="timeline-node-title" style={{ marginTop: 4 }}>
                    {ms.title}
                  </div>
                  {active && (
                    <motion.div
                      className="timeline-node-body"
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                    >
                      <p style={{ margin: 0 }}>{ms.summary}</p>
                      {ms.projectId && (
                        <span
                          onClick={(e) => {
                            e.stopPropagation();
                            onOpenProjects(ms.projectId);
                          }}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 4,
                            marginTop: '0.55rem',
                            color: 'var(--accent)',
                            fontFamily: 'var(--font-mono)',
                            fontSize: '0.72rem',
                          }}
                        >
                          Jump to planet <ArrowUpRight size={13} />
                        </span>
                      )}
                    </motion.div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
