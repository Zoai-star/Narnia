import express, { Request, Response } from 'express';
import path from 'path';
import fs from 'fs';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '20mb' }));

// Wardrobe Server Persistence File & User Vaults
const DATA_DIR = path.join(process.cwd(), 'data');
const USERS_FILE_PATH = path.join(DATA_DIR, 'users.json');
const WARDROBES_DIR = path.join(DATA_DIR, 'wardrobes');
const LEGACY_WARDROBE_FILE_PATH = path.join(DATA_DIR, 'user_wardrobe.json');

function ensureDataDirs() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(WARDROBES_DIR)) {
    fs.mkdirSync(WARDROBES_DIR, { recursive: true });
  }
  if (!fs.existsSync(USERS_FILE_PATH)) {
    fs.writeFileSync(USERS_FILE_PATH, JSON.stringify([], null, 2), 'utf-8');
  }
}

interface ServerUser {
  id: string;
  name: string;
  email: string;
  username: string;
  passwordHash: string;
  avatarColor: string;
  avatarIcon?: string;
  bio?: string;
  joinedAt: string;
}

function loadUsers(): ServerUser[] {
  ensureDataDirs();
  try {
    if (fs.existsSync(USERS_FILE_PATH)) {
      const data = fs.readFileSync(USERS_FILE_PATH, 'utf-8');
      return JSON.parse(data);
    }
  } catch (e) {
    console.error('Error reading users file:', e);
  }
  return [];
}

function saveUsers(users: ServerUser[]) {
  ensureDataDirs();
  fs.writeFileSync(USERS_FILE_PATH, JSON.stringify(users, null, 2), 'utf-8');
}

function sanitizeId(id: string): string {
  return id.replace(/[^a-zA-Z0-9_-]/g, '_');
}

function getUserWardrobePath(userId?: string): string {
  ensureDataDirs();
  if (userId) {
    return path.join(WARDROBES_DIR, `${sanitizeId(userId)}.json`);
  }
  return LEGACY_WARDROBE_FILE_PATH;
}

// -------------------------------------------------------------
// AUTHENTICATION API ENDPOINTS
// -------------------------------------------------------------

// POST /api/auth/register
app.post('/api/auth/register', (req: Request, res: Response) => {
  try {
    const { name, email, username, password, avatarColor, avatarIcon, bio } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required' });
    }

    const users = loadUsers();
    const cleanEmail = email.trim().toLowerCase();
    const cleanUsername = (username || name.split(' ')[0] || 'fashionista').trim().toLowerCase().replace(/\s+/g, '_');

    const existingUser = users.find(
      (u) => u.email.toLowerCase() === cleanEmail || u.username.toLowerCase() === cleanUsername
    );
    if (existingUser) {
      return res.status(400).json({ error: 'An account with this email or username already exists' });
    }

    const newUser: ServerUser = {
      id: `user_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      name: name.trim(),
      email: cleanEmail,
      username: cleanUsername,
      passwordHash: password, // Simple auth token for lightweight private vaults
      avatarColor: avatarColor || '#F5D061',
      avatarIcon: avatarIcon || 'sparkles',
      bio: bio || 'Fashion curator at Narnia Closet',
      joinedAt: new Date().toISOString(),
    };

    users.push(newUser);
    saveUsers(users);

    // Initialize user's wardrobe file as clear empty slate
    const userWardrobeFile = getUserWardrobePath(newUser.id);
    fs.writeFileSync(userWardrobeFile, JSON.stringify([], null, 2), 'utf-8');

    const { passwordHash, ...safeUser } = newUser;
    return res.json({
      success: true,
      user: safeUser,
      token: `token_${newUser.id}_${Date.now()}`,
      message: 'Account created with a clear slate wardrobe!',
    });
  } catch (err: any) {
    console.error('Error registering user:', err);
    res.status(500).json({ error: 'Failed to create user account' });
  }
});

// POST /api/auth/login
app.post('/api/auth/login', (req: Request, res: Response) => {
  try {
    const { emailOrUsername, password } = req.body;
    if (!emailOrUsername || !password) {
      return res.status(400).json({ error: 'Email/Username and password are required' });
    }

    const users = loadUsers();
    const query = emailOrUsername.trim().toLowerCase();

    const user = users.find(
      (u) =>
        (u.email.toLowerCase() === query || u.username.toLowerCase() === query) &&
        u.passwordHash === password
    );

    if (!user) {
      return res.status(401).json({ error: 'Invalid login credentials. Please check your username/email and password.' });
    }

    const { passwordHash, ...safeUser } = user;
    return res.json({
      success: true,
      user: safeUser,
      token: `token_${user.id}_${Date.now()}`,
    });
  } catch (err: any) {
    console.error('Error logging in:', err);
    res.status(500).json({ error: 'Failed to log in' });
  }
});

// POST /api/auth/guest (Instant Clear Slate Guest Session)
app.post('/api/auth/guest', (req: Request, res: Response) => {
  try {
    const guestUser: ServerUser = {
      id: `guest_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      name: 'Guest Fashionista',
      email: `guest_${Date.now()}@narnia.closet`,
      username: `guest_${Math.random().toString(36).substring(2, 6)}`,
      passwordHash: 'guest',
      avatarColor: '#F59E0B',
      avatarIcon: 'user',
      bio: 'Temporary guest session (Clear slate)',
      joinedAt: new Date().toISOString(),
    };

    const users = loadUsers();
    users.push(guestUser);
    saveUsers(users);

    const userWardrobeFile = getUserWardrobePath(guestUser.id);
    fs.writeFileSync(userWardrobeFile, JSON.stringify([], null, 2), 'utf-8');

    const { passwordHash, ...safeUser } = guestUser;
    return res.json({
      success: true,
      user: safeUser,
      token: `token_${guestUser.id}_${Date.now()}`,
    });
  } catch (err: any) {
    console.error('Error creating guest account:', err);
    res.status(500).json({ error: 'Failed to start guest session' });
  }
});

