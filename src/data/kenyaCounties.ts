// © 2025 Jeff. All rights reserved.
// Kenya's 47 counties grouped into 8 regions for marketplace filtering.
// County -> Region mapping used by the supplier matching algorithm.

export const KENYA_REGIONS = [
  "Nairobi",
  "Central",
  "Coast",
  "Eastern",
  "North Eastern",
  "Nyanza",
  "Rift Valley",
  "Western",
] as const;

export type KenyaRegion = (typeof KENYA_REGIONS)[number];

export const COUNTY_TO_REGION: Record<string, KenyaRegion> = {
  Nairobi: "Nairobi",
  Kiambu: "Central",
  "Murang'a": "Central",
  Nyeri: "Central",
  Kirinyaga: "Central",
  Nyandarua: "Central",
  Mombasa: "Coast",
  Kwale: "Coast",
  Kilifi: "Coast",
  "Taita-Taveta": "Coast",
  Lamu: "Coast",
  "Tana River": "Coast",
  Embu: "Eastern",
  Kitui: "Eastern",
  Machakos: "Eastern",
  Makueni: "Eastern",
  Meru: "Eastern",
  "Tharaka-Nithi": "Eastern",
  Isiolo: "Eastern",
  Marsabit: "Eastern",
  Garissa: "North Eastern",
  Wajir: "North Eastern",
  Mandera: "North Eastern",
  Kisumu: "Nyanza",
  Siaya: "Nyanza",
  "Homa Bay": "Nyanza",
  Migori: "Nyanza",
  Kisii: "Nyanza",
  Nyamira: "Nyanza",
  Nakuru: "Rift Valley",
  Kericho: "Rift Valley",
  Bomet: "Rift Valley",
  Kajiado: "Rift Valley",
  Laikipia: "Rift Valley",
  Narok: "Rift Valley",
  Baringo: "Rift Valley",
  "Elgeyo-Marakwet": "Rift Valley",
  Nandi: "Rift Valley",
  "Trans Nzoia": "Rift Valley",
  "Uasin Gishu": "Rift Valley",
  Samburu: "Rift Valley",
  Turkana: "Rift Valley",
  "West Pokot": "Rift Valley",
  Kakamega: "Western",
  Vihiga: "Western",
  Bungoma: "Western",
  Busia: "Western",
};

export const KENYA_COUNTIES: string[] =
  Object.keys(COUNTY_TO_REGION).sort();

export const COUNTIES_BY_REGION: Record<KenyaRegion, string[]> = (() => {
  const grouped = {} as Record<KenyaRegion, string[]>;
  for (const r of KENYA_REGIONS) grouped[r] = [];
  for (const [county, region] of Object.entries(COUNTY_TO_REGION)) {
    grouped[region].push(county);
  }
  for (const r of KENYA_REGIONS) grouped[r].sort();
  return grouped;
})();

export const MARKETPLACE_CATEGORIES = [
  "Cement & Concrete",
  "Steel & Rebar",
  "Blocks & Bricks",
  "Timber & Plywood",
  "Roofing",
  "Electrical",
  "Plumbing",
  "Paint & Finishes",
  "Floor & Wall Tiles",
  "Doors & Windows",
  "Hardware & Tools",
  "Sand & Aggregates",
] as const;

export type MarketplaceCategory = (typeof MARKETPLACE_CATEGORIES)[number];
