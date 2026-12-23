import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Play, Plus, RotateCcw, Square, Trash2 } from 'lucide-react';
import type { CompanionState, EqPreset } from '../types';
import type { M3SpringSet } from '../lib/motion';
import { BUILTIN_EQ_PRESETS, EQ_BAND_LABELS } from '../lib/data';
import { startEqPreview, stopEqPreview, updateEqPreview } from '../lib/haptics';
import { M3Sheet } from './M3Shapes';

function buildCurvePath(bands: number[], width: number, height: number): { line: string; fill: string } {
  const padX = 16;
  const padY = 18;
  const usableW = width - padX * 2;
  const usableH = height - padY * 2;
  const midY = padY + usableH / 2;

  const maxAbs = Math.max(6, ...bands.map((v) => Math.abs(v)));
  const pts = bands.map((val, idx) => {
    const x = padX + (idx / (bands.length - 1)) * usableW;
    const y = midY - (val / maxAbs) * (usableH / 2);
    return { x, y };
  });

  if (pts.length === 0) return { line: '', fill: '' };

  let line = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i += 1) {
    const p0 = pts[i === 0 ? i : i - 1];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2 < pts.length ? i + 2 : i + 1];

    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;
    line += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }

  const last = pts[pts.length - 1];
  const fill = `${line} L ${last.x.toFixed(1)} ${height} L ${pts[0].x.toFixed(1)} ${height} Z`;
  return { line, fill };
}

