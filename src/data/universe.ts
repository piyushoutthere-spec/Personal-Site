export type ProjectStatus = 'Completed' | 'Experimental' | 'In development';

export interface ProjectScreenshot {
  src: string;
  alt: string;
  caption: string;
}

export interface ProjectPlanetConfig {
  colorPrimary: string;
  colorSecondary: string;
  colorAtmosphere: string;
  ringColor: string;
  hasRings: boolean;
  orbitRadius: number;
  orbitSpeed: number;
  initialAngle: number;
  size: number;
  tilt: number;
  surfaceStyle: 'arcade' | 'arena' | 'os' | 'nebula';
  moons: number;
}

export interface ProjectItem {
  id: 'game-jam' | 'game-arena' | 'os3am' | 'space-dodger';
  index: string;
  name: string;
  subtitle: string;
  description: string;
  highlights: string[];
  tech: string[];
  status: ProjectStatus;
  liveUrl: string;
  githubUrl: string;
  createdDate: string;
  updatedDate: string;
  planetSector: string;
  coordinates: string;
  note?: string;
  screenshots: ProjectScreenshot[];
  planet: ProjectPlanetConfig;
}

export interface TimelineMilestone {
  id: string;
  date: string;
  title: string;
  kind: 'project' | 'experiment' | 'milestone';
  summary: string;
  projectId?: ProjectItem['id'];
}

export interface ExploringItem {
  category: 'Learning' | 'Building' | 'Experimenting with';
  items: { title: string; detail: string }[];
}

export interface CompanionSkin {
  id: string;
  name: string;
  core: string;
  shell: string;
  accent: string;
  glow: string;
  unlockCondition: string;
  unlockHint: string;
}

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  hint: string;
  secret?: boolean;
}

export interface HiddenMessage {
  id: string;
  location: string;
  title: string;
  text: string;
}

export const IDENTITY = {
  name: 'Piyush',
  displayName: 'PIYUSH',
  username: 'piyushoutthere',
  email: 'piyushoutthere@gmail.com',
  tagline: 'CREATIVE DEVELOPER • DIGITAL EXPLORER',
  location: 'Bengaluru, India',
  timezone: 'Asia/Kolkata',
  shortIntro:
    'I build browser games, small web tools, and experimental digital spaces — learning by shipping things, breaking them, and figuring out how to make them feel alive.',
  aboutParagraphs: [
    'I am drawn to programming and software development as a playground for curiosity — building websites, creating browser games, and testing new languages and tools along the way.',
    'Most of what I make starts as a simple question: what if this lived in a browser? From retro paddle games and puzzle hubs to a dark-themed web desktop, every project is a small experiment in turning an idea into something interactive.',
  ],
  interests: [
    'Programming & software development',
    'Building websites',
    'Creating browser games',
    'Technology experiments',
    'Exploring new languages & tools',
    'Creative digital experiences',
  ],
  socials: {
    github: 'https://github.com/piyushoutthere-spec',
    instagram: 'https://www.instagram.com/lookin4piyush/',
    slack: 'https://hackclub.enterprise.slack.com/team/U0BS36YF9HR',
  },
  spotifyEmbedUrl:
    'https://open.spotify.com/embed/track/0VjIjW4GlUZAMYd2vXMi3b?utm_source=generator',
  featuredArtist: 'The Weeknd',
} as const;

