// © 2025 Jeff. All rights reserved.
// Marketplace (formerly Settings): Jiji-style supplier discovery for
// construction materials — county/regional/countrywide matching, ranked
// by the supplier matching algorithm, with save-to-price-book.

import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useSuppliers } from "@/hooks/useSuppliers";
import {
  DEFAULT_FILTERS,
  bestDealsPerMaterial,
  estimatedDeliveryFee,
  filterListings,
  rankListings,
  type MarketplaceFilters,
  type RankedListing,
  type Supplier,
} from "@/utils/supplierMatching";
import { COUNTIES_BY_REGION, KENYA_COUNTIES, MARKETPLACE_CATEGORIES } from "@/data/kenyaCounties";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  BadgeCheck,
  BookmarkPlus,
  DoorOpen,
  Droplets,
  Hammer,
  Home,
  Layers,
  LayoutGrid,
  Loader,
  MapPin,
  MessageCircle,
  Mountain,
  Package,
  PaintBucket,
  Phone,
  Plug,
  Search,
  ChevronLeft,
  SlidersHorizontal,
  Star,
  Store,
  TrendingDown,
  Truck,
  Wallet,
  Wrench,
  Zap,
} from "lucide-react";

const SCOPE_OPTIONS = [
  { value: "all", label: "All of Kenya" },
  { value: "county", label: "My county" },
  { value: "regional", label: "My region" },
  { value: "countrywide", label: "Delivers countrywide" },
] as const;

const SORT_OPTIONS = [
  { value: "recommended", label: "Recommended" },
  { value: "price-low", label: "Price: low to high" },
  { value: "price-high", label: "Price: high to low" },
  { value: "rating", label: "Top rated" },
  { value: "reviews", label: "Most reviewed" },
] as const;

const formatKES = (n: number) => `KSh ${Math.round(n).toLocaleString()}`;

// Bold Jiji-style identity per category: gradient banner + icon.
const CATEGORY_STYLE: Record<string, { gradient: string; icon: typeof Package }> = {
  "Cement & Concrete": { gradient: "from-stone-500 to-stone-700", icon: Layers },
  "Steel & Rebar": { gradient: "from-slate-600 to-slate-900", icon: Wrench },
  "Blocks & Bricks": { gradient: "from-orange-500 to-red-700", icon: LayoutGrid },
  "Timber & Plywood": { gradient: "from-amber-600 to-yellow-800", icon: Hammer },
  Roofing: { gradient: "from-red-500 to-rose-700", icon: Home },
  Electrical: { gradient: "from-yellow-400 to-amber-600", icon: Zap },
  Plumbing: { gradient: "from-sky-500 to-blue-700", icon: Droplets },
  "Paint & Finishes": { gradient: "from-fuchsia-500 to-purple-700", icon: PaintBucket },
  "Floor & Wall Tiles": { gradient: "from-teal-500 to-emerald-700", icon: LayoutGrid },
  "Doors & Windows": { gradient: "from-indigo-500 to-violet-700", icon: DoorOpen },
  "Hardware & Tools": { gradient: "from-zinc-500 to-zinc-800", icon: Plug },
  "Sand & Aggregates": { gradient: "from-yellow-600 to-orange-800", icon: Mountain },
};

const categoryStyle = (category: string) =>
  CATEGORY_STYLE[category] ?? { gradient: "from-gray-500 to-gray-700", icon: Package };

function MatchBadge({ score }: { score: number }) {
  if (score >= 85)
    return <Badge className="bg-green-600 hover:bg-green-600 text-white border-0 shadow text-[10px] px-1.5 py-0">{score}% match</Badge>;
  if (score >= 70)
    return <Badge className="bg-white/95 text-emerald-700 hover:bg-white border-0 text-[10px] px-1.5 py-0">{score}% match</Badge>;
  return <Badge variant="secondary" className="text-[10px] px-1.5 py-0">{score}% match</Badge>;
}

