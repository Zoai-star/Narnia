import React, { useState } from 'react';
import { X, Link as LinkIcon, Image as ImageIcon, Sparkles, Upload, Check, Loader2, Tag, Calendar, Shirt, ShieldCheck } from 'lucide-react';
import { WardrobeItem, Category, Formality, Season } from '../types';
import { analyzeItemAI } from '../services/api';
import { getBrandLogoUrl } from '../utils/brandLogos';

interface UploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddItem: (item: WardrobeItem) => void;
}

const SAMPLE_ONLINE_LINKS = [
  {
    name: 'Edikted Seamless Crop Top',
    link: 'https://edikted.com/products/seamless-top',
    imageUrl: 'https://logo.clearbit.com/edikted.com',
  },
  {
    name: 'J.Crew Oxford Cotton Shirt',
    link: 'https://www.jcrew.com/p/womens/categories/clothing/shirts/oxford',
    imageUrl: 'https://logo.clearbit.com/jcrew.com',
  },
  {
    name: 'Uniqlo Cashmere Turtleneck',
    link: 'https://www.uniqlo.com/us/en/products/cashmere-turtleneck',
    imageUrl: 'https://logo.clearbit.com/uniqlo.com',
  },
  {
    name: 'COS Tailored Linen Blazer',
    link: 'https://www.cos.com/en/women/tailoring/blazers',
    imageUrl: 'https://logo.clearbit.com/cos.com',
  },
  {
    name: 'Levi Classic Denim Shorts',
    link: 'https://www.levi.com/US/en_US/clothing/women/shorts/classic-denim-shorts',
    imageUrl: 'https://logo.clearbit.com/levi.com',
  },
];

