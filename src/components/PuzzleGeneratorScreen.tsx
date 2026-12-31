import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookmarkPlus,
  CheckCircle2,
  Copy,
  Dices,
  FolderOpen,
  Play,
  ShieldAlert,
} from 'lucide-react';
import { encodePuzzleCode, generateCustomPuzzle } from '../game/LevelManager';
import { TOYS } from '../game/toys';
import {
  BankPuzzleRecord,
  Difficulty,
  GeneratorConfig,
  GeneratorDensity,
  LevelDefinition,
} from '../game/types';
import { MiniBoardPreview } from './MiniBoardPreview';

const BACKDROP_SRC = '/src/assets/images/workshop_backdrop_1798735650194.jpg';

interface PuzzleGeneratorScreenProps {
  initialConfig?: GeneratorConfig | null;
  onPlayGenerated: (level: LevelDefinition) => void;
  onSaveToBank: (record: BankPuzzleRecord) => void;
  onOpenBank: () => void;
  onBack: () => void;
}

const DEFAULT_CONFIG: GeneratorConfig = {
  title: 'Custom Toy Box',
  difficulty: 'Normal',
  colorCount: 4,
  density: 'standard',
  storageCapacity: 5,
  toyId: 'teddy-bear',
  seed: 2026,
  timeLimitSeconds: 0,
  includeDouble: true,
  includeFrozen: false,
  includeMystery: false,
  includeGolden: true,
  includeLocked: false,
  sequenceMode: false,
};

