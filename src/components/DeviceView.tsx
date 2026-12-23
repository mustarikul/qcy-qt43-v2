import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  BatteryCharging,
  BellRing,
  Bluetooth,
  Disc3,
  Gamepad2,
  MoonStar,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  SlidersHorizontal,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { CompanionState, EarSide, EqPreset } from '../types';
import type { M3SpringSet } from '../lib/motion';
import {
  ASSET_BUD_LEFT,
  ASSET_BUD_LEFT_OUTLINE,
  ASSET_BUD_RIGHT,
  ASSET_BUD_RIGHT_OUTLINE,
  ASSET_HERO_OPEN,
  ASSET_HERO_OPEN_OUTLINE,
  BUILTIN_EQ_PRESETS,
  NOW_PLAYING_TRACKS,
  estimatePlaytime,
} from '../lib/data';
import { CutoutStickerImage, SoftCookieShape, WavyBatteryBar } from './M3Shapes';

function formatTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

export function DeviceView({
  state,
  springs,
  onToggleGameMode,
  onToggleSleepMode,
  onChangeVolume,
  onToggleChargeSim,
  onOpenFindSheet,
  onOpenConnectSheet,
  onNavigateSound,
  onSelectPreset,
  onToggleMediaPlay,
  onNextTrack,
  onPrevTrack,
}: {
  state: CompanionState;
  springs: M3SpringSet;
  onToggleGameMode: () => void;
  onToggleSleepMode: () => void;
  onChangeVolume: (val: number) => void;
  onToggleChargeSim: (part: 'left' | 'right') => void;
  onOpenFindSheet: () => void;
  onOpenConnectSheet: () => void;
  onNavigateSound: () => void;
  onSelectPreset: (preset: EqPreset) => void;
  onToggleMediaPlay: () => void;
  onNextTrack: () => void;
  onPrevTrack: () => void;
}) {
  const track = NOW_PLAYING_TRACKS[state.activeTrackIndex % NOW_PLAYING_TRACKS.length];
  const [elapsed, setElapsed] = useState(64);

  useEffect(() => {
    setElapsed(42);
  }, [track.id]);

  useEffect(() => {
    if (!state.mediaPlaying) return;
    const t = window.setInterval(() => {
      setElapsed((prev) => (prev + 1 >= track.durationSec ? 0 : prev + 1));
    }, 1000);
    return () => window.clearInterval(t);
  }, [state.mediaPlaying, track.durationSec]);

  const activeEqName =
    state.activeEqId === 'custom'
      ? 'Custom EQ'
      : BUILTIN_EQ_PRESETS.find((p) => p.id === state.activeEqId)?.name ??
        state.savedCustomPresets.find((p) => p.id === state.activeEqId)?.name ??
        'Default';

  const avgBattery = Math.round((state.battery.left + state.battery.right) / 2);
  const progressPct = Math.round((elapsed / track.durationSec) * 100);

  return (
    <div className="space-y-5">
      {/* Row 1: Original Asymmetric M3 Expressive Hero Stage + Live Now Playing Pill */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Dominant In-Case Hero Stage (ONLY in-case preview, NO white box, dynamic Material cutout border) */}
        <motion.section
          layout
          transition={springs.spatialDefault}
          className="lg:col-span-7 relative overflow-hidden rounded-[32px] bg-md-container-low p-6 md:p-8 flex flex-col sm:flex-row items-center gap-6"
        >
          <motion.div
            animate={{ rotate: state.gameMode ? 22 : 0, scale: state.connected ? 1 : 0.92 }}
            transition={springs.spatialSlow}
            className="pointer-events-none absolute -top-14 -right-14 h-64 w-64 text-md-primary-container/50 dark:text-md-primary-container/30"
          >
            <SoftCookieShape className="w-full h-full" />
          </motion.div>

          <div className="relative z-10 flex-1 min-w-0 flex flex-col justify-between self-stretch">
            <div>
              <p className="text-sm font-medium text-md-on-surface-variant">
                {state.connected ? 'Connected' : 'Disconnected'}
                <span aria-hidden="true" className="mx-1.5">·</span>
                {state.codec}
                <span aria-hidden="true" className="mx-1.5">·</span>
                BT 5.3
              </p>
              <h1 className="mt-1.5 font-display text-[clamp(2rem,3.5vw,2.85rem)] font-bold leading-[1.06] tracking-tight text-md-on-surface text-balance">
                {state.deviceName}
              </h1>
              <p className="mt-2.5 text-sm text-md-on-surface-variant max-w-sm leading-relaxed">
                {state.connected
                  ? `${estimatePlaytime(avgBattery, state.gameMode)} remaining · ${state.gameMode ? 'Low-latency link on' : activeEqName}`
                  : 'Open your charging case or connect to sync levels and audio settings.'}
              </p>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              <motion.button
                type="button"
                whileTap={{ scale: 0.95, borderRadius: '14px' }}
                transition={springs.shapeMorph}
                onClick={onOpenConnectSheet}
                className="inline-flex h-12 items-center gap-2 rounded-full bg-md-primary px-6 text-sm font-semibold text-md-on-primary cursor-pointer hover:brightness-105 transition-[filter] whitespace-nowrap shrink-0"
              >
                <Bluetooth className="h-[18px] w-[18px]" />
                <span>{state.connected ? 'Connected' : 'Connect'}</span>
              </motion.button>

              <motion.button
                type="button"
                whileTap={{ scale: 0.95, borderRadius: '14px' }}
                transition={springs.shapeMorph}
                onClick={onOpenFindSheet}
                className="inline-flex h-12 items-center gap-2 rounded-full bg-md-container-highest px-5 text-sm font-semibold text-md-on-surface cursor-pointer hover:bg-md-secondary-container hover:text-md-on-secondary-container transition-colors whitespace-nowrap shrink-0"
              >
                <BellRing className="h-[18px] w-[18px]" />
                <span>Find buds</span>
              </motion.button>
            </div>
          </div>

          {/* Transparent cutout open case with dynamic Material silhouette border */}
          <motion.div
            animate={{
              y: state.connected ? [0, -5, 0] : 0,
              opacity: state.connected ? 1 : 0.65,
            }}
            transition={
              state.connected
                ? { y: { repeat: Infinity, duration: 4.5, ease: 'easeInOut' }, ...springs.spatialDefault }
                : springs.spatialDefault
            }
            className="relative z-10 w-44 sm:w-48 md:w-56 aspect-[536/760] shrink-0"
          >
            <CutoutStickerImage
              src={ASSET_HERO_OPEN}
              outlineSrc={ASSET_HERO_OPEN_OUTLINE}
              alt="QCY Buds QT43 open charging case"
              outlineColor="var(--md-primary-container)"
              className="w-full h-full"
            />
          </motion.div>
        </motion.section>

        {/* Expressive Live Now Playing Media Pill (Album-Art Dynamic Theme Source!) */}
        <section
          aria-label="Now playing"
          className="lg:col-span-5 relative overflow-hidden rounded-[32px] bg-md-primary-container text-md-on-primary-container p-6 flex flex-col justify-between gap-5"
        >
          {/* Blurred album art tonal wash */}
          <img
            src={track.cover}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-25 scale-110 blur-xl"
          />

          <div className="relative z-10 flex items-center gap-4">
            <motion.div
              key={track.id}
              initial={{ scale: 0.9, opacity: 0.6 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={springs.spatialDefault}
              className="h-20 w-20 shrink-0 rounded-[22px] overflow-hidden shadow-md ring-2 ring-md-on-primary-container/15"
            >
              <img src={track.cover} alt={track.album} className="w-full h-full object-cover" />
            </motion.div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 text-xs font-medium opacity-80">
                <Disc3 className={`h-3.5 w-3.5 ${state.mediaPlaying ? 'animate-spin' : ''}`} />
                <span>{state.albumThemeSync ? 'Theme synced to artwork' : 'Now playing'}</span>
              </div>
              <h2 className="mt-1 font-display text-xl font-bold leading-tight truncate">
                {track.title}
              </h2>
              <p className="text-sm opacity-80 truncate">{track.artist}</p>
            </div>
          </div>

          {/* Interactive seekable wavy playback bar */}
          <div className="relative z-10 space-y-1.5">
            <div className="relative flex items-center h-7">
              <div className="w-full pointer-events-none">
                <WavyBatteryBar
                  value={progressPct}
                  charging={state.mediaPlaying}
                  colorClass="text-md-on-primary-container"
                />
              </div>
              <motion.div
                className="pointer-events-none absolute h-3.5 w-3.5 rounded-full bg-md-primary ring-2 ring-md-primary-container shadow-sm"
                animate={{ left: `calc(${progressPct}% - 7px)` }}
                transition={springs.effectsFast}
              />
              <input
                type="range"
                min={0}
                max={track.durationSec}
                step={1}
                value={elapsed}
                aria-label="Seek playback position"
                onChange={(e) => setElapsed(Number(e.target.value))}
                className="m3-slider relative z-10 w-full h-7 opacity-0 cursor-pointer"
              />
            </div>
            <div className="flex justify-between font-mono text-[11px] tabular-nums opacity-75">
              <span>{formatTime(elapsed)}</span>
              <span>{formatTime(track.durationSec)}</span>
            </div>
          </div>

          {/* Expressive Morphing Playback Controls + Volume */}
          <div className="relative z-10 space-y-4">
            <div className="flex items-center justify-center gap-3">
              <motion.button
                type="button"
                whileTap={{ scale: 0.9 }}
                transition={springs.spatialFast}
                onClick={onPrevTrack}
                aria-label="Previous track"
                className="flex h-12 w-12 items-center justify-center rounded-full bg-md-on-primary-container/12 hover:bg-md-on-primary-container/20 cursor-pointer transition-colors"
              >
                <SkipBack className="h-5 w-5 fill-current" />
              </motion.button>

              <motion.button
                type="button"
                whileTap={{ scale: 0.92 }}
                animate={{ borderRadius: state.mediaPlaying ? '22px' : '999px' }}
                transition={springs.shapeMorph}
                onClick={onToggleMediaPlay}
                aria-label={state.mediaPlaying ? 'Pause music' : 'Play music'}
                className="flex h-14 w-20 items-center justify-center bg-md-primary text-md-on-primary shadow-sm cursor-pointer hover:brightness-105 transition-[filter]"
              >
                {state.mediaPlaying ? (
                  <Pause className="h-6 w-6 fill-current" />
                ) : (
                  <Play className="h-6 w-6 fill-current ml-0.5" />
                )}
              </motion.button>

              <motion.button
                type="button"
                whileTap={{ scale: 0.9 }}
                transition={springs.spatialFast}
                onClick={onNextTrack}
                aria-label="Next track"
                className="flex h-12 w-12 items-center justify-center rounded-full bg-md-on-primary-container/12 hover:bg-md-on-primary-container/20 cursor-pointer transition-colors"
              >
                <SkipForward className="h-5 w-5 fill-current" />
              </motion.button>
            </div>

            {/* Inline volume control inside Media Pill */}
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => onChangeVolume(state.masterVolume > 0 ? 0 : 64)}
                aria-label={state.masterVolume === 0 ? 'Unmute volume' : 'Mute volume'}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-md-on-primary-container/12 cursor-pointer"
              >
                {state.masterVolume === 0 ? (
                  <VolumeX className="h-4 w-4" />
                ) : (
                  <Volume2 className="h-4 w-4" />
                )}
              </button>
              <div className="relative flex-1 flex items-center h-7">
                <div className="absolute inset-x-0 h-2.5 rounded-full bg-md-on-primary-container/18 overflow-hidden pointer-events-none">
                  <motion.div
                    className="h-full bg-md-primary rounded-full"
                    animate={{ width: `${state.masterVolume}%` }}
                    transition={springs.effectsFast}
                  />
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={state.masterVolume}
                  aria-label="Media output volume"
                  onChange={(e) => onChangeVolume(Number(e.target.value))}
                  className="m3-slider relative z-10 w-full h-7"
                />
              </div>
              <span className="font-mono text-xs font-semibold tabular-nums w-9 text-right">
                {state.masterVolume}%
              </span>
            </div>
          </div>
        </section>
      </div>

      {/* Row 2: 2-Column Left & Right Earbud Battery Cards (NO Case Battery — QT43 doesn't report it!) */}
      <section aria-label="Earbud battery levels" className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <BatteryCard
          title="Left bud"
          percent={state.battery.left}
          charging={state.battery.leftCharging}
          connected={state.connected && state.battery.leftConnected}
          subtitle={
            state.battery.leftCharging
              ? 'Charging in case'
              : estimatePlaytime(state.battery.left, state.gameMode)
          }
          src={ASSET_BUD_LEFT}
          outlineSrc={ASSET_BUD_LEFT_OUTLINE}
          onToggleCharge={() => onToggleChargeSim('left')}
          springs={springs}
        />
        <BatteryCard
          title="Right bud"
          percent={state.battery.right}
          charging={state.battery.rightCharging}
          connected={state.connected && state.battery.rightConnected}
          subtitle={
            state.battery.rightCharging
              ? 'Charging in case'
              : estimatePlaytime(state.battery.right, state.gameMode)
          }
          src={ASSET_BUD_RIGHT}
          outlineSrc={ASSET_BUD_RIGHT_OUTLINE}
          onToggleCharge={() => onToggleChargeSim('right')}
          springs={springs}
        />
      </section>

      {/* Row 3: 6 Fixed EQ Preset Buttons Directly on Home + Quick Mode Pair */}
      <section aria-label="Sound presets" className="rounded-[28px] bg-md-container-low p-5 space-y-3.5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-md-secondary-container text-md-on-secondary-container">
              <SlidersHorizontal className="h-4 w-4" />
            </div>
            <h2 className="font-display text-base font-semibold text-md-on-surface">
              Sound presets
            </h2>
          </div>
          <button
            type="button"
            onClick={onNavigateSound}
            className="text-xs font-semibold text-md-primary hover:underline cursor-pointer whitespace-nowrap"
          >
            Custom EQ
          </button>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
          {BUILTIN_EQ_PRESETS.map((preset) => {
            const active = state.activeEqId === preset.id;
            return (
              <motion.button
                key={preset.id}
                type="button"
                whileTap={{ scale: 0.94 }}
                animate={{ borderRadius: active ? '22px' : '14px' }}
                transition={springs.shapeMorph}
                onClick={() => onSelectPreset(preset)}
                className={`h-11 px-2 text-xs font-semibold cursor-pointer transition-colors truncate ${
                  active
                    ? 'bg-md-primary-container text-md-on-primary-container'
                    : 'bg-md-container-high text-md-on-surface hover:bg-md-container-highest'
                }`}
              >
                {preset.name}
              </motion.button>
            );
          })}
        </div>
      </section>

      <section aria-label="Quick controls" className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <QuickModeTile
          title="Game mode"
          description={state.gameMode ? 'Low-latency link on' : 'Standard audio mode'}
          active={state.gameMode}
          icon={<Gamepad2 className="h-5 w-5" />}
          onClick={onToggleGameMode}
          springs={springs}
        />
        <QuickModeTile
          title="Sleep mode"
          description={state.sleepMode ? 'Touch sensors locked' : 'All gestures active'}
          active={state.sleepMode}
          icon={<MoonStar className="h-5 w-5" />}
          onClick={onToggleSleepMode}
          springs={springs}
        />
      </section>
    </div>
  );
}

function BatteryCard({
  title,
  percent,
  charging,
  connected,
  subtitle,
  src,
  outlineSrc,
  onToggleCharge,
  springs,
}: {
  title: string;
  percent: number;
  charging: boolean;
  connected: boolean;
  subtitle: string;
  src: string;
  outlineSrc: string;
  onToggleCharge: () => void;
  springs: M3SpringSet;
}) {
  const lowWarning = percent <= 20 && !charging;
  return (
    <motion.div
      layout
      whileTap={{ scale: 0.98 }}
      transition={springs.spatialDefault}
      onClick={onToggleCharge}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onToggleCharge();
        }
      }}
      className="rounded-[28px] bg-md-container-low p-5 flex items-center gap-5 cursor-pointer hover:bg-md-container transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-md-primary"
    >
      <div className="h-20 w-16 shrink-0">
        <CutoutStickerImage
          src={src}
          outlineSrc={outlineSrc}
          alt={title}
          outlineColor={lowWarning ? 'var(--md-error-container)' : 'var(--md-primary-container)'}
          className={`w-full h-full ${!connected ? 'opacity-45 grayscale' : ''}`}
        />
      </div>

      <div className="flex-1 min-w-0 space-y-2.5">
        <div className="flex items-baseline justify-between gap-2">
          <div>
            <h3 className="font-display text-base font-semibold text-md-on-surface">{title}</h3>
            <p className="text-xs text-md-on-surface-variant">{subtitle}</p>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            {charging && <BatteryCharging className="h-4 w-4 text-md-primary" />}
            <span
              className={`font-display text-3xl font-bold tabular-nums leading-none ${
                lowWarning ? 'text-md-error' : 'text-md-on-surface'
              }`}
            >
              {percent}%
            </span>
          </div>
        </div>
        <WavyBatteryBar
          value={percent}
          charging={charging}
          lowWarning={lowWarning}
          colorClass={lowWarning ? 'text-md-error' : 'text-md-primary'}
        />
      </div>
    </motion.div>
  );
}

