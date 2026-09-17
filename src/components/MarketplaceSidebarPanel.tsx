// © 2025 Jeff. All rights reserved.
// Marketplace filters — in-page sidebar like the other dashboard pages:
// an in-flow sticky aside on desktop (search on top, categories below),
// plus a small trigger that opens the same filters in a left sheet on mobile.
// Shares query + category via the store.

import { useState } from "react";
import {
  BrickWall,
  DoorOpen,
  Droplets,
  Factory,
  Hammer,
  Home,
  Layers,
  LayoutGrid,
  Mountain,
  PaintBucket,
  Plug,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  Store,
  Wrench,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { MARKETPLACE_CATEGORIES } from "@/data/kenyaCounties";
import { REAL_SHOPS } from "@/data/realMarketplaces";
import {
  setMarketplaceCategory,
  setMarketplaceQuery,
  useMarketplaceCategory,
  useMarketplaceQuery,
} from "@/stores/marketplaceSearch";

const POPULAR = ["cement", "mabati", "tiles", "paint", "steel Y12", "water tank"];

// Real identity color per category — bare icons, no container wrap.
const CATEGORY_STYLE: Record<string, { text: string; icon: typeof Store }> = {
  All: { text: "text-[#D85C2C]", icon: Store },
  "Cement & Concrete": { text: "text-stone-500", icon: Layers },
  "Steel & Rebar": { text: "text-slate-500", icon: Wrench },
  "Blocks & Bricks": { text: "text-orange-600", icon: BrickWall },
  "Timber & Plywood": { text: "text-amber-600", icon: Hammer },
  Roofing: { text: "text-red-500", icon: Home },
  Electrical: { text: "text-yellow-500", icon: Zap },
  Plumbing: { text: "text-sky-500", icon: Droplets },
  "Paint & Finishes": { text: "text-fuchsia-500", icon: PaintBucket },
  "Floor & Wall Tiles": { text: "text-teal-500", icon: LayoutGrid },
  "Doors & Windows": { text: "text-indigo-500", icon: DoorOpen },
  "Hardware & Tools": { text: "text-zinc-500", icon: Plug },
  "Sand & Aggregates": { text: "text-yellow-600", icon: Mountain },
};

function countFor(c: string): number {
  if (c === "All") return REAL_SHOPS.length;
  return REAL_SHOPS.filter((s) => s.categories.includes(c) || s.categories.includes("All")).length;
}

function SearchField() {
  const query = useMarketplaceQuery();
  return (
    <div className="relative">
      <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-neutral-400" />
      <input
        value={query}
        onChange={(e) => setMarketplaceQuery(e.target.value)}
        placeholder="Search shops…"
        className="h-9 w-full rounded-full border border-neutral-200 bg-white pl-9 pr-8 text-[13px] font-medium text-neutral-900 shadow-sm placeholder:text-neutral-400 focus:border-[#D85C2C] focus:outline-none focus:ring-2 focus:ring-[#D85C2C]/30 dark:border-white/10 dark:bg-white/5 dark:text-white"
      />
      {query && (
        <button
          onClick={() => setMarketplaceQuery("")}
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-neutral-100 px-1.5 py-0.5 text-[10px] font-bold text-neutral-500 hover:bg-neutral-200"
        >
          ✕
        </button>
      )}
    </div>
  );
}

function CategoryList({ onPick }: { onPick?: () => void }) {
  const category = useMarketplaceCategory();
  return (
    <div className="flex flex-col gap-1">
      {["All", ...MARKETPLACE_CATEGORIES].map((c) => {
        const active = category === c;
        const style = CATEGORY_STYLE[c] ?? { text: "text-neutral-500", icon: LayoutGrid };
        const Icon = style.icon;
        return (
          <button
            key={c}
            onClick={() => {
              setMarketplaceCategory(active ? "All" : c);
              onPick?.();
            }}
            className={`flex w-full items-center gap-2.5 rounded-xl px-2 py-1.5 text-left transition-colors ${
              active
                ? "bg-[#1C2F4A] text-white shadow"
                : "text-neutral-600 hover:bg-orange-50 hover:text-neutral-900 dark:text-white/70 dark:hover:bg-white/5 dark:hover:text-white"
            }`}
          >
            <Icon className={`h-4 w-4 shrink-0 ${active ? "text-white" : style.text}`} />
            <span className="min-w-0 flex-1 truncate text-[13px] font-bold">
              {c === "All" ? "Everything" : c}
            </span>
            <span
              className={`shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-black ${
                active ? "bg-white/15 text-white" : "bg-neutral-100 text-neutral-500 dark:bg-white/10 dark:text-white/60"
              }`}
            >
              {countFor(c)}
            </span>
            {active && <span className="shrink-0 text-[10px]">●</span>}
          </button>
        );
      })}
    </div>
  );
}

// Desktop: in-flow sticky aside, same pattern as the other dashboard pages.
const MarketplaceSidebarPanel = () => {
  const category = useMarketplaceCategory();
  const query = useMarketplaceQuery();
  const isFiltered = category !== "All" || query.trim() !== "";
  const stats = [
    { Icon: Store, cls: "text-emerald-600 dark:text-emerald-400", n: REAL_SHOPS.filter((s) => s.type === "marketplace").length, label: "markets" },
    { Icon: Factory, cls: "text-blue-600 dark:text-blue-400", n: REAL_SHOPS.filter((s) => s.type === "manufacturer").length, label: "brands" },
    { Icon: ShoppingBag, cls: "text-orange-600 dark:text-orange-400", n: REAL_SHOPS.filter((s) => s.type === "retailer").length, label: "shops" },
  ];

  return (
    <aside className="sticky top-16 mr-2 hidden h-[calc(100vh-4rem)] w-72 flex-shrink-0 overflow-y-auto p-4 lg:block">
      <div className="mb-4 px-1">
        <p className="mb-1.5 text-[10px] font-black uppercase tracking-[1.5px] text-neutral-400">
          Search shops
        </p>
        <SearchField />
        <p className="mt-2 text-[11px] leading-relaxed text-neutral-500">
          <span className="font-semibold text-neutral-700">Popular:</span>{" "}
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
      </div>
      <div className="mb-2 flex items-center justify-between px-1">
        <h3 className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[1.5px] text-neutral-400">
          <SlidersHorizontal className="h-3.5 w-3.5 text-[#D85C2C]" /> Category
        </h3>
        {isFiltered && (
          <button
            onClick={() => {
              setMarketplaceCategory("All");
              setMarketplaceQuery("");
            }}
            className="text-[11px] font-bold text-[#D85C2C] hover:underline"
          >
            Clear all
          </button>
        )}
      </div>
      <CategoryList />
      <div className="mt-3 space-y-1.5 border-t border-neutral-200 px-1 pt-3">
        {stats.map(({ Icon, cls, n, label }) => (
          <div key={label} className="flex items-center gap-2 text-[11px] font-semibold text-neutral-500">
            <Icon className={`h-3.5 w-3.5 shrink-0 ${cls}`} />
            <span className="font-black text-neutral-700 dark:text-white/80">{n}</span> {label}
          </div>
        ))}
      </div>
    </aside>
  );
};

// Mobile: small trigger for the top of the page that opens the same filters in a sheet.
export function MarketplaceMobileFilters() {
  const [isOpen, setIsOpen] = useState(false);
  const category = useMarketplaceCategory();

  return (
    <span className="inline-flex shrink-0 lg:hidden">
      <Button
        variant="outline"
        size="sm"
        onClick={() => setIsOpen(true)}
        className="h-9 rounded-full shadow-sm"
        title="Open filters"
      >
        <SlidersHorizontal className="h-3.5 w-3.5" />
        Filters{category !== "All" ? " ●" : ""}
      </Button>
      <Sheet open={isOpen} onOpenChange={setIsOpen}>
        <SheetContent side="left" className="flex w-[85vw] max-w-sm flex-col">
          <SheetHeader className="text-left">
            <SheetTitle>Filter by category</SheetTitle>
            <SheetDescription>
              Pick a category to filter the cards. The grid updates live.
            </SheetDescription>
          </SheetHeader>
          <div className="mt-4 flex-1 overflow-y-auto">
            <CategoryList onPick={() => setIsOpen(false)} />
          </div>
          <div className="mt-3 flex justify-end border-t border-neutral-200 pt-3">
            <Button
              size="sm"
              onClick={() => setIsOpen(false)}
              className="rounded-full bg-[#D85C2C] font-bold hover:bg-[#b84a23]"
            >
              View results
            </Button>
          </div>
        </SheetContent>
      </Sheet>
    </span>
  );
}

export default MarketplaceSidebarPanel;
