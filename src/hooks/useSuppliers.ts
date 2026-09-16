// © 2025 Jeff. All rights reserved.
// Fetches the marketplace catalogue from Supabase, falling back to the
// bundled seed catalogue when the tables are unreachable (offline/demo).

import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { SEED_LISTINGS, SEED_SUPPLIERS } from "@/data/seedSuppliers";
import type { Supplier, SupplierListing } from "@/utils/supplierMatching";

function seedAsSuppliers(): { suppliers: Supplier[]; listings: SupplierListing[] } {
  const suppliers: Supplier[] = SEED_SUPPLIERS.map((s) => ({
    id: `seed-${s.slug}`,
    slug: s.slug,
    name: s.name,
    category: s.category,
    county: s.county,
    town: s.town,
    phone: s.phone,
    rating: s.rating,
    reviewsCount: s.reviewsCount,
    verified: s.verified,
    deliveryCountrywide: s.deliveryCountrywide,
    deliveryCounties: s.deliveryCounties,
    yearsActive: s.yearsActive,
    responseTimeHrs: s.responseTimeHrs,
    description: s.description,
  }));
  const bySlug = new Map(suppliers.map((s) => [s.slug, s]));
  const listings: SupplierListing[] = SEED_LISTINGS.map((l, i) => ({
    id: `seed-listing-${i}`,
    supplierId: bySlug.get(l.supplierSlug)?.id ?? "",
    materialName: l.materialName,
    category: l.category,
    unit: l.unit,
    price: l.price,
    minOrder: l.minOrder,
    stock: l.stock,
    negotiable: l.negotiable,
    supplier: bySlug.get(l.supplierSlug),
  })).filter((l) => l.supplier);
  return { suppliers, listings };
}

export const useSuppliers = () => {
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [listings, setListings] = useState<SupplierListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [usingSeed, setUsingSeed] = useState(false);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      // Cast table names: `suppliers` / `supplier_listings` are created by a
      // new migration and not yet in the generated Supabase types.
      const [supRes, listRes] = await Promise.all([
        supabase.from("suppliers" as never).select("*").order("rating", { ascending: false }),
        supabase.from("supplier_listings" as never).select("*").order("price", { ascending: true }),
      ]);
      if (supRes.error || listRes.error || !supRes.data?.length) throw new Error("marketplace tables unavailable");
      const supRows = supRes.data as any[];
      const listRows = (listRes.data ?? []) as any[];
      const mapped: Supplier[] = supRows.map((r) => ({
        id: r.id,
        slug: r.slug,
        name: r.name,
        category: r.category,
        county: r.county,
        town: r.town ?? "",
        phone: r.phone ?? "",
        rating: Number(r.rating ?? 4),
        reviewsCount: r.reviews_count ?? 0,
        verified: !!r.verified,
        deliveryCountrywide: !!r.delivery_countrywide,
        deliveryCounties: r.delivery_counties ?? [],
        yearsActive: r.years_active ?? 1,
        responseTimeHrs: r.response_time_hrs ?? 24,
        description: r.description ?? "",
      }));
      const byId = new Map(mapped.map((s) => [s.id, s]));
      const mappedListings: SupplierListing[] = listRows.map((r) => ({
        id: r.id,
        supplierId: r.supplier_id,
        materialName: r.material_name,
        category: r.category,
        unit: r.unit ?? "pc",
        price: Number(r.price ?? 0),
        minOrder: r.min_order ?? 1,
        stock: r.stock ?? 0,
        negotiable: !!r.negotiable,
        supplier: byId.get(r.supplier_id),
      })).filter((l) => l.supplier);
      setSuppliers(mapped);
      setListings(mappedListings);
      setUsingSeed(false);
    } catch {
      const seed = seedAsSuppliers();
      setSuppliers(seed.suppliers);
      setListings(seed.listings);
      setUsingSeed(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const stats = useMemo(
    () => ({
      supplierCount: suppliers.length,
      listingCount: listings.length,
      verifiedCount: suppliers.filter((s) => s.verified).length,
      countyCount: new Set(suppliers.map((s) => s.county)).size,
    }),
    [suppliers, listings],
  );

  return { suppliers, listings, loading, usingSeed, stats, refresh: fetchAll };
};
