/**
 * Real JieLi RCSP BLE GATT protocol implementation ported directly from
 * mustarikul/QCY-QT43 (`Qt43Protocol.kt` & `Qt43BleClient.kt`).
 *
 * Frame format: [0xFE, 0xDC, 0xBA, dir, opcode, lenHi, lenLo, ...payload, 0xEF]
 */

export const QT43_SERVICE_CANDIDATES: Array<{
  service: string;
  write: string;
  notify: string;
}> = [
  {
    service: '0000ae00-0000-1000-8000-00805f9b34fb',
    write: '0000ae01-0000-1000-8000-00805f9b34fb',
    notify: '0000ae02-0000-1000-8000-00805f9b34fb',
  },
  {
    service: '0000a002-0000-1000-8000-00805f9b34fb',
    write: '00000001-0000-1000-8000-00805f9b34fb',
    notify: '00000002-0000-1000-8000-00805f9b34fb',
  },
];

export const QT43_EQ_FREQS = ['31', '62', '125', '250', '500', '1k', '2k', '4k', '8k', '16k'];

export const QT43_HW_PRESETS = [
  { id: 1, key: 'default', label: 'Default', subtitle: 'Flat factory tuning', gains: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  { id: 2, key: 'pop', label: 'Pop', subtitle: 'Hardware DSP · 0x02', gains: [2, 3, 2, 0, -1, 0, 2, 3, 2, 1] },
  {
    id: 3,
    key: 'heavy_bass',
    label: 'Heavy Bass',
    subtitle: 'True DSP curve · 0x03',
    // Exact hardware DSP curve documented in mustarikul/QCY-QT43 README.md
    gains: [2, -11, 0, -3, 2, 5, 7, -11, -8, 0],
  },
  { id: 4, key: 'rock', label: 'Rock', subtitle: 'Hardware DSP · 0x04', gains: [4, 2, 1, -2, -2, 0, 2, 4, 4, 3] },
  { id: 5, key: 'soft', label: 'Soft', subtitle: 'Hardware DSP · 0x05', gains: [2, 2, 1, 0, -1, -2, -2, -2, -3, -3] },
  { id: 6, key: 'classic', label: 'Classic', subtitle: 'Hardware DSP · 0x06', gains: [3, 2, 1, 0, -1, 0, 1, 3, 4, 4] },
] as const;

export const QT43_GESTURE_ACTION_IDS: Record<string, number> = {
  none: 0,
  play_pause: 1,
  prev_track: 2,
  next_track: 3,
  voice_assistant: 4,
  volume_up: 5,
  volume_down: 6,
  game_mode: 7,
};

export const QT43_GESTURE_SIDE_IDS = { left: 1, right: 2 } as const;
export const QT43_GESTURE_TYPE_IDS = { single: 1, double: 2, triple: 3, hold: 4 } as const;

let seqCounter = 1;
const nextSeq = () => seqCounter++ & 0xff;

export function buildFrame(opcode: number, payload: number[], dir = 0xc0): Uint8Array {
  const len = payload.length;
  const out = new Uint8Array(8 + len);
  out[0] = 0xfe;
  out[1] = 0xdc;
  out[2] = 0xba;
  out[3] = dir & 0xff;
  out[4] = opcode & 0xff;
  out[5] = (len >> 8) & 0xff;
  out[6] = len & 0xff;
  for (let i = 0; i < len; i += 1) out[7 + i] = payload[i] & 0xff;
  out[7 + len] = 0xef;
  return out;
}

export function buildInitCommands(): Uint8Array[] {
  return [
    buildFrame(0xc1, [nextSeq(), 0xff, 0xff, 0xff, 0xff]),
    buildFrame(0x07, [nextSeq(), 0xff, 0x00, 0x00, 0x00, 0x10]),
    buildFrame(0xff, [nextSeq(), 0xfe, 0x01, 0x1d]),
    buildFrame(0xff, [nextSeq(), 0xfe, 0x01, 0x14]),
  ];
}

export function buildPollBattery(): Uint8Array {
  return buildFrame(0xc1, [nextSeq(), 0x00, 0x00, 0x00, 0x01]);
}

export function buildSetEqPreset(presetId: number): Uint8Array {
  const payload = [nextSeq(), 0xff, 0x0c, 0x04, presetId & 0xff, ...Array(10).fill(0x7f)];
  return buildFrame(0x08, payload);
}

export function buildSetCustomEq(gains: number[]): Uint8Array {
  const clamped = Array.from({ length: 10 }, (_, i) => {
    const v = Math.max(-6, Math.min(6, Math.round(gains[i] ?? 0)));
    return v < 0 ? 256 + v : v;
  });
  return buildFrame(0x08, [nextSeq(), 0xff, 0x0c, 0x04, 0xff, ...clamped]);
}

export function buildSetBalance(value0to100: number): Uint8Array {
  return buildFrame(0xc0, [nextSeq(), 0x02, 0x0c, Math.max(0, Math.min(100, Math.round(value0to100)))]);
}

export function buildSetGameMode(enabled: boolean): Uint8Array {
  return buildFrame(0xc0, [nextSeq(), 0x02, 0x05, enabled ? 0x02 : 0x01]);
}

export function buildSetSleepMode(enabled: boolean): Uint8Array {
  return buildFrame(0xff, [nextSeq(), 0x10, 0x02, enabled ? 0x01 : 0x00, 0x00]);
}

export function buildSetGesture(side: 1 | 2, gesture: 1 | 2 | 3 | 4, action: number): Uint8Array {
  return buildFrame(0xc0, [nextSeq(), 0x04, 0x02, side, gesture, action & 0xff]);
}

export function buildSetPromptVolume(volume0to16: number): Uint8Array {
  return buildFrame(0xff, [nextSeq(), 0x1d, 0x02, Math.max(0, Math.min(16, Math.round(volume0to16))), 0x00]);
}

export function buildSetAutoPowerOff(minutes: number): Uint8Array {
  const v = minutes <= 0 ? [0xff, 0xff, 0x00, 0x00] : [0x00, minutes & 0xff, 0x00, 0x00];
  return buildFrame(0xff, [nextSeq(), 0x14, 0x04, ...v]);
}

export function buildPowerOff(): Uint8Array {
  return buildFrame(0xc0, [nextSeq(), 0x02, 0x03, 0x01]);
}

export interface ParsedFrameUpdate {
  batteryLeft?: number;
  batteryRight?: number;
  batteryCase?: number;
  deviceName?: string;
  gameMode?: boolean;
  balance?: number;
  promptVolume?: number;
  autoPowerOffMinutes?: number;
  eqPresetId?: number;
  eqGains?: number[];
}

export class Qt43FrameReassembler {
  private buffer: number[] = [];

  feed(chunk: Uint8Array): Uint8Array[] {
    for (let i = 0; i < chunk.length; i += 1) this.buffer.push(chunk[i]);
    const frames: Uint8Array[] = [];
    let pos = 0;
    while (pos + 8 <= this.buffer.length) {
      if (this.buffer[pos] !== 0xfe || this.buffer[pos + 1] !== 0xdc || this.buffer[pos + 2] !== 0xba) {
        pos += 1;
        continue;
      }
      const len = (this.buffer[pos + 5] << 8) | this.buffer[pos + 6];
      const total = 8 + len;
      if (pos + total > this.buffer.length) break;
      if (this.buffer[pos + total - 1] === 0xef) {
        frames.push(new Uint8Array(this.buffer.slice(pos, pos + total)));
        pos += total;
      } else {
        pos += 1;
      }
    }
    this.buffer = this.buffer.slice(pos);
    return frames;
  }
}

export function parseQt43Frame(frame: Uint8Array): ParsedFrameUpdate | null {
  if (frame.length < 8) return null;
  const dir = frame[3];
  const cmd = frame[4];
  const pl = frame.slice(7, frame.length - 1);
  const update: ParsedFrameUpdate = {};

  if ((dir === 0x80 && cmd === 0x09) || (dir === 0x00 && cmd === 0x07)) {
    for (let i = 0; i <= pl.length - 14; i += 1) {
      if (pl[i] === 0xff && pl[i + 1] === 0x0c && pl[i + 2] === 0x04) {
        update.eqPresetId = pl[i + 3];
        update.eqGains = Array.from({ length: 10 }, (_, k) => {
          const b = pl[i + 4 + k];
          return b > 127 ? b - 256 : b;
        });
        return update;
      }
    }
  }

  if (dir === 0x00 && cmd === 0xc1 && pl.length >= 3) {
    let i = 2;
    while (i < pl.length) {
      const len = pl[i];
      if (len === 0 || i + 1 + len > pl.length) break;
      const type = pl[i + 1];
      const val = pl.slice(i + 2, i + 1 + len);
      if (type === 0x00 && val.length >= 3) {
        if (val[0] <= 100) update.batteryLeft = val[0];
        if (val[1] <= 100) update.batteryRight = val[1];
        if (val[2] >= 1 && val[2] <= 100) update.batteryCase = val[2];
      } else if (type === 0x01 && val.length > 0) {
        update.deviceName = new TextDecoder().decode(val);
      } else if (type === 0x05 && val.length > 0) {
        update.gameMode = val[0] === 0x02;
      } else if (type === 0x0c && val.length > 0) {
        update.balance = Math.max(0, Math.min(100, val[0]));
      }
      i += 1 + len;
    }
    return update;
  }

  if (dir === 0x00 && cmd === 0xff && pl.length >= 4) {
    const item = pl[2];
    const len = pl[3];
    if (4 + len <= pl.length) {
      const val = pl.slice(4, 4 + len);
      if (item === 0x1d && val.length > 0) update.promptVolume = val[0];
      if (item === 0x14 && val.length >= 2) {
        update.autoPowerOffMinutes = val[0] === 0xff ? 0 : val[1];
      }
    }
    return update;
  }

  return null;
}

/** Lightweight Web Bluetooth GATT wrapper for compatible Chromium browsers */
export class Qt43WebBleTransport {
  private writeChar: { writeValueWithoutResponse?: (v: BufferSource) => Promise<void>; writeValue?: (v: BufferSource) => Promise<void> } | null = null;
  private reassembler = new Qt43FrameReassembler();

  async connect(onUpdate: (u: ParsedFrameUpdate) => void): Promise<string> {
    const bt = (navigator as unknown as {
      bluetooth?: {
        requestDevice: (opts: unknown) => Promise<{
          name?: string;
          gatt?: {
            connect: () => Promise<{
              getPrimaryService: (uuid: string) => Promise<{
                getCharacteristic: (uuid: string) => Promise<{
                  startNotifications: () => Promise<void>;
                  addEventListener: (ev: string, fn: (e: { target: { value: DataView } }) => void) => void;
                  writeValueWithoutResponse?: (v: BufferSource) => Promise<void>;
                  writeValue?: (v: BufferSource) => Promise<void>;
                }>;
              }>;
            }>;
          };
        }>;
      };
    }).bluetooth;

    if (!bt) throw new Error('Web Bluetooth not available');

    const device = await bt.requestDevice({
      filters: [{ namePrefix: 'QCY' }, { namePrefix: 'Mustarikul' }],
      optionalServices: QT43_SERVICE_CANDIDATES.map((c) => c.service),
    });

    const server = await device.gatt?.connect();
    if (!server) throw new Error('GATT connection failed');

    for (const candidate of QT43_SERVICE_CANDIDATES) {
      try {
        const svc = await server.getPrimaryService(candidate.service);
        const w = await svc.getCharacteristic(candidate.write);
        const n = await svc.getCharacteristic(candidate.notify);
        this.writeChar = w;
        await n.startNotifications();
        n.addEventListener('characteristicvaluechanged', (event) => {
          const dv = event.target.value;
          const bytes = new Uint8Array(dv.buffer, dv.byteOffset, dv.byteLength);
          for (const frame of this.reassembler.feed(bytes)) {
            const parsed = parseQt43Frame(frame);
            if (parsed) onUpdate(parsed);
          }
        });
        for (const cmd of buildInitCommands()) {
          await this.send(cmd);
        }
        return device.name || 'QCY Buds QT43';
      } catch {
        // Try next service UUID candidate
      }
    }
    throw new Error('QT43 RCSP GATT service not found');
  }

  async send(packet: Uint8Array): Promise<void> {
    if (!this.writeChar) return;
    const buffer = packet.buffer.slice(packet.byteOffset, packet.byteOffset + packet.byteLength) as ArrayBuffer;
    if (this.writeChar.writeValueWithoutResponse) {
      await this.writeChar.writeValueWithoutResponse(buffer);
    } else if (this.writeChar.writeValue) {
      await this.writeChar.writeValue(buffer);
    }
  }

  disconnect(): void {
    this.writeChar = null;
  }
}