export const PuzzleGeneratorScreen: React.FC<PuzzleGeneratorScreenProps> = ({
  initialConfig,
  onPlayGenerated,
  onSaveToBank,
  onOpenBank,
  onBack,
}) => {
  const [config, setConfig] = useState<GeneratorConfig>(initialConfig || DEFAULT_CONFIG);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const generated = useMemo(() => generateCustomPuzzle(config), [config]);

  const randomizeSeed = () => {
    setConfig((prev) => ({
      ...prev,
      seed: Math.floor(1000 + Math.random() * 89999),
    }));
    setSavedNotice(null);
  };

  const handleSave = () => {
    const id = `custom-${Date.now()}`;
    const record: BankPuzzleRecord = {
      id,
      title: config.title.trim() || generated.level.title,
      source: 'custom',
      createdAt: Date.now(),
      config: { ...config, seed: generated.seedUsed },
      level: { ...generated.level, id, bankId: id, seedUsed: generated.seedUsed },
      timesCleared: 0,
    };
    onSaveToBank(record);
    setSavedNotice('Saved to Puzzle Bank!');
    window.setTimeout(() => setSavedNotice(null), 2600);
  };

  const handleCopyCode = () => {
    const code = encodePuzzleCode({ ...config, seed: generated.seedUsed });
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(code).catch(() => undefined);
    }
    setSavedNotice('Share code copied!');
    window.setTimeout(() => setSavedNotice(null), 2400);
  };

  const toggleFlag = (
    key:
      | 'includeDouble'
      | 'includeFrozen'
      | 'includeMystery'
      | 'includeGolden'
      | 'includeLocked'
      | 'sequenceMode'
  ) => {
    setConfig((prev) => ({ ...prev, [key]: !prev[key] }));
    setSavedNotice(null);
  };

  return (
    <div className="relative w-full h-full flex flex-col overflow-hidden bg-[#5e3a1f]">
      <img
        src={BACKDROP_SRC}
        alt="Workshop background"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover opacity-55"
      />
      <div className="absolute inset-0 bg-[#4a2c16]/48" />

      <header className="relative z-10 flex items-center justify-between gap-3 px-4 sm:px-5 py-3 bg-[#4a2c16]/90 border-b-2 border-[#a87440]">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="wood-btn h-10 px-3.5 rounded-xl bg-gradient-to-b from-[#fffaf0] to-[#edd5b0] border-2 border-[#a87440] text-[#4a2c16] font-display font-bold text-sm flex items-center gap-1.5 whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" />
            Menu
          </button>
          <h1 className="font-display font-bold text-[#fffaf0] text-lg sm:text-2xl whitespace-nowrap">
            Puzzle Generator
          </h1>
        </div>

        <button
          type="button"
          onClick={onOpenBank}
          className="wood-btn h-10 px-3.5 rounded-xl bg-gradient-to-b from-[#fffaf0] to-[#edd5b0] border-2 border-[#a87440] text-[#4a2c16] font-display font-bold text-xs sm:text-sm flex items-center gap-1.5 whitespace-nowrap"
        >
          <FolderOpen className="w-4 h-4" />
          Puzzle Bank
        </button>
      </header>

      <main className="relative z-10 flex-1 overflow-y-auto px-4 sm:px-6 py-5">
        <div className="max-w-[1100px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Controls Panel */}
          <div className="lg:col-span-6 wood-card rounded-3xl p-5 flex flex-col gap-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <label className="sm:col-span-2 flex flex-col gap-1">
                <span className="text-xs font-extrabold text-[#5c391d]">Puzzle Title</span>
                <input
                  type="text"
                  maxLength={36}
                  value={config.title}
                  onChange={(e) => setConfig((p) => ({ ...p, title: e.target.value }))}
                  placeholder="My Workshop Board"
                  className="h-10 px-3 rounded-xl bg-[#fffaf0] border-2 border-[#c79d6c] text-sm font-bold text-[#4a2c16] focus:outline-none focus:border-amber-500"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-xs font-extrabold text-[#5c391d]">Seed</span>
                <div className="flex gap-1.5">
                  <input
                    type="number"
                    value={config.seed}
                    onChange={(e) =>
                      setConfig((p) => ({
                        ...p,
                        seed: Math.max(1, Math.abs(Math.floor(Number(e.target.value) || 1))),
                      }))
                    }
                    className="w-full h-10 px-2.5 rounded-xl bg-[#fffaf0] border-2 border-[#c79d6c] text-sm font-bold text-[#4a2c16] tabular-nums focus:outline-none focus:border-amber-500"
                  />
                  <button
                    type="button"
                    onClick={randomizeSeed}
                    aria-label="Randomize seed"
                    className="wood-btn w-10 h-10 rounded-xl bg-[#ffd54a] border-2 border-[#a86900] text-[#4a2c16] flex items-center justify-center shrink-0"
                  >
                    <Dices className="w-4 h-4" />
                  </button>
                </div>
              </label>
            </div>

            {/* Difficulty */}
            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-extrabold text-[#5c391d]">Difficulty</span>
              <div className="grid grid-cols-4 gap-1.5 p-1 rounded-xl bg-[#ebd6b5]">
                {(['Easy', 'Normal', 'Hard', 'Super Hard'] as Difficulty[]).map((diff) => (
                  <button
                    key={diff}
                    type="button"
                    onClick={() => setConfig((p) => ({ ...p, difficulty: diff }))}
                    className={`h-9 rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${
                      config.difficulty === diff
                        ? 'bg-[#4a2c16] text-[#fffaf0]'
                        : 'text-[#6e4624] hover:text-[#4a2c16]'
                    }`}
                  >
                    {diff}
                  </button>
                ))}
              </div>
            </div>

            {/* Sliders / Steppers */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="flex flex-col gap-1">
                <div className="flex justify-between text-xs font-extrabold text-[#5c391d] tabular-nums">
                  <span>Screw Colours</span>
                  <span>{config.colorCount}</span>
                </div>
                <input
                  type="range"
                  min={2}
                  max={8}
                  value={config.colorCount}
                  onChange={(e) =>
                    setConfig((p) => ({ ...p, colorCount: Number(e.target.value) }))
                  }
                  className="accent-[#b57b45]"
                />
              </label>

              <label className="flex flex-col gap-1">
                <div className="flex justify-between text-xs font-extrabold text-[#5c391d] tabular-nums">
                  <span>Storage Tray Slots</span>
                  <span>{config.storageCapacity}</span>
                </div>
                <input
                  type="range"
                  min={3}
                  max={6}
                  value={config.storageCapacity}
                  onChange={(e) =>
                    setConfig((p) => ({ ...p, storageCapacity: Number(e.target.value) }))
                  }
                  className="accent-[#b57b45]"
                />
              </label>
            </div>

            {/* Layer Density & Timed Limit */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="flex flex-col gap-1">
                <span className="text-xs font-extrabold text-[#5c391d]">Layer Density</span>
                <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#ebd6b5]">
                  {(['light', 'standard', 'dense'] as GeneratorDensity[]).map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setConfig((p) => ({ ...p, density: d }))}
                      className={`h-8 rounded-lg text-xs font-bold capitalize ${
                        config.density === d ? 'bg-[#4a2c16] text-white' : 'text-[#6e4624]'
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>

              <label className="flex flex-col gap-1">
                <span className="text-xs font-extrabold text-[#5c391d]">Time Limit</span>
                <select
                  value={config.timeLimitSeconds}
                  onChange={(e) =>
                    setConfig((p) => ({ ...p, timeLimitSeconds: Number(e.target.value) }))
                  }
                  className="h-10 px-3 rounded-xl bg-[#fffaf0] border-2 border-[#c79d6c] text-xs font-bold text-[#4a2c16]"
                >
                  <option value={0}>Untimed (Relaxed)</option>
                  <option value={60}>60 seconds (Blitz)</option>
                  <option value={90}>90 seconds (Quick)</option>
                  <option value={120}>120 seconds (2 min)</option>
                  <option value={180}>180 seconds (3 min)</option>
                </select>
              </label>
            </div>

            {/* Hidden Mystery Toy */}
            <label className="flex flex-col gap-1">
              <span className="text-xs font-extrabold text-[#5c391d]">Hidden Mystery Toy</span>
              <select
                value={config.toyId}
                onChange={(e) => setConfig((p) => ({ ...p, toyId: e.target.value }))}
                className="h-10 px-3 rounded-xl bg-[#fffaf0] border-2 border-[#c79d6c] text-sm font-bold text-[#4a2c16]"
              >
                {TOYS.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </label>

            {/* Special Screws */}
            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-extrabold text-[#5c391d]">Special Screws</span>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {(
                  [
                    ['includeDouble', 'Double (2x)'],
                    ['includeFrozen', 'Frozen Ice'],
                    ['includeMystery', 'Mystery (?)'],
                    ['includeGolden', 'Golden Bonus'],
                    ['includeLocked', 'Locked Key'],
                    ['sequenceMode', '1-2-3 Order'],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => toggleFlag(key)}
                    className={`h-9 px-2.5 rounded-xl border-2 text-xs font-bold transition-colors ${
                      config[key]
                        ? 'bg-amber-200 border-amber-600 text-[#4a2c16]'
                        : 'bg-[#fffaf0] border-[#d3b086] text-[#7d522c]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Live Preview & Actions */}
          <div className="lg:col-span-6 wood-card rounded-3xl p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display font-bold text-[#4a2c16] text-xl truncate">
                {generated.level.title}
              </h2>
              {generated.validation.solvable ? (
                <span className="flex items-center gap-1 text-xs font-extrabold text-emerald-700 shrink-0">
                  <CheckCircle2 className="w-4 h-4" />
                  Solvable
                </span>
              ) : (
                <span className="flex items-center gap-1 text-xs font-extrabold text-rose-700 shrink-0">
                  <ShieldAlert className="w-4 h-4" />
                  Check Seed
                </span>
              )}
            </div>

            <MiniBoardPreview level={generated.level} />

            <div className="text-xs font-bold text-[#7d522c] tabular-nums flex flex-wrap justify-between gap-2 px-1">
              <span>{generated.level.panels.length} panels · {generated.level.screws.length} screws · {generated.level.caseOrder.length} cases</span>
              <span>Reward: {generated.level.rewardCoins} coins</span>
            </div>

            {savedNotice && (
              <div className="rounded-xl bg-emerald-100 border border-emerald-400 text-emerald-800 text-xs font-extrabold px-3 py-2 text-center">
                {savedNotice}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => onPlayGenerated(generated.level)}
                className="wood-btn h-12 rounded-xl bg-gradient-to-b from-[#ffd54a] to-[#ea9709] border-2 border-[#965800] text-[#4a2c16] font-display font-bold text-base flex items-center justify-center gap-2"
              >
                <Play className="w-4 h-4 fill-[#4a2c16]" />
                Play Now
              </button>

              <button
                type="button"
                onClick={handleSave}
                className="wood-btn h-12 rounded-xl bg-gradient-to-b from-[#59d193] to-[#27a866] border-2 border-[#146e40] text-white font-display font-bold text-base flex items-center justify-center gap-2"
              >
                <BookmarkPlus className="w-4 h-4" />
                Save to Bank
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={randomizeSeed}
                className="wood-btn h-10 rounded-xl bg-[#ebd6b5] border border-[#b8834d] text-[#4a2c16] text-xs font-bold flex items-center justify-center gap-1.5"
              >
                <Dices className="w-4 h-4" />
                New Layout
              </button>
              <button
                type="button"
                onClick={handleCopyCode}
                className="wood-btn h-10 rounded-xl bg-[#ebd6b5] border border-[#b8834d] text-[#4a2c16] text-xs font-bold flex items-center justify-center gap-1.5"
              >
                <Copy className="w-4 h-4" />
                Copy Share Code
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
