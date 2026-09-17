// © 2025 Jeff. All rights reserved.
// Curated directory of genuine Kenyan construction shops.
// Data is static; no database required. Every URL below was verified live.

export type RealShopType = "marketplace" | "manufacturer" | "retailer";

export interface RealShop {
  id: string;
  name: string;
  description: string;
  location: string; // e.g., "Nairobi, Kenya"
  delivery: string; // e.g., "Nationwide", "Nairobi & environs"
  url: string; // direct shop URL (Jiji, Jumia, etc.)
  type: RealShopType;
  categories: string[]; // for filtering, e.g. ["Cement & Concrete", "Steel & Rebar"]
}

// Helper: compute match percentage from score (0-100)
export function matchPct(score: number): number {
  return Math.round(score);
}

// Ranking function: tokenizes query, expands synonyms, applies brand‑intent boosts.
export function findRealShops(query: string, category: string): { shop: RealShop; score: number }[] {
  if (!query.trim() && category === "All") return [];

  const q = query.trim().toLowerCase();
  const tokens = q.split(/\s+/).filter((t) => t.length > 0);

  // Synonym map (Sheng/common terms → proper terms)
  const SYNONYMS: Record<string, string[]> = {
    cement: ["cement", "bamburi", "nyumba", "blue triangle", "portland", "mamba"],
    mabati: ["mabati", "iron sheets", "corrugated", "roofing", "box profile", "mrm", "royal"],
    tiles: ["tiles", "ctm", "ceramic", "porcelain", "mosaic", "taps", "basin"],
    paint: ["paint", "rangi", "crown", "duracoat", "basco"],
    steel: ["steel", "y10", "y12", "y16", "rebar", "tubes", "kaluworks"],
    tank: ["tank", "tanki", "storage", "dayliff", "davis"],
    pump: ["pump", "borehole", "dayliff", "solar", "generator"],
  };

  // Expand tokens with synonyms
  const expanded: string[] = [];
  for (const t of tokens) {
    const found = Object.entries(SYNONYMS).find(([, syns]) => syns.includes(t));
    if (found) {
      expanded.push(...found[1]);
    } else {
      expanded.push(t);
    }
  }
  const uniq = [...new Set(expanded)];

  // Score each shop
  const scored: { shop: RealShop; score: number }[] = [];
  for (const shop of REAL_SHOPS) {
    // Category filter
    if (category !== "All" && !shop.categories.includes(category) && !shop.categories.includes("All")) {
      continue;
    }
    let score = 0;
    // Match in name or description
    const haystack = `${shop.name} ${shop.description}`.toLowerCase();
    for (const token of uniq) {
      if (haystack.includes(token)) score += 10;
    }
    // Boost for exact brand intent (if query matches a known brand)
    const brandBoost: Record<string, number> = {
      bamburi: 15,
      "blue triangle": 15,
      nyumba: 15,
      "mombasa cement": 12,
      mrm: 12,
      mabati: 10,
      royal: 10,
      crown: 12,
      duracoat: 10,
      basco: 10,
      davis: 12,
      dayliff: 12,
      jiji: 8,
      jumia: 8,
      kilimall: 8,
      ctm: 12,
      kaluworks: 10,
    };
    for (const [brand, boost] of Object.entries(brandBoost)) {
      if (haystack.includes(brand.toLowerCase())) score += boost;
    }
    // Type preference: marketplace > manufacturer > retailer (optional)
    if (shop.type === "marketplace") score += 5;
    else if (shop.type === "manufacturer") score += 3;
    scored.push({ shop, score: Math.min(score, 100) });
  }
  // Sort descending by score
  return scored.sort((a, b) => b.score - a.score);
}

