import React, { useState } from 'react';
import { WardrobeItem, MannequinState, OutfitCombination, Category } from '../types';
import { suggestOutfitAI } from '../services/api';
import { Sparkles, Layers, RefreshCw, Check, Shirt, Award, Palette, Plus, X, ArrowRight, Eye, Trash2 } from 'lucide-react';
import { AvatarMannequin, AvatarCustomization, DEFAULT_AVATAR } from './AvatarMannequin';

interface MannequinStudioProps {
  wardrobe: WardrobeItem[];
  mannequin: MannequinState;
  onUpdateMannequin: (nextState: MannequinState) => void;
  onMarkWornToday: (itemIds: string[]) => void;
  currentOutfitInfo?: OutfitCombination;
  onSetOutfitInfo: (info?: OutfitCombination) => void;
}

export const MannequinStudio: React.FC<MannequinStudioProps> = ({
  wardrobe,
  mannequin,
  onUpdateMannequin,
  onMarkWornToday,
  currentOutfitInfo,
  onSetOutfitInfo,
}) => {
  const [loadingAI, setLoadingAI] = useState(false);
  const [targetOccasion, setTargetOccasion] = useState<string>('Casual & Refined Everyday');
  const [selectedSlotForSwap, setSelectedSlotForSwap] = useState<Category | null>(null);
  const [anchorItemId, setAnchorItemId] = useState<string | undefined>(undefined);

  const [avatar, setAvatar] = useState<AvatarCustomization>(() => {
    try {
      const saved = localStorage.getItem('cher_avatar_config');
      return saved ? JSON.parse(saved) : DEFAULT_AVATAR;
    } catch {
      return DEFAULT_AVATAR;
    }
  });

  const handleUpdateAvatar = (nextAvatar: AvatarCustomization) => {
    setAvatar(nextAvatar);
    try {
      localStorage.setItem('cher_avatar_config', JSON.stringify(nextAvatar));
    } catch (e) {
      console.error(e);
    }
  };

  const handleRemoveSlot = (category: Category) => {
    const nextState = { ...mannequin };
    if (category === 'accessory') delete nextState.accessoryId;
    if (category === 'outerwear') delete nextState.outerwearId;
    if (category === 'top') delete nextState.topId;
    if (category === 'bottom') delete nextState.bottomId;
    if (category === 'footwear') delete nextState.footwearId;
    onUpdateMannequin(nextState);
  };

  const getItemById = (id?: string) => wardrobe.find((w) => w.id === id);

  const headItem = getItemById(mannequin.accessoryId);
  const outerwearItem = getItemById(mannequin.outerwearId);
  const topItem = getItemById(mannequin.topId);
  const bottomItem = getItemById(mannequin.bottomId);
  const footwearItem = getItemById(mannequin.footwearId);

  const equippedCount = [
    mannequin.accessoryId,
    mannequin.outerwearId,
    mannequin.topId,
    mannequin.bottomId,
    mannequin.footwearId,
  ].filter(Boolean).length;

  const handleSuggestOutfit = async (anchor?: string) => {
    if (wardrobe.length === 0) {
      alert('Please add some items to your wardrobe first!');
      return;
    }
    setLoadingAI(true);
    try {
      const outfit = await suggestOutfitAI({
        wardrobe,
        anchorItemId: anchor || anchorItemId,
        occasion: targetOccasion,
        currentMannequin: mannequin,
      });

      onUpdateMannequin({
        accessoryId: outfit.items.accessoryId,
        outerwearId: outfit.items.outerwearId,
        topId: outfit.items.topId,
        bottomId: outfit.items.bottomId,
        footwearId: outfit.items.footwearId,
      });

      onSetOutfitInfo(outfit);
    } catch (err: any) {
      alert(err.message || 'AI combination suggestion failed. Try again!');
    } finally {
      setLoadingAI(false);
    }
  };

  const handleClearMannequin = () => {
    onUpdateMannequin({});
    onSetOutfitInfo(undefined);
  };

  const handleEquipItem = (item: WardrobeItem) => {
    const nextState = { ...mannequin };
    if (item.category === 'accessory') nextState.accessoryId = item.id;
    if (item.category === 'outerwear') nextState.outerwearId = item.id;
    if (item.category === 'top') nextState.topId = item.id;
    if (item.category === 'bottom') nextState.bottomId = item.id;
    if (item.category === 'footwear') nextState.footwearId = item.id;

    onUpdateMannequin(nextState);
    setSelectedSlotForSwap(null);
  };

  const handleMarkAllWorn = () => {
    const ids = [
      mannequin.accessoryId,
      mannequin.outerwearId,
      mannequin.topId,
      mannequin.bottomId,
      mannequin.footwearId,
    ].filter((id): id is string => Boolean(id));

    if (ids.length === 0) return;
    onMarkWornToday(ids);
    alert(`✅ Marked ${ids.length} items as worn today! 3-month unused timer reset.`);
  };

  const renderSlotCard = (
    title: string,
    category: Category,
    item?: WardrobeItem
  ) => {
    return (
      <div
        key={category}
        className={`relative rounded-xl border p-3.5 transition-all flex items-center gap-4 ${
          item
            ? 'bg-stone-900/90 border-stone-700 shadow-md hover:border-amber-500/50'
            : 'bg-stone-950/50 border-dashed border-stone-800 hover:border-stone-700'
        }`}
      >
        {/* Slot Image / Silhouette */}
        <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden bg-stone-950 shrink-0 border border-stone-800 flex items-center justify-center">
          {item ? (
            <img
              src={item.imageUrl}
              alt={item.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform"
            />
          ) : (
            <span className="text-[10px] font-mono text-stone-600 uppercase text-center px-1">
              Empty {title}
            </span>
          )}
        </div>

        {/* Slot Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] font-mono tracking-wider uppercase text-amber-500/90 font-semibold">
              {title}
            </span>
            {item && (
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-stone-800 text-stone-300 capitalize font-medium">
                {item.formality}
              </span>
            )}
          </div>

          <h4 className="text-sm font-semibold text-stone-100 truncate mt-0.5">
            {item ? item.name : `Select a ${title}`}
          </h4>

          {item ? (
            <div className="flex items-center gap-1.5 mt-1">
              <div className="flex items-center gap-1">
                <span className="text-[11px] text-stone-400">
                  {item.colors.join(' • ')}
                </span>
              </div>
            </div>
          ) : (
            <p className="text-xs text-stone-500 mt-0.5">
              Click to choose or let AI suggest
            </p>
          )}
        </div>

        {/* Action Button */}
        <button
          onClick={() => setSelectedSlotForSwap(category)}
          className="px-3 py-1.5 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-200 text-xs font-semibold transition-all shrink-0 flex items-center gap-1.5"
        >
          {item ? 'Swap' : 'Equip'}
        </button>
      </div>
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-6 border-b border-stone-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider bg-amber-500/20 text-amber-300 border border-amber-500/30">
              Interactive Stylist
            </span>
            <span className="text-xs text-stone-400">
              {equippedCount} / 5 items dressed on mannequin
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-serif font-bold text-white mt-1">
            Mannequin & Combination Studio
          </h2>
          <p className="text-sm text-stone-400 mt-0.5">
            Put your clothes on the mannequin to test outfits, or let Gemini craft cohesive combinations.
          </p>
        </div>

        {/* Quick controls */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleClearMannequin}
            disabled={equippedCount === 0}
            className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-stone-900 hover:bg-stone-800 text-stone-300 border border-stone-800 disabled:opacity-40 transition-all flex items-center gap-1.5"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Clear Mannequin</span>
          </button>
          <button
            onClick={handleMarkAllWorn}
            disabled={equippedCount === 0}
            className="px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-stone-800 hover:bg-stone-700 text-amber-300 border border-amber-500/30 disabled:opacity-40 transition-all flex items-center gap-1.5"
          >
            <Check className="w-4 h-4" />
            <span>Mark This Look Worn Today</span>
          </button>
        </div>
      </div>

      {/* Main Studio Grid: Left Visual Avatar Mannequin + Center Layer Breakdown + Right AI Control Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* LEFT: Interactive Visual Mannequin Avatar (5 cols) */}
        <div className="lg:col-span-5">
          <AvatarMannequin
            accessory={headItem}
            top={topItem}
            outerwear={outerwearItem}
            bottom={bottomItem}
            footwear={footwearItem}
            avatar={avatar}
            onUpdateAvatar={handleUpdateAvatar}
            onSelectSlot={(cat) => setSelectedSlotForSwap(cat)}
            onRemoveSlot={handleRemoveSlot}
          />
        </div>

        {/* CENTER/RIGHT: Layer Breakdown & AI Generator (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-stone-950/80 border border-stone-800/80 rounded-3xl p-4 sm:p-6 shadow-xl relative">
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-stone-800/80">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-stone-900 flex items-center justify-center border border-stone-800 text-amber-400 font-mono text-xs">
                  01
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-stone-200">
                    Outfit Layer Slots & Quick Swap
                  </h3>
                  <p className="text-xs text-stone-400">
                    Click Swap/Equip on any slot or click directly on Cher's mannequin
                  </p>
                </div>
              </div>
            </div>

            {/* Mannequin Layer Stack */}
            <div className="space-y-3">
              {renderSlotCard('Accessory / Eyewear', 'accessory', headItem)}
              {renderSlotCard('Outerwear / Layer', 'outerwear', outerwearItem)}
              {renderSlotCard('Top / Shirt / Knit', 'top', topItem)}
              {renderSlotCard('Bottom / Trousers', 'bottom', bottomItem)}
              {renderSlotCard('Footwear / Shoes', 'footwear', footwearItem)}
            </div>
          </div>

        {/* RIGHT/CENTER: AI Combination Architect & Outfit Rationale */}
        <div className="space-y-6">
          {/* ✨ AI Suggest Combination Box */}
          <div className="bg-gradient-to-b from-stone-900 to-stone-950 border border-amber-500/30 rounded-2xl p-6 shadow-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center">
                <Sparkles className="w-4 h-4" />
              </div>
              <h3 className="text-base font-bold text-white">
                AI Combination Generator
              </h3>
            </div>
            <p className="text-xs text-stone-300 leading-relaxed mb-4">
              Gemini evaluates colors, proportions, fabric weights, and formality balance across your wardrobe to dress the mannequin.
            </p>

            {/* Occasion Selector */}
            <div className="mb-4">
              <label className="block text-xs font-medium text-stone-300 mb-1.5">
                Target Vibe or Occasion
              </label>
              <select
                value={targetOccasion}
                onChange={(e) => setTargetOccasion(e.target.value)}
                className="w-full px-3.5 py-2 bg-stone-950 border border-stone-800 rounded-xl text-stone-100 text-xs font-medium focus:outline-none focus:border-amber-500"
              >
                <option value="Casual & Refined Everyday">Casual & Refined Everyday</option>
                <option value="Smart-Casual Office / Presentation">Smart-Casual Office / Presentation</option>
                <option value="Date Night / Cocktail Lounge">Date Night / Cocktail Lounge</option>
                <option value="Weekend Brunch & Walk">Weekend Brunch & Walk</option>
                <option value="Rainy / Transitional Autumn Day">Rainy / Transitional Weather</option>
                <option value="Formal Event / Dinner">Formal Event / Dinner</option>
              </select>
            </div>

            {/* Optional: Build around anchor item */}
            <div className="mb-5">
              <label className="block text-xs font-medium text-stone-300 mb-1.5">
                Build Around Anchor Piece (Optional)
              </label>
              <select
                value={anchorItemId || ''}
                onChange={(e) => setAnchorItemId(e.target.value || undefined)}
                className="w-full px-3.5 py-2 bg-stone-950 border border-stone-800 rounded-xl text-stone-100 text-xs focus:outline-none focus:border-amber-500"
              >
                <option value="">-- Let AI pick freely --</option>
                {wardrobe.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name} ({item.colors.join('/')})
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={() => handleSuggestOutfit()}
              disabled={loadingAI}
              className="w-full py-3.5 px-6 bg-gradient-to-r from-amber-500 via-amber-600 to-yellow-600 hover:from-amber-600 hover:to-amber-700 text-stone-950 font-bold rounded-xl shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2 text-sm disabled:opacity-50"
            >
              {loadingAI ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Styling Mannequin with Gemini...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>✨ Dress Mannequin with AI Combination</span>
                </>
              )}
            </button>
          </div>

          {/* AI Styling Rationale & Score Card (if outfit is generated or dressed) */}
          {currentOutfitInfo && (
            <div className="bg-stone-900 border border-stone-800 rounded-2xl p-6 shadow-xl space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-wider text-amber-400 font-bold">
                    AI Styled Combination
                  </span>
                  <h3 className="text-lg font-serif font-bold text-white mt-0.5">
                    {currentOutfitInfo.title}
                  </h3>
                  {currentOutfitInfo.subtitle && (
                    <p className="text-xs text-stone-400">
                      {currentOutfitInfo.subtitle}
                    </p>
                  )}
                </div>
                <div className="flex flex-col items-end shrink-0">
                  <div className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-300">
                    <Award className="w-3.5 h-3.5" />
                    <span className="text-xs font-bold font-mono">
                      {currentOutfitInfo.styleScore}/100
                    </span>
                  </div>
                </div>
              </div>

              {/* Rationale */}
              <div className="p-3.5 rounded-xl bg-stone-950 border border-stone-800/80 text-xs text-stone-300 leading-relaxed space-y-2">
                <p className="font-semibold text-amber-400 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Why This Combination Works:</span>
                </p>
                <p>{currentOutfitInfo.rationale}</p>
              </div>

              {/* Color Harmony */}
              <div className="flex items-center gap-2 text-xs text-stone-300 bg-stone-950/50 px-3 py-2 rounded-xl border border-stone-800">
                <Palette className="w-4 h-4 text-amber-400 shrink-0" />
                <span className="font-medium">Color Harmony:</span>
                <span className="text-stone-400">{currentOutfitInfo.colorHarmony}</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>

      {/* CLOSET ITEM PICKER DRAWER/MODAL FOR MANUAL EQUIPPING */}
      {selectedSlotForSwap && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-xl bg-stone-900 border border-stone-800 rounded-2xl shadow-2xl p-6 space-y-4 max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-stone-800">
              <div>
                <h3 className="text-base font-semibold text-white capitalize">
                  Select {selectedSlotForSwap} for Mannequin
                </h3>
                <p className="text-xs text-stone-400">
                  Click any item from your closet to equip it
                </p>
              </div>
              <button
                onClick={() => setSelectedSlotForSwap(null)}
                className="p-1 text-stone-400 hover:text-white rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {wardrobe
                .filter((item) => item.category === selectedSlotForSwap)
                .map((item) => (
                  <button
                    key={item.id}
                    onClick={() => handleEquipItem(item)}
                    className="flex items-center gap-3 p-3 rounded-xl border border-stone-800 hover:border-amber-500 bg-stone-950/60 hover:bg-stone-800/40 text-left transition-all group"
                  >
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      className="w-14 h-14 rounded-lg object-cover bg-stone-800 shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-stone-100 truncate group-hover:text-amber-300">
                        {item.name}
                      </p>
                      <p className="text-[10px] text-stone-400 capitalize">
                        {item.colors.join(', ')} • {item.formality}
                      </p>
                      <span className="text-[10px] text-amber-500/80 font-medium mt-1 inline-block">
                        Equip on Mannequin →
                      </span>
                    </div>
                  </button>
                ))}
            </div>

            {wardrobe.filter((i) => i.category === selectedSlotForSwap).length ===
              0 && (
              <p className="text-xs text-stone-500 text-center py-6">
                No items found in category {selectedSlotForSwap}. Try uploading an item!
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
