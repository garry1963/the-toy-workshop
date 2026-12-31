import React, { useState } from 'react';
import { ArrowLeft, Coins, Gift, Lock, X } from 'lucide-react';
import { TOY_COLLECTIONS, TOY_MAP } from '../game/toys';
import { SaveData, ToyDefinition } from '../game/types';
import { ToyArtwork } from './ToyArtwork';

const BACKDROP_SRC = '/src/assets/images/workshop_backdrop_1798735650194.jpg';

interface ToyCollectionProps {
  save: SaveData;
  onClaimCollectionBonus: (collectionId: string, bonus: number) => void;
  onBack: () => void;
}

export const ToyCollection: React.FC<ToyCollectionProps> = ({
  save,
  onClaimCollectionBonus,
  onBack,
}) => {
  const [selectedCollectionId, setSelectedCollectionId] = useState<string>(TOY_COLLECTIONS[0].id);
  const [detailToy, setDetailToy] = useState<ToyDefinition | null>(null);

  const activeCollection =
    TOY_COLLECTIONS.find((c) => c.id === selectedCollectionId) || TOY_COLLECTIONS[0];
  const unlockedInSet = activeCollection.toyIds.filter((id) =>
    save.unlockedToyIds.includes(id)
  ).length;
  const setComplete = unlockedInSet === activeCollection.toyIds.length;
  const bonusClaimed = save.claimedCollectionIds.includes(activeCollection.id);

  return (
    <div className="relative w-full h-full flex flex-col overflow-hidden bg-[#5e3a1f]">
      <img
        src={BACKDROP_SRC}
        alt="Workshop background"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover opacity-50"
      />
      <div className="absolute inset-0 bg-[#4a2c16]/48" />

      <header className="relative z-10 flex items-center justify-between gap-4 px-5 py-3.5 bg-[#4a2c16]/88 border-b-2 border-[#a87440]">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="wood-btn h-10 px-3.5 rounded-xl bg-gradient-to-b from-[#fffaf0] to-[#edd5b0] border-2 border-[#a87440] text-[#4a2c16] font-display font-bold text-sm flex items-center gap-1.5"
          >
            <ArrowLeft className="w-4 h-4" />
            Menu
          </button>
          <h1 className="font-display font-bold text-[#fffaf0] text-xl sm:text-2xl whitespace-nowrap">
            Toy Collection
          </h1>
        </div>

        <div className="flex items-center gap-4 text-sm font-bold text-[#ffe175] tabular-nums">
          <span>
            {save.unlockedToyIds.length}/24 Toys
          </span>
          <span className="flex items-center gap-1">
            <Coins className="w-4 h-4" />
            {save.coins}
          </span>
        </div>
      </header>

      <main className="relative z-10 flex-1 overflow-y-auto px-5 py-5">
        <div className="max-w-[1100px] mx-auto flex flex-col gap-5">
          {/* Collection Tabs */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {TOY_COLLECTIONS.map((col) => {
              const count = col.toyIds.filter((id) => save.unlockedToyIds.includes(id)).length;
              const isSelected = col.id === activeCollection.id;
              return (
                <button
                  key={col.id}
                  type="button"
                  onClick={() => setSelectedCollectionId(col.id)}
                  className={`wood-btn rounded-2xl p-3 text-left transition-all ${
                    isSelected ? 'ring-4 ring-amber-400' : 'opacity-90'
                  }`}
                  style={{
                    background: isSelected
                      ? 'linear-gradient(180deg, #fffaf0 0%, #f5e2c0 100%)'
                      : 'linear-gradient(180deg, #ead4b2 0%, #d8ba8f 100%)',
                    border: `2.5px solid ${col.color}`,
                  }}
                >
                  <div className="font-display font-bold text-[#4a2c16] text-sm sm:text-base leading-tight">
                    {col.name}
                  </div>
                  <div className="flex items-center justify-between mt-1.5 text-xs font-bold text-[#7d522c] tabular-nums">
                    <span>{count}/{col.toyIds.length} unlocked</span>
                    <span>+{col.completionBonus}</span>
                  </div>
                  <div className="h-2 rounded-full bg-[#4a2c16]/15 overflow-hidden mt-1.5">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${(count / col.toyIds.length) * 100}%`,
                        backgroundColor: col.color,
                      }}
                    />
                  </div>
                </button>
              );
            })}
          </div>

          {/* Active Collection Header + Claim Bonus */}
          <div className="wood-card rounded-2xl px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-display font-bold text-[#4a2c16] text-xl">
                {activeCollection.name}
              </h2>
              <p className="text-sm text-[#754d2a] mt-0.5">{activeCollection.subtitle}</p>
            </div>
            {setComplete && !bonusClaimed ? (
              <button
                type="button"
                onClick={() =>
                  onClaimCollectionBonus(activeCollection.id, activeCollection.completionBonus)
                }
                className="wood-btn h-11 px-5 rounded-xl bg-gradient-to-b from-[#ffd54a] to-[#ea9709] border-2 border-[#965800] text-[#4a2c16] font-display font-bold text-sm flex items-center gap-2 shrink-0"
              >
                <Gift className="w-4 h-4" />
                Claim +{activeCollection.completionBonus} coins
              </button>
            ) : (
              <span className="text-xs font-extrabold text-[#7d522c] tabular-nums shrink-0">
                {bonusClaimed
                  ? 'Set Bonus Claimed'
                  : `Set bonus: ${activeCollection.completionBonus} coins`}
              </span>
            )}
          </div>

          {/* 6 Toys Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {activeCollection.toyIds.map((id) => {
              const toy = TOY_MAP[id];
              const isUnlocked = save.unlockedToyIds.includes(id);

              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setDetailToy(toy)}
                  className="wood-btn wood-card rounded-2xl p-4 flex flex-col items-center gap-2.5 text-center"
                >
                  <div className="relative w-32 h-32 flex items-center justify-center">
                    <ToyArtwork toyId={toy.id} size={124} silhouette={!isUnlocked} />
                    {!isUnlocked && (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-10 h-10 rounded-full bg-[#4a2c16]/85 text-[#ffe175] flex items-center justify-center shadow">
                          <Lock className="w-5 h-5" />
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="font-display font-bold text-[#4a2c16] text-base leading-tight">
                    {isUnlocked ? toy.name : 'Mystery Toy'}
                  </div>
                  <div className="text-xs font-semibold text-[#7d522c]">
                    {isUnlocked ? `Unlocked · Level ${toy.unlockLevel}` : `Clear Level ${toy.unlockLevel}`}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </main>

      {/* Toy Detail Modal */}
      {detailToy && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setDetailToy(null)}
        >
          <div
            className="wood-card animate-pop-in rounded-3xl p-6 max-w-sm w-full flex flex-col items-center text-center gap-3 relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setDetailToy(null)}
              aria-label="Close"
              className="absolute top-3.5 right-3.5 w-9 h-9 rounded-full bg-[#ebd6b5] hover:bg-[#dec193] text-[#4a2c16] flex items-center justify-center"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="w-48 h-48 flex items-center justify-center animate-float-gentle">
              <ToyArtwork
                toyId={detailToy.id}
                size={188}
                silhouette={!save.unlockedToyIds.includes(detailToy.id)}
              />
            </div>

            <h3 className="font-display font-bold text-[#4a2c16] text-2xl">
              {save.unlockedToyIds.includes(detailToy.id) ? detailToy.name : 'Hidden Workshop Toy'}
            </h3>
            <p className="text-sm text-[#6e4624] leading-relaxed">
              {save.unlockedToyIds.includes(detailToy.id)
                ? detailToy.description
                : `Unscrew every wooden panel on Level ${detailToy.unlockLevel} to reveal and add this toy to your collection.`}
            </p>
            <button
              type="button"
              onClick={() => setDetailToy(null)}
              className="wood-btn mt-1 h-11 px-7 rounded-xl bg-gradient-to-b from-[#ffd54a] to-[#ea9709] border-2 border-[#965800] text-[#4a2c16] font-display font-bold text-sm"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