function QuickModeTile({
  title,
  description,
  active,
  icon,
  onClick,
  springs,
}: {
  title: string;
  description: string;
  active: boolean;
  icon: React.ReactNode;
  onClick: () => void;
  springs: M3SpringSet;
}) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      whileTap={{ scale: 0.96 }}
      animate={{ borderRadius: active ? '28px' : '22px' }}
      transition={springs.shapeMorph}
      className={`w-full p-5 text-left flex items-center gap-4 cursor-pointer transition-colors ${
        active
          ? 'bg-md-primary-container text-md-on-primary-container'
          : 'bg-md-container-low text-md-on-surface hover:bg-md-container'
      }`}
    >
      <motion.div
        animate={{ borderRadius: active ? '999px' : '16px' }}
        transition={springs.spatialDefault}
        className={`flex h-12 w-12 shrink-0 items-center justify-center transition-colors ${
          active
            ? 'bg-md-primary text-md-on-primary'
            : 'bg-md-container-highest text-md-on-surface-variant'
        }`}
      >
        {icon}
      </motion.div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <span className="font-display text-[15px] font-semibold truncate">{title}</span>
          <span className="text-xs font-semibold opacity-80">{active ? 'On' : 'Off'}</span>
        </div>
        <p className="mt-0.5 text-xs opacity-75 truncate">{description}</p>
      </div>
    </motion.button>
  );
}

