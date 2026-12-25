import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, ExternalLink, Github, Orbit, List } from 'lucide-react';
import { PROJECTS, type ProjectItem } from '../data/universe';
import { PlanetSystem } from './PlanetSystem';

interface ProjectsSectionProps {
  selectedId: ProjectItem['id'];
  onSelectProject: (id: ProjectItem['id']) => void;
  reducedMotion: boolean;
}

export function ProjectsSection({
  selectedId,
  onSelectProject,
  reducedMotion,
}: ProjectsSectionProps) {
  const [viewMode, setViewMode] = useState<'orbit' | 'index'>('orbit');
  const [shotIndex, setShotIndex] = useState(0);

  const activeProject = PROJECTS.find((p) => p.id === selectedId) ?? PROJECTS[0];

  useEffect(() => {
    setShotIndex(0);
  }, [selectedId]);

  const shots = activeProject.screenshots;
  const currentShot = shots[shotIndex] ?? shots[0];

  const handleNextShot = () => setShotIndex((i) => (i + 1) % shots.length);
  const handlePrevShot = () => setShotIndex((i) => (i - 1 + shots.length) % shots.length);

  return (
    <section id="projects" className="section-shell section-hairline">
      <div className="container">
        <div className="projects-topbar">
          <div>
            <span className="eyebrow">02 / Planetary Sector</span>
            <h2 className="section-heading">Projects in Orbit</h2>
            <p className="section-lead">
              Every project is its own world with real screenshots from its repository. Click a
              planet to lock onto its orbit, inspect its builds, or launch it live.
            </p>
          </div>

          <div className="view-toggle" role="group" aria-label="Project layout mode">
            <button
              type="button"
              className={viewMode === 'orbit' ? 'active' : ''}
              onClick={() => setViewMode('orbit')}
            >
              <Orbit size={13} style={{ verticalAlign: '-2px', marginRight: 5 }} />
              Orbit 3D
            </button>
            <button
              type="button"
              className={viewMode === 'index' ? 'active' : ''}
              onClick={() => setViewMode('index')}
            >
              <List size={13} style={{ verticalAlign: '-2px', marginRight: 5 }} />
              Index
            </button>
          </div>
        </div>

        {viewMode === 'orbit' ? (
          <div className="orbit-stage-layout">
            <PlanetSystem
              selectedId={selectedId}
              onSelect={onSelectProject}
              reducedMotion={reducedMotion}
            />

            <motion.article
              key={activeProject.id}
              className="planet-dossier"
              initial={reducedMotion ? undefined : { opacity: 0, y: 12 }}
              animate={reducedMotion ? undefined : { opacity: 1, y: 0 }}
              transition={{ duration: 0.32, ease: 'easeOut' }}
            >
              <div className="dossier-media">
                <img src={currentShot.src} alt={currentShot.alt} loading="lazy" />
                {shots.length > 1 && (
                  <div className="dossier-shot-nav">
                    <button
                      type="button"
                      className="shot-arrow-btn"
                      onClick={handlePrevShot}
                      aria-label="Previous screenshot"
                    >
                      <ChevronLeft size={16} />
                    </button>
                    <div className="dossier-shot-dots" role="tablist" aria-label="Screenshots">
                      {shots.map((s, idx) => (
                        <button
                          key={s.src}
                          type="button"
                          role="tab"
                          aria-selected={idx === shotIndex}
                          aria-label={`Screenshot ${idx + 1}`}
                          className={idx === shotIndex ? 'active' : ''}
                          onClick={() => setShotIndex(idx)}
                        />
                      ))}
                    </div>
                    <button
                      type="button"
                      className="shot-arrow-btn"
                      onClick={handleNextShot}
                      aria-label="Next screenshot"
                    >
                      <ChevronRight size={16} />
                    </button>
                  </div>
                )}
              </div>

              <div className="dossier-body">
                <div className="dossier-top-meta">
                  <span className="mono-meta">
                    PROJECT {activeProject.index} · {activeProject.coordinates}
                  </span>
                  <span className="status-badge" data-status={activeProject.status}>
                    {activeProject.status}
                  </span>
                </div>

                <div>
                  <h3 className="dossier-title">{activeProject.name}</h3>
                  <p className="mono-meta" style={{ marginTop: 4, color: 'var(--accent)' }}>
                    {activeProject.subtitle}
                  </p>
                </div>

                <p className="dossier-desc">{activeProject.description}</p>

                <ul className="dossier-highlights">
                  {activeProject.highlights.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>

                <div className="tech-row" aria-label="Verified technologies">
                  {activeProject.tech.map((t) => (
                    <span className="tech-tag" key={t}>
                      {t}
                    </span>
                  ))}
                </div>

                {activeProject.note && (
                  <p className="mono-meta" style={{ margin: 0, lineHeight: 1.55 }}>
                    Note: {activeProject.note} · Created {activeProject.createdDate}
                  </p>
                )}

                <div className="dossier-actions">
                  <a
                    href={activeProject.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary"
                  >
                    Live Demo <ExternalLink size={14} />
                  </a>
                  <a
                    href={activeProject.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-secondary"
                  >
                    <Github size={14} /> GitHub
                  </a>
                </div>
              </div>
            </motion.article>
          </div>
        ) : (
          <div className="projects-index-list">
            {PROJECTS.map((proj) => (
              <article key={proj.id} className="project-row">
                <div
                  className="project-row-media"
                  onClick={() => {
                    onSelectProject(proj.id);
                    setViewMode('orbit');
                  }}
                >
                  <img
                    src={proj.screenshots[0].src}
                    alt={proj.screenshots[0].alt}
                    loading="lazy"
                  />
                </div>

                <div>
                  <div className="dossier-top-meta" style={{ marginBottom: '0.4rem' }}>
                    <span className="project-row-index">
                      PROJECT {proj.index} · {proj.planetSector}
                    </span>
                    <span className="status-badge" data-status={proj.status}>
                      {proj.status}
                    </span>
                  </div>
                  <h3 className="project-row-title">{proj.name}</h3>
                  <p className="dossier-desc" style={{ marginBottom: '1rem' }}>
                    {proj.description}
                  </p>
                  <div className="tech-row" style={{ marginBottom: '1.25rem' }}>
                    {proj.tech.map((t) => (
                      <span className="tech-tag" key={t}>
                        {t}
                      </span>
                    ))}
                  </div>
                  <div className="dossier-actions">
                    <a
                      href={proj.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-primary"
                    >
                      Live Demo <ExternalLink size={14} />
                    </a>
                    <a
                      href={proj.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-secondary"
                    >
                      <Github size={14} /> GitHub
                    </a>
                    <button
                      type="button"
                      className="btn-ghost"
                      onClick={() => {
                        onSelectProject(proj.id);
                        setViewMode('orbit');
                      }}
                    >
                      Inspect Planet
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
