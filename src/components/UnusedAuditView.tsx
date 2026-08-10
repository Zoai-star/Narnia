import React, { useState } from 'react';
import { WardrobeItem, UnusedItemAdvice, MannequinState, Category } from '../types';
import { getUnusedItemAdviceAI, suggestOutfitAI } from '../services/api';
import { getItemStylingTip } from '../utils/stylingEngine';
import { CalendarClock, Sparkles, Check, RefreshCw, Shirt, ArrowRight, AlertTriangle, Heart, Scissors, Package, Eye } from 'lucide-react';

interface UnusedAuditViewProps {
  wardrobe: WardrobeItem[];
  onMarkWornToday: (itemIds: string[]) => void;
  onSendToMannequin: (anchorItem: WardrobeItem) => void;
}

export const UnusedAuditView: React.FC<UnusedAuditViewProps> = ({
  wardrobe,
  onMarkWornToday,
  onSendToMannequin,
}) => {
  const [simulationDaysOffset, setSimulationDaysOffset] = useState<number>(0);
  const [adviceMap, setAdviceMap] = useState<Record<string, { stylingTip: string; actionRecommendation: string; loading?: boolean }>>({});

  // Calculate days unworn from lastWornDate + simulation offset
  const today = new Date();

  const getItemUnwornDays = (lastWornDateStr: string) => {
    const wornDate = new Date(lastWornDateStr);
    const diffTime = Math.max(0, today.getTime() - wornDate.getTime());
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    return diffDays + simulationDaysOffset;
  };

  const unusedItems = wardrobe
    .map((item) => ({
      ...item,
      daysUnworn: getItemUnwornDays(item.lastWornDate),
    }))
    .filter((item) => item.daysUnworn >= 90)
    .sort((a, b) => b.daysUnworn - a.daysUnworn);

  const recentlyWornItems = wardrobe
    .map((item) => ({
      ...item,
      daysUnworn: getItemUnwornDays(item.lastWornDate),
    }))
    .filter((item) => item.daysUnworn < 90);

  const handleGetAdvice = async (item: WardrobeItem & { daysUnworn: number }) => {
    setAdviceMap((prev) => ({
      ...prev,
      [item.id]: { stylingTip: 'Gemini AI is analyzing...', actionRecommendation: '', loading: true },
    }));

    try {
      const advice = await getUnusedItemAdviceAI(item, wardrobe);
      setAdviceMap((prev) => ({
        ...prev,
        [item.id]: { ...advice, loading: false },
      }));
    } catch (err: any) {
      setAdviceMap((prev) => ({
        ...prev,
        [item.id]: {
          stylingTip: getItemStylingTip(item),
          actionRecommendation: 'keep_style',
          loading: false,
        },
      }));
    }
  };

  const getActionBadge = (action: string) => {
    if (action === 'keep_style') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-300 border border-emerald-500/30">
          <Heart className="w-3.5 h-3.5" />
          <span>Keep & Style It</span>
        </span>
      );
    }
    if (action === 'alter_tailor') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-300 border border-amber-500/30">
          <Scissors className="w-3.5 h-3.5" />
          <span>Consider Tailoring</span>
        </span>
      );
    }
    if (action === 'donate_archive') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-purple-500/10 text-purple-300 border border-purple-500/30">
          <Package className="w-3.5 h-3.5" />
          <span>Archive or Donate</span>
        </span>
      );
    }
    return null;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header & Simulation Bar */}
      <div className="bg-gradient-to-r from-stone-900 via-stone-900 to-stone-950 border border-stone-800 rounded-2xl p-6 shadow-xl space-y-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-rose-500/20 text-rose-400 flex items-center justify-center border border-rose-500/30 shrink-0">
              <CalendarClock className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-rose-400">
                  3-Month Wardrobe Audit
                </span>
                <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-stone-800 text-stone-300">
                  {unusedItems.length} Unused in 90+ Days
                </span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-serif font-bold text-white mt-1">
                Forgotten Clothes & 90-Day Alert
              </h2>
              <p className="text-sm text-stone-400 mt-0.5">
                Every 3 months, Wardrobe Studio highlights clothes you haven't worn so you can re-style, tailor, or donate them.
              </p>
            </div>
          </div>

          {/* Simulation Time Control */}
          <div className="bg-stone-950/80 p-3.5 rounded-xl border border-stone-800/80 flex flex-col sm:flex-row items-center gap-3">
            <span className="text-xs font-medium text-stone-300 shrink-0">
              Simulate Time Jump:
            </span>
            <div className="flex items-center gap-1.5">
              {[
                { label: 'Today', days: 0 },
                { label: '+1 Month', days: 30 },
                { label: '+3 Months (Audit)', days: 90 },
                { label: '+6 Months', days: 180 },
              ].map((btn) => (
                <button
                  key={btn.days}
                  onClick={() => setSimulationDaysOffset(btn.days)}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                    simulationDaysOffset === btn.days
                      ? 'bg-amber-600 text-white shadow'
                      : 'bg-stone-900 text-stone-300 hover:bg-stone-800'
                  }`}
                >
                  {btn.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Audit Status Banner */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-stone-800">
          <div className="p-4 rounded-xl bg-stone-950/60 border border-stone-800/80">
            <p className="text-xs text-stone-400">Total Wardrobe Collection</p>
            <p className="text-2xl font-bold text-white mt-1">
              {wardrobe.length} items
            </p>
          </div>
          <div className="p-4 rounded-xl bg-stone-950/60 border border-stone-800/80">
            <p className="text-xs text-stone-400">Active Rotation (&lt;90 days)</p>
            <p className="text-2xl font-bold text-emerald-400 mt-1">
              {recentlyWornItems.length} items
            </p>
          </div>
          <div className="p-4 rounded-xl bg-rose-950/20 border border-rose-500/30">
            <p className="text-xs text-rose-300">3-Month Unused Alert (&gt;90 days)</p>
            <p className="text-2xl font-bold text-rose-400 mt-1">
              {unusedItems.length} items
            </p>
          </div>
        </div>
      </div>

      {/* UNUSED ITEMS GRID */}
      {unusedItems.length === 0 ? (
        <div className="bg-stone-900 border border-stone-800 rounded-2xl p-12 text-center space-y-3">
          <div className="w-12 h-12 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center mx-auto">
            <Check className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-semibold text-white">
            Your entire wardrobe is in active rotation!
          </h3>
          <p className="text-xs sm:text-sm text-stone-400 max-w-md mx-auto">
            No items have gone unworn for 90 days. Try selecting "+3 Months (Audit)" in the simulator above to preview the 3-month alert!
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-serif font-bold text-white flex items-center gap-2">
              <span>Items Not Worn in 3+ Months</span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 font-mono">
                {unusedItems.length} pieces
              </span>
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {unusedItems.map((item) => {
              const advice = adviceMap[item.id];
              return (
                <div
                  key={item.id}
                  className="bg-stone-900 border border-stone-800/80 rounded-2xl overflow-hidden shadow-xl hover:border-amber-500/40 transition-all flex flex-col"
                >
                  {/* Image & Unused Badge */}
                  <div className="relative h-48 w-full bg-stone-950 overflow-hidden">
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-rose-600/90 backdrop-blur-sm text-white text-[11px] font-bold shadow-md flex items-center gap-1">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      <span>{item.daysUnworn} Days Unworn</span>
                    </div>
                    <div className="absolute top-3 right-3 px-2.5 py-1 rounded-lg bg-stone-900/80 backdrop-blur-sm text-stone-200 text-[10px] font-semibold uppercase">
                      {item.category}
                    </div>
                  </div>

                  {/* Body */}
                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div>
                      <div className="flex items-center justify-between text-xs text-stone-400 mb-1">
                        <span>Last worn: {item.lastWornDate}</span>
                        <span className="capitalize text-stone-300">{item.formality}</span>
                      </div>
                      <h4 className="text-base font-bold text-white">
                        {item.name}
                      </h4>
                      <div className="flex flex-wrap gap-1 mt-2">
                        {item.tags.map((t) => (
                          <span
                            key={t}
                            className="px-2 py-0.5 rounded-md bg-stone-950 text-stone-400 text-[10px]"
                          >
                            #{t}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* AI Curator Advice Card if requested */}
                    {advice && (
                      <div className="p-3 rounded-xl bg-stone-950/80 border border-stone-800 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] uppercase font-mono tracking-wider text-amber-400 font-bold flex items-center gap-1">
                            <Sparkles className="w-3 h-3" />
                            <span>AI Stylist Advice</span>
                          </span>
                          {advice.actionRecommendation && getActionBadge(advice.actionRecommendation)}
                        </div>
                        <p className="text-xs text-stone-300 leading-relaxed">
                          {advice.stylingTip}
                        </p>
                      </div>
                    )}

                    {/* Action Buttons */}
                    <div className="space-y-2 pt-2 border-t border-stone-800/80">
                      {/* Button 1: Style Me On Mannequin */}
                      <button
                        onClick={() => onSendToMannequin(item)}
                        className="w-full py-2.5 px-3 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-stone-950 font-bold rounded-xl text-xs flex items-center justify-center gap-2 transition-all shadow"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Style Me On Mannequin</span>
                      </button>

                      <div className="grid grid-cols-2 gap-2">
                        {/* Button 2: Get AI Advice */}
                        <button
                          onClick={() => handleGetAdvice(item)}
                          disabled={advice?.loading}
                          className="py-2 px-3 bg-stone-800 hover:bg-stone-700 text-stone-200 font-semibold rounded-xl text-xs flex items-center justify-center gap-1.5 transition-all"
                        >
                          {advice?.loading ? (
                            <RefreshCw className="w-3 h-3 animate-spin" />
                          ) : (
                            <Sparkles className="w-3 h-3 text-amber-400" />
                          )}
                          <span>{advice ? 'Refresh Advice' : 'AI Advice'}</span>
                        </button>

                        {/* Button 3: Mark Worn Today */}
                        <button
                          onClick={() => {
                            onMarkWornToday([item.id]);
                            alert(`✅ "${item.name}" marked as worn today! It has been moved back into active rotation.`);
                          }}
                          className="py-2 px-3 bg-stone-800 hover:bg-emerald-600/40 text-stone-300 hover:text-emerald-200 font-semibold rounded-xl text-xs flex items-center justify-center gap-1.5 transition-all"
                        >
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                          <span>Worn Today</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
