// © 2025 Jeff. All rights reserved.
// Unauthorized copying, distribution, or modification of this file is strictly prohibited.

/**
 * Price-book shape guards. Catalog `type` fields arrive from Supabase in
 * mixed shapes (arrays, JSON strings, objects, or missing). Every price
 * lookup MUST normalize through these helpers first — calling `.find`,
 * spreading, or indexing a raw `type` value crashes the page when the
 * shape isn't an array.
 */

/** Normalize any catalog `type` value to an array (never throws). */
export function catalogArray(value: unknown): any[] {
  if (Array.isArray(value)) return value;
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (
      (trimmed.startsWith("[") && trimmed.endsWith("]")) ||
      (trimmed.startsWith("{") && trimmed.endsWith("}"))
    ) {
      try {
        const parsed: unknown = JSON.parse(trimmed);
        if (Array.isArray(parsed)) return parsed;
      } catch {
        // fall through to []
      }
    }
    return [];
  }
  return [];
}

/**
 * Kenya market standard rates (2026 supply prices, Nairobi yards/factories).
 * Used ONLY as a fallback when the Variables price book has no matching
 * entry, so quantities never price at zero. Set the rate in Variables to
 * override any of these — catalog values always win.
 */
function lookupStandard(
  map: Record<string, number>,
  materialName: unknown,
): number {
  const lower = String(materialName || "")
    .trim()
    .toLowerCase();
  if (!lower) return 0;
  if (map[lower] !== undefined) return map[lower];
  for (const [key, rate] of Object.entries(map)) {
    if (lower.includes(key) || key.includes(lower)) return rate;
  }
  return 0;
}

/** Flooring supply rates per m². */
const STANDARD_FLOOR_RATES_M2: Record<string, number> = {
  "ceramic tiles": 1500,
  "granite tiles": 3000,
  granite: 4500,
  "hardwood wooden panels": 3500,
  "cement paste (niro finish)": 600,
  "pvc vinyl flooring": 2000,
  "epoxy flooring": 3000,
  terrazzo: 3000,
  "spc flooring": 2000,
};

/** Wall finishes supply rates per m², tiling consumables per kg/m. */
const STANDARD_WALL_RATES: Record<string, number> = {
  "stone cladding": 3000,
  "tile cladding": 1200,
  "wood paneling": 3500,
  "smooth stucco": 500,
  "gypsum board": 550,
  "fluted panels": 3000,
  cladding: 2500,
  marble: 6500,
  limestone: 3000,
  marzella: 3000,
  "wall master": 700,
  "tile adhesive": 60,
  "tile grout": 150,
  "corner strips": 200,
};

/** Ceiling supply rates (per m², m, pc, bag or kg per unit). */
const STANDARD_CEILING_RATES: Record<string, number> = {
  "gypsum board 1.2x2.4m": 550,
  pvc: 1500,
  "acoustic tiles": 1200,
  "wood panels": 2500,
  "blundering 40x40mm": 100,
  "metal ceiling channel": 300,
  "metal ceiling stud": 300,
  "gypsum screws": 2,
  "corner tape": 50,
  "fiber mesh": 150,
  filler: 2000,
  cornice: 200,
};

/** Skirting supply rates per m² (used when the catalog has no skirting set). */
const STANDARD_SKIRTING_RATES_M2: Record<string, number> = {
  tiles: 1000,
  stone: 2500,
  hardwood: 3000,
  pvc: 800,
};

/** Paint per litre by category.subtype. */
const STANDARD_PAINT_PER_LITRE: Record<string, number> = {
  "emulsion.vinyl-matt": 700,
  "emulsion.vinyl-silk": 700,
  "emulsion.antibacterial": 950,
  "enamel.eggshell": 900,
  "enamel.gloss": 800,
  "wood-finish.satin": 800,
  "metal-finish.semi-gloss": 800,
};

/** Painting layers: skimming per bag, undercoat/finishing per litre. */
export const STANDARD_PAINT_LAYERS = {
  skimming: 1800,
  undercoat: 625,
  finishing: 700,
};

/** Structural cypress timber per meter. */
const STANDARD_TIMBER_PER_M: Record<string, number> = {
  "50x50": 100,
  "75x50": 130,
  "100x50": 165,
};

/** Roofing sheets per meter (G30 coloured, per piece = per-m × length). */
const STANDARD_SHEET_PER_M: Record<string, number> = {
  "metal-sheet": 550,
  "box-profile": 550,
  corrugated: 340,
  versatile: 620,
};

