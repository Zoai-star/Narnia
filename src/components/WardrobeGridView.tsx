import React, { useState } from 'react';
import { WardrobeItem, Category, Season, Formality } from '../types';
import { Search, Plus, Shirt, ExternalLink, Calendar, Check, Layers, AlertTriangle, Edit3, Trash2, Download, Upload, Sparkles, Tag, Eye, Info, X, Palette, Wind, ShieldCheck, Loader2, RefreshCw } from 'lucide-react';
import { EditItemModal } from './EditItemModal';
import { extractBrandDomain, getBrandLogoUrl } from '../utils/brandLogos';
import { getItemStylingTip, getStylingVibe, getFabricAndCare, getRecommendedColorPairings } from '../utils/stylingEngine';
import { getItemStylingTipAI } from '../services/api';

interface WardrobeGridViewProps {
  wardrobe: WardrobeItem[];
  onOpenUpload: () => void;
  onEquipOnMannequin: (item: WardrobeItem) => void;
  onMarkWornToday: (itemIds: string[]) => void;
  onDeleteItem: (id: string) => void;
  onUpdateItem: (item: WardrobeItem) => void;
  onRemoveDefaults?: () => void;
  onRecoverStorage?: () => void;
  recoveryMessage?: string | null;
  onDismissRecoveryMessage?: () => void;
  onExportBackup?: () => void;
  onImportBackup?: (items: WardrobeItem[]) => void;
}

const CATEGORY_TABS: { label: string; value: Category | 'all' }[] = [
  { label: 'All Pieces', value: 'all' },
  { label: 'Tops & Knits', value: 'top' },
  { label: 'Bottoms & Trousers', value: 'bottom' },
  { label: 'Outerwear & Blazers', value: 'outerwear' },
  { label: 'Footwear & Shoes', value: 'footwear' },
  { label: 'Accessories & Eyewear', value: 'accessory' },
];

