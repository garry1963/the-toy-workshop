import React, { useState } from 'react';
import { HelpCircle, Music, RotateCcw, Smartphone, Sparkles, Volume2, X } from 'lucide-react';
import { AnimationSpeed, GameSettings } from '../game/types';

interface SettingsModalProps {
  settings: GameSettings;
  onUpdate: (next: GameSettings) => void;
  onResetProgress: () => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  settings,
  onUpdate,
  onResetProgress,
  onClose,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);
  const [showHelp, setShowHelp] = useState(false);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="wood-card animate-pop-in rounded-3xl p-5 sm:p-6 max-w-lg w-full max-h-[90vh] overflow-y-auto relative flex flex-col gap-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h2 className="font-display font-bold text-[#4a2c16] text-2xl">
            {showHelp ? 'How to Play' : 'Workshop Settings'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="w-9 h-9 rounded-full bg-[#ebd6b5] hover:bg-[#dfc294] text-[#4a2c16] flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {showHelp ? (
          <div className="flex flex-col gap-3 text-sm text-[#5c391d] leading-relaxed">
            <p>
              <strong>1. Find free screws:</strong> Glowing, raised screws have no overlapping wooden panels covering them. Dimmed screws are blocked until you clear the panels above.
            </p>
            <p>
              <strong>2. Match coloured cases:</strong> Every screw colour also has its own unique symbol. Unscrewed fasteners fly straight into a matching open screw case.
            </p>
            <p>
              <strong>3. Mind the storage tray:</strong> Unmatched screws wait inside the wooden tray (5 slots). Once a matching case opens, waiting screws jump in automatically!
            </p>
            <p>
              <strong>4. Special screws:</strong> Double screws (2) need two taps. Frozen screws thaw on the first tap. Mystery screws (?) reveal their colour when tapped or hinted. Locked screws unlock when their brass-rimmed key panel falls away.
            </p>
            <p>
              <strong>5. Collect every toy:</strong> Clear every wooden panel to uncover the mystery toy underneath and add it to your Workshop Collection.
            </p>
            <button
              type="button"
              onClick={() => setShowHelp(false)}
              className="wood-btn mt-2 h-11 rounded-xl bg-gradient-to-b from-[#ffd54a] to-[#ea9709] border-2 border-[#965800] text-[#4a2c16] font-display font-bold text-sm"
            >
              Back to Settings
            </button>
          </div>
        ) : (
          <>
            {/* Music */}
            <div className="flex flex-col gap-2 pb-3 border-b border-[#d7b589]">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 font-bold text-[#4a2c16] text-sm">
                  <Music className="w-4 h-4" />
                  Background Music
                </span>
                <button
                  type="button"
                  onClick={() => onUpdate({ ...settings, musicEnabled: !settings.musicEnabled })}
                  className={`h-8 px-3.5 rounded-lg text-xs font-extrabold transition-colors ${
                    settings.musicEnabled
                      ? 'bg-emerald-600 text-white'
                      : 'bg-[#d8c1a3] text-[#5c3d22]'
                  }`}
                >
                  {settings.musicEnabled ? 'On' : 'Off'}
                </button>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={settings.musicVolume}
                onChange={(e) => onUpdate({ ...settings, musicVolume: Number(e.target.value) })}
                aria-label="Music volume"
                className="w-full accent-[#b57b45]"
              />
            </div>

            {/* SFX */}
            <div className="flex flex-col gap-2 pb-3 border-b border-[#d7b589]">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 font-bold text-[#4a2c16] text-sm">
                  <Volume2 className="w-4 h-4" />
                  Sound Effects
                </span>
                <button
                  type="button"
                  onClick={() => onUpdate({ ...settings, sfxEnabled: !settings.sfxEnabled })}
                  className={`h-8 px-3.5 rounded-lg text-xs font-extrabold transition-colors ${
                    settings.sfxEnabled
                      ? 'bg-emerald-600 text-white'
                      : 'bg-[#d8c1a3] text-[#5c3d22]'
                  }`}
                >
                  {settings.sfxEnabled ? 'On' : 'Off'}
                </button>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={settings.sfxVolume}
                onChange={(e) => onUpdate({ ...settings, sfxVolume: Number(e.target.value) })}
                aria-label="Sound effects volume"
                className="w-full accent-[#b57b45]"
              />
            </div>

            {/* Haptics, Symbols & Glowing Screws */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pb-3 border-b border-[#d7b589]">
              <button
                type="button"
                onClick={() => onUpdate({ ...settings, hapticsEnabled: !settings.hapticsEnabled })}
                className="rounded-xl p-2.5 border-2 border-[#c79d6c] bg-[#fffaf0] flex items-center justify-between gap-1 text-xs font-bold text-[#4a2c16]"
              >
                <span className="flex items-center gap-1 whitespace-nowrap">
                  <Smartphone className="w-3.5 h-3.5 shrink-0" />
                  Haptics
                </span>
                <span className={settings.hapticsEnabled ? 'text-emerald-700' : 'text-[#9c7244]'}>
                  {settings.hapticsEnabled ? 'On' : 'Off'}
                </span>
              </button>
              <button
                type="button"
                onClick={() =>
                  onUpdate({ ...settings, showSymbolsOnBoard: !settings.showSymbolsOnBoard })
                }
                className="rounded-xl p-2.5 border-2 border-[#c79d6c] bg-[#fffaf0] flex items-center justify-between gap-1 text-xs font-bold text-[#4a2c16]"
              >
                <span className="whitespace-nowrap">Symbols</span>
                <span className={settings.showSymbolsOnBoard ? 'text-emerald-700' : 'text-[#9c7244]'}>
                  {settings.showSymbolsOnBoard ? 'On' : 'Off'}
                </span>
              </button>
              <button
                type="button"
                onClick={() =>
                  onUpdate({ ...settings, glowingScrews: !settings.glowingScrews })
                }
                className="col-span-2 sm:col-span-1 rounded-xl p-2.5 border-2 border-[#c79d6c] bg-[#fffaf0] flex items-center justify-between gap-1 text-xs font-bold text-[#4a2c16]"
              >
                <span className="flex items-center gap-1 whitespace-nowrap">
                  <Sparkles className="w-3.5 h-3.5 shrink-0" />
                  Glow
                </span>
                <span className={settings.glowingScrews ? 'text-emerald-700' : 'text-[#9c7244]'}>
                  {settings.glowingScrews ? 'On' : 'Off'}
                </span>
              </button>
            </div>

            {/* Animation Speed */}
            <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#d7b589]">
              <span className="text-sm font-bold text-[#4a2c16]">Animation Speed</span>
              <div className="flex items-center gap-1 p-1 rounded-xl bg-[#ebd6b5]">
                {(['slow', 'normal', 'fast'] as AnimationSpeed[]).map((spd) => (
                  <button
                    key={spd}
                    type="button"
                    onClick={() => onUpdate({ ...settings, animationSpeed: spd })}
                    className={`px-3 py-1 rounded-lg text-xs font-bold capitalize transition-colors ${
                      settings.animationSpeed === spd
                        ? 'bg-[#4a2c16] text-[#fffaf0]'
                        : 'text-[#6e4624]'
                    }`}
                  >
                    {spd}
                  </button>
                ))}
              </div>
            </div>

            {/* Help & Credits */}
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setShowHelp(true)}
                className="wood-btn h-10 px-4 rounded-xl bg-[#ebd6b5] border border-[#b8834d] text-[#4a2c16] text-xs font-bold flex items-center gap-1.5"
              >
                <HelpCircle className="w-4 h-4" />
                How to Play
              </button>
              <span className="text-[11px] font-semibold text-[#8a5d34]">
                Offline local save enabled
              </span>
            </div>

            {/* Reset Progress */}
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="h-10 rounded-xl border-2 border-red-300 text-red-700 hover:bg-red-50 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset Game Progress
              </button>
            ) : (
              <div className="rounded-xl bg-red-50 border-2 border-red-300 p-3 flex flex-col gap-2">
                <p className="text-xs font-bold text-red-800 text-center">
                  Clear all levels, coins, and unlocked toys? This cannot be undone.
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="flex-1 h-9 rounded-lg bg-white border border-red-200 text-[#4a2c16] text-xs font-bold"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmReset(false);
                      onResetProgress();
                    }}
                    className="flex-1 h-9 rounded-lg bg-red-600 text-white text-xs font-bold"
                  >
                    Yes, Reset
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
