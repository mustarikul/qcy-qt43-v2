import React from 'react';
import { motion } from 'framer-motion';
import {
  BatteryCharging,
  BellRing,
  Bluetooth,
  Gamepad2,
  Headphones,
  Link2,
  Mic,
  MoonStar,
  Volume2,
  VolumeX,
  Wind,
} from 'lucide-react';
import type { CallEncMode, CompanionState, EarSide } from '../types';
import type { M3SpringSet } from '../lib/motion';
import {
  ASSET_BUD_LEFT,
  ASSET_BUD_RIGHT,
  ASSET_CASE_CLOSED,
  ASSET_HERO_OPEN,
  BUILTIN_EQ_PRESETS,
  estimatePlaytime,
} from '../lib/data';
import { ProductImage, SoftCookieShape, WavyBatteryBar } from './M3Shapes';

export function DeviceView({
  state,
  springs,
  onToggleGameMode,
  onSetCallEnc,
  onToggleSleepMode,
  onToggleDualConnect,
  onChangeVolume,
  onToggleChargeSim,
  onOpenFindSheet,
  onOpenConnectSheet,
  onNavigateSound,
}: {
  state: CompanionState;
  springs: M3SpringSet;
  onToggleGameMode: () => void;
  onSetCallEnc: (mode: CallEncMode) => void;
  onToggleSleepMode: () => void;
  onToggleDualConnect: () => void;
  onChangeVolume: (val: number) => void;
  onToggleChargeSim: (part: 'left' | 'right' | 'case') => void;
  onOpenFindSheet: () => void;
  onOpenConnectSheet: () => void;
  onNavigateSound: () => void;
}) {
  const [heroAngle, setHeroAngle] = React.useState<'open' | 'case' | 'buds'>('open');

  const heroImages: Record<'open' | 'case' | 'buds', { src: string; alt: string; label: string; mirror?: boolean }> = {
    open: {
      src: ASSET_HERO_OPEN,
      alt: 'QCY Buds QT43 open charging case with both matte black earbuds inside',
      label: 'In case',
    },
    case: {
      src: ASSET_CASE_CLOSED,
      alt: 'QCY Buds QT43 closed matte black micro-textured charging case',
      label: 'Case',
    },
    buds: {
      src: ASSET_BUD_LEFT,
      alt: 'QCY Buds QT43 matte black earbud macro studio render',
      label: 'Earbud',
    },
  };

  const activeEqName =
    state.activeEqId === 'custom'
      ? 'Custom EQ'
      : BUILTIN_EQ_PRESETS.find((p) => p.id === state.activeEqId)?.name ??
        state.savedCustomPresets.find((p) => p.id === state.activeEqId)?.name ??
        'Default';

  const avgBattery = Math.round((state.battery.left + state.battery.right) / 2);

  const encOptions: Array<{ id: CallEncMode; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'off', label: 'Off', icon: VolumeX },
    { id: 'enc', label: 'Call ENC', icon: Mic },
    { id: 'wind', label: 'Wind Cut', icon: Wind },
  ];

  const handleMuteToggle = () => {
    onChangeVolume(state.masterVolume > 0 ? 0 : 64);
  };

  return (
    <div className="space-y-6">
      {/* Row 1: Hero Earbud Showcase + Call/Mode Centerpiece */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Hero Product Card */}
        <motion.section
          layout
          transition={springs.spatialDefault}
          className="lg:col-span-7 relative overflow-hidden rounded-[28px] bg-md-container-low p-6 md:p-8 flex flex-col justify-between"
        >
          {/* Decorative M3 Expressive organic shape backdrop */}
          <motion.div
            animate={{ rotate: state.gameMode ? 24 : 0, scale: state.connected ? 1 : 0.92 }}
            transition={springs.spatialSlow}
            className="pointer-events-none absolute -top-12 -right-12 h-56 w-56 text-md-primary-container/55 dark:text-md-primary-container/35"
          >
            <SoftCookieShape className="w-full h-full" />
          </motion.div>

          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center gap-6 h-full">
            <div className="flex-1 min-w-0 flex flex-col justify-between h-full">
              <div>
                <p className="text-sm font-medium text-md-on-surface-variant">
                  {state.connected ? 'Connected' : 'Disconnected'}
                  <span aria-hidden="true" className="mx-1.5">·</span>
                  {state.codec}
                  <span aria-hidden="true" className="mx-1.5">·</span>
                  BT 5.3
                </p>
                <h1 className="mt-1.5 font-display text-[clamp(1.9rem,3.4vw,2.75rem)] font-bold leading-[1.08] tracking-tight text-md-on-surface text-balance">
                  {state.deviceName}
                </h1>
                <p className="mt-2.5 text-sm text-md-on-surface-variant max-w-md leading-relaxed">
                  {state.connected
                    ? `${estimatePlaytime(avgBattery, state.gameMode)} remaining at current output · ${state.gameMode ? '60ms low-latency link active' : 'Balanced 10mm dynamic tuning'}`
                    : 'Open your charging case or connect via Bluetooth to sync controls and battery levels.'}
                </p>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-2.5">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.95, borderRadius: '14px' }}
                  transition={springs.shapeMorph}
                  onClick={onOpenFindSheet}
                  className="inline-flex h-12 items-center gap-2 rounded-full bg-md-primary px-6 text-sm font-semibold text-md-on-primary cursor-pointer hover:brightness-105 transition-[filter] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-md-primary"
                >
                  <BellRing className="h-[18px] w-[18px]" />
                  <span>Find earbuds</span>
                </motion.button>

                <motion.button
                  type="button"
                  whileTap={{ scale: 0.95, borderRadius: '14px' }}
                  transition={springs.shapeMorph}
                  onClick={onOpenConnectSheet}
                  className="inline-flex h-12 items-center gap-2 rounded-full bg-md-container-highest px-5 text-sm font-semibold text-md-on-surface cursor-pointer hover:bg-md-secondary-container hover:text-md-on-secondary-container transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-md-primary"
                >
                  <Bluetooth className="h-[18px] w-[18px]" />
                  <span>{state.connected ? 'Pair device' : 'Connect'}</span>
                </motion.button>
              </div>
            </div>

            {/* Product Hero Photo + Interactive Angle Switcher */}
            <div className="mx-auto sm:mx-0 flex flex-col items-center gap-2.5 shrink-0">
              <motion.div
                animate={{
                  y: state.connected ? [0, -4, 0] : 0,
                  scale: state.connected ? 1 : 0.95,
                  opacity: state.connected ? 1 : 0.65,
                }}
                transition={
                  state.connected
                    ? { y: { repeat: Infinity, duration: 4.6, ease: 'easeInOut' }, ...springs.spatialDefault }
                    : springs.spatialDefault
                }
                className="w-44 sm:w-52 md:w-56 aspect-square rounded-[26px] overflow-hidden bg-[#F7F4FB] shadow-sm ring-1 ring-black/5"
              >
                <ProductImage
                  src={heroImages[heroAngle].src}
                  alt={heroImages[heroAngle].alt}
                  className="w-full h-full object-cover"
                  fallbackIcon={<Headphones className="h-14 w-14 opacity-40" />}
                />
              </motion.div>

              <div className="flex items-center gap-1 rounded-full bg-md-container-high p-1" role="tablist" aria-label="Product photo view">
                {(['open', 'case', 'buds'] as const).map((key) => {
                  const active = heroAngle === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setHeroAngle(key)}
                      className={`h-7 px-2.5 rounded-full text-[11px] font-semibold cursor-pointer transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-md-primary-container text-md-on-primary-container'
                          : 'text-md-on-surface-variant hover:text-md-on-surface'
                      }`}
                    >
                      {heroImages[key].label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </motion.section>

        {/* Expressive Call ENC & Output Card */}
        <section className="lg:col-span-5 rounded-[28px] bg-md-container-low p-6 flex flex-col justify-between gap-6">
          <div>
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="font-display text-lg font-semibold text-md-on-surface">
                Microphone filter
              </h2>
              <span className="text-xs font-mono tabular-nums text-md-on-surface-variant">
                AI Call ENC
              </span>
            </div>
            <p className="mt-1 text-sm text-md-on-surface-variant">
              Shapes voice clarity on calls by reducing street noise and wind rumble.
            </p>

            {/* M3 Expressive Morphing Segmented Button Group */}
            <div
              role="radiogroup"
              aria-label="Call microphone noise reduction mode"
              className="mt-4 grid grid-cols-3 gap-1.5 rounded-[22px] bg-md-container-high p-1.5"
            >
              {encOptions.map((option) => {
                const Icon = option.icon;
                const active = state.callEncMode === option.id;
                return (
                  <motion.button
                    key={option.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    whileTap={{ scale: 0.94 }}
                    transition={springs.spatialFast}
                    onClick={() => onSetCallEnc(option.id)}
                    className={`relative flex flex-col items-center justify-center gap-1.5 min-h-[60px] rounded-[16px] text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap ${
                      active ? 'text-md-on-primary-container' : 'text-md-on-surface-variant hover:text-md-on-surface'
                    }`}
                  >
                    {active && (
                      <motion.div
                        layoutId="enc-active-pill"
                        transition={springs.spatialDefault}
                        className="absolute inset-0 rounded-[16px] bg-md-primary-container"
                      />
                    )}
                    <Icon className="relative z-10 h-[18px] w-[18px]" />
                    <span className="relative z-10">{option.label}</span>
                  </motion.button>
                );
              })}
            </div>
          </div>

          {/* M3 Expressive Thick Volume Slider */}
          <div>
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleMuteToggle}
                  aria-label={state.masterVolume === 0 ? 'Unmute volume' : 'Mute volume'}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-md-container-high text-md-on-surface hover:bg-md-secondary-container transition-colors cursor-pointer"
                >
                  {state.masterVolume === 0 ? (
                    <VolumeX className="h-[18px] w-[18px]" />
                  ) : (
                    <Volume2 className="h-[18px] w-[18px]" />
                  )}
                </button>
                <span className="text-sm font-medium text-md-on-surface">Output level</span>
              </div>
              <span className="font-mono text-sm font-semibold tabular-nums text-md-primary">
                {state.masterVolume}%
              </span>
            </div>

            <div className="relative flex items-center h-9">
              <div className="absolute inset-x-0 h-4 rounded-full bg-md-container-highest overflow-hidden pointer-events-none">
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
                aria-label="Master output volume"
                onChange={(e) => onChangeVolume(Number(e.target.value))}
                className="m3-slider relative z-10 w-full h-9"
              />
            </div>
          </div>
        </section>
      </div>

      {/* Row 2: Battery Cards with Wavy Progress Indicators */}
      <section aria-label="Battery status" className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
          image={ASSET_BUD_LEFT}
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
          image={ASSET_BUD_RIGHT}
          mirror
          onToggleCharge={() => onToggleChargeSim('right')}
          springs={springs}
        />
        <BatteryCard
          title="Charging case"
          percent={state.battery.case}
          charging={state.battery.caseCharging}
          connected={state.connected}
          subtitle={
            state.battery.caseCharging ? 'USB-C fast charge' : '~3.5 full bud recharges'
          }
          image={ASSET_CASE_CLOSED}
          onToggleCharge={() => onToggleChargeSim('case')}
          springs={springs}
        />
      </section>

      {/* Row 3: Expressive Quick Action Tiles */}
      <section aria-label="Quick controls">
        <div className="flex items-baseline justify-between mb-3.5 px-1">
          <h2 className="font-display text-lg font-semibold text-md-on-surface">
            Quick controls
          </h2>
          <button
            type="button"
            onClick={onNavigateSound}
            className="text-sm font-medium text-md-primary hover:underline cursor-pointer whitespace-nowrap"
          >
            EQ: {activeEqName}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <QuickModeTile
            title="Game mode"
            description={state.gameMode ? '60ms low-latency sync on' : 'Standard audio buffering'}
            active={state.gameMode}
            icon={<Gamepad2 className="h-5 w-5" />}
            onClick={onToggleGameMode}
            springs={springs}
          />
          <QuickModeTile
            title="Sleep mode"
            description={state.sleepMode ? 'Touch sensors & chimes muted' : 'All alerts active'}
            active={state.sleepMode}
            icon={<MoonStar className="h-5 w-5" />}
            onClick={onToggleSleepMode}
            springs={springs}
          />
          <QuickModeTile
            title="Dual connect"
            description={state.dualConnect ? '2 devices linked smoothly' : 'Single device lock'}
            active={state.dualConnect}
            icon={<Link2 className="h-5 w-5" />}
            onClick={onToggleDualConnect}
            springs={springs}
          />
        </div>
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
  image,
  mirror = false,
  onToggleCharge,
  springs,
}: {
  title: string;
  percent: number;
  charging: boolean;
  connected: boolean;
  subtitle: string;
  image: string;
  mirror?: boolean;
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
      title="Tap to preview charging wave animation"
      className="rounded-[24px] bg-md-container-low p-5 flex flex-col gap-4 cursor-pointer hover:bg-md-container transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-md-primary"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="h-12 w-12 shrink-0 rounded-[16px] overflow-hidden bg-[#F7F4FB] ring-1 ring-black/5">
            <ProductImage
              src={image}
              alt={title}
              className={`w-full h-full object-cover ${mirror ? 'scale-x-[-1]' : ''} ${!connected ? 'opacity-45 grayscale' : ''}`}
            />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm font-semibold text-md-on-surface truncate">{title}</h3>
            <p className="text-xs text-md-on-surface-variant truncate">{subtitle}</p>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {charging && <BatteryCharging className="h-4 w-4 text-md-primary" />}
          <span
            className={`font-display text-2xl font-bold tabular-nums leading-none ${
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
      animate={{
        borderRadius: active ? '28px' : '20px',
      }}
      transition={springs.shapeMorph}
      className={`group w-full min-h-[84px] p-5 text-left flex items-center gap-4 cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-md-primary ${
        active
          ? 'bg-md-primary-container text-md-on-primary-container'
          : 'bg-md-container-low text-md-on-surface hover:bg-md-container'
      }`}
    >
      <motion.div
        animate={{
          rotate: active ? [0, -6, 0] : 0,
          scale: active ? 1.05 : 1,
          borderRadius: active ? '999px' : '14px',
        }}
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
          <span
            className={`text-xs font-semibold ${
              active ? 'text-md-on-primary-container' : 'text-md-on-surface-variant'
            }`}
          >
            {active ? 'On' : 'Off'}
          </span>
        </div>
        <p
          className={`mt-0.5 text-xs leading-snug truncate ${
            active ? 'text-md-on-primary-container/80' : 'text-md-on-surface-variant'
          }`}
        >
          {description}
        </p>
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
        Plays a rising high-frequency acoustic chime panned to the selected earbud. Remove earbuds from your ears before playing.
      </p>

      {/* Expressive acoustic ripple visual */}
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