export function SoundView({
  state,
  springs,
  onSelectPreset,
  onChangeBand,
  onResetEq,
  onSaveCustomPreset,
  onDeleteCustomPreset,
  onChangeBass,
  onChangeSpatial,
  onChangeBalance,
  onNotify,
}: {
  state: CompanionState;
  springs: M3SpringSet;
  onSelectPreset: (preset: EqPreset) => void;
  onChangeBand: (index: number, value: number) => void;
  onResetEq: () => void;
  onSaveCustomPreset: (name: string) => void;
  onDeleteCustomPreset: (id: string) => void;
  onChangeBass: (val: number) => void;
  onChangeSpatial: (val: number) => void;
  onChangeBalance: (val: number) => void;
  onNotify: (msg: string) => void;
}) {
  const [previewPlaying, setPreviewPlaying] = useState(false);
  const [saveOpen, setSaveOpen] = useState(false);
  const [presetName, setPresetName] = useState('');

  const allPresets = useMemo(
    () => [...BUILTIN_EQ_PRESETS, ...state.savedCustomPresets],
    [state.savedCustomPresets]
  );

  const activePreset = useMemo(() => {
    if (state.activeEqId === 'custom') return null;
    return allPresets.find((p) => p.id === state.activeEqId) ?? BUILTIN_EQ_PRESETS[0];
  }, [allPresets, state.activeEqId]);

  const currentBands = activePreset ? activePreset.bands : state.customBands;
  const curve = useMemo(() => buildCurvePath(currentBands, 620, 148), [currentBands]);

  useEffect(() => {
    if (previewPlaying) {
      updateEqPreview(currentBands, state.balance);
    }
  }, [currentBands, state.balance, previewPlaying]);

  useEffect(() => {
    return () => {
      stopEqPreview();
    };
  }, []);

  const handleTogglePreview = () => {
    if (previewPlaying) {
      stopEqPreview();
      setPreviewPlaying(false);
    } else {
      const ok = startEqPreview(currentBands, state.balance);
      setPreviewPlaying(ok);
      if (ok) {
        onNotify('Playing live EQ reference tone');
      } else {
        onNotify('Audio preview unavailable in this browser');
      }
    }
  };

  const handleSavePreset = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = presetName.trim();
    if (!trimmed) return;
    onSaveCustomPreset(trimmed);
    setPresetName('');
    setSaveOpen(false);
  };

  const balanceLabel =
    state.balance === 0
      ? 'Centered'
      : state.balance < 0
      ? `L ${Math.abs(state.balance)}%`
      : `R ${state.balance}%`;

  return (
    <div className="space-y-6">
      {/* Main Studio Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Interactive 10-Band EQ Card */}
        <section className="lg:col-span-8 rounded-[28px] bg-md-container-low p-6 flex flex-col justify-between gap-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="font-display text-2xl font-bold tracking-tight text-md-on-surface">
                Sound studio
              </h1>
              <p className="mt-0.5 text-sm text-md-on-surface-variant">
                {activePreset ? `${activePreset.name} · ${activePreset.subtitle}` : 'Custom curve · Unsaved adjustments'}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <motion.button
                type="button"
                whileTap={{ scale: 0.94 }}
                transition={springs.spatialFast}
                onClick={handleTogglePreview}
                className={`inline-flex h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                  previewPlaying
                    ? 'bg-md-tertiary-container text-md-on-tertiary-container'
                    : 'bg-md-primary-container text-md-on-primary-container hover:brightness-95'
                }`}
              >
                {previewPlaying ? <Square className="h-3.5 w-3.5 fill-current" /> : <Play className="h-3.5 w-3.5 fill-current" />}
                <span>{previewPlaying ? 'Stop tone' : 'Test EQ'}</span>
              </motion.button>

              <button
                type="button"
                onClick={onResetEq}
                aria-label="Reset equalizer to flat"
                title="Reset to flat"
                className="flex h-11 w-11 items-center justify-center rounded-full bg-md-container-high text-md-on-surface-variant hover:text-md-on-surface hover:bg-md-container-highest transition-colors cursor-pointer"
              >
                <RotateCcw className="h-[18px] w-[18px]" />
              </button>

              <button
                type="button"
                onClick={() => setSaveOpen(true)}
                aria-label="Save custom preset"
                title="Save preset"
                className="flex h-11 w-11 items-center justify-center rounded-full bg-md-container-high text-md-on-surface-variant hover:text-md-on-surface hover:bg-md-container-highest transition-colors cursor-pointer"
              >
                <Plus className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Live Response Curve SVG */}
          <div className="relative rounded-[22px] bg-md-container p-2 overflow-hidden">
            <svg viewBox="0 0 620 148" className="w-full h-[132px] sm:h-[148px]" aria-hidden="true">
              <defs>
                <linearGradient id="eqAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--md-primary)" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="var(--md-primary)" stopOpacity="0.02" />
                </linearGradient>
              </defs>

              {/* Subtle reference lines (+5, 0, -5 dB) */}
              <line x1="16" y1="46" x2="604" y2="46" stroke="var(--md-outline-variant)" strokeOpacity="0.45" strokeDasharray="3 5" />
              <line x1="16" y1="74" x2="604" y2="74" stroke="var(--md-outline-variant)" strokeOpacity="0.75" strokeWidth="1.2" />
              <line x1="16" y1="102" x2="604" y2="102" stroke="var(--md-outline-variant)" strokeOpacity="0.45" strokeDasharray="3 5" />

              <motion.path
                d={curve.fill}
                fill="url(#eqAreaGrad)"
                animate={{ d: curve.fill }}
                transition={springs.spatialDefault}
              />
              <motion.path
                d={curve.line}
                fill="none"
                stroke="var(--md-primary)"
                strokeWidth="3"
                strokeLinecap="round"
                animate={{ d: curve.line }}
                transition={springs.spatialDefault}
              />

              {currentBands.map((val, idx) => {
                const x = 16 + (idx / (currentBands.length - 1)) * (620 - 32);
                const y = 74 - (val / 10) * ((148 - 36) / 2);
                return (
                  <motion.circle
                    key={EQ_BAND_LABELS[idx]}
                    cx={x}
                    r="4.5"
                    fill="var(--md-surface-container-lowest)"
                    stroke="var(--md-primary)"
                    strokeWidth="2.5"
                    animate={{ cy: y }}
                    transition={springs.spatialDefault}
                  />
                );
              })}
            </svg>
          </div>

          {/* 10 Interactive Vertical Sliders */}
          <div className="overflow-x-auto pb-1 -mx-1 px-1">
            <div className="grid grid-cols-10 gap-2 min-w-[440px]">
              {currentBands.map((db, idx) => {
                const maxRange = Math.max(10, ...currentBands.map((v) => Math.abs(v)));
                const normalizedPct = Math.max(0, Math.min(100, ((db + maxRange) / (maxRange * 2)) * 100));
                const barHeightPct = Math.min(50, (Math.abs(db) / (maxRange * 2)) * 100);
                return (
                  <div key={EQ_BAND_LABELS[idx]} className="flex flex-col items-center gap-2">
                    <span className="font-mono text-[11px] font-medium tabular-nums text-md-on-surface-variant">
                      {db > 0 ? `+${db}` : db}
                    </span>

                    <div className="relative h-36 w-10 flex items-center justify-center">
                      {/* Visual capsule track */}
                      <div className="absolute inset-y-1 w-[8px] rounded-full bg-md-container-highest overflow-hidden pointer-events-none">
                        {/* Fill from center baseline */}
                        <motion.div
                          className="absolute inset-x-0 bg-md-primary rounded-full"
                          animate={{
                            bottom: db >= 0 ? '50%' : `${normalizedPct}%`,
                            height: `${barHeightPct}%`,
                          }}
                          transition={springs.spatialFast}
                        />
                      </div>

                      {/* Thumb knob */}
                      <motion.div
                        className="pointer-events-none absolute w-5 h-3.5 rounded-full bg-md-primary ring-2 ring-md-container-lowest shadow-sm"
                        animate={{
                          bottom: `calc(${normalizedPct}% - 7px)`,
                        }}
                        transition={springs.spatialFast}
                      />

                      {/* Accessible vertical input (custom EQ clamped to ±6 dB per Qt43Protocol) */}
                      <input
                        type="range"
                        min={-6}
                        max={6}
                        step={1}
                        value={Math.max(-6, Math.min(6, db))}
                        aria-label={`${EQ_BAND_LABELS[idx]} Hz gain in decibels`}
                        onChange={(e) => onChangeBand(idx, Number(e.target.value))}
                        className="absolute w-36 h-10 opacity-0 cursor-ns-resize -rotate-90"
                      />
                    </div>

                    <span className="font-mono text-[11px] text-md-on-surface-variant">
                      {EQ_BAND_LABELS[idx]}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Soundstage Tuning Column */}
        <section className="lg:col-span-4 rounded-[28px] bg-md-container-low p-6 flex flex-col justify-between gap-6">
          <div>
            <h2 className="font-display text-lg font-semibold text-md-on-surface">
              Acoustic tuning
            </h2>
            <p className="mt-1 text-sm text-md-on-surface-variant">
              Adjust driver warmth, virtual stage width, and channel balance.
            </p>
          </div>

          <div className="space-y-6">
            <TuningSlider
              label="Dynamic bass"
              value={state.bassBoost}
              display={`${state.bassBoost}%`}
              min={0}
              max={100}
              onChange={onChangeBass}
              springs={springs}
            />
            <TuningSlider
              label="Spatial width"
              value={state.spatialStage}
              display={`${state.spatialStage}%`}
              min={0}
              max={100}
              onChange={onChangeSpatial}
              springs={springs}
            />
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-md-on-surface">L / R Balance</span>
                <button
                  type="button"
                  onClick={() => onChangeBalance(0)}
                  className="font-mono text-xs font-semibold tabular-nums text-md-primary hover:underline cursor-pointer"
                  title="Tap to re-center"
                >
                  {balanceLabel}
                </button>
              </div>
              <div className="relative flex items-center h-9">
                <div className="absolute inset-x-0 h-3 rounded-full bg-md-container-highest pointer-events-none" />
                <div
                  className="absolute h-3 w-0.5 bg-md-outline left-1/2 -translate-x-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="range"
                  min={-50}
                  max={50}
                  step={5}
                  value={state.balance}
                  aria-label="Left and right audio balance"
                  onChange={(e) => onChangeBalance(Number(e.target.value))}
                  className="m3-slider relative z-10 w-full h-9"
                />
              </div>
              <div className="flex justify-between text-[11px] text-md-on-surface-variant font-mono">
                <span>L</span>
                <span>0</span>
                <span>R</span>
              </div>
            </div>
          </div>

          <p className="text-xs text-md-on-surface-variant leading-relaxed">
            Built for 10mm dynamic drivers with SBC and AAC decoding. Changes apply instantly to connected buds.
          </p>
        </section>
      </div>

      {/* 9 Built-in + Custom EQ Presets Grid */}
      <section aria-label="Equalizer presets">
        <div className="flex items-baseline justify-between mb-3.5 px-1">
          <h2 className="font-display text-lg font-semibold text-md-on-surface">
            EQ presets
          </h2>
          <span className="text-xs text-md-on-surface-variant tabular-nums">
            {BUILTIN_EQ_PRESETS.length} built-in · {state.savedCustomPresets.length} custom
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {allPresets.map((preset) => {
            const active = state.activeEqId === preset.id;
            return (
              <motion.div
                key={preset.id}
                layout
                whileTap={{ scale: 0.96 }}
                transition={springs.shapeMorph}
                className={`group relative rounded-[20px] p-4 transition-colors ${
                  active
                    ? 'bg-md-primary-container text-md-on-primary-container rounded-[26px]'
                    : 'bg-md-container-low text-md-on-surface hover:bg-md-container'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onSelectPreset(preset)}
                  className="w-full text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-md-primary rounded-xl"
                >
                  {/* Mini sparkline preview */}
                  <div className="flex items-end gap-[3px] h-7 mb-3" aria-hidden="true">
                    {preset.bands.map((b, i) => {
                      const pct = Math.max(14, Math.min(100, ((b + 10) / 20) * 100));
                      return (
                        <span
                          key={i}
                          className={`flex-1 rounded-full transition-all ${
                            active ? 'bg-md-primary' : 'bg-md-outline-variant'
                          }`}
                          style={{ height: `${pct}%` }}
                        />
                      );
                    })}
                  </div>
                  <div className="font-display text-sm font-semibold truncate pr-5">
                    {preset.name}
                  </div>
                  <div
                    className={`text-xs truncate mt-0.5 ${
                      active ? 'text-md-on-primary-container/80' : 'text-md-on-surface-variant'
                    }`}
                  >
                    {preset.subtitle}
                  </div>
                </button>

                {preset.isCustom && (
                  <button
                    type="button"
                    onClick={() => onDeleteCustomPreset(preset.id)}
                    aria-label={`Delete preset ${preset.name}`}
                    className="absolute top-3 right-3 flex h-7 w-7 items-center justify-center rounded-full text-md-on-surface-variant hover:bg-md-error-container hover:text-md-on-error-container transition-colors cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Save Custom Preset Sheet */}
      <M3Sheet
        open={saveOpen}
        onClose={() => setSaveOpen(false)}
        title="Save EQ preset"
        subtitle="Store your current 10-band curve on this device."
        springs={springs}
      >
        <form onSubmit={handleSavePreset} className="space-y-4">
          <label className="block">
            <span className="text-sm font-medium text-md-on-surface">Preset name</span>
            <input
              type="text"
              required
              maxLength={24}
              value={presetName}
              onChange={(e) => setPresetName(e.target.value)}
              placeholder="Late Night Jazz"
              className="mt-1.5 h-12 w-full rounded-2xl bg-md-container-highest px-4 text-sm text-md-on-surface placeholder:text-md-on-surface-variant/60 focus:outline-2 focus:outline-md-primary"
            />
          </label>
          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setSaveOpen(false)}
              className="h-11 rounded-full px-5 text-sm font-semibold text-md-on-surface-variant hover:bg-md-container-high cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="h-11 rounded-full bg-md-primary px-6 text-sm font-semibold text-md-on-primary hover:brightness-105 cursor-pointer"
            >
              Save preset
            </button>
          </div>
        </form>
      </M3Sheet>
    </div>
  );
}

function TuningSlider({
  label,
  value,
  display,
  min,
  max,
  onChange,
  springs,
}: {
  label: string;
  value: number;
  display: string;
  min: number;
  max: number;
  onChange: (val: number) => void;
  springs: M3SpringSet;
}) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-sm">
        <span className="font-medium text-md-on-surface">{label}</span>
        <span className="font-mono text-xs font-semibold tabular-nums text-md-primary">
          {display}
        </span>
      </div>
      <div className="relative flex items-center h-9">
        <div className="absolute inset-x-0 h-3 rounded-full bg-md-container-highest overflow-hidden pointer-events-none">
          <motion.div
            className="h-full bg-md-primary rounded-full"
            animate={{ width: `${pct}%` }}
            transition={springs.effectsFast}
          />
        </div>
        <input
          type="range"
          min={min}
          max={max}
          value={value}
          aria-label={label}
          onChange={(e) => onChange(Number(e.target.value))}
          className="m3-slider relative z-10 w-full h-9"
        />
      </div>
    </div>
  );
}
