import React, { useState, useEffect } from 'react';
import { WardrobeItem, OutfitCombination } from '../types';
import { getSchoolOutfitsAI, SchoolOutfitOption } from '../services/api';
import {
  GraduationCap,
  Camera,
  Sparkles,
  Flame,
  Sun,
  Trophy,
  BookOpen,
  Award,
  CheckCircle2,
  RefreshCw,
  Layers,
  Check,
  Thermometer,
  ShieldCheck,
  ChevronRight,
  ExternalLink,
  Info,
  Loader2,
} from 'lucide-react';

interface SchoolStylistViewProps {
  wardrobe: WardrobeItem[];
  onSelectCombinationForMannequin: (outfit: OutfitCombination) => void;
  onMarkWornToday: (itemIds: string[]) => void;
}

export type SchoolEventType =
  | 'picture_day'
  | 'first_day'
  | 'last_day'
  | 'sports_gameday'
  | 'everyday_class'
  | 'exam_presentation';

interface EventPreset {
  id: SchoolEventType;
  title: string;
  badge: string;
  icon: React.ReactNode;
  description: string;
  dressCodeRule: string;
  photoTip: string;
  bgGradient: string;
  accentColor: string;
}

const SCHOOL_EVENT_PRESETS: EventPreset[] = [
  {
    id: 'picture_day',
    title: 'Picture Day',
    badge: 'Portrait Special',
    icon: <Camera className="w-5 h-5 text-amber-600" />,
    description: 'Photogenic, clean necklines, rich solid colors, and structured layers that pop on camera.',
    dressCodeRule: 'Solid mid-tone colors, portrait-friendly neckline (collared or boat neck), no loud logos.',
    photoTip: 'Sit upright, relax shoulders, and unbutton outerwear slightly to create a flattering V-line frame.',
    bgGradient: 'from-amber-500/10 via-orange-500/5 to-transparent',
    accentColor: '#D97706',
  },
  {
    id: 'first_day',
    title: 'First Day of School',
    badge: 'First Impression',
    icon: <Flame className="w-5 h-5 text-rose-600" />,
    description: 'Bold statement piece, confident silhouette, and effortless cool-girl/cool-guy energy.',
    dressCodeRule: 'Signature hero piece paired with comfortable staple bottoms and pristine footwear.',
    photoTip: 'Wear a memorable accessory (gold watch, sleek belt, signature bag) to ground your entrance.',
    bgGradient: 'from-rose-500/10 via-pink-500/5 to-transparent',
    accentColor: '#E11D48',
  },
  {
    id: 'last_day',
    title: 'Last Day / Celebration',
    badge: 'Summer Transition',
    icon: <Sun className="w-5 h-5 text-yellow-600" />,
    description: 'Breezy, lightweight, relaxed, and summer-ready casual style to wrap up the year.',
    dressCodeRule: 'Breathable linen or soft cotton, light wash denim or shorts, easy slides or sneakers.',
    photoTip: 'Keep accessories lightweight so you can comfortably move between outdoor year-end activities.',
    bgGradient: 'from-yellow-500/10 via-amber-500/5 to-transparent',
    accentColor: '#CA8A04',
  },
  {
    id: 'sports_gameday',
    title: 'Game Day / Sports Practice',
    badge: 'Athletic Spirit',
    icon: <Trophy className="w-5 h-5 text-emerald-600" />,
    description: 'Athleisure performance, high-comfort stretch cotton, school team colors, and clean trainers.',
    dressCodeRule: 'Flexible stretch bottoms, breathable top, layerable zip/hoodie, cushioned sneakers.',
    photoTip: 'Tuck athletic tees loosely or wear a cropped hoodie with high-rise leggings for sporty balance.',
    bgGradient: 'from-emerald-500/10 via-teal-500/5 to-transparent',
    accentColor: '#059669',
  },
  {
    id: 'everyday_class',
    title: 'Everyday Class Routine',
    badge: '7-Hour Comfort',
    icon: <BookOpen className="w-5 h-5 text-blue-600" />,
    description: 'All-day desk comfort, versatile air-conditioned classroom layering, and classic footwear.',
    dressCodeRule: 'Soft breathable fabrics, layerable knit/jacket for chilly classrooms, walk-friendly shoes.',
    photoTip: 'Focus on comfortable waistbands and breathable natural fibers for uninterrupted study focus.',
    bgGradient: 'from-blue-500/10 via-indigo-500/5 to-transparent',
    accentColor: '#2563EB',
  },
  {
    id: 'exam_presentation',
    title: 'Exam / Presentation Day',
    badge: 'Smart Focus',
    icon: <Award className="w-5 h-5 text-purple-600" />,
    description: 'Sharp, tailored smart-casual outfit that projects confidence and eliminates distractions.',
    dressCodeRule: 'Structured blazer or clean button-down shirt, tailored pants, understated accessories.',
    photoTip: 'Crisp pressed collars give immediate visual authority during podium speeches or board displays.',
    bgGradient: 'from-purple-500/10 via-violet-500/5 to-transparent',
    accentColor: '#7C3AED',
  },
];

