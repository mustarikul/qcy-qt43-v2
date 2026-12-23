import type { EarSide, HapticIntensity } from '../types';

export type HapticKind =
  | 'tick'
  | 'press'
  | 'toggleOn'
  | 'toggleOff'
  | 'confirm'
  | 'modeShift'
  | 'warning';

const PATTERNS: Record<HapticKind, number | number[]> = {
  tick: 6,
  press: 14,
  toggleOn: [10, 26, 18],
  toggleOff: [16, 18, 8],
  confirm: [12, 32, 22],
  modeShift: [10, 22, 16, 20, 22],
  warning: [24, 40, 24, 40, 32],
};

function scalePattern(pattern: number | number[], intensity: HapticIntensity): number | number[] {
  if (intensity === 'subtle') {
    if (typeof pattern === 'number') return Math.max(4, Math.round(pattern * 0.55));
    return pattern.map((v, idx) => (idx % 2 === 0 ? Math.max(4, Math.round(v * 0.55)) : v));
  }
  return pattern;
}

let audioCtx: AudioContext | null = null;
let findOscTimer: number | null = null;

function ensureAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function triggerHaptic(
  kind: HapticKind,
  intensity: HapticIntensity,
  playChime = false
): void {
  if (intensity !== 'off' && typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    try {
      navigator.vibrate(scalePattern(PATTERNS[kind], intensity));
    } catch {
      // Vibration blocked or unsupported
    }
  }

  if (playChime) {
    const ctx = ensureAudioContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = kind === 'warning' ? 'triangle' : 'sine';

      if (kind === 'tick') {
        osc.frequency.setValueAtTime(980, now);
        gain.gain.setValueAtTime(0.02, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.028);
        osc.connect(gain).connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.03);
      } else if (kind === 'toggleOn') {
        osc.frequency.setValueAtTime(520, now);
        osc.frequency.exponentialRampToValueAtTime(780, now + 0.09);
        gain.gain.setValueAtTime(0.04, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);
        osc.connect(gain).connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.13);
      } else if (kind === 'toggleOff') {
        osc.frequency.setValueAtTime(640, now);
        osc.frequency.exponentialRampToValueAtTime(420, now + 0.09);
        gain.gain.setValueAtTime(0.035, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);
        osc.connect(gain).connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.13);
      } else if (kind === 'confirm' || kind === 'modeShift') {
        osc.frequency.setValueAtTime(587.33, now);
        osc.frequency.setValueAtTime(880, now + 0.065);
        gain.gain.setValueAtTime(0.04, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
        osc.connect(gain).connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.19);
      } else if (kind === 'press') {
        osc.frequency.setValueAtTime(460, now);
        osc.frequency.exponentialRampToValueAtTime(340, now + 0.045);
        gain.gain.setValueAtTime(0.025, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);
        osc.connect(gain).connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.06);
      }
    } catch {
      // Audio playback blocked
    }
  }
}

export function startFindChime(side: EarSide | 'both'): void {
  stopFindChime();
  const ctx = ensureAudioContext();
  if (!ctx) return;

  const playBurst = () => {
    try {
      const now = ctx.currentTime;
      const merger = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
      if (merger) {
        merger.pan.value = side === 'left' ? -0.95 : side === 'right' ? 0.95 : 0;
        merger.connect(ctx.destination);
      }
      const dest = merger ?? ctx.destination;

      for (let i = 0; i < 3; i += 1) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const t = now + i * 0.13;
        osc.type = 'sine';
        osc.frequency.setValueAtTime(side === 'left' ? 1980 : side === 'right' ? 2360 : 2150, t);
        osc.frequency.exponentialRampToValueAtTime(side === 'left' ? 2420 : side === 'right' ? 2860 : 2620, t + 0.09);
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.linearRampToValueAtTime(0.08, t + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.105);
        osc.connect(gain).connect(dest);
        osc.start(t);
        osc.stop(t + 0.11);
      }
    } catch {
      // Audio error safe ignore
    }
  };

  playBurst();
  findOscTimer = window.setInterval(playBurst, 1150);
}

export function stopFindChime(): void {
  if (findOscTimer !== null) {
    window.clearInterval(findOscTimer);
    findOscTimer = null;
  }
}

let previewNodes: {
  source: AudioBufferSourceNode | OscillatorNode;
  filters: BiquadFilterNode[];
  gain: GainNode;
  panner?: StereoPannerNode;
  active: boolean;
} | null = null;

export const EQ_FREQUENCIES = [31, 62, 125, 250, 500, 1000, 2000, 4000, 8000, 16000];

export function startEqPreview(bands: number[], balance: number): boolean {
  stopEqPreview();
  const ctx = ensureAudioContext();
  if (!ctx) return false;

  try {
    // Generate warm pink-ish harmonic ambient chord buffer so EQ shifts are immediately audible
    const duration = 2;
    const sampleRate = ctx.sampleRate;
    const buffer = ctx.createBuffer(1, sampleRate * duration, sampleRate);
    const data = buffer.getChannelData(0);
    const freqs = [110, 164.81, 220, 277.18, 329.63, 440, 659.25, 1318.5, 2637];
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < data.length; i += 1) {
      const t = i / sampleRate;
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.950 * b2 + white * 0.048;
      let s = (b0 + b1 + b2) * 0.28;
      for (let f = 0; f < freqs.length; f += 1) {
        s += Math.sin(2 * Math.PI * freqs[f] * t) * (0.045 / Math.sqrt(f + 1));
      }
      data[i] = s * 0.6;
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    const filters: BiquadFilterNode[] = EQ_FREQUENCIES.map((freq, idx) => {
      const filter = ctx.createBiquadFilter();
      filter.type = idx === 0 ? 'lowshelf' : idx === EQ_FREQUENCIES.length - 1 ? 'highshelf' : 'peaking';
      filter.frequency.value = freq;
      filter.Q.value = 1.25;
      filter.gain.value = bands[idx] ?? 0;
      return filter;
    });

    const gain = ctx.createGain();
    gain.gain.value = 0.22;

    let head: AudioNode = source;
    for (const f of filters) {
      head.connect(f);
      head = f;
    }

    const panner = ctx.createStereoPanner ? ctx.createStereoPanner() : undefined;
    if (panner) {
      panner.pan.value = balance / 50;
      head.connect(panner);
      panner.connect(gain);
    } else {
      head.connect(gain);
    }
    gain.connect(ctx.destination);
    source.start();

    previewNodes = { source, filters, gain, panner, active: true };
    return true;
  } catch {
    return false;
  }
}

export function updateEqPreview(bands: number[], balance: number): void {
  if (!previewNodes || !previewNodes.active || !audioCtx) return;
  const now = audioCtx.currentTime;
  previewNodes.filters.forEach((f, idx) => {
    f.gain.setTargetAtTime(bands[idx] ?? 0, now, 0.04);
  });
  if (previewNodes.panner) {
    previewNodes.panner.pan.setTargetAtTime(balance / 50, now, 0.04);
  }
}

export function stopEqPreview(): void {
  if (!previewNodes) return;
  try {
    previewNodes.source.stop();
    previewNodes.source.disconnect();
    previewNodes.gain.disconnect();
  } catch {
    // Already stopped
  }
  previewNodes = null;
}
