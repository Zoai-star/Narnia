import React, { useState, useEffect } from 'react';
import { X, Edit3, Trash2, Check, Shirt, Tag, Calendar, Palette, ShieldCheck } from 'lucide-react';
import { WardrobeItem, Category, Formality, Season } from '../types';
import { getBrandLogoUrl } from '../utils/brandLogos';

interface EditItemModalProps {
  item: WardrobeItem | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (updatedItem: WardrobeItem) => void;
  onDelete: (id: string) => void;
}

export const EditItemModal: React.FC<EditItemModalProps> = ({
  item,
  isOpen,
  onClose,
  onSave,
  onDelete,
}) => {
  const [name, setName] = useState('');
  const [category, setCategory] = useState<Category>('top');
  const [colorsStr, setColorsStr] = useState('');
  const [formality, setFormality] = useState<Formality>('smart-casual');
  const [seasons, setSeasons] = useState<Season[]>(['all-season']);
  const [tagsStr, setTagsStr] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [lastWornDate, setLastWornDate] = useState('');

  useEffect(() => {
    if (item) {
      setName(item.name);
      setCategory(item.category);
      setColorsStr(item.colors.join(', '));
      setFormality(item.formality);
      setSeasons(item.seasons);
      setTagsStr(item.tags.join(', '));
      setImageUrl(item.imageUrl);
      setLastWornDate(item.lastWornDate || new Date().toISOString().split('T')[0]);
    }
  }, [item]);

  if (!isOpen || !item) return null;

  const handleSeasonToggle = (s: Season) => {
    if (seasons.includes(s)) {
      if (seasons.length > 1) {
        setSeasons(seasons.filter((x) => x !== s));
      }
    } else {
      setSeasons([...seasons, s]);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      alert('Please enter an item name');
      return;
    }

    const colorArray = colorsStr
      .split(',')
      .map((c) => c.trim())
      .filter(Boolean);
    const tagArray = tagsStr
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    onSave({
      ...item,
      name: name.trim(),
      category,
      colors: colorArray.length > 0 ? colorArray : ['Neutral'],
      formality,
      seasons: seasons.length > 0 ? seasons : ['all-season'],
      tags: tagArray.length > 0 ? tagArray : ['closet-staple'],
      imageUrl: imageUrl.trim() || item.imageUrl,
      lastWornDate: lastWornDate || item.lastWornDate,
    });
    onClose();
  };

  const handleDelete = () => {
    if (window.confirm(`Are you sure you want to delete "${item.name}" from your wardrobe?`)) {
      onDelete(item.id);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white border border-[#EAE4D8] rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-5 border-b border-[#EAE4D8] flex items-center justify-between bg-[#FAF8F5]">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-[#EFECE4] text-[#8C7A5B] border border-[#DED7CB]">
              <Edit3 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-serif font-bold text-[#2D2A26]">
                Edit Narnia Piece
              </h3>
              <p className="text-xs text-[#594E3E]">
                Update item name, category, formality, or tags
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-[#7A736B] hover:text-[#2D2A26] hover:bg-[#EAE4D8]/60 transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSave} className="p-6 overflow-y-auto space-y-4 flex-1">
          {/* Preview Image */}
          <div className="flex items-center gap-4 p-3 bg-[#FAF8F5] border border-[#EAE4D8] rounded-xl">
            <img
              src={imageUrl}
              alt={name}
              className="w-16 h-16 rounded-lg object-cover bg-[#FAF8F5] shrink-0 border border-[#EAE4D8]"
            />
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-1">
                <label className="block text-[11px] font-mono text-[#594E3E]">
                  Image URL
                </label>
                <button
                  type="button"
                  onClick={() => {
                    const logo = getBrandLogoUrl(imageUrl || item?.sourceLink || name);
                    setImageUrl(logo);
                  }}
                  className="text-[10px] text-[#8C7A5B] font-semibold hover:underline inline-flex items-center gap-1"
                  title="Detect brand logo from URL or item name"
                >
                  <ShieldCheck className="w-3 h-3" />
                  <span>Use Brand Logo</span>
                </button>
              </div>
              <input
                type="text"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                className="w-full px-3 py-1.5 bg-white border border-[#EAE4D8] rounded-lg text-xs text-[#2D2A26] focus:outline-none focus:border-[#8C7A5B]"
                placeholder="https://..."
              />
            </div>
          </div>

          {/* Name */}
          <div>
            <label className="block text-xs font-semibold text-[#2D2A26] mb-1">
              Item Name *
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-white border border-[#EAE4D8] rounded-xl text-sm text-[#2D2A26] focus:outline-none focus:border-[#8C7A5B]"
              required
            />
          </div>

          {/* Category & Formality Row */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#2D2A26] mb-1">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as Category)}
                className="w-full px-3 py-2 bg-white border border-[#EAE4D8] rounded-xl text-xs text-[#2D2A26] focus:outline-none focus:border-[#8C7A5B]"
              >
                <option value="top">Top & Knit</option>
                <option value="bottom">Bottom & Trouser</option>
                <option value="outerwear">Outerwear & Blazer</option>
                <option value="footwear">Footwear & Shoe</option>
                <option value="accessory">Accessory</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#2D2A26] mb-1">
                Formality
              </label>
              <select
                value={formality}
                onChange={(e) => setFormality(e.target.value as Formality)}
                className="w-full px-3 py-2 bg-white border border-[#EAE4D8] rounded-xl text-xs text-[#2D2A26] focus:outline-none focus:border-[#8C7A5B]"
              >
                <option value="casual">Casual</option>
                <option value="smart-casual">Smart-Casual</option>
                <option value="formal">Formal & Tailored</option>
              </select>
            </div>
          </div>

          {/* Colors */}
          <div>
            <label className="block text-xs font-semibold text-[#2D2A26] mb-1 flex items-center gap-1">
              <Palette className="w-3.5 h-3.5 text-[#8C7A5B]" />
              <span>Colors (comma-separated)</span>
            </label>
            <input
              type="text"
              value={colorsStr}
              onChange={(e) => setColorsStr(e.target.value)}
              placeholder="e.g. Oat, Cream, Beige"
              className="w-full px-3.5 py-2 bg-white border border-[#EAE4D8] rounded-xl text-xs text-[#2D2A26] focus:outline-none focus:border-[#8C7A5B]"
            />
          </div>

          {/* Seasons */}
          <div>
            <label className="block text-xs font-semibold text-[#2D2A26] mb-1.5">
              Seasons
            </label>
            <div className="flex flex-wrap gap-1.5">
              {(['spring', 'summer', 'autumn', 'winter', 'all-season'] as Season[]).map((s) => {
                const active = seasons.includes(s);
                return (
                  <button
                    key={s}
                    type="button"
                    onClick={() => handleSeasonToggle(s)}
                    className={`px-3 py-1 rounded-lg text-xs font-medium capitalize border transition-all ${
                      active
                        ? 'bg-[#2D2A26] text-[#FAF8F5] border-[#1A1816] font-semibold'
                        : 'bg-white border-[#EAE4D8] text-[#594E3E] hover:text-[#2D2A26]'
                    }`}
                  >
                    {s}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Tags */}
          <div>
            <label className="block text-xs font-semibold text-[#2D2A26] mb-1 flex items-center gap-1">
              <Tag className="w-3.5 h-3.5 text-[#8C7A5B]" />
              <span>Style Tags (comma-separated)</span>
            </label>
            <input
              type="text"
              value={tagsStr}
              onChange={(e) => setTagsStr(e.target.value)}
              placeholder="e.g. clean-girl, linen, parisian"
              className="w-full px-3.5 py-2 bg-white border border-[#EAE4D8] rounded-xl text-xs text-[#2D2A26] focus:outline-none focus:border-[#8C7A5B]"
            />
          </div>

          {/* Last worn date */}
          <div>
            <label className="block text-xs font-semibold text-[#2D2A26] mb-1 flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-[#8C7A5B]" />
              <span>Last Worn Date</span>
            </label>
            <input
              type="date"
              value={lastWornDate}
              onChange={(e) => setLastWornDate(e.target.value)}
              className="w-full px-3.5 py-2 bg-white border border-[#EAE4D8] rounded-xl text-xs text-[#2D2A26] focus:outline-none focus:border-[#8C7A5B]"
            />
          </div>

          {/* Buttons Footer */}
          <div className="pt-4 border-t border-[#EAE4D8] flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleDelete}
              className="px-4 py-2.5 bg-[#FDF2F2] hover:bg-[#FBE8E8] text-[#9B2C2C] border border-[#F8D7DA] font-semibold rounded-xl text-xs flex items-center gap-1.5 transition-all"
            >
              <Trash2 className="w-4 h-4" />
              <span>Delete Item</span>
            </button>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 bg-[#F3EFE9] hover:bg-[#EBE5DA] text-[#4A453E] font-semibold rounded-xl text-xs transition-all"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 bg-[#2D2A26] hover:bg-[#403B36] text-[#FAF8F5] font-semibold rounded-xl text-xs flex items-center gap-1.5 transition-all shadow-xs"
              >
                <Check className="w-4 h-4" />
                <span>Save Changes</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
