export type NavTab = 'device' | 'sound' | 'controls' | 'settings';

export type ColorSeed = 'iris' | 'sage' | 'ocean' | 'terracotta';

export type ThemeMode = 'light' | 'dark' | 'system';

export type MotionScheme = 'expressive' | 'standard';

export type HapticIntensity = 'off' | 'subtle' | 'expressive';

export type EarSide = 'left' | 'right';

export type GestureType = 'single' | 'double' | 'triple' | 'hold';

export type TouchActionId =
  | 'none'
  | 'play_pause'
  | 'next_track'
  | 'prev_track'
  | 'volume_up'
  | 'volume_down'
  | 'voice_assistant'
  | 'game_mode'
  | 'call_enc';

export type CallEncMode = 'off' | 'enc' | 'wind';

export type AutoOffMinutes = 0 | 5 | 15 | 30 | 60;

export type AudioCodec = 'AAC' | 'SBC';

export interface EarbudBattery {
  left: number;
  right: number;
  case: number;
  leftCharging: boolean;
  rightCharging: boolean;
  caseCharging: boolean;
  leftConnected: boolean;
  rightConnected: boolean;
}

export interface EqPreset {
  id: string;
  name: string;
  subtitle: string;
  bands: number[]; // 10 bands: 31Hz .. 16kHz in dB (-10 to +10)
  isCustom?: boolean;
}

export interface TouchControlMap {
  left: Record<GestureType, TouchActionId>;
  right: Record<GestureType, TouchActionId>;
}

export interface PairedDevice {
  id: string;
  name: string;
  platform: string;
  connected: boolean;
  lastSeen: string;
}

export interface CompanionState {
  deviceName: string;
  modelCode: string;
  firmwareVersion: string;
  latestFirmware: string;
  connected: boolean;
  connectionMode: 'simulated' | 'bluetooth';
  codec: AudioCodec;
  battery: EarbudBattery;
  gameMode: boolean;
  callEncMode: CallEncMode;
  sleepMode: boolean;
  inEarDetection: boolean;
  touchLocked: boolean;
  dualConnect: boolean;
  autoOffMinutes: AutoOffMinutes;
  bassBoost: number; // 0..100
  spatialStage: number; // 0..100
  balance: number; // -50 (L) .. 50 (R)
  masterVolume: number; // 0..100
  activeEqId: string;
  customBands: number[];
  savedCustomPresets: EqPreset[];
  touchControls: TouchControlMap;
  pairedDevices: PairedDevice[];
  colorSeed: ColorSeed;
  themeMode: ThemeMode;
  albumThemeSync: boolean;
  mediaPlaying: boolean;
  activeTrackIndex: number;
  motionScheme: MotionScheme;
  hapticIntensity: HapticIntensity;
  soundCueChimes: boolean;
  lastSyncedAt: string;
}