export const WardrobeGridView: React.FC<WardrobeGridViewProps> = ({
  wardrobe,
  onOpenUpload,
  onEquipOnMannequin,
  onMarkWornToday,
  onDeleteItem,
  onUpdateItem,
  onRemoveDefaults,
  onRecoverStorage,
  recoveryMessage,
  onDismissRecoveryMessage,
  onExportBackup,
  onImportBackup,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<Category | 'all'>('all');
  const [selectedSeason, setSelectedSeason] = useState<Season | 'all'>('all');
  const [editingItem, setEditingItem] = useState<WardrobeItem | null>(null);
  const [viewingDetailItem, setViewingDetailItem] = useState<WardrobeItem | null>(null);
  const [aiTipMap, setAiTipMap] = useState<Record<string, { stylingTip: string; stylingVibe?: string; fabricCare?: string; colorPairings?: string[] }>>({});
  const [aiTipLoading, setAiTipLoading] = useState<boolean>(false);

  const handleFetchAiTip = async (item: WardrobeItem) => {
    setAiTipLoading(true);
    try {
      const res = await getItemStylingTipAI(item, wardrobe);
      setAiTipMap((prev) => ({
        ...prev,
        [item.id]: res,
      }));
    } catch (err) {
      console.error('Failed to fetch AI styling tip:', err);
    } finally {
      setAiTipLoading(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !onImportBackup) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (Array.isArray(parsed) && parsed.length > 0) {
          onImportBackup(parsed);
          alert(`Successfully restored ${parsed.length} items from backup!`);
        } else {
          alert('Invalid backup file format.');
        }
      } catch (err) {
        alert('Could not parse backup JSON.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  // Filter logic
  const filtered = wardrobe.filter((item) => {
    const matchesCategory =
      selectedCategory === 'all' || item.category === selectedCategory;
    const matchesSeason =
      selectedSeason === 'all' ||
      item.seasons.includes(selectedSeason) ||
      item.seasons.includes('all-season');
    const matchesSearch =
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.colors.some((c) => c.toLowerCase().includes(searchQuery.toLowerCase())) ||
      item.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));

    return matchesCategory && matchesSeason && matchesSearch;
  });

  const getUnwornDays = (lastWorn: string) => {
    const today = new Date();
    const worn = new Date(lastWorn);
    const diff = Math.max(0, today.getTime() - worn.getTime());
    return Math.floor(diff / (1000 * 60 * 60 * 24));
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Cher's Clueless Closet Intelligence Header Bar */}
      <div className="bg-white border border-[#E6DFD5] rounded-3xl p-6 shadow-xs relative overflow-hidden">
        {/* Yellow plaid glow accent */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-amber-300/20 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-bold tracking-wider uppercase bg-amber-400 text-amber-950 border border-amber-300 shadow-2xs">
                ✨ 90s Iconic Clueless Closet
              </span>
              <span className="text-xs font-bold text-amber-800">
                {wardrobe.length} Vaulted Pieces
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#211D1A] tracking-tight">
              Cher's Digital Dressing Room & Lookbooks
            </h2>
            <p className="text-sm text-[#6E675F] max-w-2xl">
              "As if!" Welcome to the iconic Match-O-Matic closet. Complete with cloud disk vault backup so your iconic outfits never disappear.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {onRemoveDefaults && (
              <button
                onClick={onRemoveDefaults}
                className="px-3 py-2 bg-rose-50 hover:bg-rose-100 text-rose-800 font-semibold rounded-xl border border-rose-200 transition-all flex items-center gap-1.5 text-xs"
                title="Remove sample clothes so your closet contains only your uploaded pieces"
              >
                <Trash2 className="w-3.5 h-3.5 text-rose-700" />
                <span>Remove Defaults</span>
              </button>
            )}

            {onRecoverStorage && (
              <button
                onClick={onRecoverStorage}
                className="px-3 py-2 bg-[#FAF8F5] hover:bg-[#F2EBDC] text-[#211D1A] font-semibold rounded-xl border border-[#E6DFD5] transition-all flex items-center gap-1.5 text-xs"
                title="Scan all historical storage keys and restore clothes"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                <span>Scan History</span>
              </button>
            )}

            {onExportBackup && (
              <button
                onClick={onExportBackup}
                className="px-3.5 py-2 bg-[#FAF8F5] hover:bg-[#F2EBDC] text-[#211D1A] font-bold rounded-xl border border-[#E6DFD5] transition-all flex items-center gap-1.5 text-xs shadow-2xs"
                title="Save Closet Backup JSON File"
              >
                <Download className="w-3.5 h-3.5 text-amber-600" />
                <span>Save Backup File</span>
              </button>
            )}

            {onImportBackup && (
              <label className="px-3 py-2 bg-[#FAF8F5] hover:bg-[#F2EBDC] text-[#211D1A] font-semibold rounded-xl border border-[#E6DFD5] transition-all flex items-center gap-1.5 text-xs cursor-pointer">
                <Upload className="w-3.5 h-3.5 text-amber-600" />
                <span>Restore Backup</span>
                <input
                  type="file"
                  accept=".json"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            )}

            <button
              onClick={onOpenUpload}
              className="px-5 py-2.5 bg-[#8C2A3E] hover:bg-[#722132] text-white font-bold rounded-xl shadow-xs transition-all flex items-center justify-center gap-2 text-xs sm:text-sm active:scale-95 border border-[#691928]"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span>+ Add Piece to Closet</span>
            </button>
          </div>
        </div>

        {/* Narnia Closet Stats Ribbon */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6 pt-5 border-t border-[#EAE4D8]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#FAF8F5] border border-[#EAE4D8] flex items-center justify-center text-[#8C7A5B]">
              <Shirt className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wider text-[#7A736B] font-semibold">
                Total Wardrobe
              </p>
              <p className="text-sm font-bold text-[#2D2A26]">
                {wardrobe.length} Pieces Catalogued
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#FAF8F5] border border-[#EAE4D8] flex items-center justify-center text-[#8C7A5B]">
              <Palette className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wider text-[#7A736B] font-semibold">
                Palette Vibe
              </p>
              <p className="text-sm font-bold text-[#2D2A26]">
                {wardrobe.length > 0
                  ? Array.from(new Set(wardrobe.flatMap((i) => i.colors))).slice(0, 3).join(', ') || 'Custom Palette'
                  : 'Awaiting Pieces'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#FAF8F5] border border-[#EAE4D8] flex items-center justify-center text-[#8C7A5B]">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wider text-[#7A736B] font-semibold">
                Versatility Score
              </p>
              <p className="text-sm font-bold text-[#2D2A26]">
                {wardrobe.length > 0
                  ? `${Math.min(100, Math.round((new Set(wardrobe.map((i) => i.category)).size / 5) * 100))}% Capsule Ready`
                  : '0% (Add Pieces)'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#FAF8F5] border border-[#EAE4D8] flex items-center justify-center text-[#8C7A5B]">
              <Wind className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wider text-[#7A736B] font-semibold">
                Categories
              </p>
              <p className="text-sm font-bold text-[#2D2A26]">
                {wardrobe.length > 0
                  ? `${new Set(wardrobe.map((i) => i.category)).size} / 5 Covered`
                  : '0 Categories'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {recoveryMessage && (
        <div className="p-4 rounded-2xl bg-[#FAF8F5] border-2 border-[#8C7A5B] text-[#2D2A26] flex items-center justify-between gap-4 shadow-sm animate-in fade-in duration-200">
          <div className="flex items-center gap-3">
            <Sparkles className="w-5 h-5 text-[#8C7A5B] shrink-0" />
            <p className="text-sm font-semibold">{recoveryMessage}</p>
          </div>
          {onDismissRecoveryMessage && (
            <button
              onClick={onDismissRecoveryMessage}
              className="p-1.5 rounded-lg hover:bg-[#EAE4D8] text-[#594E3E] hover:text-[#2D2A26]"
              title="Dismiss notice"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="flex flex-col lg:flex-row gap-4 items-stretch lg:items-center justify-between">
        {/* Category Tabs */}
        <div className="flex overflow-x-auto gap-1.5 p-1.5 bg-[#F3EFE9] rounded-xl border border-[#E5DFD4] no-scrollbar">
          {CATEGORY_TABS.map((tab) => {
            const active = selectedCategory === tab.value;
            return (
              <button
                key={tab.value}
                onClick={() => setSelectedCategory(tab.value)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
                  active
                    ? 'bg-white text-[#2D2A26] font-semibold shadow-xs border border-[#E5DFD4]'
                    : 'text-[#6D675F] hover:text-[#2D2A26] hover:bg-white/50'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Search Input */}
        <div className="relative min-w-[260px]">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8C7A5B]" />
          <input
            type="text"
            placeholder="Search by name, color, linen, tags..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-white border border-[#EAE4D8] rounded-xl text-[#2D2A26] placeholder-[#8F877C] text-xs focus:outline-none focus:border-[#8C7A5B] focus:ring-1 focus:ring-[#8C7A5B]"
          />
        </div>
      </div>

      {/* ITEMS GRID */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-[#EAE4D8] rounded-2xl p-16 text-center space-y-4 shadow-xs">
          <div className="w-16 h-16 rounded-2xl bg-[#FAF8F5] border border-[#EAE4D8] flex items-center justify-center mx-auto text-[#8C7A5B]">
            <Shirt className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-serif font-bold text-[#2D2A26]">
            {wardrobe.length === 0
              ? 'Your Narnia closet is empty'
              : 'No wardrobe pieces match your filter'}
          </h3>
          <p className="text-xs sm:text-sm text-[#594E3E] max-w-md mx-auto">
            {wardrobe.length === 0
              ? 'Start cataloguing your clean-girl wardrobe! Upload pieces from shopping links or photos to begin.'
              : 'Try switching category tabs or clearing your search query to see your pieces.'}
          </p>
          {wardrobe.length === 0 && (
            <div className="pt-2">
              <button
                onClick={onOpenUpload}
                className="px-6 py-3 bg-[#2D2A26] hover:bg-[#403B36] text-[#FAF8F5] font-semibold rounded-xl shadow-xs transition-all inline-flex items-center gap-2 text-xs sm:text-sm"
              >
                <Plus className="w-4 h-4 stroke-[2.5]" />
                <span>+ Add Your First Piece</span>
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {filtered.map((item) => {
            const daysUnworn = getUnwornDays(item.lastWornDate);
            const isUnworn3Months = daysUnworn >= 90;
            const { fabric, care } = getFabricAndCare(item);
            const stylingVibe = getStylingVibe(item);
            const brandDomain = extractBrandDomain(item.sourceLink || item.imageUrl || item.name);

            return (
              <div
                key={item.id}
                className="bg-white border border-[#EAE4D8] rounded-2xl overflow-hidden shadow-xs hover:shadow-md hover:border-[#D1C7B7] transition-all flex flex-col group"
              >
                {/* Image */}
                <div
                  onClick={() => setViewingDetailItem(item)}
                  className="relative h-60 w-full bg-[#FAF8F5] overflow-hidden cursor-pointer flex items-center justify-center border-b border-[#EAE4D8]/60"
                >
                  {(() => {
                    const isLogo =
                      item.imageUrl.includes('logo.clearbit.com') ||
                      item.imageUrl.includes('favicons') ||
                      item.imageUrl.includes('google.com/s2');
                    return (
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        className={
                          isLogo
                            ? "w-3/4 h-3/4 object-contain transition-transform duration-500 group-hover:scale-105"
                            : "w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        }
                        onError={(e) => {
                          if (brandDomain) {
                            (e.currentTarget as HTMLImageElement).src = `https://www.google.com/s2/favicons?domain=${brandDomain}&sz=256`;
                          }
                        }}
                      />
                    );
                  })()}

                  {/* Brand Logo Badge if domain detected */}
                  {brandDomain && (
                    <div
                      className="absolute bottom-10 left-2.5 px-2 py-1 rounded-lg bg-white/95 backdrop-blur-sm border border-[#EAE4D8] shadow-xs flex items-center gap-1.5 z-10"
                      title={`Brand: ${brandDomain}`}
                    >
                      <img
                        src={`https://logo.clearbit.com/${brandDomain}`}
                        onError={(e) => {
                          // Fallback to Google favicon if clearbit logo fails
                          (e.currentTarget as HTMLImageElement).src = `https://www.google.com/s2/favicons?domain=${brandDomain}&sz=128`;
                        }}
                        alt={brandDomain}
                        className="w-4 h-4 object-contain rounded-xs"
                      />
                      <span className="text-[10px] font-bold text-[#2D2A26] capitalize">
                        {brandDomain.split('.')[0]}
                      </span>
                    </div>
                  )}

                  {/* Unused Badge if >90 days */}
                  {isUnworn3Months && (
                    <div className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md bg-[#FAF8F5]/95 backdrop-blur-sm text-[#594E3E] border border-[#EAE4D8] text-[10px] font-bold shadow-xs flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3 text-[#B45309]" />
                      <span>{daysUnworn}d Unworn</span>
                    </div>
                  )}

                  {/* Category Badge */}
                  <div className="absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded-full bg-[#FAF8F5]/90 backdrop-blur-sm text-[#2D2A26] border border-[#EAE4D8] text-[10px] font-semibold uppercase tracking-wider">
                    {item.category}
                  </div>

                  {/* Styling Vibe Hover Overlay */}
                  <div className="absolute bottom-2 left-2 right-2 px-2.5 py-1 rounded-lg bg-white/90 backdrop-blur-sm text-[#2D2A26] border border-[#EAE4D8] text-[10px] font-medium flex items-center justify-between opacity-95">
                    <span className="truncate">{fabric}</span>
                    <span className="font-semibold text-[#8C7A5B] ml-1">{stylingVibe}</span>
                  </div>

                  {/* Source link icon if present */}
                  {item.sourceLink && (
                    <a
                      href={item.sourceLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="absolute top-10 right-2.5 p-1.5 rounded-lg bg-white/90 hover:bg-white text-[#594E3E] hover:text-[#2D2A26] border border-[#EAE4D8] transition-all"
                      title="Open Original Shopping Link"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>

                {/* Details */}
                <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    <div className="flex items-center justify-between text-[11px] text-[#7A736B] mb-1">
                      <span>Worn: {item.lastWornDate}</span>
                      <span className="capitalize text-[#594E3E] font-medium">{item.formality}</span>
                    </div>

                    <h4
                      onClick={() => setViewingDetailItem(item)}
                      className="text-sm font-bold text-[#2D2A26] hover:text-[#6B5E4A] transition-colors truncate cursor-pointer"
                    >
                      {item.name}
                    </h4>

                    {/* Care Note */}
                    <p className="text-[11px] text-[#6D675F] mt-0.5 truncate">
                      {care}
                    </p>

                    <div className="flex flex-wrap gap-1 mt-2">
                      {item.colors.map((color) => (
                        <span
                          key={color}
                          className="px-2 py-0.5 rounded-md bg-[#FAF8F5] border border-[#EAE4D8] text-[#4A453E] text-[10px] font-medium"
                        >
                          {color}
                        </span>
                      ))}
                      {item.tags.slice(0, 2).map((tag) => (
                        <span
                          key={tag}
                          className="px-2 py-0.5 rounded-md bg-[#F3EFE9] text-[#6B5E4A] text-[10px]"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="space-y-2 pt-3 border-t border-[#EAE4D8]">
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => onEquipOnMannequin(item)}
                        className="py-2 px-2.5 bg-[#2D2A26] hover:bg-[#403B36] text-[#FAF8F5] font-medium rounded-xl text-xs flex items-center justify-center gap-1.5 transition-all shadow-xs"
                        title="Equip item onto Mannequin"
                      >
                        <Layers className="w-3.5 h-3.5 text-[#D8CBB5]" />
                        <span>Mannequin</span>
                      </button>

                      <button
                        onClick={() => setViewingDetailItem(item)}
                        className="py-2 px-2.5 bg-[#F3EFE9] hover:bg-[#EBE5DA] text-[#2D2A26] font-medium rounded-xl text-xs flex items-center justify-center gap-1.5 transition-all"
                        title="View styling notes & lookbook details"
                      >
                        <Eye className="w-3.5 h-3.5 text-[#8C7A5B]" />
                        <span>Styling Notes</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-3 gap-1.5">
                      <button
                        onClick={() => onMarkWornToday([item.id])}
                        className="py-1.5 px-2 bg-white hover:bg-[#FAF8F5] border border-[#EAE4D8] text-[#594E3E] hover:text-[#2D2A26] font-medium rounded-xl text-[11px] flex items-center justify-center gap-1 transition-all"
                        title="Mark item as worn today"
                      >
                        <Check className="w-3 h-3 text-[#5F8D6E]" />
                        <span>Worn</span>
                      </button>

                      <button
                        onClick={() => setEditingItem(item)}
                        className="py-1.5 px-2 bg-white hover:bg-[#FAF8F5] border border-[#EAE4D8] text-[#594E3E] hover:text-[#2D2A26] font-medium rounded-xl text-[11px] flex items-center justify-center gap-1 transition-all"
                        title="Edit Item details"
                      >
                        <Edit3 className="w-3 h-3 text-[#8C7A5B]" />
                        <span>Edit</span>
                      </button>

                      <button
                        onClick={() => {
                          if (window.confirm(`Delete "${item.name}" from your wardrobe?`)) {
                            onDeleteItem(item.id);
                          }
                        }}
                        className="py-1.5 px-2 bg-[#FDF2F2] hover:bg-[#FBE8E8] border border-[#F8D7DA] text-[#9B2C2C] font-medium rounded-xl text-[11px] flex items-center justify-center gap-1 transition-all"
                        title="Delete Item"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Interactive Narnia Lookbook Detail Modal */}
      {viewingDetailItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white border border-[#EAE4D8] rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
            <div className="p-5 border-b border-[#EAE4D8] flex items-center justify-between bg-[#FAF8F5]">
              <div className="flex items-center gap-3">
                <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-[#F3EFE9] text-[#6B5E4A] border border-[#DED6CA]">
                  Narnia Styling Card
                </span>
                <span className="text-sm font-semibold text-[#2D2A26]">
                  {viewingDetailItem.category.toUpperCase()}
                </span>
              </div>
              <button
                onClick={() => setViewingDetailItem(null)}
                className="p-2 rounded-xl text-[#7A736B] hover:text-[#2D2A26] hover:bg-[#EAE4D8]/60 transition-all"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-6 flex-1">
              <div className="flex flex-col sm:flex-row gap-6">
                <img
                  src={viewingDetailItem.imageUrl}
                  alt={viewingDetailItem.name}
                  className="w-full sm:w-48 h-64 object-cover rounded-2xl border border-[#EAE4D8] bg-[#FAF8F5] shrink-0"
                />
                <div className="space-y-4 flex-1">
                  <div>
                    <h3 className="text-2xl font-serif font-bold text-[#2D2A26]">
                      {viewingDetailItem.name}
                    </h3>
                    <p className="text-sm text-[#594E3E] mt-1 font-medium">
                      {aiTipMap[viewingDetailItem.id]?.stylingVibe || getStylingVibe(viewingDetailItem)} • {getFabricAndCare(viewingDetailItem).fabric}
                    </p>
                  </div>

                  {/* Care & Composition Guide */}
                  <div className="p-3.5 bg-[#FAF8F5] rounded-xl border border-[#EAE4D8] space-y-1.5">
                    <p className="text-xs font-bold text-[#2D2A26] uppercase tracking-wider">
                      Care & Composition Guide
                    </p>
                    <p className="text-xs text-[#594E3E]">
                      • <span className="font-semibold">Material:</span> {getFabricAndCare(viewingDetailItem).fabric}
                    </p>
                    <p className="text-xs text-[#594E3E]">
                      • <span className="font-semibold">Care Instruction:</span> {aiTipMap[viewingDetailItem.id]?.fabricCare || getFabricAndCare(viewingDetailItem).care}
                    </p>
                    <p className="text-xs text-[#594E3E]">
                      • <span className="font-semibold">Seasons:</span> {viewingDetailItem.seasons.join(', ')}
                    </p>
                  </div>

                  {/* Curated Product-Specific Outfit Suggestions */}
                  <div className="p-4 bg-[#F3EFE9] rounded-xl border border-[#E5DFD4] space-y-2.5">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-bold text-[#2D2A26] uppercase tracking-wider flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-[#8C7A5B]" />
                        <span>Product Styling Formula</span>
                      </p>
                      <button
                        onClick={() => handleFetchAiTip(viewingDetailItem)}
                        disabled={aiTipLoading}
                        className="text-[11px] font-semibold text-[#6B5E4A] hover:text-[#2D2A26] bg-[#EAE4D8]/80 hover:bg-[#E2D9C8] px-2.5 py-1 rounded-lg flex items-center gap-1 transition-all disabled:opacity-50"
                      >
                        {aiTipLoading ? (
                          <>
                            <Loader2 className="w-3 h-3 animate-spin text-[#8C7A5B]" />
                            <span>Styling...</span>
                          </>
                        ) : (
                          <>
                            <RefreshCw className="w-3 h-3 text-[#8C7A5B]" />
                            <span>✨ {aiTipMap[viewingDetailItem.id] ? 'Refresh AI Advice' : 'Ask AI Stylist'}</span>
                          </>
                        )}
                      </button>
                    </div>
                    <p className="text-xs text-[#4A453E] leading-relaxed font-normal">
                      {aiTipMap[viewingDetailItem.id]?.stylingTip || getItemStylingTip(viewingDetailItem)}
                    </p>
                  </div>

                  {/* Colors & Recommended Pairings */}
                  <div className="space-y-2">
                    <div>
                      <p className="text-xs font-semibold text-[#594E3E] mb-1.5">Garment Colors</p>
                      <div className="flex flex-wrap gap-1.5">
                        {viewingDetailItem.colors.map((color) => (
                          <span
                            key={color}
                            className="px-3 py-1 rounded-full bg-[#FAF8F5] border border-[#EAE4D8] text-[#2D2A26] text-xs font-medium"
                          >
                            {color}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-[#8C7A5B] mb-1.5 flex items-center gap-1">
                        <Palette className="w-3 h-3 text-[#8C7A5B]" />
                        <span>Recommended Pairings</span>
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {(aiTipMap[viewingDetailItem.id]?.colorPairings || getRecommendedColorPairings(viewingDetailItem)).map((pairColor) => (
                          <span
                            key={pairColor}
                            className="px-2.5 py-0.5 rounded-full bg-[#F3EFE9] border border-[#DED6CA] text-[#594E3E] text-[11px] font-medium"
                          >
                            + {pairColor}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-[#EAE4D8] bg-[#FAF8F5] flex items-center justify-end gap-3">
              <button
                onClick={() => {
                  const item = viewingDetailItem;
                  setViewingDetailItem(null);
                  if (item) onEquipOnMannequin(item);
                }}
                className="px-5 py-2.5 bg-[#2D2A26] hover:bg-[#403B36] text-[#FAF8F5] font-semibold rounded-xl text-xs sm:text-sm flex items-center gap-2"
              >
                <Layers className="w-4 h-4 text-[#D8CBB5]" />
                <span>Equip on Mannequin</span>
              </button>
              <button
                onClick={() => setViewingDetailItem(null)}
                className="px-4 py-2.5 bg-white hover:bg-[#F3EFE9] text-[#2D2A26] font-semibold rounded-xl border border-[#EAE4D8] text-xs sm:text-sm"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Item Modal */}
      <EditItemModal
        item={editingItem}
        isOpen={Boolean(editingItem)}
        onClose={() => setEditingItem(null)}
        onSave={(updated) => {
          onUpdateItem(updated);
          setEditingItem(null);
        }}
        onDelete={(id) => {
          onDeleteItem(id);
          setEditingItem(null);
        }}
      />
    </div>
  );
};


