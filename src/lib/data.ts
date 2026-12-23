import type { ColorSeed, CompanionState, EqPreset, GestureType, TouchActionId } from '../types';

export const ASSET_HERO_OPEN = '/assets/qt43/qt43_hero_open.png';
export const ASSET_HERO_OPEN_OUTLINE = '/assets/qt43/qt43_hero_open_outline.png';
export const ASSET_BUD_LEFT = '/assets/qt43/qt43_bud_left.png';
export const ASSET_BUD_LEFT_OUTLINE = '/assets/qt43/qt43_bud_left_outline.png';
export const ASSET_BUD_RIGHT = '/assets/qt43/qt43_bud_right.png';
export const ASSET_BUD_RIGHT_OUTLINE = '/assets/qt43/qt43_bud_right_outline.png';
export const ASSET_HERO = ASSET_HERO_OPEN;

export interface MediaTrack {
  id: string;
  title: string;
  artist: string;
  album: string;
  cover: string;
  durationSec: number;
  seed: ColorSeed;
}

export const NOW_PLAYING_TRACKS: MediaTrack[] = [
  {
    id: 't1',
    title: 'Midnight Silk',
    artist: 'Kira & Sol',
    album: 'Ultraviolet Tape',
    cover: '/src/assets/images/album_cover_iris_1798015972191.jpg',
    durationSec: 214,
    seed: 'iris',
  },
  {
    id: 't2',
    title: 'Desert Arches',
    artist: 'Mateo Rivera',
    album: 'Warm Horizons',
    cover: '/src/assets/images/album_cover_ember_1798015972700.jpg',
    durationSec: 198,
    seed: 'terracotta',
  },
  {
    id: 't3',
    title: 'Moss & Rain',
    artist: 'Hana Sato',
    album: 'Quiet Canopy',
    cover: '/src/assets/images/album_cover_sage_1798015973285.jpg',
    durationSec: 246,
    seed: 'sage',
  },
];

export const COLOR_SEED_OPTIONS: Array<{
  id: ColorSeed;
  label: string;
  swatch: string;
  container: string;
  darkSwatch: string;
}> = [
  { id: 'iris', label: 'Iris', swatch: '#57449E', container: '#E5DEFF', darkSwatch: '#CBBFFF' },
  { id: 'sage', label: 'Sage', swatch: '#2D6A4F', container: '#B9F0D3', darkSwatch: '#93D8B5' },
  { id: 'ocean', label: 'Ocean', swatch: '#0F6388', container: '#C4E7FF', darkSwatch: '#8CD0F9' },
  { id: 'terracotta', label: 'Clay', swatch: '#93472A', container: '#FFDBCD', darkSwatch: '#FFB597' },
];

export const EQ_BAND_LABELS = ['31', '62', '125', '250', '500', '1k', '2k', '4k', '8k', '16k'];

/** Real 6 EQ modes with clean human-readable descriptions */
export const BUILTIN_EQ_PRESETS: EqPreset[] = [
  {
    id: 'default',
    name: 'Default',
    subtitle: 'Flat studio balance',
    bands: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  },
  {
    id: 'pop',
    name: 'Pop',
    subtitle: 'Bright & punchy',
    bands: [2, 3, 2, 0, -1, 0, 2, 3, 2, 1],
  },
  {
    id: 'heavy_bass',
    name: 'Heavy Bass',
    subtitle: 'Deep sub-bass punch',
    bands: [2, -11, 0, -3, 2, 5, 7, -11, -8, 0],
  },
  {
    id: 'rock',
    name: 'Rock',
    subtitle: 'Crisp guitars & drums',
    bands: [4, 2, 1, -2, -2, 0, 2, 4, 4, 3],
  },
  {
    id: 'soft',
    name: 'Soft',
    subtitle: 'Warm & relaxed',
    bands: [2, 2, 1, 0, -1, -2, -2, -2, -3, -3],
  },
  {
    id: 'classic',
    name: 'Classic',
    subtitle: 'Wide acoustic stage',
    bands: [3, 2, 1, 0, -1, 0, 1, 3, 4, 4],
  },
];

export const GESTURE_LABELS: Record<GestureType, { title: string; hint: string }> = {
  single: { title: 'Single Tap', hint: 'Quick light tap' },
  double: { title: 'Double Tap', hint: 'Two rapid taps' },
  triple: { title: 'Triple Tap', hint: 'Three rapid taps' },
  hold: { title: 'Touch & Hold', hint: 'Hold for 1.5 seconds' },
};