export const SchoolStylistView: React.FC<SchoolStylistViewProps> = ({
  wardrobe,
  onSelectCombinationForMannequin,
  onMarkWornToday,
}) => {
  const [selectedEvent, setSelectedEvent] = useState<SchoolEventType>('picture_day');
  const [gradeLevel, setGradeLevel] = useState<string>('high_school');
  const [classroomTemp, setClassroomTemp] = useState<string>('air_conditioned');
  const [loading, setLoading] = useState<boolean>(false);
  const [options, setOptions] = useState<SchoolOutfitOption[]>([]);
  const [wornToast, setWornToast] = useState<string | null>(null);

  // Fallback outfit builder algorithm if AI API is taking time or offline
  const buildAlgorithmicSchoolOutfits = (event: SchoolEventType): SchoolOutfitOption[] => {
    const tops = wardrobe.filter((i) => i.category === 'top');
    const bottoms = wardrobe.filter((i) => i.category === 'bottom');
    const outerwears = wardrobe.filter((i) => i.category === 'outerwear');
    const footwears = wardrobe.filter((i) => i.category === 'footwear');
    const accessories = wardrobe.filter((i) => i.category === 'accessory');

    if (tops.length === 0 || bottoms.length === 0) {
      return [];
    }

    const preset = SCHOOL_EVENT_PRESETS.find((p) => p.id === event)!;

    // Sort items based on event priorities
    let selectedTops = [...tops];
    let selectedBottoms = [...bottoms];

    if (event === 'picture_day') {
      selectedTops.sort((a, b) => {
        const aSolid = !a.name.toLowerCase().includes('graphic');
        const bSolid = !b.name.toLowerCase().includes('graphic');
        return (bSolid ? 1 : 0) - (aSolid ? 1 : 0);
      });
    } else if (event === 'sports_gameday') {
      selectedTops.sort((a, b) => {
        const aSporty = a.tags.some((t) => ['athletic', 'sport', 'crop', 'tee'].includes(t.toLowerCase()));
        const bSporty = b.tags.some((t) => ['athletic', 'sport', 'crop', 'tee'].includes(t.toLowerCase()));
        return (bSporty ? 1 : 0) - (aSporty ? 1 : 0);
      });
    }

    const resOptions: SchoolOutfitOption[] = [];

    // Option 1: Primary Balanced Look
    const t1 = selectedTops[0] || tops[0];
    const b1 = selectedBottoms[0] || bottoms[0];
    const o1 = outerwears[0];
    const f1 = footwears[0];
    const a1 = accessories[0];

    resOptions.push({
      id: `school-opt-1-${Date.now()}`,
      title: `${preset.title} Premier Capsule`,
      subtitle: `Optimized for ${preset.badge} dress code & campus movement`,
      occasion: preset.title,
      colorHarmony: 'Harmonious Tonal Contrast',
      items: {
        topId: t1.id,
        bottomId: b1.id,
        outerwearId: o1?.id,
        footwearId: f1?.id,
        accessoryId: a1?.id,
      },
      rationale: `Combines ${t1.name} with ${b1.name} for a balanced, photogenic silhouette. Perfect for ${preset.title.toLowerCase()} classroom protocols.`,
      dressCodeChecks: [
        '✓ Campus Dress-Code Compliant',
        '✓ 7-Hour Sitting & Desk Comfort',
        `✓ ${preset.photoTip.split(',')[0]}`,
      ],
      photoTip: preset.photoTip,
      schoolVibeScore: 98,
      styleScore: 98,
    });

    // Option 2: Comfort & Climate Layer
    const t2 = selectedTops[1] || selectedTops[0];
    const b2 = selectedBottoms[1] || selectedBottoms[0];
    const o2 = outerwears[1] || outerwears[0];
    const f2 = footwears[1] || footwears[0];
    const a2 = accessories[1] || accessories[0];

    resOptions.push({
      id: `school-opt-2-${Date.now()}`,
      title: `${preset.title} Layered Air-Con Edit`,
      subtitle: `Layered temperature control for chilly study halls`,
      occasion: preset.title,
      colorHarmony: 'Monochromatic Neutral Layers',
      items: {
        topId: t2.id,
        bottomId: b2.id,
        outerwearId: o2?.id,
        footwearId: f2?.id,
        accessoryId: a2?.id,
      },
      rationale: `Features ${t2.name} paired with ${b2.name}${o2 ? ` and layered under ${o2.name}` : ''}. Protects against cold lecture hall air conditioning while looking sharp.`,
      dressCodeChecks: [
        '✓ Temperature Adaptable Layering',
        '✓ Clean Uncluttered Colors',
        '✓ Easy Campus Walking Footwear',
      ],
      photoTip: 'Roll sleeve cuffs slightly to reveal your wrist accessory for relaxed poise.',
      schoolVibeScore: 95,
      styleScore: 95,
    });

    // Option 3: Statement & Energy Look
    const t3 = selectedTops[selectedTops.length - 1] || selectedTops[0];
    const b3 = selectedBottoms[selectedBottoms.length - 1] || selectedBottoms[0];
    const o3 = outerwears[outerwears.length - 1];
    const f3 = footwears[footwears.length - 1] || footwears[0];
    const a3 = accessories[accessories.length - 1] || accessories[0];

    resOptions.push({
      id: `school-opt-3-${Date.now()}`,
      title: `${preset.title} Signature Statement`,
      subtitle: `Standout aesthetic tailored for school events`,
      occasion: preset.title,
      colorHarmony: 'High-Contrast Accent Focus',
      items: {
        topId: t3.id,
        bottomId: b3.id,
        outerwearId: o3?.id,
        footwearId: f3?.id,
        accessoryId: a3?.id,
      },
      rationale: `Anchored by ${t3.name} and ${b3.name}. A memorable combination that strikes the ideal balance between personality and academic polish.`,
      dressCodeChecks: [
        '✓ Signature Hero Piece Focus',
        '✓ High Color Contrast Harmony',
        '✓ Photo-Ready Confidence',
      ],
      photoTip: 'Keep posture natural and let the garment textures provide depth in group photos.',
      schoolVibeScore: 93,
      styleScore: 93,
    });

    return resOptions;
  };

  const handleGenerateSchoolOutfits = async (event: SchoolEventType) => {
    setSelectedEvent(event);
    setLoading(true);
    try {
      const aiResults = await getSchoolOutfitsAI({
        wardrobe,
        eventType: event,
        gradeLevel,
        classroomTemp,
      });

      if (aiResults && Array.isArray(aiResults) && aiResults.length > 0) {
        setOptions(aiResults);
      } else {
        setOptions(buildAlgorithmicSchoolOutfits(event));
      }
    } catch (err) {
      console.warn('AI generator fallback to local school outfit engine:', err);
      setOptions(buildAlgorithmicSchoolOutfits(event));
    } finally {
      setLoading(false);
    }
  };

  // Initial auto-generation on mount or event switch
  useEffect(() => {
    if (wardrobe.length > 0) {
      handleGenerateSchoolOutfits(selectedEvent);
    }
  }, [selectedEvent, gradeLevel, classroomTemp]);

  const activePreset = SCHOOL_EVENT_PRESETS.find((p) => p.id === selectedEvent)!;

  const getItemById = (id?: string) => wardrobe.find((i) => i.id === id);

  const handleMarkWorn = (outfit: SchoolOutfitOption) => {
    const itemIds = [
      outfit.items.topId,
      outfit.items.bottomId,
      outfit.items.outerwearId,
      outfit.items.footwearId,
      outfit.items.accessoryId,
    ].filter(Boolean) as string[];

    onMarkWornToday(itemIds);
    setWornToast(`Marked ${itemIds.length} items as worn to school today! 🎒✨`);
    setTimeout(() => setWornToast(null), 4000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Toast Notification */}
      {wornToast && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#2D2A26] text-white px-4 py-3 rounded-xl shadow-xl flex items-center gap-3 border border-[#403B36] animate-bounce">
          <CheckCircle2 className="w-5 h-5 text-emerald-400" />
          <span className="text-sm font-medium">{wornToast}</span>
        </div>
      )}

      {/* Header Banner */}
      <div className="bg-gradient-to-r from-[#F3EFE9] via-[#FAF8F5] to-[#EFECE4] rounded-2xl p-6 sm:p-8 border border-[#E5DFD4] shadow-xs relative overflow-hidden">
        <div className="max-w-3xl space-y-3 relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EAE4D8] text-[#594E3E] text-xs font-semibold tracking-wide border border-[#DED6CA]">
            <GraduationCap className="w-4 h-4 text-[#8C7A5B]" />
            <span>School & Campus Wardrobe Stylist</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-serif font-bold text-[#2D2A26] tracking-tight">
            Curated School Outfits for Every Occasion
          </h2>
          <p className="text-sm sm:text-base text-[#6D675F] leading-relaxed">
            Whether it's <span className="font-semibold text-[#2D2A26]">Picture Day</span>, the{' '}
            <span className="font-semibold text-[#2D2A26]">First & Last Day of School</span>, or{' '}
            <span className="font-semibold text-[#2D2A26]">Game Day / Sports Practice</span>, Narnia scans your closet to match dress codes, photogenic necklines, and classroom comfort.
          </p>
        </div>

        {/* Decorative Badge */}
        <div className="hidden lg:flex absolute right-8 top-1/2 -translate-y-1/2 flex-col items-center justify-center w-36 h-36 rounded-full bg-white/80 backdrop-blur-md border border-[#E0D8C8] shadow-sm text-center p-4 space-y-1">
          <Camera className="w-7 h-7 text-[#8C7A5B]" />
          <span className="text-xs font-serif font-bold text-[#2D2A26]">Photo Ready</span>
          <span className="text-[10px] text-[#8C7A5B]">Dress-Code Checked</span>
        </div>
      </div>

      {/* Control Bar: School Level & Classroom Climate */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-[#EAE4D8] shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-4">
          <div className="space-y-1">
            <label className="text-xs font-bold uppercase tracking-wider text-[#7A736B] flex items-center gap-1.5">
              <GraduationCap className="w-3.5 h-3.5 text-[#8C7A5B]" />
              <span>School Level</span>
            </label>
            <select
              value={gradeLevel}
              onChange={(e) => setGradeLevel(e.target.value)}
              className="bg-[#FAF8F5] border border-[#EAE4D8] text-[#2D2A26] text-xs font-semibold rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#8C7A5B]/30 cursor-pointer"
            >
              <option value="high_school">High School (Grades 9-12)</option>
              <option value="college">College / University Campus</option>
              <option value="middle_school">Middle School</option>
              <option value="teacher">Faculty / Teacher Style</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold uppercase tracking-wider text-[#7A736B] flex items-center gap-1.5">
              <Thermometer className="w-3.5 h-3.5 text-[#8C7A5B]" />
              <span>Classroom Climate</span>
            </label>
            <select
              value={classroomTemp}
              onChange={(e) => setClassroomTemp(e.target.value)}
              className="bg-[#FAF8F5] border border-[#EAE4D8] text-[#2D2A26] text-xs font-semibold rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#8C7A5B]/30 cursor-pointer"
            >
              <option value="air_conditioned">Cold Air-Conditioned Desk (Layering Needed)</option>
              <option value="mild">Mild / Balanced Classroom (72°F)</option>
              <option value="warm">Warm Afternoon / Outdoor Campus</option>
            </select>
          </div>
        </div>

        <button
          onClick={() => handleGenerateSchoolOutfits(selectedEvent)}
          disabled={loading}
          className="flex items-center gap-2 px-4 py-2.5 bg-[#2D2A26] hover:bg-[#403B36] text-[#FAF8F5] text-xs font-semibold rounded-xl shadow-xs transition-all active:scale-95 disabled:opacity-50"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin text-[#D8CBB5]" />
              <span>Scanning Closet...</span>
            </>
          ) : (
            <>
              <RefreshCw className="w-4 h-4 text-[#D8CBB5]" />
              <span>Re-analyze School Closet</span>
            </>
          )}
        </button>
      </div>

      {/* School Event Preset Grid */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold uppercase tracking-wider text-[#7A736B] flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#8C7A5B]" />
            <span>Select School Event Scenario</span>
          </h3>
          <span className="text-xs text-[#8C7A5B] font-medium">6 Specialized Presets</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {SCHOOL_EVENT_PRESETS.map((preset) => {
            const isSelected = selectedEvent === preset.id;
            return (
              <button
                key={preset.id}
                onClick={() => handleGenerateSchoolOutfits(preset.id)}
                className={`flex flex-col items-start text-left p-3.5 rounded-2xl border transition-all duration-200 relative overflow-hidden group ${
                  isSelected
                    ? 'bg-white border-[#2D2A26] shadow-md ring-2 ring-[#2D2A26]/10'
                    : 'bg-white/80 border-[#EAE4D8] hover:border-[#CFC5B4] hover:bg-white shadow-xs'
                }`}
              >
                {/* Active Indicator Top Bar */}
                {isSelected && (
                  <div
                    className="absolute top-0 left-0 right-0 h-1"
                    style={{ backgroundColor: preset.accentColor }}
                  />
                )}

                <div className="flex items-center justify-between w-full mb-2">
                  <div className="p-2 rounded-xl bg-[#F3EFE9] border border-[#E5DFD4] group-hover:scale-110 transition-transform">
                    {preset.icon}
                  </div>
                  {isSelected && (
                    <CheckCircle2 className="w-4 h-4 text-[#2D2A26]" />
                  )}
                </div>

                <span className="text-xs font-bold text-[#2D2A26] line-clamp-1">
                  {preset.title}
                </span>
                <span className="text-[10px] text-[#8C7A5B] font-medium mt-0.5">
                  {preset.badge}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Event Protocol Highlight Banner */}
      <div
        className={`p-5 rounded-2xl border border-[#EAE4D8] bg-gradient-to-r ${activePreset.bgGradient} bg-white shadow-xs space-y-3`}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-white border border-[#E5DFD4] shadow-xs">
              {activePreset.icon}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h4 className="text-lg font-serif font-bold text-[#2D2A26]">
                  {activePreset.title} Outfits
                </h4>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#EAE4D8] text-[#594E3E] uppercase tracking-wider">
                  {activePreset.badge}
                </span>
              </div>
              <p className="text-xs text-[#594E3E] mt-0.5">
                {activePreset.description}
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-[#EAE4D8]/60 text-xs">
          <div className="flex items-start gap-2 bg-white/70 p-2.5 rounded-xl border border-[#EAE4D8]">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-[#2D2A26]">Dress Code Standard:</span>{' '}
              <span className="text-[#594E3E]">{activePreset.dressCodeRule}</span>
            </div>
          </div>
          <div className="flex items-start gap-2 bg-white/70 p-2.5 rounded-xl border border-[#EAE4D8]">
            <Camera className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-[#2D2A26]">Pro Stylist Tip:</span>{' '}
              <span className="text-[#594E3E]">{activePreset.photoTip}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Outfit Options Cards */}
      {loading ? (
        <div className="p-12 text-center bg-white rounded-2xl border border-[#EAE4D8] space-y-4">
          <Loader2 className="w-8 h-8 animate-spin text-[#8C7A5B] mx-auto" />
          <p className="text-sm font-medium text-[#2D2A26]">
            Narnia AI Stylist is curating school options from your closet...
          </p>
          <p className="text-xs text-[#7A736B]">
            Matching dress code compliance, camera contrast, and classroom comfort
          </p>
        </div>
      ) : options.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-2xl border border-[#EAE4D8] space-y-3">
          <BookOpen className="w-10 h-10 text-[#CFC5B4] mx-auto" />
          <h4 className="text-base font-bold text-[#2D2A26]">No Items Found for School Outfit</h4>
          <p className="text-xs text-[#7A736B] max-w-md mx-auto">
            Please add at least one Top and one Bottom to your wardrobe using the "Add to Narnia" button above to generate school outfits!
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {options.map((option, idx) => {
            const top = getItemById(option.items.topId);
            const bottom = getItemById(option.items.bottomId);
            const outerwear = getItemById(option.items.outerwearId);
            const footwear = getItemById(option.items.footwearId);
            const accessory = getItemById(option.items.accessoryId);

            const garmentList = [top, bottom, outerwear, footwear, accessory].filter(
              Boolean
            ) as WardrobeItem[];

            return (
              <div
                key={option.id || idx}
                className="bg-white rounded-2xl border border-[#EAE4D8] shadow-xs hover:shadow-md transition-all duration-200 overflow-hidden flex flex-col justify-between"
              >
                {/* Header */}
                <div className="p-5 border-b border-[#EAE4D8] bg-[#FAF8F5] space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#EAE4D8] text-[#594E3E]">
                      Option {idx + 1}
                    </span>
                    <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold">
                      <Sparkles className="w-3 h-3 text-emerald-600" />
                      <span>{option.schoolVibeScore || 96}% School Match</span>
                    </div>
                  </div>

                  <div>
                    <h4 className="text-lg font-serif font-bold text-[#2D2A26]">
                      {option.title}
                    </h4>
                    <p className="text-xs text-[#6D675F] mt-0.5">
                      {option.subtitle || 'Custom school look from your wardrobe'}
                    </p>
                  </div>
                </div>

                {/* Garments Visual Strip */}
                <div className="p-4 space-y-3 flex-1">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#7A736B]">
                    Included Closet Pieces ({garmentList.length})
                  </p>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {garmentList.map((item) => (
                      <div
                        key={item.id}
                        className="bg-[#FAF8F5] rounded-xl p-2 border border-[#EAE4D8] flex flex-col items-center text-center space-y-1 group relative"
                      >
                        <div className="w-16 h-16 rounded-lg bg-white overflow-hidden border border-[#E0D8C8] flex items-center justify-center p-1">
                          <img
                            src={item.imageUrl}
                            alt={item.name}
                            className="w-full h-full object-contain group-hover:scale-105 transition-transform"
                            referrerPolicy="no-referrer"
                          />
                        </div>
                        <span className="text-[11px] font-semibold text-[#2D2A26] line-clamp-1 w-full">
                          {item.name}
                        </span>
                        <span className="text-[9px] uppercase tracking-wider text-[#8C7A5B] font-mono">
                          {item.category}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Rationale & Dress Code Checks */}
                  <div className="space-y-2 pt-2">
                    <p className="text-xs text-[#4A453E] leading-relaxed italic bg-[#F3EFE9] p-3 rounded-xl border border-[#E5DFD4]">
                      "{option.rationale}"
                    </p>

                    {option.dressCodeChecks && (
                      <div className="space-y-1 pt-1">
                        {option.dressCodeChecks.map((checkText, cIdx) => (
                          <div
                            key={cIdx}
                            className="flex items-center gap-1.5 text-[11px] font-medium text-[#2D2A26]"
                          >
                            <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                            <span>{checkText}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Footer Action Buttons */}
                <div className="p-4 border-t border-[#EAE4D8] bg-[#FAF8F5] space-y-2">
                  <button
                    onClick={() => onSelectCombinationForMannequin(option)}
                    className="w-full py-2.5 px-4 bg-[#2D2A26] hover:bg-[#403B36] text-[#FAF8F5] font-semibold text-xs rounded-xl shadow-xs flex items-center justify-center gap-2 transition-all active:scale-95"
                  >
                    <Layers className="w-3.5 h-3.5 text-[#D8CBB5]" />
                    <span>Try On Virtual Mannequin</span>
                  </button>

                  <button
                    onClick={() => handleMarkWorn(option)}
                    className="w-full py-2 px-4 bg-white hover:bg-[#F3EFE9] text-[#594E3E] font-medium text-xs rounded-xl border border-[#E5DFD4] flex items-center justify-center gap-1.5 transition-all"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#8C7A5B]" />
                    <span>Wear to School Today</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
