import { motion } from 'framer-motion';
import { Compass, X } from 'lucide-react';
import { PROJECTS, type ProjectItem } from '../data/universe';

interface MapNode {
  id: string;
  label: string;
  sub: string;
  x: string;
  y: string;
  color: string;
  targetSection?: string;
  projectId?: ProjectItem['id'];
  secret?: boolean;
  openOS?: boolean;
}

interface UniverseMapModalProps {
  onClose: () => void;
  onNavigateSection: (sectionId: string, label: string) => void;
  onSelectProject: (id: ProjectItem['id']) => void;
  onOpenSecret: () => void;
  onOpenOS: () => void;
}

const NODES: MapNode[] = [
  { id: 'home', label: 'HOME', sub: 'Orbital Core', x: '50%', y: '50%', color: '#38e8ff', targetSection: 'home' },
  { id: 'about', label: 'ABOUT', sub: 'Identity', x: '24%', y: '34%', color: '#4f8cff', targetSection: 'about' },
  { id: 'desk', label: 'CODING DESK', sub: 'Workspace', x: '20%', y: '66%', color: '#69caff', targetSection: 'coding-desk' },
  { id: 'music', label: 'MUSIC', sub: 'The Weeknd', x: '78%', y: '30%', color: '#7d68ff', targetSection: 'music' },
  { id: 'contact', label: 'CONTACT', sub: 'Signal Relay', x: '79%', y: '68%', color: '#4ae8b0', targetSection: 'contact' },
  { id: 'os', label: 'PIYUSH OS', sub: 'Shell Interface', x: '50%', y: '82%', color: '#9d8cff', openOS: true },
  { id: 'p-1', label: '01 GAME JAM', sub: 'Arcade Planet', x: '38%', y: '24%', color: PROJECTS[0].planet.colorPrimary, projectId: 'game-jam' },
  { id: 'p-2', label: '02 GAME ARENA', sub: 'Twin Frontier', x: '64%', y: '21%', color: PROJECTS[1].planet.colorPrimary, projectId: 'game-arena' },
  { id: 'p-3', label: '03 OS3AM', sub: 'Midnight Shell', x: '65%', y: '56%', color: PROJECTS[2].planet.colorPrimary, projectId: 'os3am' },
  { id: 'p-4', label: '04 SPACE DODGER', sub: 'Outer Drift', x: '36%', y: '62%', color: PROJECTS[3].planet.colorPrimary, projectId: 'space-dodger' },
  { id: 'secret', label: '???', sub: 'Weak Signal', x: '89%', y: '14%', color: '#e07aff', secret: true },
];

export function UniverseMapModal({
  onClose,
  onNavigateSection,
  onSelectProject,
  onOpenSecret,
  onOpenOS,
}: UniverseMapModalProps) {
  const handleJump = (node: MapNode) => {
    onClose();
    if (node.secret) {
      onOpenSecret();
      return;
    }
    if (node.openOS) {
      onOpenOS();
      return;
    }
    if (node.projectId) {
      onSelectProject(node.projectId);
      onNavigateSection('projects', `Warping → ${node.label}`);
      return;
    }
    if (node.targetSection) {
      onNavigateSection(node.targetSection, `Warping → ${node.label}`);
    }
  };

  return (
    <motion.div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Universe Map"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        className="modal-frame"
        initial={{ scale: 0.94, opacity: 0, y: 12 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div>
            <span className="eyebrow" style={{ marginBottom: '0.45rem' }}>
              <Compass size={14} /> Spatial Navigation
            </span>
            <h2 className="section-heading" style={{ fontSize: 'clamp(1.6rem, 3vw, 2.3rem)', margin: 0 }}>
              Universe Map
            </h2>
          </div>
          <button type="button" className="icon-close-btn" onClick={onClose} aria-label="Close map">
            <X size={18} />
          </button>
        </div>

        <div className="map-canvas">
          <svg
            viewBox="0 0 1000 562"
            preserveAspectRatio="none"
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}
            aria-hidden="true"
          >
            <circle cx="500" cy="281" r="110" fill="none" stroke="rgba(56,232,255,0.16)" strokeDasharray="4 6" />
            <circle cx="500" cy="281" r="220" fill="none" stroke="rgba(79,140,255,0.14)" />
            <circle cx="500" cy="281" r="335" fill="none" stroke="rgba(125,104,255,0.11)" strokeDasharray="2 8" />
            <line x1="500" y1="281" x2="240" y2="191" stroke="rgba(56,232,255,0.18)" />
            <line x1="500" y1="281" x2="780" y2="169" stroke="rgba(125,104,255,0.18)" />
            <line x1="500" y1="281" x2="790" y2="382" stroke="rgba(74,232,176,0.18)" />
            <line x1="500" y1="281" x2="200" y2="371" stroke="rgba(56,232,255,0.18)" />
          </svg>

          {NODES.map((node) => (
            <button
              key={node.id}
              type="button"
              className="map-node"
              style={{ left: node.x, top: node.y }}
              onClick={() => handleJump(node)}
            >
              <span
                className="map-node-orb"
                style={{
                  borderColor: node.color,
                  boxShadow: `0 0 18px ${node.color}`,
                }}
              />
              <span className="map-node-label" style={{ color: node.secret ? '#e07aff' : undefined }}>
                {node.label}
              </span>
            </button>
          ))}
        </div>

        <p className="mono-meta" style={{ marginTop: '1rem', marginBottom: 0 }}>
          Tip: Press <span className="kbd-chip">M</span> anytime to toggle the map, or follow the faint magenta beacon in the upper right quadrant.
        </p>
      </motion.div>
    </motion.div>
  );
}
