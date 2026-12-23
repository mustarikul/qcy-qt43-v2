import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Check,
  ChevronRight,
  Disc3,
  Monitor,
  Moon,
  Palette,
  Radio,
  RotateCcw,
  Sun,
  Vibrate,
  Volume2,
  Waves,
} from 'lucide-react';
import type {
  AudioCodec,
  AutoOffMinutes,
  ColorSeed,
  CompanionState,
  HapticIntensity,
  MotionScheme,
  ThemeMode,
} from '../types';
import type { M3SpringSet } from '../lib/motion';
import { COLOR_SEED_OPTIONS } from '../lib/data';
import { M3Switch } from './M3Shapes';
import { FactoryResetSheet, FirmwareUpdateModal, SettingsExportButton } from './ConnectSheet';

const AUTO_OFF_OPTIONS: Array<{ value: AutoOffMinutes; label: string }> = [
  { value: 0, label: 'Never' },
  { value: 5, label: '5m' },
  { value: 15, label: '15m' },
  { value: 30, label: '30m' },
  { value: 60, label: '60m' },
];

export function SettingsView({
  state,
  springs,
  onSetColorSeed,
  onSetThemeMode,
  onToggleAlbumThemeSync,
  onSetMotionScheme,
  onSetHapticIntensity,
  onToggleSoundChimes,
  onTestHaptic,
  onSetAutoOff,
  onSetCodec,
  onRenameDevice,
  onApplyFirmware,
  onFactoryReset,
  onNotify,
}: {
  state: CompanionState;
  springs: M3SpringSet;
  onSetColorSeed: (seed: ColorSeed) => void;
  onSetThemeMode: (mode: ThemeMode) => void;
  onToggleAlbumThemeSync: () => void;
  onSetMotionScheme: (scheme: MotionScheme) => void;
  onSetHapticIntensity: (intensity: HapticIntensity) => void;
  onToggleSoundChimes: () => void;
  onTestHaptic: () => void;
  onSetAutoOff: (minutes: AutoOffMinutes) => void;
  onSetCodec: (codec: AudioCodec) => void;
  onRenameDevice: (name: string) => void;
  onApplyFirmware: () => void;
  onFactoryReset: () => void;
  onNotify: (msg: string) => void;
}) {
  const [firmwareOpen, setFirmwareOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [nameInput, setNameInput] = useState(state.deviceName);
  const [editingName, setEditingName] = useState(false);

  const hasUpdate = state.firmwareVersion !== state.latestFirmware;

  const commitName = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = nameInput.trim();
    if (cleaned) {
      onRenameDevice(cleaned);
    } else {
      setNameInput(state.deviceName);
    }
    setEditingName(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-md-on-surface">
            Settings
          </h1>
          <p className="mt-0.5 text-sm text-md-on-surface-variant">
            Expressive theme, spring physics, haptics, and earbud preferences.
          </p>
        </div>
        <SettingsExportButton state={state} onNotify={onNotify} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
        {/* Column 1: Material 3 Expressive Personalization */}
        <section className="space-y-5">
          {/* Dynamic Color Palette */}
          <div className="rounded-[28px] bg-md-container-low p-6 space-y-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-md-primary-container text-md-on-primary-container">
                <Palette className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-display text-base font-semibold text-md-on-surface">
                  Color theme
                </h2>
                <p className="text-xs text-md-on-surface-variant">
                  Material 3 Expressive tonal seed palette
                </p>
              </div>
            </div>

            <div className="grid grid-cols-4 gap-2.5">
              {COLOR_SEED_OPTIONS.map((opt) => {
                const active = state.colorSeed === opt.id;
                return (
                  <motion.button
                    key={opt.id}
                    type="button"
                    whileTap={{ scale: 0.94 }}
                    transition={springs.spatialFast}
                    onClick={() => onSetColorSeed(opt.id)}
                    className={`flex flex-col items-center gap-2 rounded-[20px] p-3 cursor-pointer transition-colors ${
                      active
                        ? 'bg-md-primary-container text-md-on-primary-container'
                        : 'bg-md-container hover:bg-md-container-high text-md-on-surface'
                    }`}
                  >
                    <span
                      className="relative flex h-10 w-10 items-center justify-center rounded-full shadow-inner"
                      style={{ backgroundColor: opt.swatch }}
                    >
                      {active && <Check className="h-5 w-5 text-white stroke-[2.8]" />}
                    </span>
                    <span className="text-xs font-semibold">{opt.label}</span>
                  </motion.button>
                );
              })}
            </div>

            {/* Light / Dark / System */}
            <div
              role="radiogroup"
              aria-label="Theme appearance"
              className="grid grid-cols-3 gap-1.5 rounded-full bg-md-container-high p-1"
            >
              {(
                [
                  { id: 'light', label: 'Light', icon: Sun },
                  { id: 'dark', label: 'Dark', icon: Moon },
                  { id: 'system', label: 'System', icon: Monitor },
                ] as const
              ).map((mode) => {
                const Icon = mode.icon;
                const active = state.themeMode === mode.id;
                return (
                  <button
                    key={mode.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => onSetThemeMode(mode.id)}
                    className={`relative flex h-10 items-center justify-center gap-1.5 rounded-full text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap ${
                      active ? 'text-md-on-primary-container' : 'text-md-on-surface-variant hover:text-md-on-surface'
                    }`}
                  >
                    {active && (
                      <motion.div
                        layoutId="theme-mode-pill"
                        transition={springs.spatialDefault}
                        className="absolute inset-0 rounded-full bg-md-primary-container"
                      />
                    )}
                    <Icon className="relative z-10 h-3.5 w-3.5" />
                    <span className="relative z-10">{mode.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="h-px bg-md-outline-variant/35" />

            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-md-container-high text-md-on-surface-variant">
                  <Disc3 className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-md-on-surface">Album art colors</div>
                  <div className="text-xs text-md-on-surface-variant">
                    Adapt theme palette dynamically to the playing track
                  </div>
                </div>
              </div>
              <M3Switch
                checked={state.albumThemeSync}
                onChange={onToggleAlbumThemeSync}
                springs={springs}
                label="Toggle album art color theme sync"
              />
            </div>
          </div>

          {/* Motion Physics & Haptics */}
          <div className="rounded-[28px] bg-md-container-low p-6 space-y-5">
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-md-secondary-container text-md-on-secondary-container">
                  <Waves className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-display text-base font-semibold text-md-on-surface">
                    Motion scheme
                  </h2>
                  <p className="text-xs text-md-on-surface-variant">
                    {state.motionScheme === 'expressive'
                      ? 'Lively springs with natural overshoot bounce'
                      : 'Crisp functional springs with minimal bounce'}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-1.5 rounded-full bg-md-container-high p-1">
                {(
                  [
                    { id: 'expressive', label: 'Expressive' },
                    { id: 'standard', label: 'Standard' },
                  ] as const
                ).map((item) => {
                  const active = state.motionScheme === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onSetMotionScheme(item.id)}
                      className={`relative h-10 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
                        active ? 'text-md-on-primary-container' : 'text-md-on-surface-variant hover:text-md-on-surface'
                      }`}
                    >
                      {active && (
                        <motion.div
                          layoutId="motion-scheme-pill"
                          transition={springs.spatialDefault}
                          className="absolute inset-0 rounded-full bg-md-primary-container"
                        />
                      )}
                      <span className="relative z-10">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="h-px bg-md-outline-variant/35" />

            <div className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-md-container-high text-md-on-surface-variant">
                    <Vibrate className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="font-display text-base font-semibold text-md-on-surface">
                      Haptic feedback
                    </h2>
                    <p className="text-xs text-md-on-surface-variant">
                      Tactile vibration mapped to spring detents
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onTestHaptic}
                  className="h-9 rounded-full bg-md-container-high px-3.5 text-xs font-semibold text-md-primary hover:bg-md-primary-container hover:text-md-on-primary-container transition-colors cursor-pointer whitespace-nowrap"
                >
                  Test pulse
                </button>
              </div>

              <div className="grid grid-cols-3 gap-1.5 rounded-full bg-md-container-high p-1">
                {(['off', 'subtle', 'expressive'] as const).map((level) => {
                  const active = state.hapticIntensity === level;
                  return (
                    <button
                      key={level}
                      type="button"
                      onClick={() => onSetHapticIntensity(level)}
                      className={`relative h-9 rounded-full text-xs font-semibold capitalize cursor-pointer transition-colors ${
                        active ? 'text-md-on-primary-container' : 'text-md-on-surface-variant hover:text-md-on-surface'
                      }`}
                    >
                      {active && (
                        <motion.div
                          layoutId="haptic-pill"
                          transition={springs.spatialDefault}
                          className="absolute inset-0 rounded-full bg-md-primary-container"
                        />
                      )}
                      <span className="relative z-10">{level}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-between gap-4 pt-1">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-md-container-high text-md-on-surface-variant">
                  <Volume2 className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-sm font-semibold text-md-on-surface">Audio cues</div>
                  <div className="text-xs text-md-on-surface-variant">
                    Soft ear-friendly click chimes on toggles
                  </div>
                </div>
              </div>
              <M3Switch
                checked={state.soundCueChimes}
                onChange={onToggleSoundChimes}
                springs={springs}
                label="Toggle audio cues"
              />
            </div>
          </div>
        </section>

        {/* Column 2: Hardware & About */}
        <section className="space-y-5">
          {/* Hardware Configuration */}
          <div className="rounded-[28px] bg-md-container-low p-6 space-y-5">
            {/* Device Name */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="text-sm font-semibold text-md-on-surface">Device name</div>
                  {!editingName && (
                    <div className="text-xs text-md-on-surface-variant mt-0.5">
                      {state.deviceName} · {state.modelCode}
                    </div>
                  )}
                </div>
                {!editingName && (
                  <button
                    type="button"
                    onClick={() => {
                      setNameInput(state.deviceName);
                      setEditingName(true);
                    }}
                    className="h-9 rounded-full bg-md-container-high px-3.5 text-xs font-semibold text-md-on-surface hover:bg-md-container-highest transition-colors cursor-pointer"
                  >
                    Rename
                  </button>
                )}
              </div>

              {editingName && (
                <form onSubmit={commitName} className="flex items-center gap-2">
                  <input
                    type="text"
                    maxLength={28}
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    className="h-10 flex-1 rounded-2xl bg-md-container-highest px-3.5 text-sm text-md-on-surface focus:outline-2 focus:outline-md-primary"
                    autoFocus
                  />
                  <button
                    type="submit"
                    className="h-10 rounded-full bg-md-primary px-4 text-xs font-semibold text-md-on-primary cursor-pointer"
                  >
                    Save
                  </button>
                </form>
              )}
            </div>

            <div className="h-px bg-md-outline-variant/35" />

            {/* Codec */}
            <div className="space-y-2.5">
              <div className="flex items-center gap-2.5">
                <Radio className="h-4 w-4 text-md-on-surface-variant" />
                <span className="text-sm font-semibold text-md-on-surface">Bluetooth codec</span>
              </div>
              <div className="grid grid-cols-2 gap-1.5 rounded-full bg-md-container-high p-1">
                {(['AAC', 'SBC'] as const).map((codec) => {
                  const active = state.codec === codec;
                  return (
                    <button
                      key={codec}
                      type="button"
                      onClick={() => onSetCodec(codec)}
                      className={`relative h-9 rounded-full font-mono text-xs font-semibold cursor-pointer transition-colors ${
                        active ? 'text-md-on-primary-container' : 'text-md-on-surface-variant hover:text-md-on-surface'
                      }`}
                    >
                      {active && (
                        <motion.div
                          layoutId="codec-pill"
                          transition={springs.spatialDefault}
                          className="absolute inset-0 rounded-full bg-md-primary-container"
                        />
                      )}
                      <span className="relative z-10">
                        {codec === 'AAC' ? 'AAC (Rich)' : 'SBC (Stable)'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="h-px bg-md-outline-variant/35" />

            {/* Auto Power Off */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-md-on-surface">Auto power off</span>
                <span className="text-xs text-md-on-surface-variant">When disconnected</span>
              </div>
              <div className="grid grid-cols-5 gap-1.5 rounded-full bg-md-container-high p-1">
                {AUTO_OFF_OPTIONS.map((opt) => {
                  const active = state.autoOffMinutes === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => onSetAutoOff(opt.value)}
                      className={`relative h-9 rounded-full text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap ${
                        active ? 'text-md-on-primary-container' : 'text-md-on-surface-variant hover:text-md-on-surface'
                      }`}
                    >
                      {active && (
                        <motion.div
                          layoutId="autooff-pill"
                          transition={springs.spatialDefault}
                          className="absolute inset-0 rounded-full bg-md-primary-container"
                        />
                      )}
                      <span className="relative z-10">{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="h-px bg-md-outline-variant/35" />

            {/* Firmware */}
            <button
              type="button"
              onClick={() => setFirmwareOpen(true)}
              className="w-full flex items-center justify-between gap-4 rounded-2xl p-2 -mx-2 hover:bg-md-container transition-colors cursor-pointer text-left"
            >
              <div>
                <div className="text-sm font-semibold text-md-on-surface">Firmware version</div>
                <div className="text-xs text-md-on-surface-variant mt-0.5 tabular-nums">
                  Current v{state.firmwareVersion}
                  {hasUpdate ? ` · Update v${state.latestFirmware} ready` : ' · Up to date'}
                </div>
              </div>
              <ChevronRight className="h-4 w-4 text-md-on-surface-variant shrink-0" />
            </button>
          </div>

          {/* Maintenance & Reset */}
          <div className="rounded-[28px] bg-md-container-low p-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-base font-semibold text-md-on-surface">
                Factory reset
              </h2>
              <p className="text-xs text-md-on-surface-variant mt-0.5">
                Restore default EQ, touch mappings, and appearance.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setResetOpen(true)}
              className="inline-flex h-11 items-center gap-2 rounded-full bg-md-error-container px-4 text-sm font-semibold text-md-on-error-container hover:brightness-95 transition-[filter] cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Reset app</span>
            </button>
          </div>
        </section>
      </div>

      <FirmwareUpdateModal
        open={firmwareOpen}
        onClose={() => setFirmwareOpen(false)}
        state={state}
        springs={springs}
        onApplyUpdate={onApplyFirmware}
      />

      <FactoryResetSheet
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        onConfirm={onFactoryReset}
        springs={springs}
      />
    </div>
  );
}
