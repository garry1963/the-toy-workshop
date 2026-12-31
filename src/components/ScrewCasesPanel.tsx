import React from 'react';
import { SCREW_COLORS } from '../game/constants';
import { ScrewCase, StoredScrew } from '../game/types';
import { ScrewSymbolIcon, ScrewToken } from './ScrewSymbol';

interface ScrewCasesPanelProps {
  cases: ScrewCase[];
  activeCaseSlots: number;
  storage: StoredScrew[];
  storageCapacity: number;
  showSymbols: boolean;
  highlightZone?: 'cases' | 'tray' | null;
}

export const ScrewCasesPanel: React.FC<ScrewCasesPanelProps> = ({
  cases,
  activeCaseSlots,
  storage,
  storageCapacity,
  showSymbols,
  highlightZone,
}) => {
  const openBySlot = new Map<number, ScrewCase>();
  cases.forEach((c) => {
    if (c.status === 'open' && c.slotIndex >= 0) {
      openBySlot.set(c.slotIndex, c);
    }
  });

  const queuedCount = cases.filter((c) => c.status === 'queued').length;
  const completedCount = cases.filter((c) => c.status === 'closed').length;
  const isTrayAlmostFull = storage.length >= storageCapacity - 1;
  const isTrayFull = storage.length >= storageCapacity;

  return (
    <aside
      className="flex flex-col justify-between gap-1.5 h-full w-full select-none overflow-y-auto overflow-x-hidden"
      aria-label="Screw cases and storage tray"
    >
      {/* Active Screw Cases */}
      <div
        className={`wood-card rounded-2xl p-1.5 sm:p-2 flex flex-col gap-1.5 transition-shadow ${
          highlightZone === 'cases' ? 'ring-4 ring-amber-400/90' : ''
        }`}
      >
        <div className="flex items-baseline justify-between px-0.5">
          <h2 className="font-display font-bold text-[#4a2c16] text-xs sm:text-[13px] leading-none">
            Cases
          </h2>
          <span className="text-[10px] font-bold text-[#8a5d34] tabular-nums">
            {completedCount}/{cases.length}
          </span>
        </div>

        <div className="flex flex-col gap-1.5">
          {Array.from({ length: activeCaseSlots }).map((_, slotIdx) => {
            const sc = openBySlot.get(slotIdx);
            if (!sc) {
              return (
                <div
                  key={`empty-${slotIdx}`}
                  className="h-[44px] sm:h-[48px] rounded-xl border-2 border-dashed border-[#c79d6c]/70 bg-[#ebd6b5]/55 flex items-center justify-center text-[10px] font-bold text-[#9c7244]"
                >
                  Done
                </div>
              );
            }

            const meta = SCREW_COLORS[sc.color];
            return (
              <div
                key={sc.id}
                className="animate-lid-bounce relative rounded-xl p-1.5 transition-transform"
                style={{
                  background: `linear-gradient(180deg, ${meta.caseBg} 0%, #fffaf0 100%)`,
                  border: `2px solid ${meta.rim}`,
                  boxShadow: `inset 0 2px 0 rgba(255,255,255,0.85), 0 3px 6px rgba(74,44,22,0.16)`,
                }}
              >
                {/* Hinged Case Lid Strip */}
                <div
                  className="absolute -top-1 left-2.5 right-2.5 h-1.5 rounded-full opacity-90"
                  style={{ backgroundColor: meta.hex }}
                />

                <div className="flex items-center justify-between gap-1">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <div
                      className="w-6 h-6 rounded-md flex items-center justify-center shrink-0 shadow-sm"
                      style={{
                        backgroundColor: meta.hex,
                        border: `1.5px solid ${meta.dark}`,
                      }}
                    >
                      <ScrewSymbolIcon color={sc.color} size={13} />
                    </div>
                    <div className="min-w-0 leading-tight">
                      <div className="text-[11px] font-extrabold text-[#4a2c16] truncate leading-tight">
                        {meta.name}
                      </div>
                      <div className="text-[9.5px] font-bold text-[#7d522c] tabular-nums leading-tight">
                        {sc.filled}/{sc.capacity}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Slot Sockets */}
                <div className="flex items-center gap-1 mt-1 pl-0.5">
                  {Array.from({ length: sc.capacity }).map((__, i) => {
                    const isFilled = i < sc.filled;
                    return (
                      <div
                        key={i}
                        className="w-5 h-5 sm:w-[22px] sm:h-[22px] rounded-full flex items-center justify-center transition-transform"
                        style={{
                          background: isFilled ? 'transparent' : 'rgba(74,44,22,0.12)',
                          boxShadow: isFilled ? 'none' : 'inset 0 2px 3px rgba(74,44,22,0.28)',
                          border: isFilled ? 'none' : `1.5px dashed ${meta.rim}88`,
                        }}
                      >
                        {isFilled && (
                          <div className="animate-case-fly-in">
                            <ScrewToken
                              color={sc.color}
                              size={20}
                              showSymbol={showSymbols}
                            />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {queuedCount > 0 && (
          <div className="flex items-center justify-between pt-1 border-t border-[#d7b589] text-[10px] font-bold text-[#7d522c] px-0.5">
            <span>Next</span>
            <div className="flex items-center gap-1">
              {cases
                .filter((c) => c.status === 'queued')
                .slice(0, 4)
                .map((q) => (
                  <span
                    key={q.id}
                    className="w-3 h-3 rounded-full border border-[#4a2c16]/40 shadow-sm"
                    style={{ backgroundColor: SCREW_COLORS[q.color].hex }}
                    title={SCREW_COLORS[q.color].name}
                  />
                ))}
              {queuedCount > 4 && (
                <span className="text-[9.5px] font-extrabold tabular-nums">+{queuedCount - 4}</span>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Temporary Storage Tray */}
      <div
        className={`wood-card rounded-2xl p-1.5 sm:p-2 flex flex-col gap-1.5 transition-all ${
          isTrayFull
            ? 'ring-4 ring-red-500/80'
            : isTrayAlmostFull
            ? 'ring-2 ring-amber-500/80'
            : ''
        } ${highlightZone === 'tray' ? 'ring-4 ring-amber-400' : ''}`}
      >
        <div className="flex items-baseline justify-between px-0.5">
          <h2 className="font-display font-bold text-[#4a2c16] text-xs leading-none">
            Tray
          </h2>
          <span
            className={`text-[10px] font-extrabold tabular-nums ${
              isTrayFull ? 'text-red-600' : isTrayAlmostFull ? 'text-amber-700' : 'text-[#8a5d34]'
            }`}
          >
            {storage.length}/{storageCapacity}
          </span>
        </div>

        <div
          className="rounded-xl p-1.5 grid grid-cols-3 gap-1 place-items-center"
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
                className="w-8 h-8 rounded-full flex items-center justify-center relative"
                style={{
                  background: 'radial-gradient(circle at 50% 60%, #5b371b 0%, #3d220e 100%)',
                  boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.55), 0 1px 0 rgba(255,220,175,0.35)',
                }}
              >
                {item && (
                  <div className="animate-case-fly-in">
                    <ScrewToken
                      color={item.color}
                      size={26}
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
          <p className="text-[9.5px] leading-tight text-red-700 text-center font-bold">
            Full! Undo or +1 Slot
          </p>
        )}
        {!isTrayFull && isTrayAlmostFull && (
          <p className="text-[9.5px] leading-tight text-amber-800 text-center font-semibold">
            1 slot left
          </p>
        )}
      </div>
    </aside>
  );
};
