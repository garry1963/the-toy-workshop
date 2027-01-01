import React from 'react';
import { SCREW_COLORS } from '../game/constants';
import { ScrewCase, StoredScrew } from '../game/types';
import { ScrewSymbolIcon, ScrewToken } from './ScrewSymbol';

interface CasesTopBarProps {
  cases: ScrewCase[];
  activeCaseSlots: number;
  showSymbols: boolean;
  highlighted?: boolean;
}

/**
 * Horizontal Screw Cases bar anchored at the top edge of the screen.
 * Generously sized for tablet readability without horizontal scrolling.
 */
export const CasesTopBar: React.FC<CasesTopBarProps> = ({
  cases,
  activeCaseSlots,
  showSymbols,
  highlighted = false,
}) => {
  const openBySlot = new Map<number, ScrewCase>();
  cases.forEach((c) => {
    if (c.status === 'open' && c.slotIndex >= 0) {
      openBySlot.set(c.slotIndex, c);
    }
  });

  const queuedCases = cases.filter((c) => c.status === 'queued');
  const completedCount = cases.filter((c) => c.status === 'closed').length;

  return (
    <div
      aria-label="Active screw cases"
      className={`wood-card w-full rounded-2xl px-3 sm:px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 select-none shrink-0 transition-shadow ${
        highlighted ? 'ring-4 ring-amber-400/90' : ''
      }`}
    >
      {/* Left progress badge */}
      <div className="flex flex-col leading-none shrink-0 pr-2.5 border-r border-[#d7b589]">
        <span className="font-display font-bold text-[#4a2c16] text-sm sm:text-base whitespace-nowrap">
          Cases
        </span>
        <span className="text-[11px] font-extrabold text-[#8a5d34] tabular-nums mt-0.5">
          {completedCount}/{cases.length}
        </span>
      </div>

      {/* Horizontal active screw cases row */}
      <div className="flex flex-wrap items-center justify-center gap-2 flex-1 min-w-0">
        {Array.from({ length: activeCaseSlots }).map((_, slotIdx) => {
          const sc = openBySlot.get(slotIdx);
          if (!sc) {
            return (
              <div
                key={`empty-${slotIdx}`}
                className="h-[52px] min-w-[126px] sm:min-w-[152px] rounded-xl border-2 border-dashed border-[#c79d6c]/70 bg-[#ebd6b5]/55 flex items-center justify-center text-xs font-bold text-[#9c7244] shrink-0"
              >
                Done
              </div>
            );
          }

          const meta = SCREW_COLORS[sc.color];
          return (
            <div
              key={sc.id}
              className="animate-lid-bounce relative rounded-xl px-2.5 py-1.5 flex items-center gap-2.5 min-w-[144px] sm:min-w-[176px] shrink-0"
              style={{
                background: `linear-gradient(180deg, ${meta.caseBg} 0%, #fffaf0 100%)`,
                border: `2.5px solid ${meta.rim}`,
                boxShadow:
                  'inset 0 2px 0 rgba(255,255,255,0.88), 0 3px 6px rgba(74,44,22,0.16)',
              }}
            >
              {/* Color lid strip accent */}
              <div
                className="absolute -top-[3px] left-3 right-3 h-1.5 rounded-full opacity-95"
                style={{ backgroundColor: meta.hex }}
              />

              {/* Crisp icon chip */}
              <div
                className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0 shadow-sm"
                style={{
                  backgroundColor: meta.hex,
                  border: `2px solid ${meta.dark}`,
                }}
              >
                <ScrewSymbolIcon color={sc.color} size={20} strokeWidth={2.6} />
              </div>

              {/* Label + socket row */}
              <div className="flex flex-col gap-1 min-w-0">
                <div className="flex items-baseline justify-between gap-2 leading-none">
                  <span className="text-xs font-extrabold text-[#4a2c16] truncate">
                    {meta.name}
                  </span>
                  <span className="text-[11px] font-bold text-[#7d522c] tabular-nums shrink-0">
                    {sc.filled}/{sc.capacity}
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  {Array.from({ length: sc.capacity }).map((__, i) => {
                    const isFilled = i < sc.filled;
                    return (
                      <div
                        key={i}
                        className="w-6 h-6 sm:w-[26px] sm:h-[26px] rounded-full flex items-center justify-center"
                        style={{
                          background: isFilled ? 'transparent' : 'rgba(74,44,22,0.12)',
                          boxShadow: isFilled
                            ? 'none'
                            : 'inset 0 2px 3px rgba(74,44,22,0.32)',
                          border: isFilled ? 'none' : `1.5px dashed ${meta.rim}aa`,
                        }}
                      >
                        {isFilled && (
                          <div className="animate-case-fly-in">
                            <ScrewToken
                              color={sc.color}
                              size={24}
                              showSymbol={showSymbols}
                            />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Upcoming queue icons — enlarged for instant tablet visibility */}
      <div className="flex flex-col items-end justify-center leading-none shrink-0 pl-2.5 border-l border-[#d7b589] min-w-[92px]">
        <span className="text-[11px] font-extrabold text-[#6b4322] whitespace-nowrap">
          {queuedCases.length > 0 ? 'Next' : 'Queue'}
        </span>
        <div className="flex items-center gap-1.5 mt-1">
          {queuedCases.slice(0, 4).map((q) => (
            <span
              key={q.id}
              className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg border-2 border-[#4a2c16]/80 shadow-sm flex items-center justify-center shrink-0"
              style={{
                backgroundColor: SCREW_COLORS[q.color].hex,
                boxShadow: 'inset 0 1.5px 0 rgba(255,255,255,0.45), 0 2px 3px rgba(48,24,8,0.22)',
              }}
              title={SCREW_COLORS[q.color].name}
            >
              {showSymbols && <ScrewSymbolIcon color={q.color} size={18} strokeWidth={2.5} />}
            </span>
          ))}
          {queuedCases.length > 4 && (
            <span className="text-xs font-extrabold text-[#4a2c16] tabular-nums pl-0.5">
              +{queuedCases.length - 4}
            </span>
          )}
          {queuedCases.length === 0 && (
            <span className="text-xs font-bold text-[#9c7244]">—</span>
          )}
        </div>
      </div>
    </div>
  );
};

interface StorageTrayCardProps {
  storage: StoredScrew[];
  storageCapacity: number;
  showSymbols: boolean;
  highlighted?: boolean;
}

/**
 * Horizontal wooden storage tray card placed at the top directly below the Cases card.
 */
export const StorageTrayCard: React.FC<StorageTrayCardProps> = ({
  storage,
  storageCapacity,
  showSymbols,
  highlighted = false,
}) => {
  const isTrayAlmostFull = storage.length >= storageCapacity - 1;
  const isTrayFull = storage.length >= storageCapacity;

  return (
    <div
      aria-label="Temporary storage tray"
      className={`wood-card rounded-2xl px-3 sm:px-3.5 py-1.5 flex items-center gap-2.5 shrink-0 select-none transition-all ${
        isTrayFull
          ? 'ring-4 ring-red-500/85'
          : isTrayAlmostFull
          ? 'ring-2 ring-amber-500/85'
          : ''
      } ${highlighted ? 'ring-4 ring-amber-400' : ''}`}
    >
      <div className="flex flex-col leading-none shrink-0 pr-1">
        <span className="font-display font-bold text-[#4a2c16] text-xs sm:text-sm whitespace-nowrap">
          Storage Tray
        </span>
        <span
          className={`text-[11px] font-extrabold tabular-nums mt-0.5 ${
            isTrayFull ? 'text-red-600' : isTrayAlmostFull ? 'text-amber-700' : 'text-[#8a5d34]'
          }`}
        >
          {storage.length}/{storageCapacity} slots
        </span>
      </div>

      <div
        className="rounded-xl px-2 py-1 flex items-center gap-1.5"
        style={{
          background: 'linear-gradient(180deg, #9d6839 0%, #b57c47 100%)',
          boxShadow: 'inset 0 3px 6px rgba(48,25,8,0.45)',
          border: '2px solid #75461e',
        }}
      >
        {Array.from({ length: storageCapacity }).map((_, idx) => {
          const item = storage[idx];
          return (
            <div
              key={idx}
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center relative shrink-0"
              style={{
                background: 'radial-gradient(circle at 50% 60%, #5b371b 0%, #3d220e 100%)',
                boxShadow:
                  'inset 0 2px 4px rgba(0,0,0,0.58), 0 1px 0 rgba(255,220,175,0.35)',
              }}
            >
              {item && (
                <div className="animate-case-fly-in">
                  <ScrewToken
                    color={item.color}
                    size={32}
                    special={item.special}
                    showSymbol={showSymbols}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {isTrayFull && (
        <span className="text-[11px] font-extrabold text-red-700 whitespace-nowrap">
          Full!
        </span>
      )}
    </div>
  );
};
