export type DayPhase = 'morning' | 'afternoon' | 'evening' | 'night';

export interface BengaluruTimeInfo {
  hours: number;
  minutes: number;
  seconds: number;
  formattedTime: string;
  formattedDate: string;
  phase: DayPhase;
  phaseLabel: string;
  isMidnightWindow: boolean;
  skyTop: string;
  skyBottom: string;
  accent: string;
  accentSoft: string;
  ambientHex: number;
  fogHex: number;
  nebulaA: [number, number, number];
  nebulaB: [number, number, number];
  nebulaC: [number, number, number];
  starOpacity: number;
}

const PHASE_PRESETS: Record<
  DayPhase,
  Omit<
    BengaluruTimeInfo,
    'hours' | 'minutes' | 'seconds' | 'formattedTime' | 'formattedDate' | 'isMidnightWindow'
  >
> = {
  morning: {
    phase: 'morning',
    phaseLabel: 'Morning Drift',
    skyTop: '#061529',
    skyBottom: '#0b253f',
    accent: '#4ae8ff',
    accentSoft: '#72b8ff',
    ambientHex: 0x3b8ec4,
    fogHex: 0x071a30,
    nebulaA: [0.06, 0.36, 0.56],
    nebulaB: [0.08, 0.22, 0.44],
    nebulaC: [0.16, 0.48, 0.58],
    starOpacity: 0.65,
  },
  afternoon: {
    phase: 'afternoon',
    phaseLabel: 'Clear Signal',
    skyTop: '#051126',
    skyBottom: '#0a1f42',
    accent: '#38c8ff',
    accentSoft: '#4f8cff',
    ambientHex: 0x2f74c9,
    fogHex: 0x06142c,
    nebulaA: [0.05, 0.24, 0.52],
    nebulaB: [0.09, 0.16, 0.38],
    nebulaC: [0.08, 0.38, 0.54],
    starOpacity: 0.72,
  },
  evening: {
    phase: 'evening',
    phaseLabel: 'Dusk Horizon',
    skyTop: '#0b0a22',
    skyBottom: '#1c1236',
    accent: '#64d2ff',
    accentSoft: '#b284ff',
    ambientHex: 0x7b56b8,
    fogHex: 0x0f0c28,
    nebulaA: [0.24, 0.12, 0.42],
    nebulaB: [0.42, 0.18, 0.32],
    nebulaC: [0.08, 0.28, 0.52],
    starOpacity: 0.88,
  },
  night: {
    phase: 'night',
    phaseLabel: 'Deep Midnight',
    skyTop: '#030612',
    skyBottom: '#070d24',
    accent: '#38e8ff',
    accentSoft: '#6a82ff',
    ambientHex: 0x28478a,
    fogHex: 0x040716,
    nebulaA: [0.04, 0.12, 0.34],
    nebulaB: [0.16, 0.08, 0.32],
    nebulaC: [0.04, 0.28, 0.42],
    starOpacity: 1.0,
  },
};

export function getPhaseForHour(hour: number): DayPhase {
  if (hour >= 5 && hour < 12) return 'morning';
  if (hour >= 12 && hour < 17) return 'afternoon';
  if (hour >= 17 && hour < 20) return 'evening';
  return 'night';
}

export function getBengaluruTimeInfo(overridePhase?: DayPhase | null): BengaluruTimeInfo {
  const now = new Date();
  const timeParts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).formatToParts(now);

  const hours = Number(timeParts.find((p) => p.type === 'hour')?.value ?? '0') % 24;
  const minutes = Number(timeParts.find((p) => p.type === 'minute')?.value ?? '0');
  const seconds = Number(timeParts.find((p) => p.type === 'second')?.value ?? '0');

  const formattedTime = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  const formattedDate = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    weekday: 'short',
    day: '2-digit',
    month: 'short',
  }).format(now);

  const phase = overridePhase ?? getPhaseForHour(hours);
  const preset = PHASE_PRESETS[phase];
  const isMidnightWindow = (hours === 23 && minutes >= 45) || (hours === 0 && minutes <= 30);

  return {
    hours,
    minutes,
    seconds,
    formattedTime,
    formattedDate,
    isMidnightWindow,
    ...preset,
  };
}
