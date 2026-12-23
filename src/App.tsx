import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { Bluetooth, BluetoothOff, Moon, Sun } from 'lucide-react';
import type {
  AudioCodec,
  AutoOffMinutes,
  ColorSeed,
  CompanionState,
  EarSide,
  EqPreset,
  GestureType,
  HapticIntensity,
  MotionScheme,
  NavTab,
  ThemeMode,
  TouchActionId,
} from './types';
import {
  DEFAULT_STATE,
  NOW_PLAYING_TRACKS,
  loadStoredState,
  saveStoredState,
} from './lib/data';
import { getSprings } from './lib/motion';
import { startFindChime, stopFindChime, triggerHaptic } from './lib/haptics';
import {
  QT43_GESTURE_ACTION_IDS,
  QT43_GESTURE_SIDE_IDS,
  QT43_GESTURE_TYPE_IDS,
  QT43_HW_PRESETS,
  Qt43WebBleTransport,
  buildSetBalance,
  buildSetCustomEq,
  buildSetEqPreset,
  buildSetGameMode,
  buildSetGesture,
  buildSetSleepMode,
} from './lib/qt43Protocol';
import { MobileBottomBar, NavigationRail } from './components/NavigationShell';
import { DeviceView, FindEarbudsContent } from './components/DeviceView';
import { SoundView } from './components/SoundView';
import { ControlsView } from './components/ControlsView';
import { SettingsView } from './components/SettingsView';
import { M3Sheet } from './components/M3Shapes';
import { ConnectSheetContent } from './components/ConnectSheet';

const TAB_TITLE: Record<NavTab, string> = {
  device: 'QCY Buds QT43',
  sound: 'Sound studio',
  controls: 'Touch controls',
  settings: 'Settings',
};