// Projects MUST remain in this exact order.
// Display name for Project 01 MUST be "Game Jam" (never reference its repository slug in visible copy).
export const PROJECTS: ProjectItem[] = [
  {
    id: 'game-jam',
    index: '01',
    name: 'Game Jam',
    subtitle: 'Two retro browser games in one arcade hub',
    description:
      'A 2-in-1 retro game website bringing together Pong and Breakout in a single browser menu. Pong is a local two-player paddle match using W/S and Arrow keys. Breakout is a single-player brick breaker starting with 24 blocks across 3 levels, where ball speed responds to how it hits the paddle.',
    highlights: [
      '2-player Pong (W/S & Arrow Up/Down controls)',
      'Single-player Breakout with 24 blocks and 3 levels',
      'Dynamic ball speed based on paddle impact angle',
      'ASCII-styled cyan retro selector menu',
    ],
    tech: ['HTML5', 'CSS3', 'JavaScript'],
    status: 'Completed',
    liveUrl: 'https://piyushoutthere-spec.github.io/BBB/',
    githubUrl: 'https://github.com/piyushoutthere-spec/BBB',
    createdDate: 'Dec 20, 2026',
    updatedDate: 'Dec 22, 2026',
    planetSector: 'Sector 01 · Arcade Ring',
    coordinates: '12.97°N · 01-ARC',
    note: 'Runs directly in any modern browser with zero setup.',
    screenshots: [
      {
        src: './screenshots/game-jam-1.png',
        alt: 'Game Jam selector screen showing ASCII-art Pong and Breakout choices',
        caption: 'Game Jam menu — choose between Pong and Breakout',
      },
      {
        src: './screenshots/game-jam-2.png',
        alt: 'Game Jam gameplay screenshot 2',
        caption: 'Retro gameplay view inside Game Jam',
      },
      {
        src: './screenshots/game-jam-3.png',
        alt: 'Game Jam gameplay screenshot 3',
        caption: 'In-game level progression inside Game Jam',
      },
    ],
    planet: {
      colorPrimary: '#20c9ff',
      colorSecondary: '#16386e',
      colorAtmosphere: '#4ce4ff',
      ringColor: '#38e8ff',
      hasRings: true,
      orbitRadius: 4.1,
      orbitSpeed: 0.24,
      initialAngle: 0.4,
      size: 0.72,
      tilt: 0.34,
      surfaceStyle: 'arcade',
      moons: 2,
    },
  },
  {
    id: 'game-arena',
    index: '02',
    name: 'Game Arena',
    subtitle: 'Three classic games under one roof',
    description:
      'A multi-game browser collection housing 2048, Maze, and Tic-Tac-Toe. Slide tiles to merge numbers in 2048, find the escape route from start to exit in Maze, and play local Tic-Tac-Toe with Fire and Ice pieces instead of traditional X and O.',
    highlights: [
      '2048 tile-sliding score game',
      'Maze route-finding escape game',
      'Fire vs. Ice Tic-Tac-Toe (local 2-player)',
      'Zero external dependencies or installations',
    ],
    tech: ['HTML5', 'CSS3', 'JavaScript'],
    status: 'Completed',
    liveUrl: 'https://piyushoutthere-spec.github.io/GAME-arena/',
    githubUrl: 'https://github.com/piyushoutthere-spec/GAME-arena',
    createdDate: 'Oct 15, 2026',
    updatedDate: 'Nov 22, 2026',
    planetSector: 'Sector 02 · Twin Frontier',
    coordinates: '12.97°N · 02-ARN',
    note: 'Tic-Tac-Toe is local 2-player only (bot opponent is not yet added).',
    screenshots: [
      {
        src: './screenshots/game-arena-1.png',
        alt: 'Game Arena main menu with 2048, Maze, and Tic-Tac-Toe buttons over canyon art',
        caption: 'Game Arena central hub',
      },
      {
        src: './screenshots/game-arena-2.png',
        alt: 'Game Arena game screenshot 2',
        caption: '2048 / Maze inside Game Arena',
      },
      {
        src: './screenshots/game-arena-3.png',
        alt: 'Game Arena game screenshot 3',
        caption: 'Maze route view',
      },
      {
        src: './screenshots/game-arena-4.png',
        alt: 'Game Arena game screenshot 4',
        caption: 'Fire & Ice Tic-Tac-Toe view',
      },
    ],
    planet: {
      colorPrimary: '#ff7849',
      colorSecondary: '#22c7d8',
      colorAtmosphere: '#5ae6ff',
      ringColor: '#ff9668',
      hasRings: false,
      orbitRadius: 6.3,
      orbitSpeed: 0.17,
      initialAngle: 2.05,
      size: 0.82,
      tilt: -0.2,
      surfaceStyle: 'arena',
      moons: 1,
    },
  },
  {
    id: 'os3am',
    index: '03',
    name: 'OS3AM',
    subtitle: 'Dark-themed desktop operating system in the browser',
    description:
      'A dark-themed web desktop (titled Shadow OS inside the workspace) featuring a top status bar, bottom dock, and 5 functional applications: Files, Notes, Terminal, Calculator, and Settings. Type "help" inside the Terminal to explore available commands.',
    highlights: [
      '5 working apps: Files, Notes, Terminal, Calculator & Settings',
      'Built-in command Terminal (start with "help")',
      'Live system date & time bar with bottom dock',
      'Minimal dark aesthetic using Lucide icons',
    ],
    tech: ['HTML5', 'CSS3', 'JavaScript', 'Lucide Icons'],
    status: 'Completed',
    liveUrl: 'https://piyushoutthere-spec.github.io/OS3am/',
    githubUrl: 'https://github.com/piyushoutthere-spec/OS3am',
    createdDate: 'Nov 13, 2026',
    updatedDate: 'Nov 14, 2026',
    planetSector: 'Sector 03 · Midnight Shell',
    coordinates: '03:00 IST · 03-SYS',
    note: 'Built as a late-night OS UI experiment. Uses Lucide icon SVGs.',
    screenshots: [
      {
        src: './screenshots/os3am-1.png',
        alt: 'OS3AM dark desktop showing 5 icons on the left and a bottom dock',
        caption: 'Desktop workspace with top bar and app dock',
      },
      {
        src: './screenshots/os3am-2.png',
        alt: 'OS3AM open application windows screenshot',
        caption: 'Interactive application windows',
      },
      {
        src: './screenshots/os3am-3.png',
        alt: 'OS3AM terminal and desktop apps screenshot',
        caption: 'Terminal and utility apps in action',
      },
    ],
    planet: {
      colorPrimary: '#7d68ff',
      colorSecondary: '#161b3a',
      colorAtmosphere: '#9d8cff',
      ringColor: '#a68eff',
      hasRings: true,
      orbitRadius: 8.6,
      orbitSpeed: 0.12,
      initialAngle: 3.7,
      size: 0.78,
      tilt: 0.52,
      surfaceStyle: 'os',
      moons: 2,
    },
  },
  {
    id: 'space-dodger',
    index: '04',
    name: 'Space Dodger',
    subtitle: 'Flappy Bird–inspired pixel spaceship arcade game',
    description:
      'A fast-paced space dodging game inspired by an earlier Flappy Bird project. Pilot a pixel spaceship through incoming asteroids — every 5 asteroids passed increases the level and ramps up asteroid speed. Includes 6 selectable ships to fly.',
    highlights: [
      '6 selectable pixel spaceships',
      'Progressive speed scaling every 5 asteroids cleared',
      'Flappy Bird–style vertical dodging mechanics',
      'Separate menu, ship selector, and gameplay screens',
    ],
    tech: ['HTML5', 'CSS3', 'JavaScript'],
    status: 'Completed',
    liveUrl: 'https://piyushoutthere-spec.github.io/space-dodger/',
    githubUrl: 'https://github.com/piyushoutthere-spec/space-dodger',
    createdDate: 'Dec 24, 2026',
    updatedDate: 'Dec 24, 2026',
    planetSector: 'Sector 04 · Outer Drift',
    coordinates: '12.97°N · 04-DRF',
    note: 'Newest experiment — using pixel space shooter sprites credited in the repo.',
    screenshots: [
      {
        src: './screenshots/space-dodger-3.png',
        alt: 'Space Dodger gameplay with blue pixel spaceship dodging an asteroid across a purple nebula',
        caption: 'Live gameplay across the nebula field',
      },
      {
        src: './screenshots/space-dodger-1.png',
        alt: 'Space Dodger menu screen screenshot',
        caption: 'Space Dodger start screen',
      },
      {
        src: './screenshots/space-dodger-2.png',
        alt: 'Space Dodger ship selection screen screenshot',
        caption: 'Choose from 6 selectable ships',
      },
    ],
    planet: {
      colorPrimary: '#c65cff',
      colorSecondary: '#2d63ff',
      colorAtmosphere: '#e07aff',
      ringColor: '#69caff',
      hasRings: false,
      orbitRadius: 10.9,
      orbitSpeed: 0.085,
      initialAngle: 5.2,
      size: 0.88,
      tilt: -0.4,
      surfaceStyle: 'nebula',
      moons: 3,
    },
  },
];