// GET /api/auth/me
app.get('/api/auth/me', (req: Request, res: Response) => {
  try {
    const userId = (req.headers['x-user-id'] as string) || (req.query.userId as string);
    if (!userId) {
      return res.status(401).json({ error: 'Not authenticated' });
    }

    const users = loadUsers();
    const user = users.find((u) => u.id === userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const { passwordHash, ...safeUser } = user;
    return res.json({ success: true, user: safeUser });
  } catch (err: any) {
    console.error('Error fetching auth user:', err);
    res.status(500).json({ error: 'Failed to authenticate' });
  }
});

// -------------------------------------------------------------
// USER-SCOPED WARDROBE API ENDPOINTS
// -------------------------------------------------------------

// GET saved wardrobe from server disk (User-scoped or fallback)
app.get('/api/wardrobe', (req: Request, res: Response) => {
  try {
    ensureDataDirs();
    const userId = (req.headers['x-user-id'] as string) || (req.query.userId as string);
    const targetFile = getUserWardrobePath(userId);

    if (fs.existsSync(targetFile)) {
      const data = fs.readFileSync(targetFile, 'utf-8');
      const items = JSON.parse(data);
      if (Array.isArray(items)) {
        return res.json({ success: true, items, source: 'server_disk', userId: userId || 'legacy' });
      }
    }
    return res.json({ success: true, items: [], source: 'empty_clear_slate', userId: userId || 'legacy' });
  } catch (err: any) {
    console.error('Error reading wardrobe file from server disk:', err);
    res.status(500).json({ error: 'Failed to read server wardrobe' });
  }
});

// POST / SAVE wardrobe to server disk (User-scoped)
app.post('/api/wardrobe', (req: Request, res: Response) => {
  try {
    ensureDataDirs();
    const userId = (req.headers['x-user-id'] as string) || (req.body.userId as string);
    const { items } = req.body;
    const targetFile = getUserWardrobePath(userId);

    if (Array.isArray(items)) {
      fs.writeFileSync(targetFile, JSON.stringify(items, null, 2), 'utf-8');
      return res.json({ success: true, count: items.length, userId: userId || 'legacy' });
    }
    res.status(400).json({ error: 'Invalid items array' });
  } catch (err: any) {
    console.error('Error saving wardrobe file to server disk:', err);
    res.status(500).json({ error: 'Failed to save server wardrobe' });
  }
});


// Helper to initialize Gemini client lazily
function getAIClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY environment variable is required.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// 1. Analyze link or photo upload to extract item details
app.post('/api/gemini/analyze-item', async (req: Request, res: Response) => {
  try {
    const { linkUrl, imageBase64, mimeType, textPrompt, currentWardrobeNames } = req.body;
    const ai = getAIClient();

    let parts: any[] = [];
    let promptText = `You are an expert fashion curator and wardrobe cataloguer.
Analyze the provided garment image, shopping link, or description and extract structured fashion metadata.

If a link is provided (${linkUrl || 'none'}), deduce the likely garment from the URL path, brand name, and keywords, or from the accompanying image/description.
Ensure the category is strictly one of: 'top', 'bottom', 'outerwear', 'footwear', 'accessory'.
Ensure formality is strictly one of: 'casual', 'smart-casual', 'business', 'formal', 'lounge'.

Return a JSON object matching the requested schema.`;

    if (imageBase64) {
      parts.push({
        inlineData: {
          mimeType: mimeType || 'image/jpeg',
          data: imageBase64.replace(/^data:image\/\w+;base64,/, ''),
        },
      });
    }

    if (linkUrl) {
      promptText += `\nProduct Link URL to analyze: "${linkUrl}"`;
    }
    if (textPrompt) {
      promptText += `\nUser notes/description: "${textPrompt}"`;
    }

    parts.push({ text: promptText });

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: { parts },
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            name: {
              type: Type.STRING,
              description: 'A clean, descriptive item name (e.g., "Oversized Oatmeal Cashmere Sweater").',
            },
            category: {
              type: Type.STRING,
              description: 'One of: top, bottom, outerwear, footwear, accessory.',
            },
            colors: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'Main color names (e.g., ["Oatmeal Beige", "Cream"]).',
            },
            seasons: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'Appropriate seasons from: spring, summer, autumn, winter, all-season.',
            },
            formality: {
              type: Type.STRING,
              description: 'One of: casual, smart-casual, business, formal, lounge.',
            },
            tags: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: '3-5 descriptive style tags (e.g., ["knitwear", "cozy", "relaxed", "minimal"]).',
            },
            reasoning: {
              type: Type.STRING,
              description: 'Brief stylist note on the fabric, cut, and versatility of this piece.',
            },
          },
          required: ['name', 'category', 'colors', 'seasons', 'formality', 'tags'],
        },
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    res.json(parsed);
  } catch (err: any) {
    console.error('Error in /api/gemini/analyze-item:', err);
    res.status(500).json({ error: err.message || 'Failed to analyze item' });
  }
});

