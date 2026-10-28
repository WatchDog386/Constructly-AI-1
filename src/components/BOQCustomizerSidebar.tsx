// BOQ Studio sidebar — Quote Builder style customizer for the View Quote page.
import { useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  LayoutTemplate,
  Palette,
  LayoutGrid,
  Files,
  ImagePlus,
  Users,
  ListChecks,
  Check,
  Paintbrush,
  Plus,
  Trash2,
  RotateCcw,
  Save,
  Upload,
  X,
  Timer,
} from "lucide-react";
import {
  BOQCustomization,
  BOQ_THEME_PRESETS,
  BOQClientEdit,
  BOQCustomPage,
} from "@/types/boqCustomization";

export type BOQToolId =
  | "layout"
  | "theme"
  | "templates"
  | "pages"
  | "branding"
  | "client"
  | "content";

interface TimerProps {
  msLeft: number | null;
  locked: boolean;
  payChecked: boolean;
  isPaid: boolean;
  DEV_ALLOW_FULL_VIEW: boolean;
  onGoToPayment: () => void;
  onCheckPayment: () => void;
  checkingPay: boolean;
}

const TOOLS: {
  id: BOQToolId;
  name: string;
  hint: string;
  color: string;
  icon: React.ReactNode;
}[] = [
  {
    id: "layout",
    name: "BOQ Layout",
    hint: "Header, tables, type",
    color: "#f0514e",
    icon: <LayoutTemplate className="w-5 h-5" />,
  },
  {
    id: "theme",
    name: "Color Theme",
    hint: "Brand colors",
    color: "#ea580c",
    icon: <Palette className="w-5 h-5" />,
  },
  {
    id: "templates",
    name: "Templates",
    hint: "One-click styles",
    color: "#ca8a04",
    icon: <LayoutGrid className="w-5 h-5" />,
  },
  {
    id: "pages",
    name: "Pages",
    hint: "Add / hide pages",
    color: "#16a34a",
    icon: <Files className="w-5 h-5" />,
  },
  {
    id: "branding",
    name: "Logo & Branding",
    hint: "Company identity",
    color: "#0891b2",
    icon: <ImagePlus className="w-5 h-5" />,
  },
  {
    id: "client",
    name: "Client Info",
    hint: "Project & client",
    color: "#7c3aed",
    icon: <Users className="w-5 h-5" />,
  },
  {
    id: "content",
    name: "Content & Totals",
    hint: "Sections & privacy",
    color: "#2563eb",
    icon: <ListChecks className="w-5 h-5" />,
  },
];

interface Props {
  customization: BOQCustomization;
  onChange: (next: BOQCustomization) => void;
  clientInfo: BOQClientEdit;
  onClientChange: (next: BOQClientEdit) => void;
  onSaveClient: () => void;
  savingClient: boolean;
  onReset: () => void;
  timer?: TimerProps;
}

