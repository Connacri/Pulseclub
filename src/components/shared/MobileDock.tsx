import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus } from 'lucide-react';

export interface MobileDockItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badgeCount?: number;
}

export interface MobileDockTheme {
  barBg: string;
  borderColor: string;
  activeBg: string;
  activeText: string;
  inactiveText: string;
  circleOnlyActive?: boolean;
}

interface MobileDockProps {
  items: MobileDockItem[];
  activeId: string;
  onSelect: (id: string) => void;
  ariaLabel: string;
  onCenterAction?: () => void;
  centerActionLabel?: string;
  centerActionIcon?: React.ComponentType<{ className?: string }>;
  customTheme?: MobileDockTheme;
}

/**
 * Floating pill mobile bottom dock inspired by Reference Image 5 (Iconly Shopping Nav):
 * - Sleek frosted white/dark glass pill container where the active tab expands into a soft capsule
 *   with icon + crisp label, and inactive tabs stay minimal icons.
 * - Optional customTheme switches cleanly into the Athlete Obsidian Pro circular-accent dock.
 * - Preserves >= 44px touch targets, safe-area inset, and full RTL support.
 */
export function MobileDock({
  items,
  activeId,
  onSelect,
  ariaLabel,
  onCenterAction,
  centerActionLabel = 'Action rapide',
  centerActionIcon,
  customTheme,
}: MobileDockProps) {
  const [pulseKey, setPulseKey] = useState(0);
  const totalBadges = items.reduce((sum, it) => sum + (it.badgeCount || 0), 0);
  const ActionIcon = centerActionIcon || Plus;
  const isPlusIcon = ActionIcon === Plus;

  return (
    <nav
      aria-label={ariaLabel}
      className="md:hidden fixed inset-x-0 bottom-0 z-30 px-[max(0.75rem,env(safe-area-inset-left))] pt-2 pb-[max(0.65rem,env(safe-area-inset-bottom))] pointer-events-none"
    >
      <motion.div
        initial={{ y: 28, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 380, damping: 32 }}
        className="pointer-events-auto mx-auto flex w-full max-w-md items-center justify-center gap-2.5 min-w-0"
      >
        {/* Main Floating Glass Pill Dock */}
        <div
          style={
            customTheme
              ? {
                  backgroundColor: customTheme.barBg,
                  borderColor: customTheme.borderColor,
                  borderWidth: '1px',
                  boxShadow: '0 18px 40px -12px rgba(0, 0, 0, 0.45)',
                }
              : undefined
          }
          className={`${
            customTheme ? '' : 'bento-dock-glass'
          } flex min-w-0 flex-1 items-center justify-between gap-1 rounded-full p-1.5`}
        >
          {items.map((item) => {
            const Icon = item.icon;
            const active = activeId === item.id;
            const showLabel = active && !customTheme?.circleOnlyActive;
            return (
              <motion.button
                key={item.id}
                type="button"
                layout
                whileTap={{ scale: 0.9 }}
                transition={{ type: 'spring', stiffness: 460, damping: 32 }}
                onClick={() => onSelect(item.id)}
                aria-label={item.label}
                aria-current={active ? 'page' : undefined}
                title={item.label}
                style={
                  customTheme
                    ? {
                        backgroundColor: active ? customTheme.activeBg : 'transparent',
                        color: active ? customTheme.activeText : customTheme.inactiveText,
                      }
                    : undefined
                }
                className={`relative flex min-h-[46px] items-center justify-center gap-2 rounded-full transition-colors cursor-pointer select-none ${
                  customTheme?.circleOnlyActive
                    ? active
                      ? 'h-[48px] w-[48px] shrink-0 shadow-md'
                      : 'flex-1 min-w-[44px] px-2'
                    : active
                      ? customTheme
                        ? 'px-4 shrink-0'
                        : 'px-4 bg-petrol-100/95 text-petrol-950 shrink-0'
                      : customTheme
                        ? 'flex-1 min-w-[44px] px-2'
                        : 'flex-1 min-w-[44px] px-2 text-petrol-600/70 hover:text-petrol-950'
                }`}
              >
                <span className="relative flex items-center justify-center shrink-0">
                  <Icon
                    className={`h-[20px] w-[20px] shrink-0 ${
                      active ? 'stroke-[2.3]' : 'stroke-[1.9]'
                    }`}
                  />
                  {item.badgeCount && item.badgeCount > 0 ? (
                    <span className="absolute -right-2 -top-1.5 flex h-4.5 min-w-[18px] items-center justify-center rounded-full bg-rose-600 px-1 text-[11px] font-extrabold text-white ring-2 ring-white tabular-nums">
                      {item.badgeCount > 9 ? '9+' : item.badgeCount}
                    </span>
                  ) : null}
                </span>

                {showLabel && (
                  <span className="text-xs font-extrabold whitespace-nowrap max-w-[92px] truncate">
                    {item.label}
                  </span>
                )}
              </motion.button>
            );
          })}
        </div>

        {/* Detached Circular Floating Action Button */}
        {onCenterAction && (
          <div className="relative flex shrink-0 items-center justify-center">
            <motion.span
              key={pulseKey}
              initial={{ scale: 0.9, opacity: 0.45 }}
              animate={{ scale: 1.4, opacity: 0 }}
              transition={{ duration: 0.85, ease: 'easeOut' }}
              style={customTheme ? { backgroundColor: customTheme.activeBg, opacity: 0.35 } : undefined}
              className={`pointer-events-none absolute inset-0 rounded-full ${
                customTheme ? '' : 'bg-apricot-500/45'
              }`}
            />
            <motion.button
              type="button"
              whileHover={{ scale: 1.05 }}
              whileTap={isPlusIcon ? { scale: 0.88, rotate: 90 } : { scale: 0.88 }}
              transition={{ type: 'spring', stiffness: 460, damping: 24 }}
              onClick={() => {
                setPulseKey((k) => k + 1);
                onCenterAction();
              }}
              aria-label={centerActionLabel}
              title={centerActionLabel}
              style={
                customTheme
                  ? {
                      backgroundColor: customTheme.barBg,
                      borderColor: customTheme.borderColor,
                      borderWidth: '1px',
                    }
                  : undefined
              }
              className={`${
                customTheme ? '' : 'bento-dock-glass'
              } relative flex h-[58px] w-[58px] items-center justify-center rounded-full text-petrol-950 cursor-pointer`}
            >
              <span
                style={
                  customTheme
                    ? {
                        backgroundColor: customTheme.activeBg,
                        color: customTheme.activeText,
                      }
                    : undefined
                }
                className={`flex h-11 w-11 items-center justify-center rounded-full shadow-sm ${
                  customTheme ? '' : 'bg-gradient-to-br from-[#FA9D52] to-[#E56F14] text-petrol-950'
                }`}
              >
                <ActionIcon className="h-5 w-5 stroke-[2.3]" />
              </span>
              {totalBadges > 0 && (
                <span className="absolute right-0.5 top-0.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-petrol-950 px-1 text-[11px] font-extrabold text-white ring-2 ring-white tabular-nums">
                  {totalBadges > 9 ? '9+' : totalBadges}
                </span>
              )}
            </motion.button>
          </div>
        )}
      </motion.div>
    </nav>
  );
}
