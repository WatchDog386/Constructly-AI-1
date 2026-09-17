// © 2025 Jeff. All rights reserved.
// Marketplace — centered gallery of real Kenyan construction shops. No database.

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { findRealShops, REAL_SHOPS, type RealShop } from "@/data/realMarketplaces";
import {
  setMarketplaceCategory,
  setMarketplaceQuery,
  useMarketplaceCategory,
  useMarketplaceQuery,
} from "@/stores/marketplaceSearch";
import MarketplaceSidebarPanel, { MarketplaceMobileFilters } from "@/components/MarketplaceSidebarPanel";
import {
  ArrowUpRight,
  ExternalLink,
  Factory,
  MapPin,
  MousePointerClick,
  Package,
  Search,
  ShoppingBag,
  Sparkles,
  Store,
  Truck,
  Wand2,
} from "lucide-react";

type ShopType = RealShop["type"];

const TYPE_META: Record<ShopType, { chip: string; Icon: typeof Store; label: string }> = {
  marketplace: {
    chip: "border-0 bg-emerald-50 text-[10px] font-bold text-emerald-700",
    Icon: Store,
    label: "Marketplace",
  },
  manufacturer: {
    chip: "border-0 bg-blue-50 text-[10px] font-bold text-blue-700",
    Icon: Factory,
    label: "Manufacturer",
  },
  retailer: {
    chip: "border-0 bg-orange-50 text-[10px] font-bold text-orange-700",
    Icon: ShoppingBag,
    label: "Retailer",
  },
};

function domainOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

function logoUrl(url: string): string {
  return `https://www.google.com/s2/favicons?domain=${domainOf(url)}&sz=128`;
}

function ShopLogo({
  url,
  Icon,
  imgClass = "h-10 w-10",
}: {
  url: string;
  Icon: typeof Store;
  imgClass?: string;
}) {
  // 0 = Clearbit logo, 1 = Google favicon, 2 = plain type icon (no container)
  const [stage, setStage] = useState(0);
  if (stage === 2) return <Icon className="h-8 w-8 shrink-0 text-neutral-300" />;
  const src =
    stage === 0 ? `https://logo.clearbit.com/${domainOf(url)}?size=128` : logoUrl(url);
  return (
    <img
      src={src}
      alt=""
      loading="lazy"
      className={`${imgClass} shrink-0 object-contain`}
      onError={() => setStage((s) => s + 1)}
    />
  );
}

const POPULAR = ["cement", "mabati", "tiles", "paint", "steel Y12", "water tank"];

