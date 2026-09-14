// © 2025 Jeff. All rights reserved.
// Safe accessors for material subtype lists.
//
// Material rows come from several tables (material_base_prices,
// user_materials, per-user overrides) and the `type` field is not a
// consistent shape: depending on the row it can be an array of subtype
// objects, a keyed object map, a JSON-encoded string, a plain string, or
// missing entirely. Calling `.find` on it directly crashes the page
// ("...find is not a function"), so every lookup must go through here.

export interface MaterialSubtype {
  name?: string;
  price_kes?: number;
  price?: number;
  [key: string]: any;
}

/** Normalize a material's `type` field to an array of subtype objects. */
export function getMaterialSubtypes(material: any): MaterialSubtype[] {
  if (!material) return [];
  const raw = material.type ?? material.types ?? material.subtypes;
  if (!raw) return [];
  if (Array.isArray(raw)) return raw;
  if (typeof raw === "string") {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
      if (parsed && typeof parsed === "object") return Object.values(parsed);
    } catch {
      // Plain string (e.g. "block") - no subtypes to search.
    }
    return [];
  }
  if (typeof raw === "object") return Object.values(raw);
  return [];
}

/**
 * Find a subtype of a material by predicate without crashing when
 * `type` is not an array. Returns undefined when nothing matches.
 */
export function findMaterialSubtype(
  material: any,
  predicate: (subtype: MaterialSubtype) => boolean,
): MaterialSubtype | undefined {
  return getMaterialSubtypes(material).find(predicate);
}

/**
 * Resolve a subtype price with sensible fallbacks: subtype price_kes,
 * subtype price, then the parent material's own price fields.
 */
export function getMaterialSubtypePrice(
  material: any,
  predicate: (subtype: MaterialSubtype) => boolean,
): number {
  const match = findMaterialSubtype(material, predicate);
  return (
    match?.price_kes ??
    match?.price ??
    material?.price_kes ??
    material?.price ??
    material?.result ??
    0
  );
}