// Easily editable snapshot of what Piyush is currently exploring.
// Strictly aligned with verified stated interests — no invented claims.
export const CURRENTLY_EXPLORING: ExploringItem[] = [
  {
    category: 'Learning',
    items: [
      {
        title: 'Interactive Web Graphics',
        detail: 'Exploring real-time visuals, 3D scenes, and smoother browser motion.',
      },
      {
        title: 'New Languages & Tooling',
        detail: 'Trying out different programming languages, frameworks, and dev workflows.',
      },
    ],
  },
  {
    category: 'Building',
    items: [
      {
        title: 'Browser Games',
        detail: 'Iterating on small arcade games like Space Dodger and multi-game hubs.',
      },
      {
        title: 'This Digital Universe',
        detail: 'Turning a personal portfolio into an interactive sci-fi environment.',
      },
    ],
  },
  {
    category: 'Experimenting with',
    items: [
      {
        title: 'Browser OS Interfaces',
        detail: 'Reimagining desktop metaphors, terminals, and spatial navigation on the web.',
      },
      {
        title: 'Creative UI Interactions',
        detail: 'Testing time-reactive lighting, hidden rooms, and playful companions.',
      },
    ],
  },
];

// Chronological journey using ONLY verified repository dates (no invented dates or fake milestones).
export const TIMELINE_MILESTONES: TimelineMilestone[] = [
  {
    id: 'm-game-arena',
    date: 'Oct 15, 2026',
    title: 'Launched Game Arena',
    kind: 'project',
    summary:
      'Built a browser hub combining 2048, Maze, and Fire-vs-Ice Tic-Tac-Toe using vanilla HTML, CSS, and JavaScript.',
    projectId: 'game-arena',
  },
  {
    id: 'm-os3am',
    date: 'Nov 13, 2026',
    title: 'Built OS3AM',
    kind: 'experiment',
    summary:
      'Experimented with a dark-themed browser operating system containing Files, Notes, Terminal, Calculator, and Settings.',
    projectId: 'os3am',
  },
  {
    id: 'm-game-arena-update',
    date: 'Nov 22, 2026',
    title: 'Updated Game Arena',
    kind: 'milestone',
    summary: 'Refined and pushed updates to the multi-game arcade hub on GitHub Pages.',
    projectId: 'game-arena',
  },
  {
    id: 'm-game-jam',
    date: 'Dec 20, 2026',
    title: 'Shipped Game Jam',
    kind: 'project',
    summary:
      'Put two classic retro games — 2-player Pong and 3-level Breakout — behind an ASCII-styled arcade menu.',
    projectId: 'game-jam',
  },
  {
    id: 'm-space-dodger',
    date: 'Dec 24, 2026',
    title: 'Started Space Dodger',
    kind: 'experiment',
    summary:
      'Created a Flappy Bird–inspired pixel spaceship game with 6 selectable ships and escalating asteroid speed.',
    projectId: 'space-dodger',
  },
  {
    id: 'm-universe',
    date: 'Present',
    title: 'Opening the Digital Universe',
    kind: 'milestone',
    summary:
      'Bringing every project, workspace note, and creative experiment together into one interconnected world.',
  },
];