/** Roofline accessories per meter (estimates — confirm in Variables). */
const STANDARD_ROOF_FINISH_PER_M: Record<string, number> = {
  "steel-gutter": 450,
  "timber-fascia": 260,
};

export const standardFloorRate = (material: unknown): number =>
  lookupStandard(STANDARD_FLOOR_RATES_M2, material);

export const standardWallRate = (material: unknown): number =>
  lookupStandard(STANDARD_WALL_RATES, material);

export const standardCeilingRate = (material: unknown): number =>
  lookupStandard(STANDARD_CEILING_RATES, material);

export const standardSkirtingRate = (kind: unknown): number =>
  lookupStandard(STANDARD_SKIRTING_RATES_M2, kind);

export const standardPaintRate = (
  category: unknown,
  subtype: unknown,
): number =>
  lookupStandard(
    STANDARD_PAINT_PER_LITRE,
    `${String(category || "").trim().toLowerCase()}.${String(subtype || "").trim().toLowerCase()}`,
  );

export const standardTimberRate = (size: unknown): number =>
  lookupStandard(STANDARD_TIMBER_PER_M, size);

export const standardSheetRatePerM = (sheetType: unknown): number =>
  lookupStandard(STANDARD_SHEET_PER_M, sheetType);

export const standardRoofFinishRate = (itemType: unknown): number =>
  lookupStandard(STANDARD_ROOF_FINISH_PER_M, itemType);

/** Bulk supply rates: cement/bag, sand-ballast-water/m³, formwork/m². */
const STANDARD_BULK_RATES: Record<string, number> = {
  cement: 750,
  sand: 2000,
  ballast: 2500,
  water: 150,
  formwork: 800,
  aggregate: 800,
  backfill: 800,
  "anti-termite": 150,
};

/** Machine-cut blocks per piece. */
const STANDARD_BLOCK_RATES_PC: Record<string, number> = {
  "large block": 55,
  "standard block": 45,
  "small block": 35,
};

/** DPC per m² by type. */
const STANDARD_DPC_RATES_M2: Record<string, number> = {
  polyethylene: 300,
  "bituminous felt": 450,
  "pvc dpc roll": 500,
};

/** Hoop iron coils per roll. */
const STANDARD_HOOP_IRON: Record<string, number> = {
  "20kg": 3000,
  "25kg": 3600,
};

/** Deformed bars per kg. */
const STANDARD_REBAR_PER_KG: Record<string, number> = {
  d6: 100, d8: 110, d10: 120, d12: 130, d14: 135, d16: 135,
  d18: 140, d20: 145, d22: 150, d25: 155, d28: 160, d32: 170,
  d36: 180, d40: 190, d50: 210,
};

/** BRC mesh per m². */
const STANDARD_MESH_PER_M2: Record<string, number> = {
  a98: 350, a125: 400, a142: 450, a193: 550, a252: 700, a393: 900,
};

/** Doors per leaf by type. */
const STANDARD_DOOR_PRICES: Record<string, number> = {
  panel: 15000,
  "solid flush": 10000,
  "semi-solid flush": 10000,
  steel: 55000,
  aluminium: 30000,
  aluminum: 30000,
  "t&g": 15000,
};

/** Windows per unit by frame. */
const STANDARD_WINDOW_PRICES: Record<string, number> = {
  steel: 8500,
  aluminium: 15000,
  aluminum: 15000,
  wood: 12000,
};

/** Pipes per meter by diameter (mm); copper costs ~6x plastic. */
const STANDARD_PIPE_PER_M: Record<string, number> = {
  "15": 40, "20": 45, "25": 55, "32": 75, "40": 100, "50": 130,
  "63": 180, "75": 220, "90": 280, "110": 350, "125": 450,
  "160": 650, "200": 900,
};

/** Sanitary fixtures per item (standard quality). */
const STANDARD_FIXTURE_PRICES: Record<string, number> = {
  "water-closet": 15000,
  urinal: 8000,
  lavatory: 7500,
  "kitchen-sink": 10000,
  shower: 15000,
  bathtub: 30000,
  bidet: 12000,
  "floor-drain": 1500,
  cleanout: 800,
  "hose-bib": 2500,
};

/** Fixture quality multipliers. */
const FIXTURE_QUALITY_MULT: Record<string, number> = {
  standard: 1,
  premium: 1.5,
  luxury: 2.2,
};