// 2. Suggest combination on the mannequin
app.post('/api/gemini/suggest-outfit', async (req: Request, res: Response) => {
  try {
    const { wardrobe, anchorItemId, occasion, currentMannequin } = req.body;
    const ai = getAIClient();

    const promptText = `You are a celebrity fashion stylist and wardrobe architect.
Analyze the user's wardrobe inventory and generate a high-style, cohesive Outfit Combination to put on the mannequin.
Wardrobe inventory (JSON):
${JSON.stringify(wardrobe.map((w: any) => ({
  id: w.id,
  name: w.name,
  category: w.category,
  colors: w.colors,
  formality: w.formality,
  tags: w.tags
})))}

${anchorItemId ? `IMPORTANT: You MUST include item ID "${anchorItemId}" in the combination!` : ''}
${occasion ? `Target occasion / vibe: "${occasion}"` : 'Target occasion: Versatile & stylish everyday wear.'}

Rules:
1. Select at most ONE item per category (top, bottom, outerwear, footwear, accessory).
2. Every outfit should preferably have at least a top, bottom, and footwear. Outerwear and accessory are optional but recommended if they elevate the look.
3. Only use existing item IDs from the wardrobe inventory.

Return JSON matching the schema.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: promptText,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            title: {
              type: Type.STRING,
              description: 'Catchy outfit name (e.g., "The Parisian Weekend Edit").',
            },
            subtitle: {
              type: Type.STRING,
              description: 'Short aesthetic subtitle (e.g., "Relaxed tailoring with textured knitwear").',
            },
            items: {
              type: Type.OBJECT,
              properties: {
                topId: { type: Type.STRING },
                bottomId: { type: Type.STRING },
                outerwearId: { type: Type.STRING },
                footwearId: { type: Type.STRING },
                accessoryId: { type: Type.STRING },
              },
            },
            rationale: {
              type: Type.STRING,
              description: '2-3 sentences explaining why these pieces work together on the mannequin (silhouette, proportion, fabric contrast).',
            },
            occasion: {
              type: Type.STRING,
              description: 'The ideal occasion for this outfit.',
            },
            colorHarmony: {
              type: Type.STRING,
              description: 'Brief description of the color palette harmony (e.g., "Monochromatic Navy with Earth Tone Accent").',
            },
            styleScore: {
              type: Type.NUMBER,
              description: 'Style harmony rating from 85 to 99.',
            },
          },
          required: ['id', 'title', 'items', 'rationale', 'colorHarmony', 'styleScore'],
        },
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    res.json(parsed);
  } catch (err: any) {
    console.error('Error in /api/gemini/suggest-outfit:', err);
    res.status(500).json({ error: err.message || 'Failed to suggest outfit' });
  }
});

// 3. Decide combinations ("Help Me Decide")
app.post('/api/gemini/decide-combinations', async (req: Request, res: Response) => {
  try {
    const { wardrobe, occasion, anchorItemId, customVibe } = req.body;
    const ai = getAIClient();

    const promptText = `You are a master personal stylist helping the user decide what to wear.
The user needs 3 DISTINCT, beautifully curated outfit combination options for:
Occasion / Goal: "${occasion}"
${customVibe ? `Custom Vibe/Weather: "${customVibe}"` : ''}
${anchorItemId ? `Must incorporate item ID: "${anchorItemId}"` : ''}

Wardrobe inventory:
${JSON.stringify(wardrobe.map((w: any) => ({
  id: w.id,
  name: w.name,
  category: w.category,
  colors: w.colors,
  formality: w.formality
})))}

Generate 3 options with different aesthetics (e.g., Option 1: Classic & Clean, Option 2: Textured & Layered, Option 3: Modern & Effortless).
Each option MUST only use valid item IDs from the wardrobe inventory.

Return an ARRAY of 3 outfit objects in JSON.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: promptText,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              title: { type: Type.STRING },
              subtitle: { type: Type.STRING },
              items: {
                type: Type.OBJECT,
                properties: {
                  topId: { type: Type.STRING },
                  bottomId: { type: Type.STRING },
                  outerwearId: { type: Type.STRING },
                  footwearId: { type: Type.STRING },
                  accessoryId: { type: Type.STRING },
                },
              },
              rationale: { type: Type.STRING },
              occasion: { type: Type.STRING },
              colorHarmony: { type: Type.STRING },
              styleScore: { type: Type.NUMBER },
            },
            required: ['id', 'title', 'items', 'rationale', 'colorHarmony', 'styleScore'],
          },
        },
      },
    });

    const parsed = JSON.parse(response.text || '[]');
    res.json(parsed);
  } catch (err: any) {
    console.error('Error in /api/gemini/decide-combinations:', err);
    res.status(500).json({ error: err.message || 'Failed to decide combinations' });
  }
});

