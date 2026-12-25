export interface GuestbookEntry {
  id: string;
  author: string;
  message: string;
  createdAt: string;
}

export interface UniverseSaveData {
  achievements: string[];
  unlockedSkins: string[];
  activeSkin: string;
  discoveredMessages: string[];
  companionEnabled: boolean;
  guestbook: GuestbookEntry[];
}

const STORAGE_KEY = 'piyush-universe-save-v1';

const DEFAULT_SAVE: UniverseSaveData = {
  achievements: [],
  unlockedSkins: ['core-cyan'],
  activeSkin: 'core-cyan',
  discoveredMessages: [],
  companionEnabled: true,
  guestbook: [],
};

export function loadSaveData(): UniverseSaveData {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_SAVE };
    const parsed = JSON.parse(raw) as Partial<UniverseSaveData>;
    return {
      achievements: Array.isArray(parsed.achievements) ? parsed.achievements : [],
      unlockedSkins: Array.isArray(parsed.unlockedSkins)
        ? Array.from(new Set(['core-cyan', ...parsed.unlockedSkins]))
        : ['core-cyan'],
      activeSkin: typeof parsed.activeSkin === 'string' ? parsed.activeSkin : 'core-cyan',
      discoveredMessages: Array.isArray(parsed.discoveredMessages) ? parsed.discoveredMessages : [],
      companionEnabled: typeof parsed.companionEnabled === 'boolean' ? parsed.companionEnabled : true,
      guestbook: Array.isArray(parsed.guestbook) ? parsed.guestbook.slice(0, 30) : [],
    };
  } catch {
    return { ...DEFAULT_SAVE };
  }
}

export function persistSaveData(data: UniverseSaveData): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota or private browsing errors gracefully.
  }
}

const SESSION_POS_KEY = 'piyush-nix-position';

export function loadCompanionPosition(): { x: number; y: number } | null {
  try {
    const raw = window.sessionStorage.getItem(SESSION_POS_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { x?: number; y?: number };
    if (typeof parsed.x === 'number' && typeof parsed.y === 'number') {
      return { x: parsed.x, y: parsed.y };
    }
    return null;
  } catch {
    return null;
  }
}

export function saveCompanionPosition(pos: { x: number; y: number }): void {
  try {
    window.sessionStorage.setItem(SESSION_POS_KEY, JSON.stringify(pos));
  } catch {
    // Ignore gracefully.
  }
}

const INTRO_SEEN_KEY = 'piyush-universe-intro-seen';

export function hasSeenIntroThisSession(): boolean {
  try {
    return window.sessionStorage.getItem(INTRO_SEEN_KEY) === '1';
  } catch {
    return false;
  }
}

export function markIntroSeenThisSession(): void {
  try {
    window.sessionStorage.setItem(INTRO_SEEN_KEY, '1');
  } catch {
    // Ignore gracefully.
  }
}