export const COMPANION_SKINS: CompanionSkin[] = [
  {
    id: 'core-cyan',
    name: 'Cryo Core',
    core: '#38e8ff',
    shell: '#112142',
    accent: '#4f8cff',
    glow: 'rgba(56, 232, 255, 0.45)',
    unlockCondition: 'default',
    unlockHint: 'Default orbital chassis.',
  },
  {
    id: 'indigo-drift',
    name: 'Astral Indigo',
    core: '#a68eff',
    shell: '#1a153a',
    accent: '#59c7ff',
    glow: 'rgba(166, 142, 255, 0.45)',
    unlockCondition: 'explorer',
    unlockHint: 'Open the Universe Map.',
  },
  {
    id: 'midnight-echo',
    name: '03:00 Relay',
    core: '#e07aff',
    shell: '#18102a',
    accent: '#38e8ff',
    glow: 'rgba(224, 122, 255, 0.45)',
    unlockCondition: 'secret-room',
    unlockHint: 'Discover the hidden room.',
  },
  {
    id: 'solar-pulse',
    name: 'Horizon Signal',
    core: '#7df9ff',
    shell: '#0d2638',
    accent: '#ff8a5b',
    glow: 'rgba(125, 249, 255, 0.45)',
    unlockCondition: 'konami',
    unlockHint: 'Enter the classic Konami code.',
  },
];

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'first-contact',
    title: 'First Contact',
    description: 'Interacted with NIX, the universe companion.',
    hint: 'Click NIX or send it a command.',
  },
  {
    id: 'explorer',
    title: 'Explorer',
    description: 'Opened the interactive Universe Map.',
    hint: 'Press M or click Map in the top bar.',
  },
  {
    id: 'collector',
    title: 'Collector',
    description: 'Unlocked and equipped another companion chassis.',
    hint: 'Explore to unlock a chassis, then switch inside NIX.',
  },
  {
    id: 'night-owl',
    title: 'Night Owl',
    description: 'Witnessed the Bengaluru midnight pulse.',
    hint: 'Visit near midnight IST or trigger the midnight preview in Settings.',
    secret: true,
  },
  {
    id: 'hidden-world',
    title: 'Hidden World',
    description: 'Found the secret 03:00 Observatory room.',
    hint: 'Look closely at the desk, the map, or press Ctrl+Shift+O / G then S.',
    secret: true,
  },
  {
    id: 'desk-signal',
    title: 'Desk Signal',
    description: 'Uncovered a hidden note on the coding desk.',
    hint: 'Inspect the sticky notes on the interactive coding desk.',
  },
  {
    id: 'konami',
    title: 'Konami Override',
    description: 'Activated the reversible overdrive sequence.',
    hint: '↑ ↑ ↓ ↓ ← → ← → B A',
    secret: true,
  },
];

export const HIDDEN_MESSAGES: HiddenMessage[] = [
  {
    id: 'msg-desk-1',
    location: 'Coding Desk · Note #1',
    title: 'Build to learn',
    text: 'Every project here started small. Shipping something rough beats keeping a polished idea in my head.',
  },
  {
    id: 'msg-desk-2',
    location: 'Coding Desk · Note #2',
    title: '03:00 AM logic',
    text: 'Half of the best UI ideas show up right when you should definitely be asleep.',
  },
  {
    id: 'msg-void',
    location: '03:00 Observatory',
    title: 'Beyond the orbit',
    text: 'You found the quiet frequency behind the main site. No hidden resume here — just stars, code, and experiments.',
  },
  {
    id: 'msg-console',
    location: 'Transmission Log',
    title: 'Signal from Bengaluru',
    text: 'If you are reading this, thanks for actually poking around instead of just scrolling past.',
  },
];