/** Cables per meter by size (mm²). */
const STANDARD_CABLE_PER_M: Record<string, number> = {
  "1": 40, "1.5": 70, "2.5": 120, "4": 180, "6": 280, "10": 450,
  "16": 650, "25": 900, "35": 1200, "50": 1600, "70": 2200,
  "95": 2800, "120": 3400, "150": 4200,
};

/** Outlets/switches per point. */
const STANDARD_OUTLET_PRICES: Record<string, number> = {
  "power-socket": 500,
  "light-switch": 300,
  "dimmer-switch": 1500,
  "data-port": 800,
  "tv-point": 600,
  telephone: 400,
  "usb-charger": 1200,
  gpo: 500,
};

/** Light fittings per point. */
const STANDARD_LIGHT_PRICES: Record<string, number> = {
  "led-downlight": 1000,
  fluorescent: 700,
  halogen: 450,
  "emergency-light": 2500,
  floodlight: 3500,
  "street-light": 8000,
  decorative: 2000,
};

export const STANDARD_BINDING_WIRE_PER_KG = 155;
export const STANDARD_DB_BASE = 10000;

export const standardBulkRate = (name: unknown): number =>
  lookupStandard(STANDARD_BULK_RATES, name);

export const standardBlockRate = (blockType: unknown): number =>
  lookupStandard(STANDARD_BLOCK_RATES_PC, blockType);

export const standardDPCRate = (dpcType: unknown): number =>
  lookupStandard(STANDARD_DPC_RATES_M2, dpcType) || 300;

export const standardHoopIronRate = (roll: unknown): number =>
  lookupStandard(STANDARD_HOOP_IRON, roll);

export const standardRebarRate = (size: unknown): number =>
  lookupStandard(STANDARD_REBAR_PER_KG, size);

export const standardMeshRate = (grade: unknown): number =>
  lookupStandard(STANDARD_MESH_PER_M2, grade);

export const standardDoorPrice = (doorType: unknown): number =>
  lookupStandard(STANDARD_DOOR_PRICES, doorType) || 12000;

export const standardWindowPrice = (frame: unknown): number =>
  lookupStandard(STANDARD_WINDOW_PRICES, frame) || 8500;

export const standardPipeRate = (
  material: unknown,
  diameter: unknown,
): number => {
  const d = String(diameter ?? "").replace(/[^\d.]/g, "");
  const base =
    lookupStandard(STANDARD_PIPE_PER_M, d) ||
    lookupStandard(STANDARD_PIPE_PER_M, String(diameter ?? ""));
  if (/copper/i.test(String(material ?? ""))) return base * 6 || 0;
  return base;
};

export const standardFixturePrice = (
  fixtureType: unknown,
  quality: unknown = "standard",
): number => {
  const base = lookupStandard(STANDARD_FIXTURE_PRICES, fixtureType);
  const mult =
    FIXTURE_QUALITY_MULT[String(quality || "").toLowerCase()] ?? 1;
  return Math.round(base * mult);
};

export const standardCableRate = (size: unknown): number =>
  lookupStandard(STANDARD_CABLE_PER_M, size);

export const standardOutletPrice = (outletType: unknown): number =>
  lookupStandard(STANDARD_OUTLET_PRICES, outletType);

export const standardLightPrice = (lightType: unknown): number =>
  lookupStandard(STANDARD_LIGHT_PRICES, lightType);

/** Generic finishes fallback by catalog category key. */
export const standardFinishRate = (
  categoryKey: unknown,
  material: unknown,
): number => {
  const key = String(categoryKey || "").toLowerCase();
  if (key === "flooring") return standardFloorRate(material);
  if (key === "ceiling") return standardCeilingRate(material);
  if (
    key === "wall-finishes" ||
    key === "internal-walling" ||
    key === "external-walling"
  )
    return standardWallRate(material);
  return 0;
};

/** Masonry extras dispatcher (blocks, hoop iron, doors, windows, sealant). */
export const standardMasonryRate = (
  materialName: unknown,
  specificType: unknown = undefined,
): number => {
  const name = String(materialName || "").toLowerCase();
  const spec = specificType !== undefined ? specificType : materialName;
  if (/brick|block|stone/.test(name)) return standardBlockRate(spec);
  if (/hoop/.test(name)) return standardHoopIronRate(spec);
  if (/door frame/.test(name)) return 3500;
  if (/window frame/.test(name)) return 4500;
  if (/glazing/.test(name)) return 3000;
  if (/window/.test(name)) return standardWindowPrice(spec);
  if (/door/.test(name)) return standardDoorPrice(spec);
  if (/sealant|putty|silicone/.test(name)) return 800;
  return 0;
};