export function FindEarbudsContent({
  pingTarget,
  onStartPing,
  onStopPing,
  springs,
}: {
  pingTarget: EarSide | 'both' | null;
  onStartPing: (side: EarSide | 'both') => void;
  onStopPing: () => void;
  springs: M3SpringSet;
}) {
  return (
    <div className="space-y-5">
      <p className="text-sm text-md-on-surface-variant leading-relaxed">
        Plays a rising acoustic chime panned to the selected earbud. Remove earbuds from your ears before playing.
      </p>

      <div className="relative h-40 rounded-[24px] bg-md-container flex items-center justify-center overflow-hidden">
        {pingTarget && (
          <>
            <motion.div
              key="ring-1"
              initial={{ scale: 0.5, opacity: 0.6 }}
              animate={{ scale: 1.9, opacity: 0 }}
              transition={{ repeat: Infinity, duration: 1.35, ease: 'easeOut' }}
              className="absolute h-28 w-28 text-md-primary/35"
            >
              <SoftCookieShape className="w-full h-full" />
            </motion.div>
            <motion.div
              key="ring-2"
              initial={{ scale: 0.5, opacity: 0.5 }}
              animate={{ scale: 1.5, opacity: 0 }}
              transition={{ repeat: Infinity, duration: 1.35, delay: 0.45, ease: 'easeOut' }}
              className="absolute h-28 w-28 text-md-primary/45"
            >
              <SoftCookieShape className="w-full h-full" />
            </motion.div>
          </>
        )}

        <motion.div
          animate={{ scale: pingTarget ? [1, 1.09, 1] : 1, rotate: pingTarget ? [0, 8, -8, 0] : 0 }}
          transition={pingTarget ? { repeat: Infinity, duration: 1.15 } : springs.spatialDefault}
          className={`relative z-10 flex h-20 w-20 items-center justify-center rounded-full ${
            pingTarget
              ? 'bg-md-primary text-md-on-primary'
              : 'bg-md-container-highest text-md-on-surface-variant'
          }`}
        >
          <BellRing className="h-8 w-8" />
        </motion.div>
      </div>

      <div className="grid grid-cols-3 gap-2.5">
        {(
          [
            { id: 'left', label: 'Left bud' },
            { id: 'both', label: 'Both' },
            { id: 'right', label: 'Right bud' },
          ] as const
        ).map((item) => {
          const active = pingTarget === item.id;
          return (
            <motion.button
              key={item.id}
              type="button"
              whileTap={{ scale: 0.94 }}
              transition={springs.spatialFast}
              onClick={() => (active ? onStopPing() : onStartPing(item.id))}
              className={`h-12 rounded-2xl text-sm font-semibold cursor-pointer transition-colors whitespace-nowrap ${
                active
                  ? 'bg-md-error text-md-on-error'
                  : 'bg-md-primary-container text-md-on-primary-container hover:brightness-95'
              }`}
            >
              {active ? 'Stop' : item.label}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
