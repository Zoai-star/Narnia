import React, { useState } from 'react';
import { WardrobeItem, Category } from '../types';
import { Sparkles, X, Plus, Shirt, User, Palette, Scissors, Layers, Check } from 'lucide-react';

export interface AvatarCustomization {
  bodyType: 'standard' | 'petite' | 'athletic' | 'curvy' | 'tall';
  hairColor: string; // hex or preset name
  hairStyle: 'cher-blowout' | 'sleek-bob' | 'high-ponytail' | 'long-waves' | 'curly-lob' | 'pixie';
  skinTone: string; // hex
  lipColor: string;
}

export const DEFAULT_AVATAR: AvatarCustomization = {
  bodyType: 'standard',
  hairColor: '#F5D061', // Iconic 90s Cher Golden Blonde
  hairStyle: 'cher-blowout',
  skinTone: '#FAD8C0',
  lipColor: '#E06D75',
};

export const HAIR_COLORS = [
  { name: "Cher's Golden Blonde", hex: '#F5D061' },
  { name: 'Espresso Brown', hex: '#3B2314' },
  { name: 'Auburn Spice', hex: '#A3381B' },
  { name: 'Platinum Ice', hex: '#EAE6DF' },
  { name: 'Warm Honey', hex: '#C98B3E' },
  { name: 'Pastel Pink', hex: '#FFB3C6' },
  { name: 'Raven Black', hex: '#1C1917' },
];

export const SKIN_TONES = [
  { name: 'Porcelain Fair', hex: '#FFF0E5' },
  { name: 'Warm Ivory', hex: '#FAD8C0' },
  { name: 'Golden Honey', hex: '#E3A882' },
  { name: 'Olive Warm', hex: '#C68B59' },
  { name: 'Bronze Glow', hex: '#A26237' },
  { name: 'Deep Mocha', hex: '#583621' },
];

export const HAIR_STYLES = [
  { id: 'cher-blowout', label: '90s Cher Blowout' },
  { id: 'sleek-bob', label: 'Sleek Straight Bob' },
  { id: 'high-ponytail', label: 'High Glam Ponytail' },
  { id: 'long-waves', label: 'Beach Waves' },
  { id: 'curly-lob', label: 'Volume Curly Lob' },
  { id: 'pixie', label: 'Chic Pixie Cut' },
];

export const BODY_TYPES = [
  { id: 'petite', label: 'Petite (5\'2")', scaleX: 0.9, scaleY: 0.92, waist: 0.88 },
  { id: 'standard', label: 'Standard Slender (5\'7")', scaleX: 1.0, scaleY: 1.0, waist: 1.0 },
  { id: 'athletic', label: 'Athletic Fit', scaleX: 1.08, scaleY: 1.0, waist: 0.95 },
  { id: 'curvy', label: 'Curvy Hourglass', scaleX: 1.15, scaleY: 0.98, waist: 1.12 },
  { id: 'tall', label: 'Tall Runway (5\'11")', scaleX: 0.95, scaleY: 1.08, waist: 0.92 },
];

interface AvatarMannequinProps {
  accessory?: WardrobeItem;
  top?: WardrobeItem;
  outerwear?: WardrobeItem;
  bottom?: WardrobeItem;
  footwear?: WardrobeItem;
  avatar: AvatarCustomization;
  onUpdateAvatar: (avatar: AvatarCustomization) => void;
  onSelectSlot: (category: Category) => void;
  onRemoveSlot: (category: Category) => void;
}