export const UploadModal: React.FC<UploadModalProps> = ({ isOpen, onClose, onAddItem }) => {
  const [tab, setTab] = useState<'link' | 'photo'>('link');
  const [linkUrl, setLinkUrl] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [imageBase64, setImageBase64] = useState<string | undefined>(undefined);
  const [mimeType, setMimeType] = useState<string | undefined>(undefined);
  const [userNotes, setUserNotes] = useState('');

  // Form State
  const [name, setName] = useState('');
  const [category, setCategory] = useState<Category>('top');
  const [colors, setColors] = useState<string>('Navy, Charcoal');
  const [formality, setFormality] = useState<Formality>('smart-casual');
  const [seasons, setSeasons] = useState<Season[]>(['all-season']);
  const [tags, setTags] = useState<string>('essential, versatile, quality');
  const [lastWornDate, setLastWornDate] = useState<string>(
    new Date().toISOString().split('T')[0]
  );

  const [loadingAI, setLoadingAI] = useState(false);
  const [aiMessage, setAiMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      const b64 = reader.result as string;
      setImageBase64(b64);
      setImageUrl(b64);
      setMimeType(file.type);
    };
    reader.readAsDataURL(file);
  };

  const handleSelectSampleLink = (sample: typeof SAMPLE_ONLINE_LINKS[0]) => {
    setLinkUrl(sample.link);
    setImageUrl(sample.imageUrl);
    setName(sample.name);
  };

  const handleAIAnalyze = async () => {
    if (!linkUrl && !imageBase64 && !imageUrl) {
      alert('Please paste an online link or upload/select a photo first!');
      return;
    }
    setLoadingAI(true);
    setAiMessage(null);
    try {
      const data = await analyzeItemAI({
        linkUrl: linkUrl || undefined,
        imageBase64: imageBase64 || undefined,
        mimeType: mimeType || 'image/jpeg',
        textPrompt: userNotes || (linkUrl ? `Product URL: ${linkUrl}` : undefined),
      });

      if (data.name) setName(data.name);
      if (data.category) setCategory(data.category as Category);
      if (data.colors && Array.isArray(data.colors)) {
        setColors(data.colors.join(', '));
      }
      if (data.formality) setFormality(data.formality as Formality);
      if (data.seasons && Array.isArray(data.seasons)) {
        setSeasons(data.seasons as Season[]);
      }
      if (data.tags && Array.isArray(data.tags)) {
        setTags(data.tags.join(', '));
      }

      // If no custom photo uploaded, default imageUrl to the brand logo URL
      if (!imageBase64 && (!imageUrl || imageUrl.includes('unsplash.com'))) {
        const logo = getBrandLogoUrl(linkUrl || data.name || name);
        setImageUrl(logo);
      }

      if (data.reasoning) {
        setAiMessage(data.reasoning);
      } else {
        setAiMessage('✨ Garment successfully catalogued by Gemini AI!');
      }
    } catch (err: any) {
      alert(err.message || 'AI extraction failed. Please fill details manually.');
    } finally {
      setLoadingAI(false);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      alert('Please provide an item name');
      return;
    }

    const newItem: WardrobeItem = {
      id: `item-${Date.now()}`,
      name: name.trim(),
      category,
      imageUrl:
        imageUrl && !imageUrl.includes('photo-1507679799987-c73779587ccf')
          ? imageUrl
          : getBrandLogoUrl(linkUrl || name.trim()),
      sourceLink: linkUrl || undefined,
      colors: colors
        .split(',')
        .map((c) => c.trim())
        .filter(Boolean),
      seasons: seasons.length > 0 ? seasons : ['all-season'],
      formality,
      lastWornDate: lastWornDate || new Date().toISOString().split('T')[0],
      addedDate: new Date().toISOString().split('T')[0],
      tags: tags
        .split(',')
        .map((t) => t.trim().toLowerCase())
        .filter(Boolean),
    };

    onAddItem(newItem);
    onClose();
  };

  const toggleSeason = (s: Season) => {
    if (seasons.includes(s)) {
      setSeasons(seasons.filter((item) => item !== s));
    } else {
      setSeasons([...seasons, s]);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm overflow-y-auto">
      <div
        id="upload-modal"
        className="relative w-full max-w-2xl bg-white border border-[#EAE4D8] rounded-3xl shadow-2xl overflow-hidden my-8"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#EAE4D8] bg-[#FAF8F5]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#EFECE4] text-[#8C7A5B] border border-[#DED7CB] flex items-center justify-center">
              <Upload className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-serif font-bold text-[#2D2A26]">Add to Narnia Closet</h2>
              <p className="text-xs text-[#594E3E]">
                Upload via online shopping link or photo
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-[#7A736B] hover:text-[#2D2A26] rounded-xl hover:bg-[#EAE4D8]/60"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
          {/* Upload Method Tabs */}
          <div className="flex gap-2 p-1.5 bg-[#F3EFE9] rounded-xl border border-[#E5DFD4]">
            <button
              type="button"
              onClick={() => setTab('link')}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-xs font-medium transition-all ${
                tab === 'link'
                  ? 'bg-white text-[#2D2A26] font-semibold shadow-xs border border-[#E5DFD4]'
                  : 'text-[#6D675F] hover:text-[#2D2A26]'
              }`}
            >
              <LinkIcon className="w-4 h-4 text-[#8C7A5B]" />
              <span>Online Link / URL</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('photo')}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-xs font-medium transition-all ${
                tab === 'photo'
                  ? 'bg-white text-[#2D2A26] font-semibold shadow-xs border border-[#E5DFD4]'
                  : 'text-[#6D675F] hover:text-[#2D2A26]'
              }`}
            >
              <ImageIcon className="w-4 h-4 text-[#8C7A5B]" />
              <span>Upload Photo</span>
            </button>
          </div>

          {/* LINK UPLOAD TAB */}
          {tab === 'link' && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#2D2A26] mb-1">
                  Product Link or Image URL
                </label>
                <input
                  type="url"
                  placeholder="https://www.zara.com/... or https://images.unsplash.com/..."
                  value={linkUrl}
                  onChange={(e) => {
                    const val = e.target.value;
                    setLinkUrl(val);
                    if (val.match(/\.(jpeg|jpg|gif|png|webp)($|\?)/i)) {
                      setImageUrl(val);
                    }
                  }}
                  className="w-full px-3.5 py-2.5 bg-white border border-[#EAE4D8] rounded-xl text-[#2D2A26] text-sm focus:outline-none focus:border-[#8C7A5B]"
                />
                {(linkUrl || name) && (
                  <button
                    type="button"
                    onClick={() => {
                      const logo = getBrandLogoUrl(linkUrl || name);
                      setImageUrl(logo);
                    }}
                    className="mt-2 text-xs text-[#8C7A5B] font-semibold hover:underline inline-flex items-center gap-1.5"
                  >
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Set image URL to Brand Logo (from URL/Brand Name)</span>
                  </button>
                )}
              </div>

              {/* Sample test links */}
              <div>
                <p className="text-xs text-[#594E3E] mb-2">
                  Or click a sample link to test instant import:
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {SAMPLE_ONLINE_LINKS.map((sample, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleSelectSampleLink(sample)}
                      className="text-left p-2.5 rounded-xl border border-[#EAE4D8] hover:border-[#8C7A5B] bg-[#FAF8F5] hover:bg-[#F3EFE9] transition-all group flex items-center gap-2.5"
                    >
                      <img
                        src={sample.imageUrl}
                        alt={sample.name}
                        className="w-10 h-10 rounded-lg object-cover bg-[#EAE4D8] shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#2D2A26] truncate group-hover:text-[#8C7A5B]">
                          {sample.name}
                        </p>
                        <p className="text-[10px] text-[#7A736B] truncate">
                          {sample.link}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* PHOTO UPLOAD TAB */}
          {tab === 'photo' && (
            <div className="space-y-4">
              <div className="border-2 border-dashed border-[#EAE4D8] hover:border-[#8C7A5B] rounded-2xl p-6 text-center bg-[#FAF8F5] transition-all">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                  id="garment-photo-upload"
                />
                <label
                  htmlFor="garment-photo-upload"
                  className="cursor-pointer flex flex-col items-center justify-center gap-2"
                >
                  <div className="w-12 h-12 rounded-full bg-[#EFECE4] text-[#8C7A5B] flex items-center justify-center border border-[#DED7CB]">
                    <Upload className="w-6 h-6" />
                  </div>
                  <span className="text-sm font-semibold text-[#2D2A26]">
                    Click to choose photo or drag & drop
                  </span>
                  <span className="text-xs text-[#594E3E]">
                    Supports JPG, PNG, WEBP • Max 10MB
                  </span>
                </label>
              </div>
            </div>
          )}

          {/* Image Preview if available */}
          {imageUrl && (
            <div className="flex items-center gap-4 p-3 bg-[#FAF8F5] rounded-xl border border-[#EAE4D8]">
              <img
                src={imageUrl}
                alt="Selected garment"
                className="w-16 h-16 rounded-lg object-cover bg-white shrink-0 border border-[#EAE4D8]"
              />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-[#2D2A26] truncate">
                  {name || 'Garment ready for cataloging'}
                </p>
                <p className="text-[10px] text-[#594E3E]">
                  {linkUrl ? `Link: ${linkUrl}` : 'Uploaded Image'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setImageUrl('');
                  setImageBase64(undefined);
                }}
                className="text-xs text-[#9B2C2C] hover:underline px-2 font-medium"
              >
                Remove
              </button>
            </div>
          )}

          {/* ✨ AI Auto-Catalog Button */}
          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={handleAIAnalyze}
              disabled={loadingAI || (!linkUrl && !imageBase64 && !imageUrl)}
              className="w-full py-3 px-4 bg-[#2D2A26] hover:bg-[#403B36] text-[#FAF8F5] font-semibold rounded-xl shadow-xs flex items-center justify-center gap-2.5 transition-all disabled:opacity-50 disabled:cursor-not-allowed border border-[#1A1816]"
            >
              {loadingAI ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-[#D8CBB5]" />
                  <span>Gemini AI is analyzing fabric, color & cut...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-[#D8CBB5]" />
                  <span>✨ AI Auto-Extract Garment Details</span>
                </>
              )}
            </button>
            {aiMessage && (
              <div className="p-3 rounded-xl bg-[#F3EFE9] border border-[#E5DFD4] text-xs text-[#594E3E] flex items-start gap-2">
                <Sparkles className="w-4 h-4 text-[#8C7A5B] shrink-0 mt-0.5" />
                <p className="leading-relaxed">{aiMessage}</p>
              </div>
            )}
          </div>

          <hr className="border-[#EAE4D8]" />

          {/* Form details */}
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#2D2A26] mb-1">
                  Item Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Crisp White Oxford Shirt"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2 bg-white border border-[#EAE4D8] rounded-xl text-[#2D2A26] text-sm focus:outline-none focus:border-[#8C7A5B]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#2D2A26] mb-1">
                  Category *
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as Category)}
                  className="w-full px-3.5 py-2 bg-white border border-[#EAE4D8] rounded-xl text-[#2D2A26] text-sm focus:outline-none focus:border-[#8C7A5B]"
                >
                  <option value="top">Top (Shirt, Sweater, Tee)</option>
                  <option value="bottom">Bottom (Trousers, Jeans, Skirt)</option>
                  <option value="outerwear">Outerwear (Jacket, Coat, Blazer)</option>
                  <option value="footwear">Footwear (Sneakers, Loafers, Boots)</option>
                  <option value="accessory">Accessory (Sunglasses, Bag, Watch)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#2D2A26] mb-1">
                  Color Palette (comma separated)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Oat, Cream, Beige"
                  value={colors}
                  onChange={(e) => setColors(e.target.value)}
                  className="w-full px-3.5 py-2 bg-white border border-[#EAE4D8] rounded-xl text-[#2D2A26] text-sm focus:outline-none focus:border-[#8C7A5B]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#2D2A26] mb-1">
                  Formality
                </label>
                <select
                  value={formality}
                  onChange={(e) => setFormality(e.target.value as Formality)}
                  className="w-full px-3.5 py-2 bg-white border border-[#EAE4D8] rounded-xl text-[#2D2A26] text-sm focus:outline-none focus:border-[#8C7A5B]"
                >
                  <option value="casual">Casual (Daily / Weekend)</option>
                  <option value="smart-casual">Smart-Casual (Versatile / Dinner)</option>
                  <option value="business">Business (Office / Meeting)</option>
                  <option value="formal">Formal (Event / Wedding)</option>
                  <option value="lounge">Lounge (Comfort / Home)</option>
                </select>
              </div>
            </div>

            {/* Seasons selector */}
            <div>
              <label className="block text-xs font-semibold text-[#2D2A26] mb-1.5">
                Seasons
              </label>
              <div className="flex flex-wrap gap-2">
                {(['spring', 'summer', 'autumn', 'winter', 'all-season'] as Season[]).map(
                  (s) => {
                    const active = seasons.includes(s);
                    return (
                      <button
                        key={s}
                        type="button"
                        onClick={() => toggleSeason(s)}
                        className={`px-3 py-1 rounded-lg text-xs font-medium capitalize border transition-all ${
                          active
                            ? 'bg-[#2D2A26] border-[#1A1816] text-[#FAF8F5] font-semibold'
                            : 'bg-white border-[#EAE4D8] text-[#594E3E] hover:border-[#D1C7B7]'
                        }`}
                      >
                        {s}
                      </button>
                    );
                  }
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#2D2A26] mb-1">
                  Style Tags (comma separated)
                </label>
                <input
                  type="text"
                  placeholder="e.g. linen, workwear, staple"
                  value={tags}
                  onChange={(e) => setTags(e.target.value)}
                  className="w-full px-3.5 py-2 bg-white border border-[#EAE4D8] rounded-xl text-[#2D2A26] text-sm focus:outline-none focus:border-[#8C7A5B]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#2D2A26] mb-1">
                  Date Last Worn (for 3-month audit)
                </label>
                <input
                  type="date"
                  value={lastWornDate}
                  onChange={(e) => setLastWornDate(e.target.value)}
                  className="w-full px-3.5 py-2 bg-white border border-[#EAE4D8] rounded-xl text-[#2D2A26] text-sm focus:outline-none focus:border-[#8C7A5B]"
                />
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4 border-t border-[#EAE4D8]">
              <div className="flex items-center gap-1.5 text-xs text-emerald-800 bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-200 font-semibold">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Auto-saved & synced to Closet Vault instantly</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-xl text-xs font-semibold text-[#6D675F] hover:text-[#211D1A] hover:bg-[#F3EFE9] transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-[#8C2A3E] hover:bg-[#722132] text-white text-xs sm:text-sm font-bold rounded-xl shadow-xs transition-all active:scale-95 flex items-center gap-2 border border-[#691928]"
                >
                  <Check className="w-4 h-4 text-white stroke-[2.5]" />
                  <span>💾 Save Piece to Wardrobe Vault</span>
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