// 4. Style Persona & DNA Analysis ("Tell u your style")
app.post('/api/gemini/style-analysis', async (req: Request, res: Response) => {
  try {
    const { wardrobe } = req.body;
    const ai = getAIClient();

    const promptText = `Analyze this user's entire wardrobe collection and generate their definitive Personal Style ID / Persona.
Wardrobe collection:
${JSON.stringify(wardrobe.map((w: any) => ({
  name: w.name,
  category: w.category,
  colors: w.colors,
  formality: w.formality,
  tags: w.tags
})))}

Evaluate:
1. Core aesthetic persona (e.g., "Elevated Scandinavian Minimalist", "Classic Ivy League with Modern Tailoring").
2. Color palette (3 dominant colors and 1-2 accent colors with realistic HEX codes).
3. Formality breakdown (% casual, % smart-casual, % formal - should sum to 100%).
4. Signature pieces in their closet.
5. Style strengths & what makes their taste cohesive.
6. Recommended wardrobe additions (what 2 specific staple items would elevate their outfits even further).

Return a structured JSON object matching the schema.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: promptText,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            personaTitle: {
              type: Type.STRING,
              description: 'An evocative 3-4 word style archetype title (e.g., "Modern Architectural Minimalist").',
            },
            tagline: {
              type: Type.STRING,
              description: 'A punchy 1-sentence aesthetic tagline.',
            },
            summary: {
              type: Type.STRING,
              description: 'A rich 2-3 paragraph analysis of their personal style identity, tailoring preference, and vibe.',
            },
            primaryAesthetic: {
              type: Type.STRING,
              description: 'Primary fashion school/aesthetic (e.g., "Quiet Luxury & Tailored Casual").',
            },
            colorPalette: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  hexCode: { type: Type.STRING },
                  role: { type: Type.STRING, description: 'dominant, accent, or neutral' },
                },
              },
            },
            formalityBreakdown: {
              type: Type.OBJECT,
              properties: {
                casualPct: { type: Type.NUMBER },
                smartCasualPct: { type: Type.NUMBER },
                formalPct: { type: Type.NUMBER },
              },
            },
            signaturePieces: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'Names of 3-4 signature items in their wardrobe.',
            },
            styleStrengths: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: '3 bullet points on their wardrobe strengths.',
            },
            recommendedAdditions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  itemType: { type: Type.STRING },
                  reason: { type: Type.STRING },
                },
              },
            },
          },
          required: [
            'personaTitle',
            'tagline',
            'summary',
            'primaryAesthetic',
            'colorPalette',
            'formalityBreakdown',
            'signaturePieces',
            'styleStrengths',
            'recommendedAdditions',
          ],
        },
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    res.json(parsed);
  } catch (err: any) {
    console.error('Error in /api/gemini/style-analysis:', err);
    res.status(500).json({ error: err.message || 'Failed to analyze style' });
  }
});

// 5. 3-Month Unused Audit styling advice
app.post('/api/gemini/unused-advice', async (req: Request, res: Response) => {
  try {
    const { unusedItem, allWardrobe } = req.body;
    const ai = getAIClient();

    const promptText = `You are an expert closet curator. The user has an item they haven't worn in over 3 months (90 days):
Unused Item: "${unusedItem.name}" (Category: ${unusedItem.category}, Colors: ${unusedItem.colors.join(', ')}, Tags: ${unusedItem.tags.join(', ')})
Days Unworn: ${unusedItem.daysUnworn}

Other items available in wardrobe:
${JSON.stringify(allWardrobe.map((w: any) => ({
  id: w.id,
  name: w.name,
  category: w.category
})))}

Provide:
1. A fresh, inspiring styling tip on how to style "${unusedItem.name}" this week so it doesn't stay forgotten.
2. An action recommendation: 'keep_style' (keep & wear), 'alter_tailor' (needs tailoring/tweaking), or 'donate_archive' (if it no longer fits their vibe).

Return JSON matching the schema.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: promptText,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            stylingTip: {
              type: Type.STRING,
              description: 'An actionable outfit formula or styling trick to wear this piece.',
            },
            actionRecommendation: {
              type: Type.STRING,
              description: 'One of: keep_style, alter_tailor, donate_archive',
            },
          },
          required: ['stylingTip', 'actionRecommendation'],
        },
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    res.json(parsed);
  } catch (err: any) {
    console.error('Error in /api/gemini/unused-advice:', err);
    res.status(500).json({ error: err.message || 'Failed to get unused advice' });
  }
});

