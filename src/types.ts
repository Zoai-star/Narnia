export type Category = 'top' | 'bottom' | 'outerwear' | 'footwear' | 'accessory';

export type Season = 'spring' | 'summer' | 'autumn' | 'winter' | 'all-season';

export type Formality = 'casual' | 'smart-casual' | 'business' | 'formal' | 'lounge';

export interface WardrobeItem {
  id: string;
  name: string;
  category: Category;
  imageUrl: string;
  sourceLink?: string; // Online shopping link or reference URL
  colors: string[];
  seasons: Season[];
  formality: Formality;
  lastWornDate: string; // ISO string YYYY-MM-DD
  addedDate: string; // ISO string YYYY-MM-DD
  tags: string[];
  favorite?: boolean;
}

export interface MannequinState {
  accessoryId?: string;
  topId?: string;
  outerwearId?: string;
  bottomId?: string;
  footwearId?: string;
}

export interface OutfitCombination {
  id: string;
  title: string;
  subtitle?: string;
  items: {
    accessoryId?: string;
    topId?: string;
    outerwearId?: string;
    bottomId?: string;
    footwearId?: string;
  };
  rationale: string;
  occasion: string;
  colorHarmony: string;
  styleScore: number;
}

export interface StylePersona {
  personaTitle: string;
  tagline: string;
  summary: string;
  primaryAesthetic: string;
  colorPalette: {
    name: string;
    hexCode: string;
    role: 'dominant' | 'accent' | 'neutral';
  }[];
  formalityBreakdown: {
    casualPct: number;
    smartCasualPct: number;
    formalPct: number;
  };
  signaturePieces: string[];
  styleStrengths: string[];
  recommendedAdditions: {
    itemType: string;
    reason: string;
  }[];
}

export interface UnusedItemAdvice {
  itemId: string;
  status: 'unused_3_months' | 'never_worn';
  daysUnworn: number;
  stylingTip: string;
  actionRecommendation: 'keep_style' | 'alter_tailor' | 'donate_archive';
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  username: string;
  avatarColor: string;
  avatarIcon?: string;
  bio?: string;
  joinedAt: string;
}

export interface AuthResponse {
  success: boolean;
  user?: UserProfile;
  token?: string;
  message?: string;
  error?: string;
}