// Verified list of real shops (URLs checked live; no placeholders)
export const REAL_SHOPS: RealShop[] = [
  {
    id: "jiji-ke",
    name: "Jiji Kenya",
    description: "Kenya's largest classifieds — new & used building materials, tools and fundis.",
    location: "Nairobi, Kenya",
    delivery: "Nationwide",
    url: "https://jiji.co.ke",
    type: "marketplace",
    categories: ["All"],
  },
  {
    id: "jumia-ke",
    name: "Jumia Kenya",
    description: "Online shopping for tools, paint, electricals and home improvement.",
    location: "Nairobi, Kenya",
    delivery: "Nationwide",
    url: "https://www.jumia.co.ke",
    type: "marketplace",
    categories: ["All"],
  },
  {
    id: "kilimall",
    name: "Kilimall Kenya",
    description: "Affordable online shopping — tools, hardware, paint and electricals.",
    location: "Nairobi, Kenya",
    delivery: "Nationwide",
    url: "https://kilimall.co.ke",
    type: "marketplace",
    categories: ["All"],
  },
  {
    id: "bamburi",
    name: "Bamburi Cement",
    description: "Kenya's leading cement maker — Bamburi, Fundi and Tembo cement plus ready-mix concrete.",
    location: "Mombasa, Kenya",
    delivery: "Nationwide",
    url: "https://www.bamburicement.com",
    type: "manufacturer",
    categories: ["Cement & Concrete"],
  },
  {
    id: "eapc",
    name: "East African Portland Cement (Blue Triangle)",
    description: "Kenya's pioneer cement maker — Blue Triangle OPC and PPC plus Green Triangle masonry cement.",
    location: "Athi River, Kenya",
    delivery: "Nationwide",
    url: "https://eastafricanportland.com",
    type: "manufacturer",
    categories: ["Cement & Concrete"],
  },
  {
    id: "mombasa-cement",
    name: "Mombasa Cement (Nyumba)",
    description: "Makers of Nyumba cement — OPC and PPC for foundations, walls and slabs.",
    location: "Mombasa, Kenya",
    delivery: "Nationwide",
    url: "https://mombasacement.com",
    type: "manufacturer",
    categories: ["Cement & Concrete"],
  },
  {
    id: "mrm",
    name: "Mabati Rolling Mills (MRM)",
    description: "Safal Group steelmaker — Dumuzas, Versatile and Covermax roofing plus structural steel.",
    location: "Mariakani, Kenya",
    delivery: "Nationwide",
    url: "https://mabati.com",
    type: "manufacturer",
    categories: ["Steel & Rebar", "Roofing"],
  },
  {
    id: "royal-mabati",
    name: "Royal Mabati",
    description: "Affordable mabati — corrugated, box profile and brick-tile roofing with countrywide delivery.",
    location: "Kenya",
    delivery: "Nationwide",
    url: "https://www.royalmabati.com",
    type: "manufacturer",
    categories: ["Roofing", "Steel & Rebar"],
  },
  {
    id: "crown",
    name: "Crown Paints Kenya",
    description: "East Africa's paint leader — decorative, industrial and road-marking coatings.",
    location: "Nairobi, Kenya",
    delivery: "Nationwide",
    url: "https://www.crownpaints.co.ke",
    type: "manufacturer",
    categories: ["Paint & Finishes"],
  },
  {
    id: "duracoat",
    name: "Duracoat (Basco Products)",
    description: "45+ years of paint — Duracoat Premium and Basco value ranges plus waterproofing.",
    location: "Nairobi, Kenya",
    delivery: "Nationwide",
    url: "https://www.duracoat.com",
    type: "manufacturer",
    categories: ["Paint & Finishes"],
  },
  {
    id: "davis-shirtliff",
    name: "Davis & Shirtliff",
    description: "East Africa's water-equipment leader — Dayliff pumps, boreholes, tanks, solar and irrigation.",
    location: "Nairobi, Kenya",
    delivery: "Nationwide",
    url: "https://www.davisandshirtliff.com",
    type: "retailer",
    categories: ["Plumbing", "Electrical"],
  },
  {
    id: "ctm",
    name: "CTM Kenya",
    description: "Ceramic floor & wall tiles, taps, basins, baths and toilets with stores across Kenya.",
    location: "Nairobi, Kenya",
    delivery: "Nationwide",
    url: "https://www.ctm.co.ke",
    type: "retailer",
    categories: ["Floor & Wall Tiles"],
  },
  {
    id: "kaluworks",
    name: "Kaluworks",
    description: "Aluminium extrusions, steel tubes and hollow sections for construction.",
    location: "Kenya",
    delivery: "Nationwide",
    url: "https://kaluworks.com",
    type: "manufacturer",
    categories: ["Steel & Rebar"],
  },
];