export const AvatarMannequin: React.FC<AvatarMannequinProps> = ({
  accessory,
  top,
  outerwear,
  bottom,
  footwear,
  avatar,
  onUpdateAvatar,
  onSelectSlot,
  onRemoveSlot,
}) => {
  const [activeCustomizeTab, setActiveCustomizeTab] = useState<'hair' | 'body' | 'skin' | null>(null);

  const currentBodyConfig = BODY_TYPES.find((b) => b.id === avatar.bodyType) || BODY_TYPES[1];

  // Helper SVG generator for hairstyles based on selected style & hair color
  const renderHairstyleSVG = () => {
    const color = avatar.hairColor;
    switch (avatar.hairStyle) {
      case 'cher-blowout':
        return (
          <g id="hair-cher-blowout">
            {/* Back volume hair */}
            <path
              d="M 65 55 C 45 45 35 75 35 120 C 35 150 45 180 50 210 C 65 190 70 140 70 110 Z"
              fill={color}
              opacity="0.9"
            />
            <path
              d="M 135 55 C 155 45 165 75 165 120 C 165 150 155 180 150 210 C 135 190 130 140 130 110 Z"
              fill={color}
              opacity="0.9"
            />
            {/* Top crown & iconic center parted bangs */}
            <path
              d="M 70 65 C 70 30 130 30 130 65 C 130 85 115 80 100 85 C 85 80 70 85 70 65 Z"
              fill={color}
            />
            <path
              d="M 85 50 Q 100 40 115 50 Q 125 70 135 95 C 120 85 110 80 100 85 C 90 80 80 85 65 95 C 75 70 85 50 85 50 Z"
              fill={color}
            />
          </g>
        );
      case 'sleek-bob':
        return (
          <g id="hair-sleek-bob">
            <path
              d="M 68 50 C 68 25 132 25 132 50 C 135 80 140 115 135 130 C 125 130 125 90 100 90 C 75 90 75 130 65 130 C 60 115 65 80 68 50 Z"
              fill={color}
            />
          </g>
        );
      case 'high-ponytail':
        return (
          <g id="hair-high-ponytail">
            {/* Ponytail extension */}
            <path
              d="M 115 35 Q 165 20 170 100 Q 160 150 145 180 Q 140 140 140 80 Z"
              fill={color}
            />
            {/* Crown slick */}
            <path
              d="M 72 60 C 72 35 128 35 128 60 C 128 80 100 80 72 60 Z"
              fill={color}
            />
          </g>
        );
      case 'short-pixie':
      case 'pixie':
        return (
          <g id="hair-pixie">
            <path
              d="M 72 60 C 72 32 128 32 128 60 C 128 72 120 75 100 72 C 80 75 72 72 72 60 Z"
              fill={color}
            />
          </g>
        );
      case 'curly-lob':
        return (
          <g id="hair-curly-lob">
            <path
              d="M 60 60 C 40 80 45 140 60 160 C 75 160 75 120 75 90 Z"
              fill={color}
            />
            <path
              d="M 140 60 C 160 80 155 140 140 160 C 125 160 125 120 125 90 Z"
              fill={color}
            />
            <path
              d="M 70 55 C 70 30 130 30 130 55 C 130 75 70 75 70 55 Z"
              fill={color}
            />
          </g>
        );
      default: // long-waves
        return (
          <g id="hair-long-waves">
            <path
              d="M 60 60 C 45 90 40 160 55 230 C 70 230 70 150 75 100 Z"
              fill={color}
            />
            <path
              d="M 140 60 C 155 90 160 160 145 230 C 130 230 130 150 125 100 Z"
              fill={color}
            />
            <path
              d="M 70 55 C 70 30 130 30 130 55 Q 100 70 70 55 Z"
              fill={color}
            />
          </g>
        );
    }
  };

  return (
    <div className="bg-gradient-to-b from-stone-900 via-stone-900 to-stone-950 border border-amber-500/30 rounded-3xl p-6 shadow-2xl relative overflow-hidden flex flex-col items-center">
      {/* Background Studio Lights */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-80 h-80 bg-amber-400/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 inset-x-0 h-32 bg-gradient-to-t from-stone-950 to-transparent pointer-events-none" />

      {/* Avatar Customization Toolbar (Hair, Body, Skin) */}
      <div className="w-full mb-6 z-20">
        <div className="flex items-center justify-between pb-3 border-b border-stone-800">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-amber-400/20 text-amber-300 flex items-center justify-center font-bold text-xs">
              ✨
            </div>
            <span className="text-xs font-bold text-stone-100 font-serif">
              Cher's Avatar Studio
            </span>
          </div>

          <div className="flex items-center gap-1.5 bg-stone-950 p-1 rounded-xl border border-stone-800 text-[11px] font-semibold">
            <button
              onClick={() => setActiveCustomizeTab(activeCustomizeTab === 'hair' ? null : 'hair')}
              className={`px-2.5 py-1 rounded-lg transition-all flex items-center gap-1 ${
                activeCustomizeTab === 'hair'
                  ? 'bg-amber-400 text-amber-950 font-bold'
                  : 'text-stone-300 hover:text-white'
              }`}
            >
              <Scissors className="w-3 h-3" />
              <span>Hair & Color</span>
            </button>
            <button
              onClick={() => setActiveCustomizeTab(activeCustomizeTab === 'body' ? null : 'body')}
              className={`px-2.5 py-1 rounded-lg transition-all flex items-center gap-1 ${
                activeCustomizeTab === 'body'
                  ? 'bg-amber-400 text-amber-950 font-bold'
                  : 'text-stone-300 hover:text-white'
              }`}
            >
              <User className="w-3 h-3" />
              <span>Body Type</span>
            </button>
            <button
              onClick={() => setActiveCustomizeTab(activeCustomizeTab === 'skin' ? null : 'skin')}
              className={`px-2.5 py-1 rounded-lg transition-all flex items-center gap-1 ${
                activeCustomizeTab === 'skin'
                  ? 'bg-amber-400 text-amber-950 font-bold'
                  : 'text-stone-300 hover:text-white'
              }`}
            >
              <Palette className="w-3 h-3" />
              <span>Skin Tone</span>
            </button>
          </div>
        </div>

        {/* CUSTOMIZATION POP-DOWN PANEL */}
        {activeCustomizeTab && (
          <div className="mt-3 p-4 rounded-2xl bg-stone-950 border border-amber-500/40 text-xs space-y-3 animate-in fade-in slide-in-from-top-2 duration-200">
            {/* HAIR TAB */}
            {activeCustomizeTab === 'hair' && (
              <div className="space-y-3">
                <div>
                  <p className="text-[10px] font-mono text-amber-400 uppercase tracking-wider mb-1.5 font-bold">
                    Hair Color & Shade
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    {HAIR_COLORS.map((hc) => (
                      <button
                        key={hc.name}
                        onClick={() => onUpdateAvatar({ ...avatar, hairColor: hc.hex })}
                        className={`group relative flex items-center gap-1.5 px-2.5 py-1 rounded-xl border transition-all ${
                          avatar.hairColor === hc.hex
                            ? 'border-amber-400 bg-amber-400/20 text-white font-bold'
                            : 'border-stone-800 bg-stone-900 text-stone-300 hover:border-stone-700'
                        }`}
                      >
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-black/40 shrink-0"
                          style={{ backgroundColor: hc.hex }}
                        />
                        <span className="text-[11px]">{hc.name}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-[10px] font-mono text-amber-400 uppercase tracking-wider mb-1.5 font-bold">
                    Hairstyle & Cut
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                    {HAIR_STYLES.map((hs) => (
                      <button
                        key={hs.id}
                        onClick={() =>
                          onUpdateAvatar({
                            ...avatar,
                            hairStyle: hs.id as AvatarCustomization['hairStyle'],
                          })
                        }
                        className={`p-2 rounded-xl text-left border transition-all ${
                          avatar.hairStyle === hs.id
                            ? 'border-amber-400 bg-amber-400/20 text-white font-bold'
                            : 'border-stone-800 bg-stone-900 text-stone-300 hover:bg-stone-800'
                        }`}
                      >
                        <p className="text-[11px]">{hs.label}</p>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* BODY TYPE TAB */}
            {activeCustomizeTab === 'body' && (
              <div className="space-y-2">
                <p className="text-[10px] font-mono text-amber-400 uppercase tracking-wider mb-1 font-bold">
                  Mannequin Body Shape & Height
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {BODY_TYPES.map((bt) => (
                    <button
                      key={bt.id}
                      onClick={() =>
                        onUpdateAvatar({
                          ...avatar,
                          bodyType: bt.id as AvatarCustomization['bodyType'],
                        })
                      }
                      className={`p-2.5 rounded-xl border text-left transition-all ${
                        avatar.bodyType === bt.id
                          ? 'border-amber-400 bg-amber-400/20 text-white font-bold'
                          : 'border-stone-800 bg-stone-900 text-stone-300 hover:bg-stone-800'
                      }`}
                    >
                      <p className="text-xs">{bt.label}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* SKIN TONE TAB */}
            {activeCustomizeTab === 'skin' && (
              <div className="space-y-2">
                <p className="text-[10px] font-mono text-amber-400 uppercase tracking-wider mb-1 font-bold">
                  Skin Tone Palette
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  {SKIN_TONES.map((st) => (
                    <button
                      key={st.name}
                      onClick={() => onUpdateAvatar({ ...avatar, skinTone: st.hex })}
                      className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border transition-all ${
                        avatar.skinTone === st.hex
                          ? 'border-amber-400 bg-amber-400/20 text-white font-bold'
                          : 'border-stone-800 bg-stone-900 text-stone-300 hover:border-stone-700'
                      }`}
                    >
                      <span
                        className="w-4 h-4 rounded-full border border-black/40 shrink-0 shadow-xs"
                        style={{ backgroundColor: st.hex }}
                      />
                      <span className="text-xs">{st.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* MANNEQUIN DISPLAY CONTAINER */}
      <div className="relative w-full max-w-[340px] h-[520px] bg-stone-950/90 rounded-2xl border border-stone-800 flex items-center justify-center overflow-hidden shadow-2xl">
        {/* Floor Stand Grid / Pedestal */}
        <div className="absolute bottom-2 w-48 h-8 rounded-full bg-gradient-to-r from-amber-500/20 via-amber-400/40 to-amber-500/20 border border-amber-400/50 shadow-lg blur-[1px]" />
        <div className="absolute bottom-6 w-3 h-24 bg-gradient-to-b from-amber-200/80 to-amber-600/80 rounded-full" />

        {/* Scaled Mannequin Silhouette */}
        <div
          className="relative z-10 transition-all duration-300 transform origin-bottom flex flex-col items-center"
          style={{
            transform: `scale(${currentBodyConfig.scaleX}, ${currentBodyConfig.scaleY})`,
          }}
        >
          {/* SVG Body Silhouette */}
          <svg
            width="200"
            height="460"
            viewBox="0 0 200 460"
            className="drop-shadow-xl"
          >
            {/* Mannequin Head Base */}
            <ellipse
              cx="100"
              cy="65"
              rx="24"
              ry="30"
              fill={avatar.skinTone}
              stroke="#00000022"
              strokeWidth="1"
            />
            {/* Neck */}
            <path
              d="M 92 90 L 108 90 L 110 108 L 90 108 Z"
              fill={avatar.skinTone}
            />

            {/* Stylized Eyes / Brows / Lips for Cher Vibes */}
            <g opacity="0.85">
              {/* Eyebrows */}
              <path d="M 86 58 Q 92 55 96 59" stroke="#523924" strokeWidth="1.5" fill="none" />
              <path d="M 104 59 Q 108 55 114 58" stroke="#523924" strokeWidth="1.5" fill="none" />
              {/* Eyelashes */}
              <ellipse cx="91" cy="63" rx="3" ry="1.5" fill="#20150F" />
              <ellipse cx="109" cy="63" rx="3" ry="1.5" fill="#20150F" />
              {/* Lips */}
              <path d="M 94 78 Q 100 83 106 78 Q 100 80 94 78 Z" fill={avatar.lipColor} />
            </g>

            {/* Dynamic Hairstyle Rendering */}
            {renderHairstyleSVG()}

            {/* Shoulders & Torso */}
            <path
              d={`M 60 115 
                 C 55 110, 145 110, 140 115
                 L 135 175
                 Q 100 185 65 175 Z`}
              fill={avatar.skinTone}
              stroke="#00000015"
            />

            {/* Waist & Hips */}
            <path
              d={`M 65 175
                 Q 100 185 135 175
                 C ${135 * currentBodyConfig.waist} 220, ${145 * currentBodyConfig.waist} 260, 130 290
                 L 70 290
                 C ${55 * currentBodyConfig.waist} 260, ${65 * currentBodyConfig.waist} 220, 65 175 Z`}
              fill={avatar.skinTone}
              stroke="#00000015"
            />

            {/* Legs */}
            <path
              d="M 75 290 L 88 430 L 98 430 L 96 290 Z"
              fill={avatar.skinTone}
            />
            <path
              d="M 104 290 L 102 430 L 112 430 L 125 290 Z"
              fill={avatar.skinTone}
            />

            {/* Feet */}
            <ellipse cx="93" cy="433" rx="8" ry="4" fill={avatar.skinTone} />
            <ellipse cx="107" cy="433" rx="8" ry="4" fill={avatar.skinTone} />
          </svg>

          {/* DRESSED CLOTHING OVERLAYS ON MANNEQUIN */}
          <div className="absolute inset-0 pointer-events-none flex flex-col items-center">
            {/* ACCESSORY (Eyewear/Hat) SLOT ZONE */}
            <div className="absolute top-[28px] z-30 pointer-events-auto group">
              {accessory ? (
                <div className="relative flex flex-col items-center animate-in zoom-in-95 duration-200">
                  <img
                    src={accessory.imageUrl}
                    alt={accessory.name}
                    className="w-16 h-12 object-contain drop-shadow-md rounded-md bg-white/10 p-0.5 border border-amber-400/50"
                  />
                  <button
                    onClick={() => onRemoveSlot('accessory')}
                    className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-600 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X className="w-2.5 h-2.5" />
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => onSelectSlot('accessory')}
                  className="px-2 py-0.5 rounded-full bg-stone-900/80 hover:bg-amber-400 text-stone-300 hover:text-amber-950 border border-stone-700 text-[9px] font-bold transition-all shadow-xs"
                >
                  + Eyewear/Hat
                </button>
              )}
            </div>

            {/* TOP ITEM SLOT ZONE */}
            <div className="absolute top-[108px] z-20 pointer-events-auto group">
              {top ? (
                <div className="relative flex flex-col items-center animate-in fade-in duration-200">
                  <img
                    src={top.imageUrl}
                    alt={top.name}
                    className="w-28 h-28 object-contain drop-shadow-xl rounded-xl bg-white/10 border border-amber-400/60 p-1 backdrop-blur-xs"
                  />
                  <button
                    onClick={() => onRemoveSlot('top')}
                    className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-rose-600 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-md"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => onSelectSlot('top')}
                  className="px-3 py-1.5 rounded-xl bg-stone-900/90 hover:bg-amber-400 text-amber-300 hover:text-amber-950 border border-amber-500/40 text-xs font-bold transition-all shadow-md mt-6"
                >
                  + Equip Top
                </button>
              )}
            </div>

            {/* OUTERWEAR OVERLAY ZONE */}
            {outerwear && (
              <div className="absolute top-[100px] z-25 pointer-events-auto group">
                <div className="relative flex flex-col items-center animate-in fade-in duration-200">
                  <img
                    src={outerwear.imageUrl}
                    alt={outerwear.name}
                    className="w-36 h-36 object-contain drop-shadow-2xl rounded-xl border-2 border-amber-300 p-1 bg-black/20"
                  />
                  <button
                    onClick={() => onRemoveSlot('outerwear')}
                    className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-rose-600 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-md"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              </div>
            )}

            {/* BOTTOM ITEM SLOT ZONE */}
            <div className="absolute top-[215px] z-15 pointer-events-auto group">
              {bottom ? (
                <div className="relative flex flex-col items-center animate-in fade-in duration-200">
                  <img
                    src={bottom.imageUrl}
                    alt={bottom.name}
                    className="w-32 h-36 object-contain drop-shadow-xl rounded-xl bg-white/10 border border-amber-400/60 p-1 backdrop-blur-xs"
                  />
                  <button
                    onClick={() => onRemoveSlot('bottom')}
                    className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-rose-600 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-md"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => onSelectSlot('bottom')}
                  className="px-3 py-1.5 rounded-xl bg-stone-900/90 hover:bg-amber-400 text-amber-300 hover:text-amber-950 border border-amber-500/40 text-xs font-bold transition-all shadow-md mt-10"
                >
                  + Equip Bottom
                </button>
              )}
            </div>

            {/* FOOTWEAR SLOT ZONE */}
            <div className="absolute bottom-[20px] z-20 pointer-events-auto group">
              {footwear ? (
                <div className="relative flex flex-col items-center animate-in fade-in duration-200">
                  <img
                    src={footwear.imageUrl}
                    alt={footwear.name}
                    className="w-20 h-16 object-contain drop-shadow-lg rounded-xl bg-white/10 border border-amber-400/60 p-1 backdrop-blur-xs"
                  />
                  <button
                    onClick={() => onRemoveSlot('footwear')}
                    className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-rose-600 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-md"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => onSelectSlot('footwear')}
                  className="px-3 py-1 rounded-full bg-stone-900/90 hover:bg-amber-400 text-stone-300 hover:text-amber-950 border border-stone-700 text-[10px] font-bold transition-all shadow-xs"
                >
                  + Shoes
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
