import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, ChevronRight, Lock, RotateCcw, Sparkles, Unlock } from 'lucide-react';
import type { CompanionState, EarSide, GestureType, TouchActionId } from '../types';
import type { M3SpringSet } from '../lib/motion';
import {
  ASSET_BUD_LEFT,
  ASSET_BUD_LEFT_OUTLINE,
  ASSET_BUD_RIGHT,
  ASSET_BUD_RIGHT_OUTLINE,
  GESTURE_LABELS,
  TOUCH_ACTION_OPTIONS,
  getTouchActionLabel,
} from '../lib/data';
import { CutoutStickerImage, M3Sheet, M3Switch, SoftCookieShape } from './M3Shapes';

const GESTURE_ORDER: GestureType[] = ['single', 'double', 'triple', 'hold'];

export function ControlsView({
  state,
  springs,
  onSetTouchAction,
  onToggleTouchLock,
  onToggleInEarDetection,
  onResetControls,
  onTestTap,
}: {
  state: CompanionState;
  springs: M3SpringSet;
  onSetTouchAction: (side: EarSide, gesture: GestureType, action: TouchActionId) => void;
  onToggleTouchLock: () => void;
  onToggleInEarDetection: () => void;
  onResetControls: () => void;
  onTestTap: (side: EarSide) => void;
}) {
  const [selectedSide, setSelectedSide] = useState<EarSide>('left');
  const [editingGesture, setEditingGesture] = useState<GestureType | null>(null);
  const [tapRippleKey, setTapRippleKey] = useState(0);

  const handleBudTapTest = () => {
    setTapRippleKey((k) => k + 1);
    onTestTap(selectedSide);
  };

  const currentMap = state.touchControls[selectedSide];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-md-on-surface">
            Touch controls
          </h1>
          <p className="mt-0.5 text-sm text-md-on-surface-variant">
            Customize capacitive stem gestures separately for each earbud.
          </p>
        </div>
        <button
          type="button"
          onClick={onResetControls}
          className="inline-flex h-11 items-center gap-2 rounded-full bg-md-container-high px-4 text-sm font-semibold text-md-on-surface hover:bg-md-container-highest transition-colors cursor-pointer whitespace-nowrap"
        >
          <RotateCcw className="h-4 w-4" />
          <span>Reset defaults</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Interactive Earbud Sensor Preview */}
        <section className="lg:col-span-5 rounded-[28px] bg-md-container-low p-6 flex flex-col items-center justify-between gap-6">
          {/* Side segmented toggle */}
          <div
            role="tablist"
            aria-label="Select earbud side"
            className="grid w-full grid-cols-2 gap-1.5 rounded-full bg-md-container-high p-1.5"
          >
            {(['left', 'right'] as const).map((side) => {
              const active = selectedSide === side;
              return (
                <button
                  key={side}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedSide(side)}
                  className={`relative h-11 rounded-full text-sm font-semibold cursor-pointer transition-colors whitespace-nowrap ${
                    active ? 'text-md-on-primary-container' : 'text-md-on-surface-variant hover:text-md-on-surface'
                  }`}
                >
                  {active && (
                    <motion.div
                      layoutId="bud-side-pill"
                      transition={springs.spatialDefault}
                      className="absolute inset-0 rounded-full bg-md-primary-container"
                    />
                  )}
                  <span className="relative z-10">{side === 'left' ? 'Left bud' : 'Right bud'}</span>
                </button>
              );
            })}
          </div>

          {/* Tappable Macro Earbud Photo */}
          <button
            type="button"
            onClick={handleBudTapTest}
            className="group relative flex h-56 w-56 items-center justify-center rounded-[32px] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-md-primary"
            aria-label={`Test ${selectedSide} earbud touch sensor`}
          >
            <div className="absolute inset-2 text-md-primary-container/50 dark:text-md-primary-container/30 transition-transform duration-300 group-hover:scale-105">
              <SoftCookieShape className="w-full h-full" />
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={selectedSide}
                initial={{ opacity: 0, scale: 0.9, rotate: selectedSide === 'left' ? -8 : 8 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                exit={{ opacity: 0, scale: 0.92, rotate: selectedSide === 'left' ? 8 : -8 }}
                transition={springs.spatialDefault}
                className={`relative z-10 h-48 w-36 ${
                  state.touchLocked ? 'opacity-50 grayscale' : ''
                }`}
              >
                <CutoutStickerImage
                  src={selectedSide === 'left' ? ASSET_BUD_LEFT : ASSET_BUD_RIGHT}
                  outlineSrc={selectedSide === 'left' ? ASSET_BUD_LEFT_OUTLINE : ASSET_BUD_RIGHT_OUTLINE}
                  alt={selectedSide === 'left' ? 'Left QCY Buds QT43 earbud' : 'Right QCY Buds QT43 earbud'}
                  outlineColor="var(--md-primary-container)"
                  className="w-full h-full"
                />
              </motion.div>
            </AnimatePresence>

            {/* Tap ripple feedback burst */}
            {tapRippleKey > 0 && (
              <motion.span
                key={tapRippleKey}
                initial={{ scale: 0.35, opacity: 0.85 }}
                animate={{ scale: 1.45, opacity: 0 }}
                transition={{ duration: 0.55, ease: 'easeOut' }}
                className="pointer-events-none absolute z-20 h-28 w-28 rounded-full border-4 border-md-primary"
              />
            )}
          </button>

          <p className="text-center text-xs text-md-on-surface-variant max-w-xs leading-relaxed">
            {state.touchLocked
              ? 'Touch sensors are locked. Toggle Touch lock off below to resume tap gestures.'
              : `Tap the ${selectedSide} earbud preview to feel the capacitive haptic cue.`}
          </p>
        </section>

        {/* Gesture Mapping List */}
        <section className="lg:col-span-7 flex flex-col gap-4">
          <div className="rounded-[28px] bg-md-container-low p-3 sm:p-4 divide-y divide-md-outline-variant/35">
            {GESTURE_ORDER.map((gesture) => {
              const info = GESTURE_LABELS[gesture];
              const assignedLabel = getTouchActionLabel(currentMap[gesture]);
              return (
                <motion.button
                  key={gesture}
                  type="button"
                  disabled={state.touchLocked}
                  whileTap={state.touchLocked ? undefined : { scale: 0.99 }}
                  transition={springs.spatialFast}
                  onClick={() => setEditingGesture(gesture)}
                  className={`w-full flex items-center justify-between gap-4 px-4 py-4 rounded-[20px] text-left transition-colors focus-visible:outline-2 focus-visible:outline-md-primary ${
                    state.touchLocked
                      ? 'opacity-50 cursor-not-allowed'
                      : 'hover:bg-md-container cursor-pointer'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="font-display text-[15px] font-semibold text-md-on-surface">
                      {info.title}
                    </div>
                    <div className="text-xs text-md-on-surface-variant mt-0.5">{info.hint}</div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-sm font-medium text-md-primary whitespace-nowrap">
                      {assignedLabel}
                    </span>
                    <ChevronRight className="h-4 w-4 text-md-on-surface-variant" />
                  </div>
                </motion.button>
              );
            })}
          </div>

          {/* Safety & Ergonomics Toggles */}
          <div className="rounded-[28px] bg-md-container-low p-5 space-y-5">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-md-container-high text-md-on-surface-variant">
                  {state.touchLocked ? <Lock className="h-5 w-5 text-md-primary" /> : <Unlock className="h-5 w-5" />}
                </div>
                <div className="min-w-0">
                  <div className="font-display text-[15px] font-semibold text-md-on-surface">
                    Touch lock
                  </div>
                  <div className="text-xs text-md-on-surface-variant">
                    Prevent accidental taps during rain or workouts
                  </div>
                </div>
              </div>
              <M3Switch
                checked={state.touchLocked}
                onChange={onToggleTouchLock}
                springs={springs}
                label="Lock touch controls"
              />
            </div>

            <div className="h-px bg-md-outline-variant/35" />

            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-md-container-high text-md-on-surface-variant">
                  <Sparkles className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <div className="font-display text-[15px] font-semibold text-md-on-surface">
                    Smart wear pause
                  </div>
                  <div className="text-xs text-md-on-surface-variant">
                    Auto-pause media when either earbud is removed
                  </div>
                </div>
              </div>
              <M3Switch
                checked={state.inEarDetection}
                onChange={onToggleInEarDetection}
                springs={springs}
                label="Toggle smart wear pause"
              />
            </div>
          </div>
        </section>
      </div>

      {/* Gesture Action Picker Bottom Sheet */}
      <M3Sheet
        open={editingGesture !== null}
        onClose={() => setEditingGesture(null)}
        title={editingGesture ? `${selectedSide === 'left' ? 'Left' : 'Right'} · ${GESTURE_LABELS[editingGesture].title}` : 'Assign action'}
        subtitle="Choose what happens when you perform this gesture."
        springs={springs}
      >
        {editingGesture && (
          <div className="space-y-1.5">
            {TOUCH_ACTION_OPTIONS.map((opt) => {
              const selected = currentMap[editingGesture] === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    onSetTouchAction(selectedSide, editingGesture, opt.id);
                    setEditingGesture(null);
                  }}
                  className={`w-full flex items-center justify-between gap-3 rounded-2xl px-4 py-3.5 text-left transition-colors cursor-pointer ${
                    selected
                      ? 'bg-md-primary-container text-md-on-primary-container'
                      : 'hover:bg-md-container text-md-on-surface'
                  }`}
                >
                  <div>
                    <div className="text-sm font-semibold">{opt.label}</div>
                    <div
                      className={`text-xs ${
                        selected ? 'text-md-on-primary-container/80' : 'text-md-on-surface-variant'
                      }`}
                    >
                      {opt.description}
                    </div>
                  </div>
                  {selected && <Check className="h-5 w-5 shrink-0" />}
                </button>
              );
            })}
          </div>
        )}
      </M3Sheet>
    </div>
  );
}