const Marketplace = () => {
  const query = useMarketplaceQuery();
  const category = useMarketplaceCategory();

  const ranked = useMemo(() => findRealShops(query, category), [query, category]);
  const searching = query.trim().length > 0 || category !== "All";
  const hasQuery = query.trim().length > 0;

  // When idle show every real shop centered; when searching show ranked hits.
  // Best bet + match % only apply to a text search, not category-only browsing.
  const allAsRanked = useMemo(() => REAL_SHOPS.map((shop) => ({ shop, score: 0 })), []);
  const visible = searching ? ranked : allAsRanked;
  const spotlight = hasQuery ? ranked[0] : undefined;
  const grid = searching && spotlight ? ranked.slice(1) : visible;

  const spotlightScore = spotlight ? Math.round(spotlight.score) : 0;
  const SpotlightIcon = spotlight ? TYPE_META[spotlight.shop.type].Icon : Store;

  return (
    <div className="min-h-screen w-full animate-fade-in transition-colors duration-500 bg-white text-neutral-900 dark:bg-[#08090b] dark:text-white">
      <main className="flex w-full flex-col pb-10">
        <div className="flex w-full items-start">
          <MarketplaceSidebarPanel />
          <div className="mx-auto flex min-w-0 max-w-6xl flex-1 flex-col items-center px-3 pt-2 sm:px-5">
          {/* ============ SEARCH — mobile only, no card (desktop uses the sidebar) ============ */}
          <div className="mt-1 flex w-full items-center gap-2 lg:hidden">
            <MarketplaceMobileFilters />
            <div className="relative mx-auto w-full max-w-md flex-1">
              <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
              <input
                value={query}
                onChange={(e) => setMarketplaceQuery(e.target.value)}
                placeholder="Search cement, mabati, tiles…"
                className="h-9 w-full rounded-full border border-neutral-200 bg-white pl-10 pr-9 text-sm font-medium text-neutral-900 shadow-sm placeholder:text-neutral-400 focus:border-[#D85C2C] focus:outline-none focus:ring-2 focus:ring-[#D85C2C]/30 dark:border-white/10 dark:bg-white/5 dark:text-white"
              />
              {query && (
                <button
                  onClick={() => setMarketplaceQuery("")}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-neutral-100 px-2 py-0.5 text-[11px] font-bold text-neutral-500 hover:bg-neutral-200"
                >
                  ✕
                </button>
              )}
            </div>
          </div>
          <p className="mt-2 text-center text-[12px] text-neutral-500 dark:text-white/55 lg:hidden">
            <span className="font-semibold text-neutral-700 dark:text-white/75">Popular:</span>{" "}
            {POPULAR.map((q, idx, arr) => (
              <span key={q}>
                <button
                  onClick={() => setMarketplaceQuery(q)}
                  className={`underline-offset-2 hover:underline ${
                    query === q ? "font-bold text-[#D85C2C]" : ""
                  }`}
                >
                  {q}
                </button>
                {idx < arr.length - 1 && <span className="mx-1 opacity-40">·</span>}
              </span>
            ))}
          </p>

          {/* ============ RESULT LINE — centered ============ */}
          <div className="mt-2 flex w-full flex-col items-center gap-1 text-center">
            <p className="text-[13px] font-medium text-neutral-500 dark:text-white/50">
              {searching && visible.length === 0 ? (
                <>
                  No match — try a simpler word like <b>“cement”</b> or <b>“mabati”</b>.
                </>
              ) : (
                <>
                  <span className="font-black text-neutral-900 dark:text-white">{visible.length}</span> place
                  {visible.length === 1 ? "" : "s"} to visit
                  {query.trim() && (
                    <>
                      {" "}
                      for <span className="font-black text-[#D85C2C]">“{query.trim()}”</span>
                    </>
                  )}
                  {category !== "All" && (
                    <>
                      {" "}
                      in <span className="font-black text-[#D85C2C]">{category}</span>
                    </>
                  )}
                  {!searching && (
                    <>
                      {" "}
                      — <span className="font-semibold">all real shops</span>
                    </>
                  )}
                </>
              )}
            </p>
            <p className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
              <Wand2 className="h-3 w-3" /> ranked by synonym match · brand intent · type
            </p>
          </div>

          {/* ============ SPOTLIGHT — best bet, centered ============ */}
          {spotlight && searching && (
              <section className="group relative mx-auto mt-4 w-full rounded-none border border-black/10 bg-white px-4 pt-4 text-center shadow-[0_20px_50px_-20px_rgba(12,29,51,0.35)] dark:border-white/10 dark:bg-white/[0.04]">
              <div className="flex flex-wrap items-center gap-1.5">
                <ShopLogo url={spotlight.shop.url} Icon={SpotlightIcon} />
                <Badge className="border-0 bg-amber-300 text-[#1C2F4A] hover:bg-amber-300">
                  <Sparkles className="mr-1 h-3 w-3" /> Best bet · {spotlightScore}% match
                </Badge>
                <Badge className={TYPE_META[spotlight.shop.type].chip}>
                  {TYPE_META[spotlight.shop.type].label}
                </Badge>
              </div>
              <h2 className="mt-2 px-4 text-xl font-black tracking-tight sm:text-2xl">
                {spotlight.shop.name}
              </h2>
              <p className="mx-auto mt-1 max-w-lg px-4 text-[13px] leading-relaxed text-neutral-600 dark:text-white/65">
                {spotlight.shop.description}
              </p>
              <p className="mt-1 px-4 font-mono text-[11px] uppercase tracking-wider text-neutral-400">
                {domainOf(spotlight.shop.url)}
              </p>
              <div className="mt-2 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 px-4 text-[12px] font-medium text-neutral-500 dark:text-white/60">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-[#D85C2C]" /> {spotlight.shop.location}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Truck className="h-3.5 w-3.5 text-[#D85C2C]" /> {spotlight.shop.delivery}
                </span>
              </div>
              <div className="mx-auto mt-3 flex max-w-xs flex-col items-center gap-1.5 px-4 pb-4">
                <Button asChild className="h-10 w-full rounded-full bg-emerald-600 text-sm font-black hover:bg-emerald-700">
                  <a href={spotlight.shop.url} target="_blank" rel="noreferrer">
                    Visit shop <ArrowUpRight className="ml-1 h-4 w-4" />
                  </a>
                </Button>
                <p className="text-center text-[11px] text-neutral-400">
                  Opens the real site <ExternalLink className="inline h-3 w-3" />
                </p>
              </div>
            </section>
          )}

          {/* ============ GALLERY GRID — centered ============ */}
          {grid.length === 0 ? (
            <div className="mx-auto mt-6 w-full max-w-xl rounded-none border-2 border-dashed border-neutral-300 bg-white/60 p-10 text-center dark:border-white/15 dark:bg-white/[0.03]">
              <Package className="mx-auto h-10 w-10 text-neutral-300" />
              <p className="mt-3 text-lg font-black">Nothing in this aisle</p>
              <p className="mx-auto mt-1 max-w-sm text-sm text-neutral-500">
                Try “cement” · “mabati” · “tiles” · “paint” · “tank” — the matcher understands Sheng,
                brands and synonyms.
              </p>
              <Button
                className="mt-4 rounded-none bg-[#1C2F4A] font-bold hover:bg-[#D85C2C]"
                onClick={() => {
                  setMarketplaceQuery("");
                  setMarketplaceCategory("All");
                }}
              >
                Show the whole gallery
              </Button>
            </div>
          ) : (
            <div className="mt-3 grid w-full grid-cols-1 justify-center gap-3 pb-4 sm:grid-cols-2 lg:grid-cols-3">
              {grid.map(({ shop, score }, i) => {
                const meta = TYPE_META[shop.type];
                const CardIcon = meta.Icon;
                return (
                  <article
                    key={shop.id}
                    style={{ animationDelay: `${Math.min(i, 8) * 40}ms` }}
                    className="group relative flex min-w-0 animate-fade-in flex-col overflow-hidden rounded-none border border-black/10 bg-white text-center transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_24px_45px_-18px_rgba(12,29,51,0.4)] dark:border-white/10 dark:bg-white/[0.04]"
                  >
                    <div className="flex flex-1 flex-col items-center p-3.5">
                      <div className="flex w-full items-center gap-2.5">
                        <ShopLogo url={shop.url} Icon={CardIcon} />
                        <div className="min-w-0 flex-1 text-left">
                          <p className="truncate text-[13px] font-black leading-tight tracking-tight">
                            {shop.name}
                          </p>
                          <p className="mt-0.5 truncate font-mono text-[10px] uppercase tracking-wider text-neutral-400">
                            {domainOf(shop.url)}
                          </p>
                        </div>
                      </div>
                      <span className="absolute right-2 top-2 font-black text-xl leading-none text-neutral-200 dark:text-white/10">
                        {String(i + 1).padStart(2, "0")}
                      </span>

                      <div className="mt-2.5 flex flex-wrap items-center justify-center gap-1.5">
                        <Badge className={meta.chip}>{meta.label}</Badge>
                        {hasQuery && (
                          <Badge variant="secondary" className="text-[10px] font-black">
                            {Math.round(score)}% match
                          </Badge>
                        )}
                      </div>

                      <p className="mt-2 line-clamp-2 min-h-9 text-[12.5px] leading-relaxed text-neutral-600 dark:text-white/65">
                        {shop.description}
                      </p>

                      <div className="mt-2 w-full space-y-1 border-t border-dashed border-neutral-200 pt-2 text-[11.5px] text-neutral-500 dark:border-white/10 dark:text-white/55">
                        <p className="flex items-center justify-center gap-1.5">
                          <MapPin className="h-3.5 w-3.5 shrink-0 text-[#D85C2C]" />
                          <span>{shop.location}</span>
                        </p>
                        <p className="flex items-center justify-center gap-1.5">
                          <Truck className="h-3.5 w-3.5 shrink-0 text-[#D85C2C]" />
                          <span>{shop.delivery}</span>
                        </p>
                      </div>

                      <div className="mt-3 flex w-full gap-1.5">
                        <Button
                          asChild
                          size="sm"
                          className="h-9 flex-1 rounded-full bg-emerald-600 text-[12px] font-black tracking-wide transition-colors hover:bg-emerald-700"
                        >
                          <a href={shop.url} target="_blank" rel="noreferrer">
                            VISIT SHOP
                            <ArrowUpRight className="ml-1 h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                          </a>
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-9 w-9 shrink-0 rounded-full px-0"
                          title="Copy link"
                          onClick={() => navigator.clipboard?.writeText(shop.url)}
                        >
                          <MousePointerClick className="h-3.5 w-3.5 text-[#D85C2C]" />
                        </Button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {/* ============ HOW IT WORKS — centered footer ============ */}
            <footer className="mx-auto mt-2 grid w-full gap-2 rounded-none border border-black/10 bg-[#0c1d33] p-4 text-white dark:border-white/10 sm:grid-cols-3 sm:p-5">
            {[
              { icon: Search, t: "1 · Type it like a fundi", d: "“mabati”, “rangi”, “kokoto” — Sheng and brand names all work." },
                { icon: Wand2, t: "2 · We read your mind", d: `Synonyms + brand intent rank the ${REAL_SHOPS.length} real places instantly. No login.` },
              { icon: ExternalLink, t: "3 · You visit the real shop", d: "Every card opens the genuine site — Jiji, Bamburi, MRM, CTM…" },
            ].map((s) => (
              <div key={s.t} className="flex gap-3 rounded-none bg-white/[0.06] p-3 text-left">
                <s.icon className="h-5 w-5 shrink-0 text-amber-300" />
                <div>
                  <p className="text-[13px] font-black">{s.t}</p>
                  <p className="mt-0.5 text-[12px] leading-relaxed text-white/70">{s.d}</p>
                </div>
              </div>
            ))}
          </footer>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Marketplace;
