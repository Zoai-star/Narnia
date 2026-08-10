// Brand logo extractor and resolver utility

const KNOWN_BRAND_DOMAINS: Record<string, string> = {
  edikted: 'edikted.com',
  hollister: 'hollisterco.com',
  'hollister co': 'hollisterco.com',
  garage: 'garageclothing.com',
  pacsun: 'pacsun.com',
  'princess polly': 'princesspolly.com',
  princesspolly: 'princesspolly.com',
  shein: 'shein.com',
  cider: 'shopcider.com',
  jcrew: 'jcrew.com',
  'j.crew': 'jcrew.com',
  uniqlo: 'uniqlo.com',
  levi: 'levi.com',
  levis: 'levi.com',
  "levi's": 'levi.com',
  cos: 'cos.com',
  zara: 'zara.com',
  hm: 'hm.com',
  'h&m': 'hm.com',
  nike: 'nike.com',
  adidas: 'adidas.com',
  mango: 'mango.com',
  aritzia: 'aritzia.com',
  gap: 'gap.com',
  'urban outfitters': 'urbanoutfitters.com',
  abercrombie: 'abercrombie.com',
  'ralph lauren': 'ralphlauren.com',
  lululemon: 'lululemon.com',
  'brandy melville': 'brandymelville.com',
  nordstrom: 'nordstrom.com',
  gucci: 'gucci.com',
  prada: 'prada.com',
  chanel: 'chanel.com',
  dior: 'dior.com',
  ySL: 'ysl.com',
  'saint laurent': 'ysl.com',
  balenciaga: 'balenciaga.com',
  'calvin klein': 'calvinklein.com',
  'tommy hilfiger': 'tommy.com',
  'victoria secret': 'victoriassecret.com',
  skims: 'skims.com',
  revolve: 'revolve.com',
  reformation: 'thereformation.com',
  'house of cb': 'houseofcb.com',
  stradivarius: 'stradivarius.com',
};

const GENERIC_IMAGE_HOSTS = [
  'images.unsplash.com',
  'unsplash.com',
  'imgur.com',
  'cloudinary.com',
  'i.pinimg.com',
  'pinimg.com',
  'cdn.shopify.com',
  'media.giphy.com',
];

/**
 * Extract brand domain from an image URL, product link, or brand name text
 */
export function extractBrandDomain(input: string): string | null {
  if (!input || typeof input !== 'string') return null;
  const cleaned = input.trim().toLowerCase();

  // First check known brand name keywords inside the input text or link
  for (const [key, domain] of Object.entries(KNOWN_BRAND_DOMAINS)) {
    if (cleaned.includes(key)) {
      return domain;
    }
  }

  // Try parsing as URL if it's a domain/web link
  try {
    let urlToParse = cleaned;
    if (!cleaned.startsWith('http://') && !cleaned.startsWith('https://')) {
      urlToParse = 'https://' + cleaned;
    }
    const parsed = new URL(urlToParse);
    let hostname = parsed.hostname.replace(/^www\./, '');
    if (
      hostname.length > 3 &&
      hostname.includes('.') &&
      !GENERIC_IMAGE_HOSTS.some((h) => hostname.includes(h))
    ) {
      return hostname;
    }
  } catch (e) {
    // Not a valid URL string
  }

  return null;
}

/**
 * Get brand logo URL from domain or input text/URL
 */
export function getBrandLogoUrl(input: string): string {
  const domain = extractBrandDomain(input);
  if (domain) {
    return `https://logo.clearbit.com/${domain}`;
  }
  // Aesthetic minimalist clothing flatlay fallback (no people/faces)
  return 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=800&q=80';
}

/**
 * Get secondary favicon backup URL
 */
export function getBrandFaviconUrl(input: string): string {
  const domain = extractBrandDomain(input) || 'brand.com';
  return `https://www.google.com/s2/favicons?domain=${domain}&sz=256`;
}

