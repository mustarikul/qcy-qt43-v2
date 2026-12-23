import React from 'react';
import { motion } from 'framer-motion';
import {
  Bluetooth,
  BluetoothOff,
  Headphones,
  Moon,
  Settings,
  SlidersHorizontal,
  Sun,
  Touchpad,
} from 'lucide-react';
import type { NavTab } from '../types';
import type { M3SpringSet } from '../lib/motion';

const NAV_ITEMS: Array<{
  id: NavTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'device', label: 'Device', icon: Headphones },
  { id: 'sound', label: 'Sound', icon: SlidersHorizontal },
  { id: 'controls', label: 'Controls', icon: Touchpad },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function NavigationRail({
  activeTab,
  onSelectTab,
  deviceName,
  connected,
  isDark,
  onToggleTheme,
  onOpenConnect,
  springs,
}: {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  deviceName: string;
  connected: boolean;
  isDark: boolean;
  onToggleTheme: () => void;
  onOpenConnect: () => void;
  springs: M3SpringSet;
}) {
  return (
    <aside className="hidden lg:flex fixed inset-y-0 left-0 z-30 w-[96px] flex-col items-center justify-between py-6 bg-md-container-low border-r border-md-outline-variant/40">
      {/* Top emblem */}
      <button
        type="button"
        onClick={() => onSelectTab('device')}
        className="group flex h-14 w-14 items-center justify-center rounded-[18px] bg-md-primary-container text-md-on-primary-container transition-transform active:scale-92 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-md-primary"
        aria-label={deviceName}
      >
        <Headphones className="h-6 w-6 transition-transform duration-200 group-hover:scale-105" />
      </button>

      {/* Center Destinations */}
      <nav aria-label="Primary navigation" className="flex flex-col items-center gap-3 w-full px-2">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className="group relative flex w-full flex-col items-center gap-1.5 py-1.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-md-primary rounded-2xl cursor-pointer"
              aria-current={active ? 'page' : undefined}
            >
              <div className="relative flex h-8 w-14 items-center justify-center">
                {active && (
                  <motion.div
                    layoutId="rail-active-pill"
                    transition={springs.spatialDefault}
                    className="absolute inset-0 rounded-full bg-md-secondary-container"
                  />
                )}
                <Icon
                  className={`relative z-10 h-5 w-5 transition-colors ${
                    active
                      ? 'text-md-on-secondary-container stroke-[2.3]'
                      : 'text-md-on-surface-variant group-hover:text-md-on-surface stroke-[1.9]'
                  }`}
                />
              </div>
              <span
                className={`text-[12px] tracking-tight whitespace-nowrap ${
                  active ? 'font-semibold text-md-on-surface' : 'font-medium text-md-on-surface-variant'
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Bottom quick utility controls */}
      <div className="flex flex-col items-center gap-2.5">
        <button
          type="button"
          onClick={onOpenConnect}
          title={connected ? 'Manage Bluetooth connection' : 'Connect earbuds'}
          aria-label={connected ? 'Manage Bluetooth connection' : 'Connect earbuds'}
          className={`flex h-11 w-11 items-center justify-center rounded-2xl transition-colors cursor-pointer active:scale-95 ${
            connected
              ? 'bg-md-primary-container text-md-on-primary-container'
              : 'bg-md-container-high text-md-on-surface-variant hover:text-md-on-surface'
          }`}
        >
          {connected ? <Bluetooth className="h-5 w-5" /> : <BluetoothOff className="h-5 w-5" />}
        </button>

        <button
          type="button"
          onClick={onToggleTheme}
          title={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
          aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
          className="flex h-11 w-11 items-center justify-center rounded-2xl bg-md-container text-md-on-surface-variant hover:bg-md-container-high hover:text-md-on-surface transition-colors cursor-pointer active:scale-95"
        >
          {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
        </button>
      </div>
    </aside>
  );
}

export function MobileBottomBar({
  activeTab,
  onSelectTab,
  springs,
}: {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  springs: M3SpringSet;
}) {
  return (
    <nav
      aria-label="Primary navigation"
      className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-md-container/95 backdrop-blur-lg border-t border-md-outline-variant/40 pb-safe"
    >
      <div className="grid grid-cols-4 h-[64px] items-center max-w-lg mx-auto px-2">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className="flex flex-col items-center justify-center gap-1 min-h-[48px] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-md-primary rounded-xl"
              aria-current={active ? 'page' : undefined}
            >
              <div className="relative flex h-[30px] w-[58px] items-center justify-center">
                {active && (
                  <motion.div
                    layoutId="mobile-active-pill"
                    transition={springs.spatialDefault}
                    className="absolute inset-0 rounded-full bg-md-secondary-container"
                  />
                )}
                <Icon
                  className={`relative z-10 h-[21px] w-[21px] transition-colors ${
                    active
                      ? 'text-md-on-secondary-container stroke-[2.3]'
                      : 'text-md-on-surface-variant stroke-[1.85]'
                  }`}
                />
              </div>
              <span
                className={`text-[11px] leading-none whitespace-nowrap ${
                  active ? 'font-semibold text-md-on-surface' : 'font-medium text-md-on-surface-variant'
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
