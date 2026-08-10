import { WardrobeItem } from '../types';

/**
 * Generates a highly specific, product-focused styling tip for any wardrobe item.
 * Evaluates specific keywords in item name, category, color, brand, and tags.
 */
export function getItemStylingTip(item: WardrobeItem): string {
  if (!item || !item.name) {
    return 'Pair with neutral foundational basics and minimalist accessories for a balanced look.';
  }

  const name = item.name.toLowerCase();
  const tags = item.tags.map((t) => t.toLowerCase()).join(' ');
  const combined = `${name} ${tags} ${item.sourceLink || ''}`.toLowerCase();
  const primaryColor = item.colors[0] || 'neutral';
  const secondaryColor = item.colors[1] || 'classic';

  // --- TOPS ---
  if (item.category === 'top') {
    if (combined.includes('boat neck') || combined.includes('boatneck')) {
      return `Highlight the open collarbone of this ${item.name} by styling with high-waisted tailored trousers or a structured midi skirt. Tuck in lightly and finish with dainty gold neck chains and slide sandals.`;
    }
    if (combined.includes('turtleneck') || combined.includes('mock neck')) {
      return `Embrace modern clean-girl layering: style this ${primaryColor} turtleneck under a sharp, oversized blazer or trench coat. Add straight-leg denim and sleek ankle boots for a refined silhouette.`;
    }
    if (combined.includes('sweater') || combined.includes('knit') || combined.includes('cashmere')) {
      return `Drape or front-tuck this soft ${item.name} into tailored wide-leg pants or dark selvedge denim. Balance the cozy knit texture with structured leather footwear or gold hoop earrings.`;
    }
    if (combined.includes('linen') || combined.includes('button-down') || combined.includes('oxford') || combined.includes('shirt')) {
      return `Unbutton the top buttons and roll sleeves to the forearms for coastal effortless elegance. Layer over a fine ribbed tank top or wear tucked into high-rise linen shorts or cream trousers.`;
    }
    if (combined.includes('crop') || combined.includes('seamless') || combined.includes('camisole')) {
      return `Play with high-low proportions: style this fitted ${item.name} with relaxed, wide-leg trousers, cargo pants, or a high-rise maxi skirt. Layer an open oversized shirt or jacket on top for dimension.`;
    }
    if (combined.includes('tank') || combined.includes('ribbed')) {
      return `The ultimate capsule anchor. Tuck snugly into structured high-waisted bottoms, add a leather belt, and drape a lightweight cardigan or jacket over your shoulders.`;
    }
    if (combined.includes('tee') || combined.includes('t-shirt') || combined.includes('graphic')) {
      return `Elevate this casual ${item.name} by tucking it into crisp pleated trousers and adding an oversized blazer or trench. Contrast the relaxed top with clean loafers or minimalist white sneakers.`;
    }
    return `Style this ${primaryColor} ${item.name} with high-waisted bottoms in a contrasting texture. Add minimal gold or silver jewelry and a sleek shoulder bag to pull the look together.`;
  }

  // --- BOTTOMS ---
  if (item.category === 'bottom') {
    if (combined.includes('trouser') || combined.includes('tailored') || combined.includes('pleated') || combined.includes('slacks')) {
      return `Balance the sleek drape of these ${item.name} with a tucked fitted top or a fine-knit cashmere sweater. Add point-toe flats or chunky loafers to elongate the leg line.`;
    }
    if (combined.includes('short') || combined.includes('bermuda')) {
      return `Elevate these ${primaryColor} shorts by pairing with a crisp button-down shirt or a boat-neck knit. Add a slim leather belt, minimalist slides, and oversized sunglasses for resort polish.`;
    }
    if (combined.includes('jean') || combined.includes('denim')) {
      return `Anchor timeless streetwear chic: tuck a white cotton tank or linen blouse into these ${item.name}. Throw on a tailored blazer or leather jacket and finish with retro sneakers or ankle boots.`;
    }
    if (combined.includes('skirt') || combined.includes('slip')) {
      return `Contrast the soft fluid drape of this skirt with a slightly oversized knit sweater or a structured boxy jacket. Finish with strappy sandals or knee-high leather boots depending on the season.`;
    }
    if (combined.includes('cargo') || combined.includes('utility')) {
      return `Balance the casual utility hardware of these bottoms with a feminine, fitted ribbed top or silk cami. Finish with clean white sneakers or sleek heel mules for modern contrast.`;
    }
    return `Pair these ${primaryColor} ${item.name} with a tucked base top and structured outerwear. Complement the silhouette with tonal leather footwear.`;
  }

  // --- OUTERWEAR ---
  if (item.category === 'outerwear') {
    if (combined.includes('denim jacket') || combined.includes('jean jacket')) {
      return `Drape this ${item.name} over a monochromatic cream base layer or a ribbed tank and trousers. Roll the cuffs twice to expose your watch and bracelets for effortlessly cool styling.`;
    }
    if (combined.includes('blazer') || combined.includes('tailored')) {
      return `Shoulder-drape over a graphic tee or fitted tank top with straight-leg denim for off-duty model chic. Add point-toe mules or clean white sneakers for modern Parisian balance.`;
    }
    if (combined.includes('trench') || combined.includes('coat')) {
      return `Cinch tightly at the waist over a turtleneck knit or slip dress for an iconic hourglass silhouette, or wear open over tonal beige or black base layers for sweeping drama.`;
    }
    if (combined.includes('leather') || combined.includes('biker') || combined.includes('bomber')) {
      return `Add edge to soft textures: layer over a slip dress or a white button-down shirt paired with tailored trousers. Keep accessories minimalist to let the leather texture stand out.`;
    }
    return `Layer this ${primaryColor} ${item.name} over tonal base layers to create a streamlined column effect. Add structured accessories for clean geometric contrast.`;
  }

  // --- FOOTWEAR ---
  if (item.category === 'footwear') {
    if (combined.includes('sneaker') || combined.includes('stan smith') || combined.includes('trainer')) {
      return `The ultimate casualizer. Use these clean ${item.name} to anchor tailored suit trousers, silk midi skirts, or relaxed denim shorts with effortless cool-girl flair.`;
    }
    if (combined.includes('boot') || combined.includes('ankle') || combined.includes('chelsea')) {
      return `Style under wide-leg trousers so just the sleek toe box peeks out, or wear with cropped straight denim and a trench coat for sleek autumnal proportions.`;
    }
    if (combined.includes('heel') || combined.includes('mule') || combined.includes('pump')) {
      return `Instantly elevate casual relaxed linen trousers or straight-leg denim. Match your handbag or belt hardware to the shoe accents for a cohesive luxury ensemble.`;
    }
    if (combined.includes('sandal') || combined.includes('slide') || combined.includes('loafer')) {
      return `Effortless footwear anchor. Wear with ankle-cropped trousers or flowy dresses. Keep socks invisible and pair with minimalist leather accessories.`;
    }
    return `Ground your outfit with these ${primaryColor} ${item.name}. Pairs seamlessly with both tailored formal silhouettes and casual off-duty denim.`;
  }

  // --- ACCESSORIES ---
  if (item.category === 'accessory') {
    if (combined.includes('watch') || combined.includes('pendant') || combined.includes('jewelry')) {
      return `Wear over a clean monochrome long-sleeve knit or with an unbuttoned collar. Tonal metallic accents tie together neutral palette tones and add an instant touch of quiet luxury.`;
    }
    if (combined.includes('belt')) {
      return `Cinch at the natural waist over an oversized blazer or wear through high-waisted denim loops to define your silhouette and tie together your footwear and bag color.`;
    }
    if (combined.includes('bag') || combined.includes('tote') || combined.includes('handbag')) {
      return `The grounding focal point. Keep the rest of your outfit in clean neutral tones so the leather texture and hardware on this ${item.name} take center stage.`;
    }
    return `The essential finishing detail for this look. Use this ${primaryColor} ${item.name} to add subtle sheen and pull disparate color elements together.`;
  }

  return `Pair this ${primaryColor} ${item.name} with complementary neutral layers and sleek footwear for an elevated, cohesive capsule outfit.`;
}

