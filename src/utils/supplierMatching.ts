// © 2025 Jeff. All rights reserved.
// Supplier discovery & ranking algorithm for the Marketplace.
// Scores suppliers 0–100 for a buyer's county using weighted signals:
// proximity (county / region / countrywide delivery), price competitiveness,
// rating trust, verification, stock and responsiveness.

import { COUNTY_TO_REGION } from "@/data/kenyaCounties";

export interface Supplier {
  id: string;
  slug: string;
  name: string;
  category: string;
  county: string;
  town: string;
  phone: string;
  rating: number;
  reviewsCount: number;
  verified: boolean;
  deliveryCountrywide: boolean;
  deliveryCounties: string[];
  yearsActive: number;
  responseTimeHrs: number;
  description: string;
}

export interface SupplierListing {
  id: string;
  supplierId: string;
  materialName: string;
  category: string;
  unit: string;
  price: number;
  minOrder: number;
  stock: number;
  negotiable: boolean;
  supplier?: Supplier;
}

export interface MarketplaceFilters {
  query: string;
  category: string; // "All" or a category
  county: string; // "All" or buyer county
  scope: "all" | "county" | "regional" | "countrywide";
  maxPrice: number | null;
  minRating: number;
  verifiedOnly: boolean;
  inStockOnly: boolean;
  negotiableOnly: boolean;
  sort: "recommended" | "price-low" | "price-high" | "rating" | "reviews";
}

export const DEFAULT_FILTERS: MarketplaceFilters = {
  query: "",
  category: "All",
  county: "All",
  scope: "all",
  maxPrice: null,
  minRating: 0,
  verifiedOnly: false,
  inStockOnly: true,
  negotiableOnly: false,
  sort: "recommended",
};

export type ProximityTier = "same-county" | "same-region" | "delivers" | "countrywide" | "far";

export function proximityTier(supplier: Supplier, buyerCounty: string): ProximityTier {
  if (!buyerCounty || buyerCounty === "All") {
    return supplier.deliveryCountrywide ? "countrywide" : "far";
  }
  if (supplier.county === buyerCounty) return "same-county";
  const buyerRegion = COUNTY_TO_REGION[buyerCounty];
  const supplierRegion = COUNTY_TO_REGION[supplier.county];
  if (buyerRegion && supplierRegion && buyerRegion === supplierRegion) return "same-region";
  if (
    supplier.deliveryCountrywide ||
    (supplier.deliveryCounties || []).includes(buyerCounty)
  ) {
    return supplier.deliveryCountrywide ? "countrywide" : "delivers";
  }
  return "far";
}

export interface MatchBreakdown {
  proximity: number;
  price: number;
  trust: number;
  availability: number;
  responsiveness: number;
}

export interface RankedListing extends SupplierListing {
  matchScore: number;
  tier: ProximityTier;
  breakdown: MatchBreakdown;
  reasons: string[];
  savingsVsAvg: number | null; // % cheaper (+) / pricier (-) than category avg
}

const WEIGHTS = { proximity: 30, price: 25, trust: 25, availability: 10, responsiveness: 10 };

function priceScore(price: number, avgPrice: number | null): number {
  if (!avgPrice || avgPrice <= 0 || price <= 0) return 12;
  const ratio = price / avgPrice;
  if (ratio <= 0.85) return 25;
  if (ratio <= 0.95) return 21;
  if (ratio <= 1.05) return 17;
  if (ratio <= 1.2) return 12;
  return 7;
}

export function scoreListing(
  listing: SupplierListing,
  buyerCounty: string,
  avgPrice: number | null,
): RankedListing {
  const s = listing.supplier!;
  const tier = proximityTier(s, buyerCounty);
  const reasons: string[] = [];

  let proximity = 0;
  switch (tier) {
    case "same-county":
      proximity = 30;
      reasons.push(`Based in ${s.county} — same county as you`);
      break;
    case "same-region": {
      proximity = 22;
      const region = COUNTY_TO_REGION[buyerCounty] ?? "your region";
      reasons.push(`Same ${region} region, low transport cost`);
      break;
    }
    case "delivers":
      proximity = 18;
      reasons.push(`Delivers to ${buyerCounty}`);
      break;
    case "countrywide":
      proximity = 15;
      reasons.push("Delivers countrywide");
      break;
    default:
      proximity = 6;
      break;
  }

  const price = priceScore(listing.price, avgPrice);
  let savingsVsAvg: number | null = null;
  if (avgPrice && avgPrice > 0) {
    savingsVsAvg = Math.round(((avgPrice - listing.price) / avgPrice) * 100);
    if (savingsVsAvg >= 10) reasons.push(`${savingsVsAvg}% below market average`);
    else if (savingsVsAvg <= -15) reasons.push(`${Math.abs(savingsVsAvg)}% above market average`);
  }
  if (listing.negotiable) reasons.push("Price negotiable");

  let trust = 0;
  trust += Math.min(12, (s.rating / 5) * 12);
  trust += Math.min(6, Math.log10((s.reviewsCount || 0) + 1) * 3);
  if (s.verified) {
    trust += 5;
    reasons.push("Verified supplier");
  }
  trust += Math.min(2, s.yearsActive * 0.3);
  trust = Math.min(25, Math.round(trust));
  if (s.rating >= 4.5 && s.reviewsCount >= 100) reasons.push(`Top rated ${s.rating.toFixed(1)} (${s.reviewsCount} reviews)`);

  const availability = listing.stock > 0 ? 10 : 0;
  if (listing.stock <= 0) reasons.push("Out of stock");
  else if (listing.stock < listing.minOrder) reasons.push("Low stock");

  const responsiveness =
    s.responseTimeHrs <= 2 ? 10
    : s.responseTimeHrs <= 4 ? 8
    : s.responseTimeHrs <= 8 ? 6
    : 4;
  if (s.responseTimeHrs <= 2) reasons.push("Responds in ~2 hrs");

  const matchScore = Math.min(
    100,
    Math.round(proximity + price + trust + availability + responsiveness),
  );

  return {
    ...listing,
    matchScore,
    tier,
    breakdown: { proximity, price, trust, availability, responsiveness },
    reasons: reasons.slice(0, 3),
    savingsVsAvg,
  };
}

