import React, { useState } from 'react';
import { WardrobeItem, OutfitCombination } from '../types';
import { decideCombinationsAI } from '../services/api';
import { Sparkles, Compass, Award, Palette, ArrowRight, Check, RefreshCw, Shirt, Briefcase, Coffee, Moon, CloudRain, ShieldCheck } from 'lucide-react';

interface DecideCombinationsViewProps {
  wardrobe: WardrobeItem[];
  onSelectCombinationForMannequin: (outfit: OutfitCombination) => void;
}

const PRESET_OCCASIONS = [
  {
    label: 'Smart-Casual Office / Presentation',
    icon: <Briefcase className="w-4 h-4 text-amber-400" />,
    desc: 'Polished, professional, and confident without being stuffy.',
  },
  {
    label: 'Weekend Brunch & Walk',
    icon: <Coffee className="w-4 h-4 text-emerald-400" />,
    desc: 'Effortless, comfortable layering for daytime relaxation.',
  },
  {
    label: 'Date Night / Evening Cocktail',
    icon: <Moon className="w-4 h-4 text-purple-400" />,
    desc: 'Sleek silhouettes, rich textures, and subtle sophistication.',
  },
  {
    label: 'Transitional / Rainy Weather',
    icon: <CloudRain className="w-4 h-4 text-blue-400" />,
    desc: 'Functional outerwear and knitwear that still looks sharp.',
  },
];

