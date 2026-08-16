import { WardrobeItem, OutfitCombination, StylePersona, MannequinState, UserProfile, AuthResponse } from '../types';

export async function registerUser(data: {
  name: string;
  email: string;
  username?: string;
  password: string;
  avatarColor?: string;
  bio?: string;
}): Promise<AuthResponse> {
  const res = await fetch('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(json.error || 'Failed to register account');
  }
  return json;
}

export async function loginUser(data: {
  emailOrUsername: string;
  password: string;
}): Promise<AuthResponse> {
  const res = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(json.error || 'Invalid credentials');
  }
  return json;
}

export async function guestLoginUser(): Promise<AuthResponse> {
  const res = await fetch('/api/auth/guest', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(json.error || 'Failed to initialize guest session');
  }
  return json;
}

export async function fetchCurrentProfile(userId: string): Promise<UserProfile | null> {
  try {
    const res = await fetch('/api/auth/me', {
      headers: { 'x-user-id': userId },
    });
    if (!res.ok) return null;
    const json = await res.json();
    return json.user || null;
  } catch (e) {
    console.warn('Failed to verify profile:', e);
    return null;
  }
}

export async function analyzeItemAI(params: {
  linkUrl?: string;
  imageBase64?: string;
  mimeType?: string;
  textPrompt?: string;
}): Promise<any> {
  const res = await fetch('/api/gemini/analyze-item', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to analyze item with AI');
  }
  return res.json();
}

export async function suggestOutfitAI(params: {
  wardrobe: WardrobeItem[];
  anchorItemId?: string;
  occasion?: string;
  currentMannequin?: MannequinState;
}): Promise<OutfitCombination> {
  const res = await fetch('/api/gemini/suggest-outfit', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to suggest combination on mannequin');
  }
  return res.json();
}

export async function decideCombinationsAI(params: {
  wardrobe: WardrobeItem[];
  occasion: string;
  anchorItemId?: string;
  customVibe?: string;
}): Promise<OutfitCombination[]> {
  const res = await fetch('/api/gemini/decide-combinations', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to generate combination options');
  }
  return res.json();
}

export async function getStylePersonaAI(wardrobe: WardrobeItem[]): Promise<StylePersona> {
  const res = await fetch('/api/gemini/style-analysis', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ wardrobe }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to analyze style persona');
  }
  return res.json();
}

export async function getUnusedItemAdviceAI(
  unusedItem: WardrobeItem & { daysUnworn: number },
  allWardrobe: WardrobeItem[]
): Promise<{ stylingTip: string; actionRecommendation: 'keep_style' | 'alter_tailor' | 'donate_archive' }> {
  const res = await fetch('/api/gemini/unused-advice', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ unusedItem, allWardrobe }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to generate styling advice for unused item');
  }
  return res.json();
}

export async function getItemStylingTipAI(
  item: WardrobeItem,
  allWardrobe: WardrobeItem[] = []
): Promise<{
  stylingTip: string;
  stylingVibe: string;
  fabricCare: string;
  colorPairings: string[];
}> {
  const res = await fetch('/api/gemini/item-styling-tip', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ item, allWardrobe }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to generate styling tip for item');
  }
  return res.json();
}

export interface SchoolOutfitOption extends OutfitCombination {
  dressCodeChecks?: string[];
  photoTip?: string;
  schoolVibeScore?: number;
}

export async function getSchoolOutfitsAI(params: {
  wardrobe: WardrobeItem[];
  eventType: string;
  gradeLevel?: string;
  classroomTemp?: string;
}): Promise<SchoolOutfitOption[]> {
  const res = await fetch('/api/gemini/school-outfits', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to generate school outfits');
  }
  return res.json();
}

export async function fetchServerWardrobe(userId?: string): Promise<WardrobeItem[] | null> {
  try {
    const res = await fetch(`/api/wardrobe${userId ? `?userId=${encodeURIComponent(userId)}` : ''}`, {
      headers: userId ? { 'x-user-id': userId } : {},
    });
    if (!res.ok) return null;
    const data = await res.json();
    if (data.success && Array.isArray(data.items)) {
      return data.items;
    }
    return null;
  } catch (e) {
    console.warn('Failed to fetch wardrobe from server:', e);
    return null;
  }
}

export async function saveServerWardrobe(items: WardrobeItem[], userId?: string): Promise<boolean> {
  try {
    const res = await fetch('/api/wardrobe', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(userId ? { 'x-user-id': userId } : {}),
      },
      body: JSON.stringify({ items, userId }),
    });
    return res.ok;
  } catch (e) {
    console.warn('Failed to save wardrobe to server:', e);
    return false;
  }
}