export function categoryAverages(listings: SupplierListing[]): Map<string, number> {
  const sums = new Map<string, { total: number; n: number }>();
  for (const l of listings) {
    const key = `${l.category}::${l.materialName.toLowerCase()}`;
    const cur = sums.get(key) ?? { total: 0, n: 0 };
    cur.total += l.price;
    cur.n += 1;
    sums.set(key, cur);
  }
  const avgs = new Map<string, number>();
  for (const [k, v] of sums) avgs.set(k, v.total / Math.max(1, v.n));
  return avgs;
}

export function filterListings(
  listings: SupplierListing[],
  f: MarketplaceFilters,
  buyerCounty: string,
): SupplierListing[] {
  const q = f.query.trim().toLowerCase();
  return listings.filter((l) => {
    const s = l.supplier;
    if (!s) return false;
    if (f.category !== "All" && l.category !== f.category && s.category !== f.category) return false;
    if (q) {
      const hay = `${l.materialName} ${l.category} ${s.name} ${s.town} ${s.county}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    if (f.maxPrice !== null && l.price > f.maxPrice) return false;
    if (s.rating < f.minRating) return false;
    if (f.verifiedOnly && !s.verified) return false;
    if (f.inStockOnly && l.stock <= 0) return false;
    if (f.negotiableOnly && !l.negotiable) return false;
    if (f.scope !== "all" && buyerCounty !== "All") {
      const tier = proximityTier(s, buyerCounty);
      if (f.scope === "county" && tier !== "same-county") return false;
      if (f.scope === "regional" && tier !== "same-county" && tier !== "same-region" && tier !== "delivers") return false;
      if (f.scope === "countrywide" && !s.deliveryCountrywide && tier !== "same-county" && tier !== "same-region") return false;
    }
    if (f.county !== "All" && buyerCounty === "All") {
      // County picker doubles as location filter before a buyer county is set
      const tier = proximityTier(s, f.county);
      if (tier === "far") return false;
    }
    return true;
  });
}

export function rankListings(
  listings: SupplierListing[],
  buyerCounty: string,
  sort: MarketplaceFilters["sort"],
): RankedListing[] {
  const avgs = categoryAverages(listings);
  const ranked = listings.map((l) => {
    const key = `${l.category}::${l.materialName.toLowerCase()}`;
    return scoreListing(l, buyerCounty, avgs.get(key) ?? null);
  });
  switch (sort) {
    case "price-low":
      ranked.sort((a, b) => a.price - b.price);
      break;
    case "price-high":
      ranked.sort((a, b) => b.price - a.price);
      break;
    case "rating":
      ranked.sort((a, b) => (b.supplier?.rating ?? 0) - (a.supplier?.rating ?? 0));
      break;
    case "reviews":
      ranked.sort((a, b) => (b.supplier?.reviewsCount ?? 0) - (a.supplier?.reviewsCount ?? 0));
      break;
    default:
      ranked.sort((a, b) => b.matchScore - a.matchScore);
      break;
  }
  return ranked;
}

/** Best (cheapest in-stock) deal per material name — powers the "Best deals" strip. */
export function bestDealsPerMaterial(
  listings: SupplierListing[],
  buyerCounty: string,
  limit = 8,
): RankedListing[] {
  const inStock = listings.filter((l) => l.stock > 0 && l.supplier);
  const avgs = categoryAverages(inStock);
  const byMaterial = new Map<string, RankedListing>();
  for (const l of inStock) {
    const key = l.materialName.toLowerCase();
    const scored = scoreListing(l, buyerCounty, avgs.get(`${l.category}::${key}`) ?? null);
    const cur = byMaterial.get(key);
    if (!cur || scored.price < cur.price) byMaterial.set(key, scored);
  }
  return [...byMaterial.values()]
    .filter((r) => (r.savingsVsAvg ?? 0) >= 0)
    .sort((a, b) => (b.savingsVsAvg ?? 0) - (a.savingsVsAvg ?? 0))
    .slice(0, limit);
}

export function estimatedDeliveryFee(supplier: Supplier, buyerCounty: string): string {
  const tier = proximityTier(supplier, buyerCounty);
  if (tier === "same-county") return "Low";
  if (tier === "same-region" || tier === "delivers") return "Medium";
  if (tier === "countrywide") return "Flat rate";
  return "Quote on request";
}