export const DecideCombinationsView: React.FC<DecideCombinationsViewProps> = ({
  wardrobe,
  onSelectCombinationForMannequin,
}) => {
  const [selectedOccasion, setSelectedOccasion] = useState(
    PRESET_OCCASIONS[0].label
  );
  const [customVibe, setCustomVibe] = useState('');
  const [anchorItemId, setAnchorItemId] = useState<string>('');
  const [loadingAI, setLoadingAI] = useState(false);
  const [options, setOptions] = useState<OutfitCombination[]>([]);

  const handleGenerateOptions = async (occasionArg?: string) => {
    if (wardrobe.length === 0) {
      alert('Please add clothes to your wardrobe first!');
      return;
    }
    setLoadingAI(true);
    try {
      const results = await decideCombinationsAI({
        wardrobe,
        occasion: occasionArg || selectedOccasion,
        anchorItemId: anchorItemId || undefined,
        customVibe: customVibe || undefined,
      });
      setOptions(results);
    } catch (err: any) {
      alert(err.message || 'Failed to generate combination options');
    } finally {
      setLoadingAI(false);
    }
  };

  const getItemById = (id?: string) => wardrobe.find((w) => w.id === id);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-6 border-b border-stone-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider bg-amber-500/20 text-amber-300 border border-amber-500/30">
              Decision Assistant
            </span>
            <span className="text-xs text-stone-400">
              Compare 3 distinct aesthetic options
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-serif font-bold text-white mt-1">
            Help Me Decide What to Wear
          </h2>
          <p className="text-sm text-stone-400 mt-0.5">
            Select an occasion or anchor piece, and Gemini AI will curate 3 tailored outfit options from your wardrobe.
          </p>
        </div>

        <button
          onClick={() => handleGenerateOptions()}
          disabled={loadingAI}
          className="px-6 py-3 bg-gradient-to-r from-amber-500 via-amber-600 to-yellow-600 hover:from-amber-600 hover:to-amber-700 text-stone-950 font-bold rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 text-sm disabled:opacity-50"
        >
          {loadingAI ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" />
              <span>Curating 3 Options...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              <span>✨ Generate 3 Curated Options</span>
            </>
          )}
        </button>
      </div>

      {/* Selector Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {PRESET_OCCASIONS.map((occ) => {
          const isSelected = selectedOccasion === occ.label;
          return (
            <button
              key={occ.label}
              onClick={() => {
                setSelectedOccasion(occ.label);
                handleGenerateOptions(occ.label);
              }}
              className={`p-4 rounded-2xl border text-left transition-all flex flex-col justify-between ${
                isSelected
                  ? 'bg-stone-900 border-amber-500 shadow-md ring-1 ring-amber-500/50'
                  : 'bg-stone-950/60 border-stone-800 hover:border-stone-700'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  {occ.icon}
                  {isSelected && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500 text-stone-950">
                      Active
                    </span>
                  )}
                </div>
                <h3 className="text-sm font-semibold text-white">
                  {occ.label}
                </h3>
                <p className="text-xs text-stone-400 mt-1 line-clamp-2">
                  {occ.desc}
                </p>
              </div>
              <span className="text-[11px] font-semibold text-amber-400 mt-3 flex items-center gap-1">
                <span>Select & Curate</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </button>
          );
        })}
      </div>

      {/* Advanced Filters Bar (Anchor piece & Custom Vibe) */}
      <div className="bg-stone-900 border border-stone-800 rounded-2xl p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-stone-300 mb-1">
            Build Around Anchor Piece (Optional)
          </label>
          <select
            value={anchorItemId}
            onChange={(e) => setAnchorItemId(e.target.value)}
            className="w-full px-3.5 py-2 bg-stone-950 border border-stone-800 rounded-xl text-stone-100 text-xs focus:outline-none focus:border-amber-500"
          >
            <option value="">-- Let AI choose freely from entire closet --</option>
            {wardrobe.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name} ({item.colors.join('/')})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-stone-300 mb-1">
            Custom Vibe / Weather Note (Optional)
          </label>
          <input
            type="text"
            placeholder="e.g. Needs to look sharp on Zoom but feel relaxed, 65°F"
            value={customVibe}
            onChange={(e) => setCustomVibe(e.target.value)}
            className="w-full px-3.5 py-2 bg-stone-950 border border-stone-800 rounded-xl text-stone-100 text-xs focus:outline-none focus:border-amber-500"
          />
        </div>
      </div>

      {/* RESULTS: 3 Curated Options Grid */}
      {options.length > 0 && (
        <div className="space-y-6 pt-4">
          <h3 className="text-xl font-serif font-bold text-white flex items-center gap-2">
            <span>Curated Combination Options for "{selectedOccasion}"</span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-mono">
              3 AI Options
            </span>
          </h3>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {options.map((option, idx) => {
              const optionLabel =
                idx === 0
                  ? 'Option 1: Classic & Refined'
                  : idx === 1
                  ? 'Option 2: Textured & Layered'
                  : 'Option 3: Modern & Effortless';

              const itemIds = [
                option.items.topId,
                option.items.bottomId,
                option.items.outerwearId,
                option.items.footwearId,
                option.items.accessoryId,
              ].filter((id): id is string => Boolean(id));

              return (
                <div
                  key={option.id || idx}
                  className="bg-stone-900 border border-stone-800 rounded-2xl overflow-hidden shadow-xl hover:border-amber-500/50 transition-all flex flex-col justify-between"
                >
                  {/* Top Banner */}
                  <div className="p-6 pb-4 border-b border-stone-800/80 bg-stone-950/40">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-mono uppercase tracking-wider text-amber-400 font-bold">
                        {optionLabel}
                      </span>
                      <div className="flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-300">
                        <Award className="w-3.5 h-3.5" />
                        <span className="text-xs font-bold font-mono">
                          {option.styleScore}/100
                        </span>
                      </div>
                    </div>
                    <h4 className="text-lg font-serif font-bold text-white mt-1">
                      {option.title}
                    </h4>
                    {option.subtitle && (
                      <p className="text-xs text-stone-400 mt-0.5">
                        {option.subtitle}
                      </p>
                    )}
                  </div>

                  {/* Items list */}
                  <div className="p-6 space-y-4 flex-1">
                    <div className="space-y-2">
                      <span className="text-[11px] text-stone-400 uppercase font-mono">
                        Included Pieces ({itemIds.length})
                      </span>
                      <div className="space-y-2">
                        {itemIds.map((id) => {
                          const item = getItemById(id);
                          if (!item) return null;
                          return (
                            <div
                              key={id}
                              className="flex items-center gap-3 p-2 rounded-xl bg-stone-950/80 border border-stone-800"
                            >
                              <img
                                src={item.imageUrl}
                                alt={item.name}
                                className="w-10 h-10 rounded-lg object-cover bg-stone-800 shrink-0"
                              />
                              <div className="min-w-0 flex-1">
                                <p className="text-xs font-semibold text-stone-200 truncate">
                                  {item.name}
                                </p>
                                <p className="text-[10px] text-stone-400 capitalize">
                                  {item.category} • {item.colors.join('/')}
                                </p>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Rationale */}
                    <div className="p-3.5 rounded-xl bg-stone-950 border border-stone-800/80 space-y-1">
                      <p className="text-xs font-semibold text-amber-400 flex items-center gap-1">
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Why This Combination Works</span>
                      </p>
                      <p className="text-xs text-stone-300 leading-relaxed">
                        {option.rationale}
                      </p>
                    </div>

                    {/* Color Harmony */}
                    <div className="flex items-center gap-1.5 text-[11px] text-stone-400">
                      <Palette className="w-3.5 h-3.5 text-amber-400" />
                      <span>Harmony:</span>
                      <span className="text-stone-300 font-medium">
                        {option.colorHarmony}
                      </span>
                    </div>
                  </div>

                  {/* Put on Mannequin Action */}
                  <div className="p-6 pt-0">
                    <button
                      onClick={() => onSelectCombinationForMannequin(option)}
                      className="w-full py-3 px-4 bg-amber-600 hover:bg-amber-500 text-white font-bold rounded-xl shadow-md text-xs sm:text-sm flex items-center justify-center gap-2 transition-all active:scale-95"
                    >
                      <span>Put This Look On Mannequin</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {options.length === 0 && !loadingAI && (
        <div className="bg-stone-900 border border-stone-800 rounded-2xl p-12 text-center space-y-3">
          <div className="w-12 h-12 rounded-full bg-amber-500/10 text-amber-400 flex items-center justify-center mx-auto">
            <Compass className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-semibold text-white">
            Ready to explore combinations?
          </h3>
          <p className="text-xs sm:text-sm text-stone-400 max-w-md mx-auto">
            Choose an occasion above or click Generate to get 3 tailored aesthetic options from your closet!
          </p>
        </div>
      )}
    </div>
  );
};
