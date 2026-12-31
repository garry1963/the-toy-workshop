import React, { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  Play,
  Plus,
  Search,
  Sliders,
  Trash2,
} from 'lucide-react';
import { decodePuzzleCode, encodePuzzleCode, generateCustomPuzzle } from '../game/LevelManager';
import { TOY_MAP } from '../game/toys';
import { BankPuzzleRecord, GeneratorConfig, SaveData } from '../game/types';
import { MiniBoardPreview } from './MiniBoardPreview';

const BACKDROP_SRC = '/src/assets/images/workshop_backdrop_1798735650194.jpg';

interface PuzzleBankScreenProps {
  save: SaveData;
  onPlayBankPuzzle: (record: BankPuzzleRecord) => void;
  onOpenGenerator: (config?: GeneratorConfig | null) => void;
  onImportPuzzle: (record: BankPuzzleRecord) => void;
  onDeletePuzzle: (id: string) => void;
  onBack: () => void;
}

type BankFilter = 'all' | 'custom' | 'starter' | 'timed' | 'cleared';

export const PuzzleBankScreen: React.FC<PuzzleBankScreenProps> = ({
  save,
  onPlayBankPuzzle,
  onOpenGenerator,
  onImportPuzzle,
  onDeletePuzzle,
  onBack,
}) => {
  const [filter, setFilter] = useState<BankFilter>('all');
  const [query, setQuery] = useState('');
  const [importOpen, setImportOpen] = useState(false);
  const [importText, setImportText] = useState('');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const visible = save.puzzleBank.filter((item) => {
    if (filter === 'custom' && item.source !== 'custom' && item.source !== 'imported') return false;
    if (filter === 'starter' && item.source !== 'starter') return false;
    if (filter === 'timed' && !item.level.timeLimitSeconds) return false;
    if (filter === 'cleared' && !save.bankClearedIds.includes(item.id)) return false;

    if (query.trim()) {
      const q = query.trim().toLowerCase();
      const toyName = (TOY_MAP[item.level.toyId]?.name || '').toLowerCase();
      return (
        item.title.toLowerCase().includes(q) ||
        toyName.includes(q) ||
        item.level.difficulty.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleCopy = (record: BankPuzzleRecord) => {
    if (!record.config) return;
    const code = encodePuzzleCode(record.config);
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(code).catch(() => undefined);
    }
    setStatusMsg(`Copied share code for "${record.title}".`);
    window.setTimeout(() => setStatusMsg(null), 2500);
  };

  const handleImportSubmit = () => {
    const cfg = decodePuzzleCode(importText);
    if (!cfg) {
      setStatusMsg('That code could not be decoded. Please check it and try again.');
      return;
    }
    const { level, seedUsed } = generateCustomPuzzle(cfg);
    const id = `imported-${Date.now()}`;
    onImportPuzzle({
      id,
      title: cfg.title || level.title,
      source: 'imported',
      createdAt: Date.now(),
      config: { ...cfg, seed: seedUsed },
      level: { ...level, id, bankId: id, seedUsed },
      timesCleared: 0,
    });
    setImportText('');
    setImportOpen(false);
    setStatusMsg(`Imported "${cfg.title}" into your Puzzle Bank!`);
    window.setTimeout(() => setStatusMsg(null), 2800);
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
            Puzzle Bank
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setImportOpen((o) => !o)}
            className="wood-btn h-10 px-3 rounded-xl bg-[#ebd6b5] border-2 border-[#a87440] text-[#4a2c16] font-display font-bold text-xs sm:text-sm flex items-center gap-1.5 whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            Import
          </button>
          <button
            type="button"
            onClick={() => onOpenGenerator(null)}
            className="wood-btn h-10 px-3.5 rounded-xl bg-gradient-to-b from-[#ffd54a] to-[#ea9709] border-2 border-[#965800] text-[#4a2c16] font-display font-bold text-xs sm:text-sm flex items-center gap-1.5 whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            New Puzzle
          </button>
        </div>
      </header>

      <main className="relative z-10 flex-1 overflow-y-auto px-4 sm:px-6 py-5">
        <div className="max-w-[1140px] mx-auto flex flex-col gap-4">
          {importOpen && (
            <div className="wood-card rounded-2xl p-4 flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center">
              <input
                type="text"
                value={importText}
                onChange={(e) => setImportText(e.target.value)}
                placeholder="Paste a TOY-... puzzle share code"
                className="flex-1 h-10 px-3 rounded-xl bg-[#fffaf0] border-2 border-[#c79d6c] text-xs font-bold text-[#4a2c16] focus:outline-none focus:border-amber-500"
              />
              <button
                type="button"
                onClick={handleImportSubmit}
                className="wood-btn h-10 px-5 rounded-xl bg-gradient-to-b from-[#59d193] to-[#27a866] border-2 border-[#146e40] text-white font-display font-bold text-sm shrink-0"
              >
                Add to Bank
              </button>
            </div>
          )}

          {statusMsg && (
            <div className="rounded-xl bg-amber-100 border-2 border-amber-500 text-[#4a2c16] text-xs font-extrabold px-4 py-2 text-center">
              {statusMsg}
            </div>
          )}

          {/* Filter & Search Strip */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-[#38200f]/80 border border-[#8f6033]">
              {(
                [
                  ['all', `All (${save.puzzleBank.length})`],
                  ['custom', 'Created'],
                  ['starter', 'Starter'],
                  ['timed', 'Timed'],
                  ['cleared', 'Cleared'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setFilter(id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-colors ${
                    filter === id ? 'bg-[#ffd54a] text-[#4a2c16]' : 'text-[#f3dec0] hover:text-white'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-[#8a5d34] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search title, toy, difficulty"
                className="w-full h-10 pl-9 pr-3 rounded-xl bg-[#fffaf0] border-2 border-[#a87440] text-xs font-bold text-[#4a2c16] focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          {/* Bank Grid */}
          {visible.length === 0 ? (
            <div className="wood-card rounded-3xl p-8 text-center flex flex-col items-center gap-3">
              <p className="font-display font-bold text-[#4a2c16] text-xl">
                No matching puzzles in your bank
              </p>
              <button
                type="button"
                onClick={() => onOpenGenerator(null)}
                className="wood-btn h-11 px-6 rounded-xl bg-gradient-to-b from-[#ffd54a] to-[#ea9709] border-2 border-[#965800] text-[#4a2c16] font-display font-bold text-sm"
              >
                Create One in Generator
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {visible.map((record) => {
                const cleared = save.bankClearedIds.includes(record.id);
                const toyName = TOY_MAP[record.level.toyId]?.name || 'Mystery Toy';

                return (
                  <div
                    key={record.id}
                    className="wood-card rounded-2xl p-3.5 flex flex-col gap-3"
                  >
                    <MiniBoardPreview level={record.level} />

                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h2 className="font-display font-bold text-[#4a2c16] text-lg leading-tight truncate">
                          {record.title}
                        </h2>
                        <div className="text-[11px] font-bold text-[#7d522c] truncate">
                          {record.level.difficulty} · {toyName} · {record.source}
                        </div>
                      </div>
                      {cleared && <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />}
                    </div>

                    <div className="flex items-center justify-between text-[11px] font-bold text-[#6e4624] tabular-nums">
                      <span>
                        {record.level.panels.length} panels · {record.level.screws.length} screws
                      </span>
                      {record.level.timeLimitSeconds ? (
                        <span className="flex items-center gap-1 text-rose-700">
                          <Clock className="w-3.5 h-3.5" />
                          {record.level.timeLimitSeconds}s
                        </span>
                      ) : (
                        <span>Untimed</span>
                      )}
                    </div>

                    {confirmDeleteId === record.id ? (
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="flex-1 h-10 rounded-xl bg-[#ebd6b5] text-[#4a2c16] text-xs font-bold"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onDeletePuzzle(record.id);
                            setConfirmDeleteId(null);
                          }}
                          className="flex-1 h-10 rounded-xl bg-red-600 text-white text-xs font-bold"
                        >
                          Confirm Delete
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onPlayBankPuzzle(record)}
                          className="wood-btn flex-1 h-10 rounded-xl bg-gradient-to-b from-[#ffd54a] to-[#ea9709] border-2 border-[#965800] text-[#4a2c16] font-display font-bold text-sm flex items-center justify-center gap-1.5"
                        >
                          <Play className="w-4 h-4 fill-[#4a2c16]" />
                          Play
                        </button>
                        {record.config && (
                          <>
                            <button
                              type="button"
                              onClick={() => onOpenGenerator(record.config)}
                              aria-label="Edit in Generator"
                              title="Tweak in Generator"
                              className="wood-btn w-10 h-10 rounded-xl bg-[#ebd6b5] border border-[#b8834d] text-[#4a2c16] flex items-center justify-center"
                            >
                              <Sliders className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleCopy(record)}
                              aria-label="Copy share code"
                              title="Copy share code"
                              className="wood-btn w-10 h-10 rounded-xl bg-[#ebd6b5] border border-[#b8834d] text-[#4a2c16] flex items-center justify-center"
                            >
                              <Copy className="w-4 h-4" />
                            </button>
                          </>
                        )}
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(record.id)}
                          aria-label="Delete puzzle"
                          title="Delete"
                          className="wood-btn w-10 h-10 rounded-xl bg-[#fde4e2] border border-[#d68c87] text-red-700 flex items-center justify-center"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};