export default function BOQCustomizerSidebar({
  customization,
  onChange,
  clientInfo,
  onClientChange,
  onSaveClient,
  savingClient,
  onReset,
  timer,
}: Props) {
  const [activeTool, setActiveTool] = useState<BOQToolId>("layout");
  const [newPageTitle, setNewPageTitle] = useState("");
  const [newPageContent, setNewPageContent] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const enabledCount = useMemo(() => {
    const s = customization.sections;
    const flags = [
      s.coverPage,
      s.preliminaries,
      s.boqTables,
      s.materialSchedule,
      s.equipment,
      s.services,
      s.subcontractors,
      s.addons,
      s.costSummary,
    ];
    return flags.filter(Boolean).length;
  }, [customization.sections]);

  const progress = Math.round((enabledCount / 9) * 100);

  const set = (patch: Partial<BOQCustomization>) =>
    onChange({ ...customization, ...patch });
  const setSections = (patch: Partial<BOQCustomization["sections"]>) =>
    set({ sections: { ...customization.sections, ...patch } });
  const setBranding = (patch: Partial<BOQCustomization["branding"]>) =>
    set({ branding: { ...customization.branding, ...patch } });

  const handleLogoFile = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setBranding({ logoUrl: reader.result, showLogo: true });
      }
    };
    reader.readAsDataURL(file);
  };

  const applyTemplate = (id: string) => {
    if (id === "professional") {
      onChange({
        ...customization,
        themeId: "jtech-blue",
        primary: "#3B82F6",
        secondary: "#1E40AF",
        headerStyle: "classic",
        tableStyle: "bordered",
        fontSize: "medium",
        isClientExport: false,
        sections: {
          ...customization.sections,
          coverPage: true,
          preliminaries: true,
          boqTables: true,
          costSummary: true,
          additionalCostDetails: true,
        },
      });
    } else if (id === "minimal") {
      onChange({
        ...customization,
        themeId: "charcoal",
        primary: "#374151",
        secondary: "#111827",
        headerStyle: "minimal",
        tableStyle: "compact",
        fontSize: "small",
        sections: {
          ...customization.sections,
          coverPage: true,
          preliminaries: false,
          materialSchedule: false,
          equipment: false,
          services: false,
        },
      });
    } else if (id === "client") {
      onChange({
        ...customization,
        themeId: "emerald",
        primary: "#059669",
        secondary: "#065F46",
        headerStyle: "modern",
        tableStyle: "striped",
        fontSize: "medium",
        isClientExport: true,
        sections: {
          ...customization.sections,
          coverPage: true,
          preliminaries: true,
          boqTables: true,
          equipment: false,
          subcontractors: false,
          costSummary: true,
          additionalCostDetails: false,
        },
      });
    } else if (id === "contractor") {
      onChange({
        ...customization,
        themeId: "maroon",
        primary: "#991B1B",
        secondary: "#450A0A",
        headerStyle: "classic",
        tableStyle: "bordered",
        fontSize: "medium",
        isClientExport: false,
        sections: {
          coverPage: true,
          preliminaries: true,
          boqTables: true,
          materialSchedule: true,
          equipment: true,
          services: true,
          subcontractors: true,
          addons: true,
          costSummary: true,
          additionalCostDetails: true,
        },
      });
    }
  };

  const addCustomPage = () => {
    const title = newPageTitle.trim();
    if (!title) return;
    const page: BOQCustomPage = {
      id: `custom-${Date.now()}`,
      title,
      content: newPageContent.trim(),
    };
    set({ customPages: [...customization.customPages, page] });
    setNewPageTitle("");
    setNewPageContent("");
  };

  const removeCustomPage = (id: string) =>
    set({ customPages: customization.customPages.filter((p) => p.id !== id) });

  const sectionRow = (
    label: string,
    desc: string,
    checked: boolean,
    onCheckedChange: (v: boolean) => void,
  ) => (
    <div className="flex items-start justify-between gap-3 rounded-lg bg-gray-100/60 dark:bg-white/[0.04] px-3 py-2">
      <div className="min-w-0">
        <p className="text-sm font-medium text-gray-900 dark:text-white leading-tight">
          {label}
        </p>
        <p className="text-[11px] text-gray-500 dark:text-white/40 mt-0.5">{desc}</p>
      </div>
      <Switch checked={checked} onCheckedChange={onCheckedChange} />
    </div>
  );

  return (
    <div className="flex flex-col h-full py-2 space-y-4">
      {/* Header — mirrors QuoteBuilder VerticalStepper header */}
      <div className="flex items-center gap-3 px-1">
        <div
          className="flex h-10 w-10 items-center justify-center rounded-xl"
          style={{ backgroundColor: customization.primary }}
        >
          <Paintbrush className="h-5 w-5 text-white" />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-base font-bold tracking-tight text-gray-900 dark:text-white">
            BOQ Studio
          </h3>
          <p className="text-xs font-medium text-gray-500 dark:text-[#7f8a97]">
            {TOOLS.length} tools · {enabledCount} pages on
          </p>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={onReset}
          title="Reset all customization"
          className="h-8 w-8 p-0"
        >
          <RotateCcw className="h-4 w-4" />
        </Button>
      </div>

      {/* Progress bar */}
      <div className="mx-1 h-1.5 overflow-hidden rounded-full bg-gray-100 dark:bg-white/10">
        <div
          className="h-full rounded-full transition-all duration-500 ease-out"
          style={{ width: `${progress}%`, backgroundColor: customization.primary }}
        />
      </div>

      {/* Tools list — same visual language as VerticalStepper steps */}
      <div className="space-y-1">
        {TOOLS.map((tool) => {
          const isCurrent = activeTool === tool.id;
          return (
            <button
              key={tool.id}
              onClick={() => setActiveTool(tool.id)}
              className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors ${
                isCurrent
                  ? "bg-[hsl(217,46%,92%)] dark:bg-[hsl(217,46%,20%)]"
                  : "bg-gray-100/60 dark:bg-white/[0.04] hover:bg-gray-200/70 dark:hover:bg-white/[0.08]"
              }`}
            >
              {isCurrent ? (
                <span className="shrink-0 text-[hsl(217,46%,20%)] dark:text-white [&>svg]:h-5 [&>svg]:w-5">
                  {tool.icon}
                </span>
              ) : (
                <span
                  className="shrink-0 [&>svg]:h-5 [&>svg]:w-5"
                  style={{ color: tool.color }}
                >
                  {tool.icon}
                </span>
              )}
              <span className="min-w-0 flex-1">
                <span
                  className={`block truncate text-sm leading-tight ${
                    isCurrent
                      ? "font-bold text-[hsl(217,46%,20%)] dark:text-white"
                      : "font-semibold text-green-700 dark:text-green-400"
                  }`}
                >
                  {tool.name}
                </span>
                <span className="mt-0.5 block text-[11px] font-medium text-gray-400 dark:text-white/40">
                  {tool.hint}
                </span>
              </span>
              <span
                className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-[4px] border ${
                  isCurrent
                    ? "border-[hsl(217,46%,20%)] dark:border-white"
                    : "border-green-700/40 dark:border-green-400/40"
                }`}
              >
                {isCurrent && (
                  <Check
                    className="h-3 w-3 text-[hsl(217,46%,20%)] dark:text-white"
                    strokeWidth={4}
                  />
                )}
              </span>
            </button>
          );
        })}
      </div>

      {/* Timer / Lock status — always visible at bottom of sidebar */}
      {timer && !timer.DEV_ALLOW_FULL_VIEW && timer.payChecked && !timer.isPaid && (
        <div className="mt-4 p-3 rounded-lg border bg-amber-50 dark:bg-amber-900/20">
          <div className="flex items-center gap-2 text-xs font-bold text-amber-800 dark:text-amber-200">
            <Timer className="w-4 h-4" />
            <span>
              {timer.locked ? (
                <>
                  Locked — <Button variant="ghost" size="sm" className="p-0 text-amber-800 dark:text-amber-200 hover:bg-transparent" onClick={timer.onGoToPayment}>
                    Pay 200 KSH to unlock
                  </Button>
                </>
              ) : (
                `Preview ends in ${Math.floor(timer.msLeft / 60000)}:${String(Math.floor((timer.msLeft % 60000) / 1000)).padStart(2, "0")}`
              )}
            </span>
          </div>
          {!timer.locked && (
            <Button variant="outline" size="sm" className="mt-2 w-full" onClick={timer.onCheckPayment} disabled={timer.checkingPay}>
              {timer.checkingPay ? "Checking…" : "I've paid — check again"}
            </Button>
          )}
        </div>
      )}

      {/* Active tool panel — flat, no divider lines (Quote Builder style) */}
      <div className="flex-1 overflow-y-auto pr-1 pb-4">
        {activeTool === "layout" && (
          <div className="space-y-5 px-1">
            <div>
              <Label className="text-xs font-bold uppercase tracking-wider text-gray-500">
                Cover header style
              </Label>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {(
                  [
                    { id: "classic", label: "Classic" },
                    { id: "modern", label: "Modern" },
                    { id: "minimal", label: "Minimal" },
                  ] as const
                ).map((o) => (
                  <button
                    key={o.id}
                    onClick={() => set({ headerStyle: o.id })}
                    className={`rounded-lg px-2 py-2.5 text-xs font-semibold transition-all ${
                      customization.headerStyle === o.id
                        ? "text-white"
                        : "bg-gray-100/60 dark:bg-white/[0.04] text-gray-600 dark:text-gray-300 hover:bg-gray-200/70 dark:hover:bg-white/[0.08]"
                    }`}
                    style={
                      customization.headerStyle === o.id
                        ? { backgroundColor: customization.primary }
                        : undefined
                    }
                  >
                    {o.label}
                  </button>
                ))}
              </div>
              <p className="mt-1.5 text-[11px] text-gray-500">
                Classic = centered title block. Modern = brand band. Minimal =
                plain text header.
              </p>
            </div>

            <div>
              <Label className="text-xs font-bold uppercase tracking-wider text-gray-500">
                Table style
              </Label>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {(
                  [
                    { id: "bordered", label: "Bordered" },
                    { id: "striped", label: "Striped" },
                    { id: "compact", label: "Compact" },
                  ] as const
                ).map((o) => (
                  <button
                    key={o.id}
                    onClick={() => set({ tableStyle: o.id })}
                    className={`rounded-lg px-2 py-2.5 text-xs font-semibold transition-all ${
                      customization.tableStyle === o.id
                        ? "text-white"
                        : "bg-gray-100/60 dark:bg-white/[0.04] text-gray-600 dark:text-gray-300 hover:bg-gray-200/70 dark:hover:bg-white/[0.08]"
                    }`}
                    style={
                      customization.tableStyle === o.id
                        ? { backgroundColor: customization.primary }
                        : undefined
                    }
                  >
                    {o.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <Label className="text-xs font-bold uppercase tracking-wider text-gray-500">
                Document text size
              </Label>
              <Select
                value={customization.fontSize}
                onValueChange={(v: "small" | "medium" | "large") =>
                  set({ fontSize: v })
                }
              >
                <SelectTrigger className="mt-2">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="small">Small — fits more rows</SelectItem>
                  <SelectItem value="medium">Medium — balanced</SelectItem>
                  <SelectItem value="large">Large — easy to read</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="pt-1">
              {sectionRow(
                "Client-friendly export",
                "Hides profit, transport & internal margins",
                customization.isClientExport,
                (v) => set({ isClientExport: v }),
              )}
            </div>
          </div>
        )}

        {activeTool === "theme" && (
          <div className="space-y-5 px-1">
            <div>
              <Label className="text-xs font-bold uppercase tracking-wider text-gray-500">
                Preset themes
              </Label>
              <div className="mt-2 space-y-1">
                {BOQ_THEME_PRESETS.map((t) => {
                  const active = customization.themeId === t.id;
                  return (
                    <button
                      key={t.id}
                      onClick={() =>
                        onChange({
                          ...customization,
                          themeId: t.id,
                          primary: t.primary,
                          secondary: t.secondary,
                        })
                      }
                      className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left transition-all ${
                        active
                          ? "bg-[hsl(217,46%,92%)] dark:bg-[hsl(217,46%,20%)]"
                          : "bg-gray-100/60 dark:bg-white/[0.04] hover:bg-gray-200/70 dark:hover:bg-white/[0.08]"
                      }`}
                    >
                      <span className="flex -space-x-1.5">
                        <span
                          className="h-6 w-6 rounded-full border-2 border-white shadow"
                          style={{ backgroundColor: t.primary }}
                        />
                        <span
                          className="h-6 w-6 rounded-full border-2 border-white shadow"
                          style={{ backgroundColor: t.secondary }}
                        />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-semibold text-gray-900 dark:text-white">
                          {t.name}
                        </span>
                        <span className="block text-[11px] text-gray-500">
                          {t.description}
                        </span>
                      </span>
                      {active && (
                        <Check className="h-4 w-4 text-green-600" strokeWidth={3} />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs font-semibold">Primary</Label>
                <div className="mt-1.5 flex items-center gap-2">
                  <input
                    type="color"
                    value={customization.primary}
                    onChange={(e) =>
                      set({
                        primary: e.target.value,
                        themeId: "custom",
                      })
                    }
                    className="h-9 w-10 cursor-pointer rounded border border-gray-300 bg-white p-0.5"
                  />
                  <Input
                    value={customization.primary}
                    onChange={(e) =>
                      set({ primary: e.target.value, themeId: "custom" })
                    }
                    className="h-9 font-mono text-xs"
                  />
                </div>
              </div>
              <div>
                <Label className="text-xs font-semibold">Secondary</Label>
                <div className="mt-1.5 flex items-center gap-2">
                  <input
                    type="color"
                    value={customization.secondary}
                    onChange={(e) =>
                      set({
                        secondary: e.target.value,
                        themeId: "custom",
                      })
                    }
                    className="h-9 w-10 cursor-pointer rounded border border-gray-300 bg-white p-0.5"
                  />
                  <Input
                    value={customization.secondary}
                    onChange={(e) =>
                      set({ secondary: e.target.value, themeId: "custom" })
                    }
                    className="h-9 font-mono text-xs"
                  />
                </div>
              </div>
            </div>

            <div
              className="rounded-lg p-3 text-white text-xs font-semibold"
              style={{
                background: `linear-gradient(135deg, ${customization.primary}, ${customization.secondary})`,
              }}
            >
              Live preview — section headers & totals use these colors
            </div>
          </div>
        )}

        {activeTool === "templates" && (
          <div className="space-y-3 px-1">
            {[
              {
                id: "professional",
                name: "Professional BOQ",
                desc: "Full detail · JTech blue · all sections on. Best for contractors.",
                color: "#3B82F6",
              },
              {
                id: "client",
                name: "Client Friendly",
                desc: "Hides profit & internals · green theme · clean tables.",
                color: "#059669",
              },
              {
                id: "minimal",
                name: "Minimal One-pager",
                desc: "Compact grey · cover + BOQ + totals only.",
                color: "#6B7280",
              },
              {
                id: "contractor",
                name: "Contractor Detailed",
                desc: "Maroon QS theme · every page incl. material schedule.",
                color: "#991B1B",
              },
            ].map((t) => (
              <div
                key={t.id}
                className="rounded-lg p-3"
                style={{ backgroundColor: `${t.color}14` }}
              >
                <p
                  className="flex items-center gap-2 text-sm font-bold"
                  style={{ color: t.color }}
                >
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: t.color }}
                  />
                  {t.name}
                </p>
                <p className="mt-0.5 text-[11px] text-gray-500 dark:text-white/50">
                  {t.desc}
                </p>
                <Button
                  size="sm"
                  variant="outline"
                  className="mt-2 w-full rounded-full"
                  onClick={() => applyTemplate(t.id)}
                >
                  Apply {t.name}
                </Button>
              </div>
            ))}
          </div>
        )}

        {activeTool === "pages" && (
          <div className="space-y-2 px-1">
            <Label className="text-xs font-bold uppercase tracking-wider text-gray-500">
              Built-in pages
            </Label>
            <div className="space-y-1">
              {sectionRow(
                "Cover page",
                "Title, client & project info",
                customization.sections.coverPage,
                (v) => setSections({ coverPage: v }),
              )}
              {sectionRow(
                "Preliminaries",
                "Site setup & general items",
                customization.sections.preliminaries,
                (v) => setSections({ preliminaries: v }),
              )}
              {sectionRow(
                "BOQ tables",
                "Measured works by section",
                customization.sections.boqTables,
                (v) => setSections({ boqTables: v }),
              )}
              {sectionRow(
                "Material schedule",
                "Consolidated materials list",
                customization.sections.materialSchedule,
                (v) => setSections({ materialSchedule: v }),
              )}
              {sectionRow(
                "Equipment",
                "Plant & equipment summary",
                customization.sections.equipment,
                (v) => setSections({ equipment: v }),
              )}
              {sectionRow(
                "Services",
                "Additional services",
                customization.sections.services,
                (v) => setSections({ services: v }),
              )}
              {sectionRow(
                "Subcontractors",
                "Subcontractor breakdown",
                customization.sections.subcontractors,
                (v) => setSections({ subcontractors: v }),
              )}
              {sectionRow(
                "Additional items",
                "Add-ons & extras",
                customization.sections.addons,
                (v) => setSections({ addons: v }),
              )}
              {sectionRow(
                "Cost summary",
                "Grand totals page",
                customization.sections.costSummary,
                (v) => setSections({ costSummary: v }),
              )}
            </div>

            <div className="pt-3">
              <Label className="text-xs font-bold uppercase tracking-wider text-gray-500">
                Add custom page
              </Label>
              <Input
                placeholder="Page title e.g. Payment Terms"
                value={newPageTitle}
                onChange={(e) => setNewPageTitle(e.target.value)}
                className="mt-2"
              />
              <Textarea
                placeholder="Page content — terms, notes, scope, signatures..."
                value={newPageContent}
                onChange={(e) => setNewPageContent(e.target.value)}
                rows={3}
                className="mt-2"
              />
              <Button
                size="sm"
                className="mt-2 w-full rounded-full"
                onClick={addCustomPage}
                disabled={!newPageTitle.trim()}
              >
                <Plus className="mr-1.5 h-4 w-4" /> Add page
              </Button>
            </div>

            {customization.customPages.length > 0 && (
              <div className="space-y-2 pt-2">
                {customization.customPages.map((p) => (
                  <div
                    key={p.id}
                    className="flex items-start gap-2 rounded-lg bg-gray-100/60 dark:bg-white/[0.04] p-2.5"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">{p.title}</p>
                      <p className="line-clamp-2 text-[11px] text-gray-500">
                        {p.content || "No content yet"}
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-7 w-7 p-0 text-red-500"
                      onClick={() => removeCustomPage(p.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTool === "branding" && (
          <div className="space-y-4 px-1">
            <div>
              <Label className="text-xs font-bold uppercase tracking-wider text-gray-500">
                Company logo
              </Label>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleLogoFile(e.target.files?.[0])}
              />
              {customization.branding.logoUrl ? (
                <div className="mt-2 flex items-center gap-3 rounded-lg bg-gray-100/60 dark:bg-white/[0.04] p-2.5">
                  <img
                    src={customization.branding.logoUrl}
                    alt="Company logo"
                    className="h-12 w-12 rounded-lg bg-white object-contain p-1"
                  />
                  <div className="flex gap-1.5">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => fileRef.current?.click()}
                    >
                      <Upload className="mr-1 h-3.5 w-3.5" /> Replace
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-red-500"
                      onClick={() => setBranding({ logoUrl: "" })}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ) : (
                <Button
                  variant="secondary"
                  className="mt-2 w-full rounded-lg py-6"
                  onClick={() => fileRef.current?.click()}
                >
                  <Upload className="mr-2 h-4 w-4" /> Upload logo (PNG / JPG)
                </Button>
              )}
              <div className="mt-2">
                <Label className="text-[11px] text-gray-500">
                  Or paste logo URL
                </Label>
                <Input
                  placeholder="https://..."
                  value={
                    customization.branding.logoUrl.startsWith("data:")
                      ? ""
                      : customization.branding.logoUrl
                  }
                  onChange={(e) => setBranding({ logoUrl: e.target.value })}
                  className="mt-1"
                />
              </div>
              {sectionRow(
                "Show logo in document",
                "Company header on every page",
                customization.branding.showLogo,
                (v) => setBranding({ showLogo: v }),
              )}
            </div>

            <div className="space-y-2.5">
              <div>
                <Label className="text-xs font-semibold">Company name</Label>
                <Input
                  placeholder="e.g. JTech Construction Ltd"
                  value={customization.branding.companyName}
                  onChange={(e) => setBranding({ companyName: e.target.value })}
                  className="mt-1"
                />
              </div>
              <div>
                <Label className="text-xs font-semibold">Tagline</Label>
                <Input
                  placeholder="e.g. Quality you can build on"
                  value={customization.branding.companyTagline}
                  onChange={(e) =>
                    setBranding({ companyTagline: e.target.value })
                  }
                  className="mt-1"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label className="text-xs font-semibold">Consultant</Label>
                  <Input
                    placeholder="QS / Architect"
                    value={customization.branding.consultant}
                    onChange={(e) =>
                      setBranding({ consultant: e.target.value })
                    }
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label className="text-xs font-semibold">Contractor</Label>
                  <Input
                    placeholder="Contractor"
                    value={customization.branding.contractor}
                    onChange={(e) =>
                      setBranding({ contractor: e.target.value })
                    }
                    className="mt-1"
                  />
                </div>
              </div>
              <div>
                <Label className="text-xs font-semibold">Footer text</Label>
                <Input
                  placeholder="e.g. Valid for 30 days · Nairobi, Kenya"
                  value={customization.branding.footerText}
                  onChange={(e) => setBranding({ footerText: e.target.value })}
                  className="mt-1"
                />
              </div>
            </div>

            <div className="space-y-1">
              {sectionRow(
                "Show footer",
                "Project + client on each page",
                customization.branding.showFooter,
                (v) => setBranding({ showFooter: v }),
              )}
              {sectionRow(
                "Page numbers",
                "Page X of Y at the bottom",
                customization.branding.showPageNumbers,
                (v) => setBranding({ showPageNumbers: v }),
              )}
            </div>
          </div>
        )}

        {activeTool === "client" && (
          <div className="space-y-2.5 px-1">
            <Label className="text-xs font-bold uppercase tracking-wider text-gray-500">
              Edit client information
            </Label>
            <div>
              <Label className="text-xs font-semibold">Project title</Label>
              <Input
                value={clientInfo.title}
                onChange={(e) =>
                  onClientChange({ ...clientInfo, title: e.target.value })
                }
                className="mt-1"
              />
            </div>
            <div className="grid grid-cols-1 gap-2.5">
              <div>
                <Label className="text-xs font-semibold">Client name</Label>
                <Input
                  value={clientInfo.clientName}
                  onChange={(e) =>
                    onClientChange({ ...clientInfo, clientName: e.target.value })
                  }
                  className="mt-1"
                />
              </div>
              <div>
                <Label className="text-xs font-semibold">Client email</Label>
                <Input
                  type="email"
                  value={clientInfo.clientEmail}
                  onChange={(e) =>
                    onClientChange({ ...clientInfo, clientEmail: e.target.value })
                  }
                  className="mt-1"
                />
              </div>
              <div>
                <Label className="text-xs font-semibold">Location</Label>
                <Input
                  value={clientInfo.location}
                  onChange={(e) =>
                    onClientChange({ ...clientInfo, location: e.target.value })
                  }
                  className="mt-1"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label className="text-xs font-semibold">Project type</Label>
                  <Input
                    value={clientInfo.projectType}
                    onChange={(e) =>
                      onClientChange({
                        ...clientInfo,
                        projectType: e.target.value,
                      })
                    }
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label className="text-xs font-semibold">House type</Label>
                  <Input
                    value={clientInfo.houseType}
                    onChange={(e) =>
                      onClientChange({ ...clientInfo, houseType: e.target.value })
                    }
                    className="mt-1"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label className="text-xs font-semibold">Region</Label>
                  <Input
                    value={clientInfo.region}
                    onChange={(e) =>
                      onClientChange({ ...clientInfo, region: e.target.value })
                    }
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label className="text-xs font-semibold">Date</Label>
                  <Input
                    value={clientInfo.date}
                    onChange={(e) =>
                      onClientChange({ ...clientInfo, date: e.target.value })
                    }
                    className="mt-1"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label className="text-xs font-semibold">BOQ ref</Label>
                  <Input
                    placeholder="BOQ-2026-001"
                    value={clientInfo.boqReference}
                    onChange={(e) =>
                      onClientChange({
                        ...clientInfo,
                        boqReference: e.target.value,
                      })
                    }
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label className="text-xs font-semibold">Drawing ref</Label>
                  <Input
                    placeholder="DWG-A101"
                    value={clientInfo.drawingReference}
                    onChange={(e) =>
                      onClientChange({
                        ...clientInfo,
                        drawingReference: e.target.value,
                      })
                    }
                    className="mt-1"
                  />
                </div>
              </div>
            </div>
            <Button
              className="mt-3 w-full rounded-full"
              onClick={onSaveClient}
              disabled={savingClient}
            >
              <Save className="mr-1.5 h-4 w-4" />
              {savingClient ? "Saving…" : "Save to quote"}
            </Button>
            <p className="text-[11px] text-gray-500">
              Preview updates instantly. “Save to quote” persists client fields
              to the database.
            </p>
          </div>
        )}

        {activeTool === "content" && (
          <div className="space-y-2 px-1">
            <Label className="text-xs font-bold uppercase tracking-wider text-gray-500">
              Totals & internal data
            </Label>
            <div className="space-y-1">
              {sectionRow(
                "Cost summary page",
                "Breakdown + grand total",
                customization.sections.costSummary,
                (v) => setSections({ costSummary: v }),
              )}
              {sectionRow(
                "Additional cost details",
                "Contingency, overhead, labour rows",
                customization.sections.additionalCostDetails,
                (v) => setSections({ additionalCostDetails: v }),
              )}
              {sectionRow(
                "Material schedule",
                "Needs material data to render",
                customization.sections.materialSchedule,
                (v) => setSections({ materialSchedule: v }),
              )}
            </div>
            <div className="rounded-lg bg-amber-50 dark:bg-amber-900/20 p-3 text-[11px] text-amber-800 dark:text-amber-200">
              Tip: turn on <b>Client-friendly export</b> (Layout tab) before
              sending to clients — it hides profit, transport and internal
              margins automatically.
            </div>
            <Button
              variant="outline"
              className="w-full rounded-full"
              onClick={onReset}
            >
              <RotateCcw className="mr-1.5 h-4 w-4" /> Reset all styling
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
