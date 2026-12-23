import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Bluetooth,
  Check,
  Download,
  RefreshCw,
  RotateCcw,
  Smartphone,
  Trash2,
} from 'lucide-react';
import type { CompanionState } from '../types';
import type { M3SpringSet } from '../lib/motion';
import { getTouchActionLabel } from '../lib/data';
import { M3Sheet, M3Switch, SoftCookieShape } from './M3Shapes';

export function ConnectSheetContent({
  state,
  springs,
  btSupported,
  scanning,
  onScanBluetooth,
  onToggleConnection,
  onTogglePairedDevice,
  onRemovePairedDevice,
}: {
  state: CompanionState;
  springs: M3SpringSet;
  btSupported: boolean;
  scanning: boolean;
  onScanBluetooth: () => void;
  onToggleConnection: () => void;
  onTogglePairedDevice: (id: string) => void;
  onRemovePairedDevice: (id: string) => void;
}) {
  const [confirmUnpairId, setConfirmUnpairId] = useState<string | null>(null);

  return (
    <div className="space-y-5">
      {/* Live connection banner */}
      <div className="rounded-[24px] bg-md-container p-4 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="relative flex h-12 w-12 shrink-0 items-center justify-center">
            {scanning && (
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 2.2, ease: 'linear' }}
                className="absolute inset-0 text-md-primary/40"
              >
                <SoftCookieShape className="w-full h-full" />
              </motion.div>
            )}
            <div
              className={`relative z-10 flex h-10 w-10 items-center justify-center rounded-full ${
                state.connected
                  ? 'bg-md-primary text-md-on-primary'
                  : 'bg-md-container-highest text-md-on-surface-variant'
              }`}
            >
              <Bluetooth className="h-5 w-5" />
            </div>
          </div>

          <div className="min-w-0">
            <div className="font-display text-sm font-semibold text-md-on-surface truncate">
              {state.deviceName}
            </div>
            <div className="text-xs text-md-on-surface-variant">
              {scanning
                ? 'Searching nearby Bluetooth...'
                : state.connected
                ? `Connected · ${state.connectionMode === 'bluetooth' ? 'Web Bluetooth' : 'Preview mode'} · ${state.codec}`
                : 'Disconnected · Ready to pair'}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onToggleConnection}
          className={`h-10 shrink-0 rounded-full px-4 text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap ${
            state.connected
              ? 'bg-md-container-highest text-md-on-surface hover:bg-md-error-container hover:text-md-on-error-container'
              : 'bg-md-primary text-md-on-primary'
          }`}
        >
          {state.connected ? 'Disconnect' : 'Connect'}
        </button>
      </div>

      {/* Real Web Bluetooth trigger */}
      <button
        type="button"
        onClick={onScanBluetooth}
        disabled={scanning}
        className="w-full h-12 rounded-full bg-md-primary-container text-md-on-primary-container font-semibold text-sm flex items-center justify-center gap-2 hover:brightness-95 transition-[filter] cursor-pointer disabled:opacity-60"
      >
        <RefreshCw className={`h-4 w-4 ${scanning ? 'animate-spin' : ''}`} />
        <span>
          {scanning
            ? 'Scanning devices...'
            : btSupported
            ? 'Scan via Web Bluetooth'
            : 'Simulate pairing scan'}
        </span>
      </button>

      {!btSupported && (
        <p className="text-xs text-md-on-surface-variant leading-relaxed">
          Your current browser view doesn’t expose Web Bluetooth directly. You can explore every control using the interactive QT43 preview link.
        </p>
      )}

      {/* Dual Connect paired devices */}
      <div>
        <h3 className="font-display text-sm font-semibold text-md-on-surface mb-2.5">
          Paired devices
        </h3>
        <div className="space-y-2">
          {state.pairedDevices.map((dev) => {
            const isConfirming = confirmUnpairId === dev.id;
            return (
              <div
                key={dev.id}
                className="flex items-center justify-between gap-3 rounded-[20px] bg-md-container p-3.5"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${
                      dev.connected
                        ? 'bg-md-secondary-container text-md-on-secondary-container'
                        : 'bg-md-container-highest text-md-on-surface-variant'
                    }`}
                  >
                    <Smartphone className="h-[18px] w-[18px]" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-md-on-surface truncate">
                      {dev.name}
                    </div>
                    <div className="text-xs text-md-on-surface-variant">
                      {dev.platform} · {dev.connected ? dev.lastSeen : `Last seen ${dev.lastSeen}`}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {isConfirming ? (
                    <button
                      type="button"
                      onClick={() => {
                        onRemovePairedDevice(dev.id);
                        setConfirmUnpairId(null);
                      }}
                      className="h-9 rounded-full bg-md-error px-3 text-xs font-semibold text-md-on-error cursor-pointer whitespace-nowrap"
                    >
                      Forget
                    </button>
                  ) : (
                    <>
                      <M3Switch
                        checked={dev.connected}
                        onChange={() => onTogglePairedDevice(dev.id)}
                        springs={springs}
                        label={`Toggle connection for ${dev.name}`}
                      />
                      <button
                        type="button"
                        onClick={() => setConfirmUnpairId(dev.id)}
                        aria-label={`Remove ${dev.name}`}
                        className="flex h-9 w-9 items-center justify-center rounded-full text-md-on-surface-variant hover:bg-md-error-container hover:text-md-on-error-container transition-colors cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Quick shortcut summary */}
      <div className="rounded-[20px] bg-md-container-high/60 p-3.5 text-xs text-md-on-surface-variant">
        Hold shortcut: Left ({getTouchActionLabel(state.touchControls.left.hold)}) · Right (
        {getTouchActionLabel(state.touchControls.right.hold)})
      </div>
    </div>
  );
}

export function SettingsExportButton({ state, onNotify }: { state: CompanionState; onNotify: (m: string) => void }) {
  const handleExport = () => {
    try {
      const payload = JSON.stringify(state, null, 2);
      const blob = new Blob([payload], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `qcy-qt43-config.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      onNotify('Exported QCY QT43 settings JSON');
    } catch {
      onNotify('Could not export configuration');
    }
  };

  return (
    <button
      type="button"
      onClick={handleExport}
      className="inline-flex h-11 items-center gap-2 rounded-full bg-md-container-high px-4 text-sm font-semibold text-md-on-surface hover:bg-md-container-highest transition-colors cursor-pointer whitespace-nowrap"
    >
      <Download className="h-4 w-4" />
      <span>Export config</span>
    </button>
  );
}

export function FirmwareUpdateModal({
  open,
  onClose,
  state,
  springs,
  onApplyUpdate,
}: {
  open: boolean;
  onClose: () => void;
  state: CompanionState;
  springs: M3SpringSet;
  onApplyUpdate: () => void;
}) {
  const [progress, setProgress] = useState<number | null>(null);
  const upToDate = state.firmwareVersion === state.latestFirmware;

  const startInstall = () => {
    if (progress !== null || upToDate) return;
    setProgress(8);
    const timer = window.setInterval(() => {
      setProgress((prev) => {
        if (prev === null) return null;
        if (prev >= 100) {
          window.clearInterval(timer);
          window.setTimeout(() => {
            onApplyUpdate();
            setProgress(null);
            onClose();
          }, 350);
          return 100;
        }
        return Math.min(100, prev + 14);
      });
    }, 220);
  };

  return (
    <M3Sheet
      open={open}
      onClose={progress === null ? onClose : () => {}}
      title="Firmware update"
      subtitle={`Model ${state.modelCode}`}
      springs={springs}
    >
      <div className="space-y-5">
        <div className="rounded-[24px] bg-md-container p-5 space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-md-on-surface-variant">Installed</span>
            <span className="font-mono font-semibold tabular-nums text-md-on-surface">
              v{state.firmwareVersion}
            </span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-md-on-surface-variant">Latest available</span>
            <span className="font-mono font-semibold tabular-nums text-md-primary">
              v{state.latestFirmware}
            </span>
          </div>
        </div>

        {upToDate ? (
          <div className="flex items-center gap-3 rounded-2xl bg-md-primary-container p-4 text-sm font-medium text-md-on-primary-container">
            <Check className="h-5 w-5 shrink-0" />
            <span>Your QCY Buds QT43 firmware is up to date.</span>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="text-sm text-md-on-surface-variant leading-relaxed space-y-1">
              <p className="font-semibold text-md-on-surface">What’s included in v{state.latestFirmware}:</p>
              <p>· Improved wind-noise filtering during outdoor calls</p>
              <p>· Tighter stereo sync in 60ms low-latency game mode</p>
              <p>· Lower standby battery drain inside charging case</p>
            </div>

            {progress !== null ? (
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-mono tabular-nums text-md-on-surface-variant">
                  <span>Installing update...</span>
                  <span>{progress}%</span>
                </div>
                <div className="h-3 rounded-full bg-md-container-highest overflow-hidden">
                  <motion.div
                    className="h-full rounded-full bg-md-primary"
                    animate={{ width: `${progress}%` }}
                    transition={springs.effectsFast}
                  />
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={startInstall}
                className="w-full h-12 rounded-full bg-md-primary text-md-on-primary text-sm font-semibold cursor-pointer hover:brightness-105 transition-[filter]"
              >
                Install v{state.latestFirmware}
              </button>
            )}
          </div>
        )}

        <div className="flex justify-end">
          <button
            type="button"
            disabled={progress !== null}
            onClick={onClose}
            className="h-10 rounded-full px-5 text-sm font-semibold text-md-on-surface-variant hover:bg-md-container-high cursor-pointer disabled:opacity-40"
          >
            Close
          </button>
        </div>
      </div>
    </M3Sheet>
  );
}

export function FactoryResetSheet({
  open,
  onClose,
  onConfirm,
  springs,
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  springs: M3SpringSet;
}) {
  return (
    <M3Sheet
      open={open}
      onClose={onClose}
      title="Reset all preferences?"
      subtitle="Restores default EQ presets, touch mappings, and appearance settings."
      springs={springs}
    >
      <div className="space-y-4">
        <p className="text-sm text-md-on-surface-variant leading-relaxed">
          This clears all custom saved equalizer curves and returns QCY Buds QT43 to factory defaults in this app.
        </p>
        <div className="flex justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="h-11 rounded-full px-5 text-sm font-semibold text-md-on-surface-variant hover:bg-md-container-high cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className="inline-flex h-11 items-center gap-2 rounded-full bg-md-error px-5 text-sm font-semibold text-md-on-error cursor-pointer hover:brightness-105"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Reset app</span>
          </button>
        </div>
      </div>
    </M3Sheet>
  );
}