export default function App() {
  const [state, setState] = useState<CompanionState>(() => loadStoredState());
  const [activeTab, setActiveTab] = useState<NavTab>('device');
  const [findOpen, setFindOpen] = useState(false);
  const [connectOpen, setConnectOpen] = useState(false);
  const [pingTarget, setPingTarget] = useState<EarSide | 'both' | null>(null);
  const [scanningBt, setScanningBt] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [systemDark, setSystemDark] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.matchMedia('(prefers-color-scheme: dark)').matches : false
  );
  const toastTimerRef = useRef<number | null>(null);
  const bleRef = useRef<Qt43WebBleTransport | null>(null);

  if (!bleRef.current) {
    bleRef.current = new Qt43WebBleTransport();
  }

  const sendBle = useCallback((packet: Uint8Array) => {
    bleRef.current?.send(packet).catch(() => {});
  }, []);

  const btSupported =
    typeof navigator !== 'undefined' &&
    'bluetooth' in navigator &&
    typeof (navigator as unknown as { bluetooth?: { requestDevice?: unknown } }).bluetooth?.requestDevice === 'function';

  const isDark = state.themeMode === 'dark' || (state.themeMode === 'system' && systemDark);
  const activeTrack = NOW_PLAYING_TRACKS[state.activeTrackIndex % NOW_PLAYING_TRACKS.length];
  const effectiveSeed = state.albumThemeSync ? activeTrack.seed : state.colorSeed;
  const springs = useMemo(() => getSprings(state.motionScheme), [state.motionScheme]);

  // Listen to OS dark mode changes when ThemeMode === 'system'
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Apply dynamic M3 Expressive seed (synced to album art when active!) + light/dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.seed = effectiveSeed;
    root.classList.toggle('dark', isDark);

    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', isDark ? '#131118' : '#F7F4FB');
    }
  }, [effectiveSeed, isDark]);

  // Persist to localStorage
  useEffect(() => {
    saveStoredState(state);
  }, [state]);

  // Stop acoustic ping whenever sheet closes or component unmounts
  useEffect(() => {
    if (!findOpen) {
      stopFindChime();
      setPingTarget(null);
    }
  }, [findOpen]);

  useEffect(() => {
    return () => {
      stopFindChime();
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 2600);
  }, []);

  const haptic = useCallback(
    (kind: Parameters<typeof triggerHaptic>[0]) => {
      triggerHaptic(kind, state.hapticIntensity, state.soundCueChimes);
    },
    [state.hapticIntensity, state.soundCueChimes]
  );

  const handleSelectTab = (tab: NavTab) => {
    if (tab !== activeTab) {
      haptic('tick');
      setActiveTab(tab);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleToggleTheme = () => {
    const next: ThemeMode = isDark ? 'light' : 'dark';
    haptic('press');
    setState((prev) => ({ ...prev, themeMode: next }));
  };

  const handleScanBluetooth = async () => {
    setScanningBt(true);
    haptic('press');
    if (btSupported && bleRef.current) {
      try {
        const pairedName = await bleRef.current.connect((update) => {
          setState((prev) => ({
            ...prev,
            deviceName: update.deviceName ?? prev.deviceName,
            gameMode: update.gameMode ?? prev.gameMode,
            balance: update.balance !== undefined ? update.balance - 50 : prev.balance,
            battery: {
              ...prev.battery,
              left: update.batteryLeft ?? prev.battery.left,
              right: update.batteryRight ?? prev.battery.right,
            },
            customBands: update.eqGains ?? prev.customBands,
          }));
        });
        setState((prev) => ({
          ...prev,
          deviceName: pairedName,
          connected: true,
          connectionMode: 'bluetooth',
          lastSyncedAt: 'Just now',
        }));
        haptic('confirm');
        showToast(`Connected via BLE: ${pairedName}`);
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Bluetooth pairing cancelled');
      } finally {
        setScanningBt(false);
      }
      return;
    }

    window.setTimeout(() => {
      setState((prev) => ({
        ...prev,
        connected: true,
        connectionMode: 'simulated',
        lastSyncedAt: 'Just now',
      }));
      setScanningBt(false);
      haptic('confirm');
      showToast('Connected to QCY Buds QT43 preview');
    }, 1100);
  };

  const handleStartFind = (side: EarSide | 'both') => {
    haptic('modeShift');
    setPingTarget(side);
    startFindChime(side);
  };

  const handleStopFind = () => {
    haptic('press');
    stopFindChime();
    setPingTarget(null);
  };

  const handleToggleChargeSim = (part: 'left' | 'right') => {
    haptic('tick');
    setState((prev) => {
      const b = { ...prev.battery };
      if (part === 'left') b.leftCharging = !b.leftCharging;
      if (part === 'right') b.rightCharging = !b.rightCharging;
      return { ...prev, battery: b };
    });
  };

  const handleSelectEqPreset = (preset: EqPreset) => {
    haptic('modeShift');
    setState((prev) => ({
      ...prev,
      activeEqId: preset.id,
      customBands: [...preset.bands],
    }));
    const hw = QT43_HW_PRESETS.find((p) => p.key === preset.id);
    if (state.connectionMode === 'bluetooth') {
      sendBle(hw ? buildSetEqPreset(hw.id) : buildSetCustomEq(preset.bands));
    }
  };

  const handleChangeEqBand = (index: number, value: number) => {
    haptic('tick');
    setState((prev) => {
      const base =
        prev.activeEqId === 'custom'
          ? [...prev.customBands]
          : (() => {
              const all = prev.savedCustomPresets;
              const match = all.find((p) => p.id === prev.activeEqId);
              return match ? [...match.bands] : [...prev.customBands];
            })();
      base[index] = value;
      if (prev.connectionMode === 'bluetooth') {
        sendBle(buildSetCustomEq(base));
      }
      return { ...prev, activeEqId: 'custom', customBands: base };
    });
  };

  const handleSaveCustomPreset = (name: string) => {
    haptic('confirm');
    const id = `custom-${Date.now()}`;
    setState((prev) => {
      const preset: EqPreset = {
        id,
        name,
        subtitle: 'Custom saved curve',
        bands: [...prev.customBands],
        isCustom: true,
      };
      return {
        ...prev,
        activeEqId: id,
        savedCustomPresets: [...prev.savedCustomPresets, preset],
      };
    });
    showToast(`Saved "${name}"`);
  };

  const handleDeleteCustomPreset = (id: string) => {
    haptic('warning');
    setState((prev) => ({
      ...prev,
      activeEqId: prev.activeEqId === id ? 'default' : prev.activeEqId,
      savedCustomPresets: prev.savedCustomPresets.filter((p) => p.id !== id),
    }));
    showToast('Custom preset deleted');
  };

  const handleSetTouchAction = (side: EarSide, gesture: GestureType, action: TouchActionId) => {
    haptic('confirm');
    if (state.connectionMode === 'bluetooth') {
      const actionId = QT43_GESTURE_ACTION_IDS[action] ?? 0;
      sendBle(buildSetGesture(QT43_GESTURE_SIDE_IDS[side], QT43_GESTURE_TYPE_IDS[gesture], actionId));
    }
    setState((prev) => ({
      ...prev,
      touchControls: {
        ...prev.touchControls,
        [side]: {
          ...prev.touchControls[side],
          [gesture]: action,
        },
      },
    }));
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-md-surface text-md-on-surface flex">
        {/* Desktop Navigation Rail */}
        <NavigationRail
          activeTab={activeTab}
          onSelectTab={handleSelectTab}
          deviceName={state.deviceName}
          connected={state.connected}
          isDark={isDark}
          onToggleTheme={handleToggleTheme}
          onOpenConnect={() => {
            haptic('press');
            setConnectOpen(true);
          }}
          springs={springs}
        />

        {/* Main Content Frame */}
        <div className="flex-1 min-w-0 lg:pl-[96px] flex flex-col">
          {/* Compact Mobile Top App Bar */}
          <header className="lg:hidden sticky top-0 z-30 h-[56px] px-4 flex items-center justify-between gap-3 bg-md-surface/90 backdrop-blur-md">
            <span className="font-display text-lg font-bold tracking-tight text-md-on-surface truncate">
              {TAB_TITLE[activeTab]}
            </span>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={handleToggleTheme}
                aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
                className="flex h-11 w-11 items-center justify-center rounded-full text-md-on-surface-variant hover:bg-md-container-high transition-colors cursor-pointer"
              >
                {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
              </button>
              <button
                type="button"
                onClick={() => {
                  haptic('press');
                  setConnectOpen(true);
                }}
                aria-label="Manage Bluetooth connection"
                className={`flex h-11 w-11 items-center justify-center rounded-full transition-colors cursor-pointer ${
                  state.connected
                    ? 'bg-md-primary-container text-md-on-primary-container'
                    : 'bg-md-container-high text-md-on-surface-variant'
                }`}
              >
                {state.connected ? (
                  <Bluetooth className="h-5 w-5" />
                ) : (
                  <BluetoothOff className="h-5 w-5" />
                )}
              </button>
            </div>
          </header>

          {/* Spacious Adaptive Viewport Container */}
          <main className="flex-1 w-full max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-10 pt-3 pb-24 lg:py-10">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 14, scale: 0.99 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.99 }}
                transition={springs.spatialDefault}
              >
                {activeTab === 'device' && (
                  <DeviceView
                    state={state}
                    springs={springs}
                    onToggleGameMode={() => {
                      const next = !state.gameMode;
                      haptic(next ? 'toggleOn' : 'toggleOff');
                      if (state.connectionMode === 'bluetooth') sendBle(buildSetGameMode(next));
                      setState((prev) => ({ ...prev, gameMode: next }));
                      showToast(next ? 'Game mode enabled (60ms)' : 'Game mode off');
                    }}
                    onToggleSleepMode={() => {
                      const next = !state.sleepMode;
                      haptic(next ? 'toggleOn' : 'toggleOff');
                      if (state.connectionMode === 'bluetooth') sendBle(buildSetSleepMode(next));
                      setState((prev) => ({
                        ...prev,
                        sleepMode: next,
                        touchLocked: next ? true : prev.touchLocked,
                      }));
                      showToast(next ? 'Sleep mode enabled' : 'Sleep mode off');
                    }}
                    onChangeVolume={(val) => {
                      setState((prev) => ({ ...prev, masterVolume: val }));
                    }}
                    onToggleChargeSim={handleToggleChargeSim}
                    onOpenFindSheet={() => {
                      haptic('press');
                      setFindOpen(true);
                    }}
                    onOpenConnectSheet={() => {
                      haptic('press');
                      setConnectOpen(true);
                    }}
                    onNavigateSound={() => handleSelectTab('sound')}
                    onSelectPreset={handleSelectEqPreset}
                    onToggleMediaPlay={() => {
                      const next = !state.mediaPlaying;
                      haptic('press');
                      setState((prev) => ({ ...prev, mediaPlaying: next }));
                    }}
                    onNextTrack={() => {
                      haptic('tick');
                      setState((prev) => ({
                        ...prev,
                        activeTrackIndex: (prev.activeTrackIndex + 1) % NOW_PLAYING_TRACKS.length,
                      }));
                    }}
                    onPrevTrack={() => {
                      haptic('tick');
                      setState((prev) => ({
                        ...prev,
                        activeTrackIndex:
                          (prev.activeTrackIndex - 1 + NOW_PLAYING_TRACKS.length) % NOW_PLAYING_TRACKS.length,
                      }));
                    }}
                  />
                )}

                {activeTab === 'sound' && (
                  <SoundView
                    state={state}
                    springs={springs}
                    onSelectPreset={handleSelectEqPreset}
                    onChangeBand={handleChangeEqBand}
                    onResetEq={() => {
                      haptic('press');
                      if (state.connectionMode === 'bluetooth') sendBle(buildSetEqPreset(1));
                      setState((prev) => ({
                        ...prev,
                        activeEqId: 'default',
                        customBands: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
                      }));
                      showToast('Equalizer reset to flat');
                    }}
                    onSaveCustomPreset={handleSaveCustomPreset}
                    onDeleteCustomPreset={handleDeleteCustomPreset}
                    onChangeBass={(val) => setState((prev) => ({ ...prev, bassBoost: val }))}
                    onChangeSpatial={(val) => setState((prev) => ({ ...prev, spatialStage: val }))}
                    onChangeBalance={(val) => {
                      if (state.connectionMode === 'bluetooth') sendBle(buildSetBalance(val + 50));
                      setState((prev) => ({ ...prev, balance: val }));
                    }}
                    onNotify={showToast}
                  />
                )}

                {activeTab === 'controls' && (
                  <ControlsView
                    state={state}
                    springs={springs}
                    onSetTouchAction={handleSetTouchAction}
                    onToggleTouchLock={() => {
                      const next = !state.touchLocked;
                      haptic(next ? 'toggleOn' : 'toggleOff');
                      setState((prev) => ({ ...prev, touchLocked: next }));
                      showToast(next ? 'Touch sensors locked' : 'Touch sensors unlocked');
                    }}
                    onToggleInEarDetection={() => {
                      const next = !state.inEarDetection;
                      haptic(next ? 'toggleOn' : 'toggleOff');
                      setState((prev) => ({ ...prev, inEarDetection: next }));
                    }}
                    onResetControls={() => {
                      haptic('confirm');
                      setState((prev) => ({
                        ...prev,
                        touchControls: DEFAULT_STATE.touchControls,
                      }));
                      showToast('Touch controls restored to defaults');
                    }}
                    onTestTap={(side) => {
                      if (state.touchLocked) {
                        haptic('warning');
                        showToast('Touch sensors are currently locked');
                      } else {
                        haptic('press');
                        showToast(`${side === 'left' ? 'Left' : 'Right'} bud tap detected`);
                      }
                    }}
                  />
                )}

                {activeTab === 'settings' && (
                  <SettingsView
                    state={state}
                    springs={springs}
                    onSetColorSeed={(seed: ColorSeed) => {
                      haptic('confirm');
                      setState((prev) => ({ ...prev, colorSeed: seed }));
                    }}
                    onSetThemeMode={(mode: ThemeMode) => {
                      haptic('press');
                      setState((prev) => ({ ...prev, themeMode: mode }));
                    }}
                    onToggleAlbumThemeSync={() => {
                      const next = !state.albumThemeSync;
                      haptic(next ? 'toggleOn' : 'toggleOff');
                      setState((prev) => ({ ...prev, albumThemeSync: next }));
                      showToast(next ? 'Theme synced to album artwork' : 'Using selected palette');
                    }}
                    onSetMotionScheme={(scheme: MotionScheme) => {
                      haptic('modeShift');
                      setState((prev) => ({ ...prev, motionScheme: scheme }));
                      showToast(
                        scheme === 'expressive'
                          ? 'Expressive spring physics enabled'
                          : 'Standard motion scheme enabled'
                      );
                    }}
                    onSetHapticIntensity={(intensity: HapticIntensity) => {
                      setState((prev) => ({ ...prev, hapticIntensity: intensity }));
                      triggerHaptic('confirm', intensity, state.soundCueChimes);
                    }}
                    onToggleSoundChimes={() => {
                      const next = !state.soundCueChimes;
                      setState((prev) => ({ ...prev, soundCueChimes: next }));
                      triggerHaptic(next ? 'toggleOn' : 'toggleOff', state.hapticIntensity, next);
                    }}
                    onTestHaptic={() => {
                      haptic('modeShift');
                      showToast(
                        state.hapticIntensity === 'off'
                          ? 'Enable haptics above to feel vibration'
                          : `Sent ${state.hapticIntensity} haptic pulse`
                      );
                    }}
                    onSetAutoOff={(minutes: AutoOffMinutes) => {
                      haptic('tick');
                      setState((prev) => ({ ...prev, autoOffMinutes: minutes }));
                    }}
                    onSetCodec={(codec: AudioCodec) => {
                      haptic('modeShift');
                      setState((prev) => ({ ...prev, codec }));
                      showToast(`Switched audio codec to ${codec}`);
                    }}
                    onRenameDevice={(name: string) => {
                      haptic('confirm');
                      setState((prev) => ({ ...prev, deviceName: name }));
                      showToast(`Renamed to ${name}`);
                    }}
                    onApplyFirmware={() => {
                      haptic('confirm');
                      setState((prev) => ({
                        ...prev,
                        firmwareVersion: prev.latestFirmware,
                      }));
                      showToast(`Updated firmware to v${state.latestFirmware}`);
                    }}
                    onFactoryReset={() => {
                      haptic('warning');
                      setState(DEFAULT_STATE);
                      showToast('All settings reset to factory defaults');
                    }}
                    onNotify={showToast}
                  />
                )}
              </motion.div>
            </AnimatePresence>
          </main>
        </div>

        {/* Mobile Bottom Navigation Bar */}
        <MobileBottomBar activeTab={activeTab} onSelectTab={handleSelectTab} springs={springs} />

        {/* Find My Earbuds Sheet */}
        <M3Sheet
          open={findOpen}
          onClose={() => setFindOpen(false)}
          title="Find earbuds"
          subtitle="Play a locator chime to spot misplaced buds"
          springs={springs}
        >
          <FindEarbudsContent
            pingTarget={pingTarget}
            onStartPing={handleStartFind}
            onStopPing={handleStopFind}
            springs={springs}
          />
        </M3Sheet>

        {/* Bluetooth Pairing & Paired Devices Sheet */}
        <M3Sheet
          open={connectOpen}
          onClose={() => setConnectOpen(false)}
          title="Bluetooth & devices"
          subtitle="Manage pairing and Dual Connect links"
          springs={springs}
        >
          <ConnectSheetContent
            state={state}
            springs={springs}
            btSupported={btSupported}
            scanning={scanningBt}
            onScanBluetooth={handleScanBluetooth}
            onToggleConnection={() => {
              const next = !state.connected;
              haptic(next ? 'toggleOn' : 'toggleOff');
              setState((prev) => ({ ...prev, connected: next }));
              showToast(next ? 'Earbuds connected' : 'Earbuds disconnected');
            }}
            onTogglePairedDevice={(id) => {
              haptic('tick');
              setState((prev) => ({
                ...prev,
                pairedDevices: prev.pairedDevices.map((d) =>
                  d.id === id ? { ...d, connected: !d.connected } : d
                ),
              }));
            }}
            onRemovePairedDevice={(id) => {
              haptic('warning');
              setState((prev) => ({
                ...prev,
                pairedDevices: prev.pairedDevices.filter((d) => d.id !== id),
              }));
              showToast('Device removed from list');
            }}
          />
        </M3Sheet>

        {/* M3 Expressive Snackbar Toast */}
        <AnimatePresence>
          {toast && (
            <motion.div
              role="status"
              aria-live="polite"
              initial={{ opacity: 0, y: 24, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.95 }}
              transition={springs.spatialFast}
              className="fixed left-1/2 -translate-x-1/2 bottom-[84px] lg:bottom-7 z-50 rounded-full bg-md-on-surface px-5 py-2.5 text-xs font-medium text-md-surface shadow-lg whitespace-nowrap pointer-events-none"
            >
              {toast}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