const Marketplace = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { profile, user } = useAuth();
  const { listings, loading, usingSeed, stats } = useSuppliers();

  const buyerCounty = profile?.location || "Nairobi";
  const [filters, setFilters] = useState<MarketplaceFilters>(DEFAULT_FILTERS);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [desktopFiltersOpen, setDesktopFiltersOpen] = useState(false);
  const [activeSupplier, setActiveSupplier] = useState<Supplier | null>(null);
  const [savingId, setSavingId] = useState<string | null>(null);

  // The county picker overrides the profile location for browsing.
  const effectiveCounty = filters.county !== "All" ? filters.county : buyerCounty;

  const set = <K extends keyof MarketplaceFilters>(key: K, value: MarketplaceFilters[K]) =>
    setFilters((prev) => ({ ...prev, [key]: value }));

  const ranked = useMemo(
    () => rankListings(filterListings(listings, filters, effectiveCounty), effectiveCounty, filters.sort),
    [listings, filters, effectiveCounty],
  );

  const deals = useMemo(() => bestDealsPerMaterial(listings, effectiveCounty, 8), [listings, effectiveCounty]);

  const activeListings = useMemo(
    () => (activeSupplier ? listings.filter((l) => l.supplierId === activeSupplier.id) : []),
    [listings, activeSupplier],
  );

  const maxPriceCeil = useMemo(
    () => Math.max(10000, ...listings.map((l) => l.price)),
    [listings],
  );

  const categoryCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const l of listings) counts.set(l.category, (counts.get(l.category) ?? 0) + 1);
    return counts;
  }, [listings]);

  const activeFilterCount = useMemo(() => {
    let n = 0;
    if (filters.scope !== "all") n++;
    if (filters.category !== "All") n++;
    if (filters.county !== "All") n++;
    if (filters.maxPrice != null) n++;
    if (filters.minRating !== 0) n++;
    if (filters.verifiedOnly) n++;
    if (filters.inStockOnly) n++;
    if (filters.negotiableOnly) n++;
    if (filters.query.trim() !== "") n++;
    return n;
  }, [filters]);

  const handleSaveRate = async (listing: RankedListing) => {
    if (!user) {
      toast({ variant: "destructive", title: "Sign in required", description: "Sign in to save supplier prices to your price book." });
      return;
    }
    setSavingId(listing.id);
    try {
      const { error } = await supabase.from("user_materials").insert({
        user_id: user.id,
        material_name: `${listing.materialName} (${listing.supplier?.name})`,
        price_per_unit: listing.price,
        unit: listing.unit,
        category: listing.category,
        description: `Marketplace find · ${listing.supplier?.county} · ${formatKES(listing.price)}/${listing.unit}`,
      });
      if (error) throw error;
      toast({ title: "Saved to My Rates", description: `${listing.materialName} at ${formatKES(listing.price)}/${listing.unit}` });
    } catch (e) {
      toast({
        variant: "destructive",
        title: "Could not save",
        description: e instanceof Error ? e.message : "Failed to save to your price book",
      });
    } finally {
      setSavingId(null);
    }
  };

  const whatsappLink = (phone: string, material: string) =>
    `https://wa.me/${phone.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(`Hi! I found you on JTech Marketplace. I need a quote for: ${material}`)}`;

  const filterPanel = (
    <div className="space-y-6">
      {/* Scope */}
      <div>
        <Label className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-white/50">
          📍 Delivery scope
        </Label>
        <div className="mt-2 space-y-1">
          {SCOPE_OPTIONS.map((o) => (
            <button
              key={o.value}
              onClick={() => set("scope", o.value)}
              className={`flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm transition-colors ${
                filters.scope === o.value
                  ? "bg-[#D85C2C] text-white font-semibold shadow"
                  : "text-gray-600 hover:bg-orange-50 dark:text-white/70 dark:hover:bg-white/5"
              }`}
            >
              <Truck className="h-4 w-4 shrink-0" />
              {o.label}
            </button>
          ))}
        </div>
      </div>

      {/* Category */}
      <div>
        <Label className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-white/50">
          🗂️ Category
        </Label>
        <Select value={filters.category} onValueChange={(v) => set("category", v)}>
          <SelectTrigger className="mt-2 rounded-xl">
            <SelectValue placeholder="All categories" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="All">All categories ({listings.length})</SelectItem>
            {MARKETPLACE_CATEGORIES.map((c) => (
              <SelectItem key={c} value={c}>
                {c} ({categoryCounts.get(c) ?? 0})
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* County */}
      <div>
        <Label className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-white/50">
          🗺️ Shop in county
        </Label>
        <Select value={filters.county} onValueChange={(v) => set("county", v)}>
          <SelectTrigger className="mt-2 rounded-xl border-orange-200">
            <SelectValue placeholder="All 47 counties" />
          </SelectTrigger>
          <SelectContent className="max-h-72">
            <SelectItem value="All">All 47 counties</SelectItem>
            {Object.entries(COUNTIES_BY_REGION).map(([region, counties]) => (
              <div key={region}>
                <div className="px-2 py-1.5 text-[10px] font-bold uppercase tracking-wider text-gray-400">{region}</div>
                {counties.map((c) => (
                  <SelectItem key={c} value={c}>{c}</SelectItem>
                ))}
              </div>
            ))}
          </SelectContent>
        </Select>
        <p className="mt-1.5 text-[11px] text-gray-500 dark:text-white/40">
          Your site county: <span className="font-semibold text-[#D85C2C]">{buyerCounty}</span>
        </p>
      </div>

      {/* Price */}
      <div>
        <Label className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-white/50">
          💰 Max price (KSh)
        </Label>
        <Input
          type="number"
          min={0}
          max={maxPriceCeil}
          placeholder={`Up to ${formatKES(maxPriceCeil)}`}
          value={filters.maxPrice ?? ""}
          onChange={(e) => set("maxPrice", e.target.value ? Number(e.target.value) : null)}
          className="mt-2 rounded-xl"
        />
      </div>

      {/* Rating */}
      <div>
        <Label className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-white/50">
          ⭐ Seller rating
        </Label>
        <div className="mt-2 flex gap-1.5">
          {[0, 4, 4.5].map((r) => (
            <button
              key={r}
              onClick={() => set("minRating", r)}
              className={`flex items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
                filters.minRating === r
                  ? "border-amber-400 bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300"
                  : "border-gray-200 text-gray-500 dark:border-white/10 dark:text-white/60"
              }`}
            >
              <Star className="h-3 w-3 fill-current" />
              {r === 0 ? "Any" : `${r}+`}
            </button>
          ))}
        </div>
      </div>

      {/* Toggles */}
      <div className="space-y-3 rounded-2xl bg-orange-50/70 p-3 dark:bg-white/5">
        {(
          [
            ["verifiedOnly", "✅ Verified sellers only"],
            ["inStockOnly", "📦 In stock only"],
            ["negotiableOnly", "🤝 Negotiable prices"],
          ] as const
        ).map(([key, label]) => (
          <div key={key} className="flex items-center justify-between">
            <span className="text-sm text-gray-700 dark:text-white/80">{label}</span>
            <Switch checked={filters[key]} onCheckedChange={(v) => set(key, v)} />
          </div>
        ))}
      </div>

      <Button
        variant="ghost"
        className="w-full text-gray-500"
        onClick={() => setFilters({ ...DEFAULT_FILTERS, county: filters.county })}
      >
        Clear filters
      </Button>
    </div>
  );

  const listingCard = (r: RankedListing) => {
    const s = r.supplier!;
    const style = categoryStyle(r.category);
    const Icon = style.icon;
    return (
      <Card key={r.id} className="group flex min-w-0 w-full flex-col overflow-hidden rounded-none border-gray-200 dark:border-white/10 hover:shadow-lg transition-all">
        {/* Colour banner — stands in for the product photo */}
        <div className={`relative flex h-14 shrink-0 items-center justify-between gap-2 overflow-hidden bg-gradient-to-r px-2.5 ${style.gradient}`}>
          <div className="flex min-w-0 flex-1 items-center gap-1.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/20 backdrop-blur">
              <Icon className="h-3.5 w-3.5 text-white" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[8px] font-bold uppercase tracking-widest text-white/80 truncate">{r.category}</p>
              <p className="truncate text-xs font-bold text-white">{r.materialName}</p>
            </div>
          </div>
          <div className="flex shrink-0 flex-col items-end gap-1">
            <MatchBadge score={r.matchScore} />
            {r.savingsVsAvg !== null && r.savingsVsAvg >= 10 && (
              <Badge className="bg-red-600 hover:bg-red-600 text-white border-0 text-[10px] px-1.5 py-0">-{r.savingsVsAvg}%</Badge>
            )}
          </div>
        </div>

        <CardContent className="flex min-w-0 flex-1 flex-col p-2.5 pt-2">
          {/* Price first — like a real marketplace */}
          <p className="truncate text-base font-extrabold tracking-tight text-[#D85C2C]">
            {formatKES(r.price)}
            <span className="text-[11px] font-medium text-gray-500"> / {r.unit}</span>
          </p>
          <p className="mt-0.5 line-clamp-1 text-[11px] text-gray-500 dark:text-white/40">
            Min {r.minOrder} {r.unit} · {r.negotiable ? <span className="font-semibold text-emerald-600">Negotiable</span> : "Fixed"} · {r.stock > 0 ? `${r.stock.toLocaleString()} in stock` : <span className="text-red-500 font-semibold">Out of stock</span>}
          </p>

          <button onClick={() => setActiveSupplier(s)} className="mt-1.5 flex w-full items-center gap-1.5 rounded-lg bg-gray-50 px-2 py-1.5 text-left hover:bg-orange-50 dark:bg-white/5 dark:hover:bg-white/10">
            <Store className="h-3.5 w-3.5 shrink-0 text-[#D85C2C]" />
            <span className="min-w-0 flex-1 truncate text-[11px] font-semibold">{s.name}</span>
            {s.verified && <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-blue-500" />}
          </button>
          <div className="mt-1.5 flex min-w-0 items-center justify-between gap-1 text-[10px] text-gray-500 dark:text-white/50">
            <span className="flex shrink-0 items-center gap-0.5"><Star className="h-3 w-3 fill-amber-400 text-amber-400" /><b>{s.rating.toFixed(1)}</b> ({s.reviewsCount})</span>
            <span className="flex min-w-0 items-center gap-0.5 truncate"><MapPin className="h-3 w-3 shrink-0" /><span className="truncate">{s.town}, {s.county}</span></span>
          </div>

          {r.reasons.length > 0 && (
            <p className="mt-1 truncate text-[11px] font-medium text-emerald-700 dark:text-emerald-300">✓ {r.reasons[0]}</p>
          )}

          <div className="mt-1.5 flex min-w-0 gap-1.5 pt-0.5">
            <Button size="sm" className="h-7 min-w-0 flex-1 truncate bg-[#D85C2C] px-2 text-[11px] hover:bg-[#b84a23]" onClick={() => setActiveSupplier(s)}>View seller</Button>
            <Button
              size="sm"
              variant="outline"
              className="h-7 w-7 shrink-0 p-0"
              onClick={() => handleSaveRate(r)}
              disabled={savingId === r.id}
              title="Save price to My Rates"
            >
              {savingId === r.id ? <Loader className="h-3 w-3 animate-spin" /> : <BookmarkPlus className="h-3 w-3" />}
            </Button>
            <Button size="sm" variant="outline" className="h-7 w-7 shrink-0 p-0" asChild title="Call seller">
              <a href={`tel:${s.phone}`}><Phone className="h-3 w-3" /></a>
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="w-full max-w-full animate-fade-in transition-colors duration-500 bg-white dark:bg-[#08090b]">
      <div className="flex w-full max-w-full items-start">
        {/* Left filter sidebar — collapsible to an icon rail so content fits */}
        <div className="hidden flex-shrink-0 lg:flex">
          {!desktopFiltersOpen ? (
            <div className="sticky top-2 flex w-12 flex-col items-center gap-2 py-3 pr-1">
              <Button
                variant="outline"
                size="icon"
                onClick={() => setDesktopFiltersOpen(true)}
                title="Show filters"
                className="relative h-10 w-10 rounded-xl border-gray-200 hover:border-[#D85C2C] hover:bg-orange-50 dark:border-white/10 dark:hover:bg-white/10"
              >
                <SlidersHorizontal className="h-4 w-4 text-[#D85C2C]" />
                {activeFilterCount > 0 && (
                  <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#D85C2C] px-1 text-[10px] font-bold text-white">
                    {activeFilterCount}
                  </span>
                )}
              </Button>
              <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400 [writing-mode:vertical-lr]">
                Filters
              </span>
            </div>
          ) : (
            <aside className="sticky top-2 mr-2 max-h-[calc(100vh-6rem)] w-72 overflow-y-auto p-4 pr-3 transition-all">
              <div className="mb-3 flex items-center justify-between px-1">
                <h3 className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest text-gray-500 dark:text-white/50">
                  <SlidersHorizontal className="h-4 w-4 text-[#D85C2C]" /> Refine results
                </h3>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setDesktopFiltersOpen(false)}
                  title="Collapse filters"
                  className="h-7 w-7 rounded-lg text-gray-400 hover:bg-orange-50 hover:text-[#D85C2C]"
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
              </div>
              {filterPanel}
            </aside>
          )}
        </div>

        {/* Main column — flows with the page so you can scroll up/down */}
        <main className="flex min-w-0 w-full flex-1 flex-col px-2.5 sm:px-4 py-2">
        {/* Hero banner — compact, sticky so it stays fixed while scrolling */}
        <div className="sticky top-0 z-20 mb-2 shrink-0 overflow-hidden rounded-2xl bg-gradient-to-r from-[#1C2F4A] via-[#2a3f5f] to-[#D85C2C] px-3 py-2.5 shadow-md sm:px-4 sm:py-3">
          <div className="absolute -right-10 -top-10 h-36 w-36 rounded-full bg-white/10" />
          <div className="absolute -bottom-16 right-24 h-32 w-32 rounded-full bg-white/10" />
          <div className="relative">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-[1.5px] text-white">
                  🛒 JTech Marketplace {usingSeed ? "· demo catalogue" : ""}
                </span>
                <h2 className="mt-1 text-sm font-extrabold tracking-tight text-white sm:text-base">
                  Everything for your site, one market
                </h2>
                <div className="mt-1.5 flex flex-wrap gap-1.5 text-[10px] font-semibold text-white">
                  <span className="rounded-full bg-white/15 px-2 py-0.5">🏪 {stats.supplierCount} sellers</span>
                  <span className="rounded-full bg-white/15 px-2 py-0.5">📦 {stats.listingCount} listings</span>
                  <span className="rounded-full bg-white/15 px-2 py-0.5">🗺️ {stats.countyCount} counties</span>
                  <span className="rounded-full bg-white/15 px-2 py-0.5">✅ {stats.verifiedCount} verified</span>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-2 self-start sm:self-center">
                <Button variant="secondary" size="sm" onClick={() => setDesktopFiltersOpen((v) => !v)} className="hidden h-8 rounded-xl text-xs font-bold lg:flex" title={desktopFiltersOpen ? "Hide filters" : "Show filters"}>
                  <SlidersHorizontal className="h-3.5 w-3.5 mr-1.5" /> {desktopFiltersOpen ? "Hide" : "Filters"}{activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}
                </Button>
                <Button variant="secondary" size="sm" onClick={() => navigate("/variables")} className="h-8 shrink-0 rounded-xl text-xs font-bold">
                  <Wallet className="h-3.5 w-3.5 mr-1.5" /> My Rates
                </Button>
              </div>
            </div>

            {/* Search row — wraps instead of pushing the page out */}
            <div className="mt-2 flex min-w-0 flex-col gap-1.5 sm:flex-row sm:flex-wrap">
              <div className="relative min-w-0 flex-1 basis-48">
                <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-400" />
                <Input
                  value={filters.query}
                  onChange={(e) => set("query", e.target.value)}
                  placeholder="Search cement, steel, mabati, tiles…"
                  className="h-8 min-w-0 border-0 bg-white pl-9 rounded-xl text-sm text-gray-900 placeholder:text-gray-400"
                />
              </div>
              <Select value={filters.county} onValueChange={(v) => set("county", v)}>
                <SelectTrigger className="h-8 border-0 bg-white text-sm text-gray-900 sm:w-48 rounded-xl">
                  <MapPin className="h-3.5 w-3.5 mr-1 text-[#D85C2C]" />
                  <SelectValue placeholder="All counties" />
                </SelectTrigger>
                <SelectContent className="max-h-72">
                  <SelectItem value="All">All 47 counties</SelectItem>
                  {KENYA_COUNTIES.map((c) => (
                    <SelectItem key={c} value={c}>{c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={filters.sort} onValueChange={(v) => set("sort", v as MarketplaceFilters["sort"])}>
                <SelectTrigger className="h-8 border-0 bg-white text-sm text-gray-900 sm:w-48 rounded-xl">
                  <SelectValue placeholder="Sort" />
                </SelectTrigger>
                <SelectContent>
                  {SORT_OPTIONS.map((o) => (
                    <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Sheet open={mobileFiltersOpen} onOpenChange={setMobileFiltersOpen}>
                <SheetTrigger asChild>
                  <Button variant="secondary" size="sm" className="h-8 lg:hidden rounded-xl text-xs font-bold">
                    <SlidersHorizontal className="h-3.5 w-3.5 mr-1.5" /> Filters
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="w-[85vw] overflow-y-auto">
                  <SheetHeader><SheetTitle>Filters</SheetTitle></SheetHeader>
                  <div className="mt-4">{filterPanel}</div>
                </SheetContent>
              </Sheet>
            </div>
          </div>
        </div>

        {/* Category tiles — sideways scroll inside its own frame */}
        <div className="mb-2 flex max-w-full shrink-0 gap-2 overflow-x-auto pb-1.5">
          <button
            onClick={() => set("category", "All")}
            className={`flex min-w-[68px] flex-col items-center gap-0.5 rounded-xl border-2 p-1.5 transition-all ${
              filters.category === "All"
                ? "border-[#D85C2C] bg-orange-50 dark:bg-orange-950/30 shadow"
                : "border-transparent bg-white dark:bg-white/5 hover:border-gray-200"
            }`}
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[#1C2F4A] to-[#D85C2C]">
              <Store className="h-3.5 w-3.5 text-white" />
            </span>
            <span className="text-[11px] font-bold leading-tight">All</span>
            <span className="text-[10px] leading-tight text-gray-500">{listings.length} items</span>
          </button>
          {MARKETPLACE_CATEGORIES.map((c) => {
            const st = categoryStyle(c);
            const Icon = st.icon;
            const active = filters.category === c;
            return (
              <button
                key={c}
                onClick={() => set("category", active ? "All" : c)}
                className={`flex min-w-[68px] flex-col items-center gap-0.5 rounded-xl border-2 p-1.5 transition-all ${
                  active
                    ? "border-[#D85C2C] bg-orange-50 dark:bg-orange-950/30 shadow"
                    : "border-transparent bg-white dark:bg-white/5 hover:border-gray-200"
                }`}
              >
                <span className={`flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br ${st.gradient}`}>
                  <Icon className="h-3.5 w-3.5 text-white" />
                </span>
                <span className="max-w-20 truncate text-[11px] font-bold leading-tight">{c}</span>
                <span className="text-[10px] leading-tight text-gray-500">{categoryCounts.get(c) ?? 0} items</span>
              </button>
            );
          })}
        </div>

        {/* Best deals strip */}
        {!filters.query && filters.category === "All" && deals.length > 0 && (
          <div className="mb-1.5 shrink-0">
            <h3 className="mb-1 flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-gray-600 dark:text-white/60">
              <TrendingDown className="h-3 w-3 text-red-600" /> 🔥 Hottest deals near {effectiveCounty}
            </h3>
            <div className="flex max-w-full gap-2 overflow-x-auto pb-1">
              {deals.map((d) => (
                <button
                  key={d.id}
                  onClick={() => setActiveSupplier(d.supplier!)}
                  className="min-w-44 max-w-44 shrink-0 rounded-xl border-2 border-red-200 bg-white p-2 text-left hover:shadow-md transition-shadow dark:border-red-900/50 dark:bg-white/5"
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="rounded-full bg-red-600 px-1.5 py-0 text-[10px] font-bold text-white">-{d.savingsVsAvg ?? 0}%</span>
                    <span className="truncate text-[10px] font-semibold text-gray-500">{d.supplier?.county}</span>
                  </div>
                  <p className="mt-0.5 truncate text-xs font-bold leading-tight">{d.materialName}</p>
                  <p className="truncate text-base font-extrabold leading-tight text-[#D85C2C]">{formatKES(d.price)}<span className="text-[11px] font-medium text-gray-500">/{d.unit}</span></p>
                  <p className="truncate text-[10px] text-gray-500">{d.supplier?.name}</p>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Results — flows with the page, scroll up/down */}
        <div className="flex flex-col">
            {loading ? (
              <div className="flex h-64 items-center justify-center">
                <Loader className="h-8 w-8 animate-spin text-[#D85C2C]" />
              </div>
            ) : ranked.length === 0 ? (
              <Card className="rounded-3xl">
                <CardContent className="py-16 text-center">
                  <Package className="mx-auto h-10 w-10 text-gray-300" />
                  <p className="mt-3 font-bold">No listings match your filters</p>
                  <p className="mt-1 text-sm text-gray-500">Try widening the delivery scope or clearing the search.</p>
                  <Button className="mt-4 bg-[#D85C2C] hover:bg-[#b84a23]" onClick={() => setFilters({ ...DEFAULT_FILTERS, county: "All" })}>
                    Clear all filters
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <>
                <p className="mb-1.5 shrink-0 text-xs font-medium text-gray-500 dark:text-white/40">
                  🎯 {ranked.length} result{ranked.length === 1 ? "" : "s"} · ranked for <span className="font-bold text-[#D85C2C]">{effectiveCounty}</span> by distance, price & trust
                </p>
                <div className="grid content-start grid-cols-2 gap-3 pb-6 pr-0.5 md:grid-cols-3 lg:grid-cols-4">
                  {ranked.map(listingCard)}
                </div>
              </>
            )}
        </div>
        </main>
      </div>

      {/* Supplier detail dialog */}
      <Dialog open={!!activeSupplier} onOpenChange={(open) => !open && setActiveSupplier(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl">
          {activeSupplier && (
            <>
              <div className={`-m-6 mb-2 bg-gradient-to-r p-6 ${categoryStyle(activeSupplier.category).gradient}`}>
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2 text-white">
                    {activeSupplier.name}
                    {activeSupplier.verified && <BadgeCheck className="h-5 w-5 text-white" />}
                  </DialogTitle>
                </DialogHeader>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-xs font-medium text-white/90">
                  <span className="flex items-center gap-1 rounded-full bg-black/20 px-2 py-0.5"><Star className="h-3 w-3 fill-amber-300 text-amber-300" />{activeSupplier.rating.toFixed(1)} ({activeSupplier.reviewsCount})</span>
                  <span className="flex items-center gap-1 rounded-full bg-black/20 px-2 py-0.5"><MapPin className="h-3 w-3" />{activeSupplier.town}, {activeSupplier.county}</span>
                  <span className="flex items-center gap-1 rounded-full bg-black/20 px-2 py-0.5"><Truck className="h-3 w-3" />{activeSupplier.deliveryCountrywide ? "Countrywide" : "Regional delivery"}</span>
                </div>
              </div>
              <p className="text-sm text-gray-600 dark:text-white/70">{activeSupplier.description}</p>

              <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                <Button asChild className="flex-1 bg-[#D85C2C] hover:bg-[#b84a23]">
                  <a href={`tel:${activeSupplier.phone}`}><Phone className="h-4 w-4 mr-2" />{activeSupplier.phone}</a>
                </Button>
                <Button asChild variant="outline" className="flex-1 border-green-500 text-green-700 hover:bg-green-50">
                  <a href={whatsappLink(activeSupplier.phone, "materials")} target="_blank" rel="noreferrer">
                    <MessageCircle className="h-4 w-4 mr-2" /> WhatsApp seller
                  </a>
                </Button>
              </div>

              <h4 className="mt-5 mb-2 text-sm font-extrabold uppercase tracking-wider text-gray-500">
                All listings ({activeListings.length}) · delivery to {effectiveCounty}: {estimatedDeliveryFee(activeSupplier, effectiveCounty)}
              </h4>
              <div className="space-y-2">
                {activeListings.map((l) => (
                  <div key={l.id} className="flex items-center justify-between gap-3 rounded-2xl border border-gray-200 dark:border-white/10 p-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold">{l.materialName}</p>
                      <p className="text-xs"><span className="font-extrabold text-[#D85C2C]">{formatKES(l.price)}</span><span className="text-gray-500">/{l.unit}</span> <span className="text-[11px] text-gray-500">· {l.stock > 0 ? `${l.stock.toLocaleString()} in stock` : "Out of stock"} · {l.negotiable ? "Negotiable" : "Fixed"}</span></p>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={savingId === l.id}
                      onClick={() => handleSaveRate({ ...l, matchScore: 0, tier: "far", breakdown: { proximity: 0, price: 0, trust: 0, availability: 0, responsiveness: 0 }, reasons: [], savingsVsAvg: null })}
                    >
                      {savingId === l.id ? <Loader className="h-4 w-4 animate-spin" /> : <BookmarkPlus className="h-4 w-4" />}
                    </Button>
                  </div>
                ))}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Marketplace;