/**
 * Returns a specific aesthetic vibe descriptor based on item characteristics
 */
export function getStylingVibe(item: WardrobeItem): string {
  if (!item) return 'Effortless Capsule';
  const combined = `${item.name} ${item.tags.join(' ')} ${item.sourceLink || ''}`.toLowerCase();

  if (combined.includes('boat neck') || combined.includes('hollister') || combined.includes('granola')) return 'Coastal Granola Chic';
  if (combined.includes('linen') || combined.includes('j.crew') || combined.includes('oxford')) return 'Parisian Minimalist';
  if (combined.includes('cashmere') || combined.includes('turtleneck') || combined.includes('uniqlo')) return 'Quiet Luxury Knitwear';
  if (combined.includes('tailored') || combined.includes('cos') || combined.includes('trouser')) return 'Sartorial Minimalist';
  if (combined.includes('zara') || combined.includes('denim jacket') || combined.includes('oversized')) return 'Downtown Off-Duty';
  if (combined.includes('adidas') || combined.includes('sneaker') || combined.includes('stan smith')) return 'Clean-Girl Streetwear';
  if (combined.includes('nordstrom') || combined.includes('watch') || combined.includes('gold')) return 'Timeless Heritage';
  if (combined.includes('edikted') || combined.includes('crop') || combined.includes('seamless')) return 'Y2K Elevated Minimal';
  if (combined.includes('silk') || combined.includes('satin') || combined.includes('dress')) return 'Elevated Evening Elegance';
  if (combined.includes('leather') || combined.includes('boot')) return 'Edgy Contemporary';
  if (combined.includes('short') || combined.includes('shorts') || combined.includes('levi')) return 'Summer Capsule Staple';

  return 'Effortless Capsule';
}

