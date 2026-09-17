// © 2025 Jeff. All rights reserved.
// Marketplace filters — in-page sidebar like the other dashboard pages:
// an in-flow sticky aside on desktop (search on top, categories below),
// plus a small trigger that opens the same filters in a left sheet on mobile.
// Shares query + category via the store.

import { useState } from "react";
import { Search, SlidersHorizontal } from "lucide-react";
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
    <div className="flex flex-col gap-0.5">
      {["All", ...MARKETPLACE_CATEGORIES].map((c) => {
        const active = category === c;
        return (
          <button
            key={c}
            onClick={() => {
              setMarketplaceCategory(active ? "All" : c);
              onPick?.();
            }}
            className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-[13px] font-bold transition-colors ${
              active
                ? "bg-[#1C2F4A] text-white"
                : "text-neutral-600 hover:bg-orange-50 hover:text-neutral-900"
            }`}
          >
            <span className="truncate">{c === "All" ? "Everything" : c}</span>
            <span className="flex shrink-0 items-center gap-1.5">
              <span className={`text-[10px] font-bold ${active ? "text-white/70" : "text-neutral-400"}`}>
                {countFor(c)}
              </span>
              {active && <span className="text-[10px]">●</span>}
            </span>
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
  const marketplace = REAL_SHOPS.filter((s) => s.type === "marketplace").length;
  const manufacturer = REAL_SHOPS.filter((s) => s.type === "manufacturer").length;
  const retailer = REAL_SHOPS.filter((s) => s.type === "retailer").length;

  return (
    <aside className="sticky top-16 mr-2 hidden h-[calc(100vh-4rem)] w-72 flex-shrink-0 overflow-y-auto p-4 lg:block">
      <div className="mb-2 px-1">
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
      <div className="mb-3 flex items-center justify-between px-1">
        <h3 className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest text-neutral-500 dark:text-white/50">
          <SlidersHorizontal className="h-4 w-4 text-[#D85C2C]" /> Refine results
        </h3>
        {category !== "All" && (
          <button
            onClick={() => setMarketplaceCategory("All")}
            className="text-[11px] font-bold text-[#D85C2C] hover:underline"
          >
            Clear
          </button>
        )}
      </div>
      <CategoryList />
      <p className="mt-3 border-t border-neutral-200 px-1 pt-3 text-[11px] font-semibold uppercase tracking-[1.2px] text-neutral-400">
        {marketplace} markets · {manufacturer} brands · {retailer} shops
      </p>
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