export const TOUCH_ACTION_OPTIONS: Array<{ id: TouchActionId; label: string; description: string }> = [
  { id: 'play_pause', label: 'Play / Pause', description: 'Toggle current media playback' },
  { id: 'next_track', label: 'Next Track', description: 'Skip forward in queue' },
  { id: 'prev_track', label: 'Previous Track', description: 'Jump back or restart track' },
  { id: 'volume_up', label: 'Volume Up', description: 'Raise output level one step' },
  { id: 'volume_down', label: 'Volume Down', description: 'Lower output level one step' },
  { id: 'voice_assistant', label: 'Voice Assistant', description: 'Trigger phone voice assistant' },
  { id: 'game_mode', label: 'Game Mode', description: 'Switch 60ms low-latency link' },
  { id: 'call_enc', label: 'Call ENC Mode', description: 'Cycle mic wind & noise filter' },
  { id: 'none', label: 'Disabled', description: 'Ignore accidental touches' },
];

export function getTouchActionLabel(id: TouchActionId): string {
  return TOUCH_ACTION_OPTIONS.find((item) => item.id === id)?.label ?? 'Disabled';
}

export const DEFAULT_STATE: CompanionState = {
  deviceName: 'QCY Buds QT43',
  modelCode: 'BH24QT43A',
  firmwareVersion: '0.2.0.5',
  latestFirmware: '0.2.0.5',
  connected: true,
  connectionMode: 'simulated',
  codec: 'AAC',
  battery: {
    left: 84,
    right: 88,
    case: 72,
    leftCharging: false,
    rightCharging: false,
    caseCharging: false,
    leftConnected: true,
    rightConnected: true,
  },
  gameMode: false,
  callEncMode: 'enc',
  sleepMode: false,
  inEarDetection: true,
  touchLocked: false,
  dualConnect: true,
  autoOffMinutes: 15,
  bassBoost: 24,
  spatialStage: 35,
  balance: 0,
  masterVolume: 64,
  activeEqId: 'default',
  customBands: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  savedCustomPresets: [],
  touchControls: {
    left: {
      single: 'volume_down',
      double: 'play_pause',
      triple: 'prev_track',
      hold: 'voice_assistant',
    },
    right: {
      single: 'volume_up',
      double: 'play_pause',
      triple: 'next_track',
      hold: 'game_mode',
    },
  },
  pairedDevices: [
    { id: 'dev-phone', name: 'Pixel 9 Pro', platform: 'Android 16', connected: true, lastSeen: 'Active now' },
    { id: 'dev-laptop', name: 'Galaxy Book4', platform: 'Windows 11', connected: true, lastSeen: 'Standby' },
    { id: 'dev-tablet', name: 'Tab S10 Ultra', platform: 'Android 16', connected: false, lastSeen: 'Yesterday' },
  ],
  colorSeed: 'iris',
  themeMode: 'dark',
  albumThemeSync: true,
  mediaPlaying: true,
  activeTrackIndex: 0,
  motionScheme: 'expressive',
  hapticIntensity: 'expressive',
  soundCueChimes: true,
  lastSyncedAt: 'Just now',
};

export const STORAGE_KEY = 'qcy_qt43_m3_expressive_v1';

export function loadStoredState(): CompanionState {
  if (typeof window === 'undefined') return DEFAULT_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<CompanionState>;
    return {
      ...DEFAULT_STATE,
      ...parsed,
      battery: { ...DEFAULT_STATE.battery, ...(parsed.battery ?? {}) },
      touchControls: {
        left: { ...DEFAULT_STATE.touchControls.left, ...(parsed.touchControls?.left ?? {}) },
        right: { ...DEFAULT_STATE.touchControls.right, ...(parsed.touchControls?.right ?? {}) },
      },
      savedCustomPresets: Array.isArray(parsed.savedCustomPresets) ? parsed.savedCustomPresets : [],
      pairedDevices: Array.isArray(parsed.pairedDevices) ? parsed.pairedDevices : DEFAULT_STATE.pairedDevices,
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export function saveStoredState(state: CompanionState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage quota full or unavailable
  }
}

export function estimatePlaytime(percent: number, gameMode: boolean): string {
  const maxMinutes = gameMode ? 360 : 420; // ~7h music, ~6h low latency
  const totalMin = Math.round((percent / 100) * maxMinutes);
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  if (h === 0) return `${m}m left`;
  return `${h}h ${m}m`;
}