/**
 * Returns fabric composition and care guidelines based on item details
 */
export function getFabricAndCare(item: WardrobeItem): { fabric: string; care: string } {
  if (!item) return { fabric: 'Organic Cotton Blend', care: 'Gentle Machine Wash Cold' };
  const combined = `${item.name} ${item.tags.join(' ')}`.toLowerCase();

  if (combined.includes('cashmere')) return { fabric: '100% Grade-A Mongolian Cashmere', care: 'Hand Wash Cold or Dry Clean • Dry Flat' };
  if (combined.includes('wool') || combined.includes('merino')) return { fabric: 'Fine Merino Wool Blend', care: 'Gentle Wool Cycle Cold • Lay Flat' };
  if (combined.includes('linen')) return { fabric: '100% European Flax Linen', care: 'Machine Wash Gentle Cold • Steam or Air Dry' };
  if (combined.includes('silk') || combined.includes('satin')) return { fabric: '100% Mulberry Silk Satin', care: 'Dry Clean Only or Silk Hand Wash' };
  if (combined.includes('denim') || combined.includes('jean') || combined.includes('levi')) return { fabric: '100% Heavyweight Cotton Denim', care: 'Wash Inside Out Cold • Line Dry' };
  if (combined.includes('leather')) return { fabric: 'Supple Full-Grain Leather', care: 'Specialist Leather Clean • Store in Dust Bag' };
  if (combined.includes('knit') || combined.includes('sweater') || combined.includes('boat neck')) return { fabric: 'Soft Cotton & Acrylic Knit Blend', care: 'Hand Wash Cold • Reshape & Lay Flat' };
  if (combined.includes('gold') || combined.includes('watch') || combined.includes('jewelry')) return { fabric: '18K Gold PVD Plated Stainless Steel', care: 'Wipe Clean with Soft Microfiber Cloth' };

  return { fabric: 'Premium Organic Cotton Blend', care: 'Gentle Machine Wash Cold • Tumble Dry Low' };
}

/**
 * Returns complementary palette color pairings for an item
 */
export function getRecommendedColorPairings(item: WardrobeItem): string[] {
  const primary = (item.colors[0] || '').toLowerCase();
  
  if (primary.includes('white') || primary.includes('cream') || primary.includes('neutral')) {
    return ['Espresso Brown', 'Oatmeal', 'Dark Indigo', 'Sage Green', 'Warm Gold'];
  }
  if (primary.includes('black') || primary.includes('charcoal')) {
    return ['Crisp White', 'Camel', 'Soft Beige', 'Silver Metallic', 'Burgundy'];
  }
  if (primary.includes('blue') || primary.includes('denim') || primary.includes('indigo')) {
    return ['Cream', 'Cognac Leather', 'Chocolate Brown', 'Crisp White', 'Olive Green'];
  }
  if (primary.includes('gold') || primary.includes('yellow') || primary.includes('brown')) {
    return ['Black', 'Off-White', 'Forest Green', 'Navy Blue', 'Terracotta'];
  }

  return ['Crisp White', 'Warm Taupe', 'Charcoal Gray', 'Muted Gold', 'Cream'];
}