// 6. Specific single-item styling tip generator
app.post('/api/gemini/item-styling-tip', async (req: Request, res: Response) => {
  try {
    const { item, allWardrobe = [] } = req.body;
    const ai = getAIClient();

    const promptText = `You are a high-fashion stylist and wardrobe curator. Provide specific, tailored styling advice for this exact clothing product:
Product Name: "${item.name}"
Category: ${item.category}
Colors: ${(item.colors || []).join(', ')}
Seasons: ${(item.seasons || []).join(', ')}
Formality: ${item.formality || 'casual'}
Tags: ${(item.tags || []).join(', ')}

Available wardrobe items to pair with:
${JSON.stringify((allWardrobe || []).map((w: any) => ({ name: w.name, category: w.category, colors: w.colors })))}

Tasks:
1. Provide a detailed, product-specific styling tip for "${item.name}". Refer specifically to its unique silhouette, garment type (e.g., boat neck, crop top, tailored trousers, linen shirt, sneakers, etc.), and color palette. Suggest 2 concrete outfit pairing formulas using complementary garments.
2. Provide a 2-4 word aesthetic "stylingVibe" (e.g. "Parisian Minimalist", "Coastal Granola", "Sartorial Tailored", "Quiet Luxury Knitwear").
3. Suggest a 1-sentence "fabricCare" recommendation appropriate for this piece.
4. List 3-4 complementary color names in "colorPairings".

Return JSON matching the schema.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: promptText,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            stylingTip: {
              type: Type.STRING,
              description: 'Highly detailed, product-specific styling advice and outfit pairing formulas.',
            },
            stylingVibe: {
              type: Type.STRING,
              description: 'Concise 2-4 word aesthetic descriptor.',
            },
            fabricCare: {
              type: Type.STRING,
              description: '1-sentence fabric care tip.',
            },
            colorPairings: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: '3-4 complementary colors to pair with this piece.',
            },
          },
          required: ['stylingTip', 'stylingVibe', 'fabricCare', 'colorPairings'],
        },
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    res.json(parsed);
  } catch (err: any) {
    console.error('Error in /api/gemini/item-styling-tip:', err);
    res.status(500).json({ error: err.message || 'Failed to generate item styling tip' });
  }
});

// 7. School Outfit Stylist Generator
app.post('/api/gemini/school-outfits', async (req: Request, res: Response) => {
  try {
    const { wardrobe, eventType = 'everyday_class', gradeLevel = 'high_school', classroomTemp = 'air_conditioned' } = req.body;
    const ai = getAIClient();

    const promptText = `You are an expert high school and college wardrobe stylist. The student needs 3 outfit recommendations from their existing closet for this school scenario:
School Event: "${eventType}" (Options: picture_day, first_day, last_day, sports_gameday, everyday_class, exam_presentation)
School Level: "${gradeLevel}"
Classroom Environment: "${classroomTemp}"

Student's Wardrobe Inventory:
${JSON.stringify(wardrobe.map((w: any) => ({
  id: w.id,
  name: w.name,
  category: w.category,
  colors: w.colors,
  formality: w.formality,
  tags: w.tags
})))}

Generate 3 DISTINCT outfit options using ONLY existing item IDs from the inventory.
Each option must include:
1. "title": catchy school-themed title (e.g. "Picture Day Portrait Polish", "First Day Statement", "Game Day Athleisure")
2. "subtitle": short summary
3. "items": object with topId, bottomId, outerwearId, footwearId, accessoryId (using valid item IDs from wardrobe)
4. "rationale": why this combination fits the chosen school event and climate
5. "dressCodeChecks": array of 3 short checkmarks (e.g. ["✓ Photo-ready solid colors", "✓ Desk-sitting comfort", "✓ Easy campus walking"])
6. "photoTip": specialized tip for looking great on camera, in class, or on the field during this event
7. "schoolVibeScore": number between 88 and 99

Return an ARRAY of 3 objects in JSON format.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: promptText,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              title: { type: Type.STRING },
              subtitle: { type: Type.STRING },
              items: {
                type: Type.OBJECT,
                properties: {
                  topId: { type: Type.STRING },
                  bottomId: { type: Type.STRING },
                  outerwearId: { type: Type.STRING },
                  footwearId: { type: Type.STRING },
                  accessoryId: { type: Type.STRING },
                },
              },
              rationale: { type: Type.STRING },
              dressCodeChecks: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              photoTip: { type: Type.STRING },
              schoolVibeScore: { type: Type.NUMBER },
            },
            required: ['id', 'title', 'subtitle', 'items', 'rationale', 'dressCodeChecks', 'photoTip', 'schoolVibeScore'],
          },
        },
      },
    });

    const parsed = JSON.parse(response.text || '[]');
    res.json(parsed);
  } catch (err: any) {
    console.error('Error in /api/gemini/school-outfits:', err);
    res.status(500).json({ error: err.message || 'Failed to generate school outfits' });
  }
});

// Vite middleware setup for dev vs prod
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        allowedHosts: true as const,
        host: '0.0.0.0',
        hmr: process.env.DISABLE_HMR !== 'true',
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
