import React, { useRef, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQuoteBuilder } from "@/hooks/useQuoteBuilder";
import { useLocalStorageQuote } from "@/hooks/useLocalStorageQuote";
import useQuoteGuidance from "@/hooks/useQuoteGuidance";
import QuoteGuidanceSidebar from "@/components/QuoteGuidanceSidebar";
import { SavedQuoteDialog } from "@/components/SavedQuoteDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Plus,
  FileText,
  Wrench,
  Calculator,
  Check,
  Building,
  Shell,
  Crown,
  Shield,
  Star,
  BuildingIcon,
  FileSpreadsheet,
  Zap,
  Trash,
  UploadCloud,
  ListStartIcon,
  Mailbox,
  Earth,
  Newspaper,
  Pickaxe,
  Users,
  MapPin,
  HardHat,
  Loader,
  Paintbrush,
  ChevronRight,
  ChevronLeft,
  Settings,
  Shovel,
  BrickWall,
  LucideHousePlus,
  DoorOpen,
  Grid3x3,
  ClipboardList,
} from "lucide-react";

// Import all child components
import QSSettings from "@/components/QSSettings";
import PreliminariesOptionsPage from "@/components/PreliminariesOptionsPage";
import EarthworksForm from "@/components/EarthWorksForm";
import ConcreteCalculatorForm from "@/components/ConcreteCalculatorForm";
import FoundationWallingCalculator from "@/components/FoundationWallingCalculator";
import RebarCalculatorForm from "@/components/RebarCalculationForm";
import DoorsWindowsEditor from "@/components/DoorsWindowsEditor";
import MasonryCalculatorForm from "@/components/MasonryCalculatorForm";
import PlumbingCalculator from "@/components/PlumbingCalculator";
import ElectricalCalculator from "@/components/ElectricalCalculator";
import RoofingCalculator from "@/components/RoofingCalculator";
import FlooringCalculator from "@/components/FlooringCalculator";
import InternalFinishesCalculator from "@/components/InternalFinishesCalculator";
import ExternalFinishesCalculator from "@/components/ExternalFinishesCalculator";
import CeilingCalculator from "@/components/CeilingCalculator";
import KitchenAndWardrobesCalculator from "@/components/KitchenAndWardrobesCalculator";
import DoorWindowPaintCalculator from "@/components/DoorWindowPaintCalculator";
import OtherFinishesCalculator from "@/components/OtherFinishes";
import EquipmentSelector from "@/components/EquipmentSelector";
import ServicesSelector from "@/components/ServicesSelector";
import SubcontractorsSelector from "@/components/SubcontractorsSelector";
import PreliminariesBuilder from "@/components/PreliminariesBuilder";
import BOQBuilder from "@/components/BOQBuilder";
import StepErrorSummary from "@/components/StepErrorSummary";
import CalculatingModal from "@/components/CalculatingModal";

export function Stepper({
  steps,
  currentStep,
  setCurrentStep,
  setDirection,
  handleCalculate,
  goToStep,
  isStepUnlocked,
}) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Helper function to get a gradient color based on progress
  const getProgressColor = (stepId: number) => {
    const totalSteps = steps.length;
    const completionRatio = (stepId - 1) / (totalSteps - 1);

    // Primary color: #f0514e
    // Interpolate from primary to lighter shade (light mode) or darker shade (dark mode)
    // Using HSL for easier manipulation

    if (stepId <= currentStep) {
      // Primary: hsl(2, 97%, 62%) - #f0514e
      // Light mode: lighter shade, Dark mode: similar but adjusted
      const startHue = 2;
      const startSat = 97;
      const startLight = 62;

      // End color: lighter in light mode, adjusted in dark mode
      const endLight = 75; // lighter shade for light mode

      // Interpolate between the two lightness values
      const currentLight =
        startLight + (endLight - startLight) * completionRatio;

      return `hsl(${startHue}, ${startSat}%, ${currentLight}%)`;
    }
    return undefined;
  };

  // Center current step when it changes
  useEffect(() => {
    const activeStep = document.getElementById(`step-${currentStep}`);
    if (activeStep && scrollContainerRef.current) {
      activeStep.scrollIntoView({
        behavior: "smooth",
        inline: "center",
        block: "nearest",
      });
    }
  }, [currentStep]);

  const scroll = (direction: "left" | "right") => {
    const container = scrollContainerRef.current;
    if (container) {
      const scrollAmount = 200; // adjust as needed
      container.scrollBy({
        left: direction === "left" ? -scrollAmount : scrollAmount,
        behavior: "smooth",
      });
    }
  };

  // Calculate gradient for progress bar
  const progressGradient = steps
    .map((step) => {
      const color = getProgressColor(step.id);
      const percentage = ((step.id - 1) / (steps.length - 1)) * 100;
      return color ? `${color} ${percentage}%` : null;
    })
    .filter(Boolean)
    .join(", ");

  return (
    <div className="relative mt-2 mb-4 space-y-3">
      {/* Left chevron */}
      <button
        onClick={() => scroll("left")}
        className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-white/80 dark:bg-gray-800/70 rounded-full p-1 shadow-md glass hover:bg-white"
      >
        <ChevronLeft className="w-5 h-5 text-gray-700 dark:text-gray-200" />
      </button>

      <div
        ref={scrollContainerRef}
        className="flex overflow-x-auto no-scrollbar scroll-smooth gap-2 px-8 py-2"
      >
        {steps.map((step) => {
          const newStep = step.id;
          const stepLocked = isStepUnlocked ? !isStepUnlocked(step.id) : false;
          const isActive = !stepLocked && currentStep >= step.id;
          const progressColor = getProgressColor(step.id);

          return (
            <div
              key={step.id}
              id={`step-${step.id}`}
              onClick={() => goToStep(newStep)}
              className={`flex items-center flex-shrink-0 transition-all duration-500 ${
                stepLocked ? "cursor-not-allowed opacity-40" : "cursor-pointer"
              } ${
                step.id < steps.length ? "flex-1" : ""
              }`}
            >
              <div
                className="flex items-center justify-center w-10 h-10 rounded-full border-2 transition-all duration-500 flex-shrink-0"
                style={{
                  backgroundColor: isActive ? progressColor : "transparent",
                  borderColor: isActive ? progressColor : "#d1d5db",
                  color: isActive ? "white" : "#9ca3af",
                }}
              >
                {step.icon}
              </div>
              <div className="hidden xl:inline">
                <p
                  className="ml-2 mr-2 text-sm font-medium transition-all duration-500"
                  style={{
                    color: isActive ? progressColor : "#9ca3af",
                  }}
                >
                  {step.name}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Progress bar with gradient */}
      <div className="mx-8 h-1.5 bg-gray-300 dark:bg-gray-600 rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{
            width: `${((currentStep - 1) / (steps.length - 1)) * 100}%`,
            background: `linear-gradient(90deg, ${progressGradient})`,
          }}
        />
      </div>

      {/* Right chevron */}
      <button
        onClick={() => scroll("right")}
        className="absolute right-0 top-1/2 glass -translate-y-1/2 z-10 bg-white/80 dark:bg-gray-800/70 rounded-full p-1 shadow-md hover:bg-white"
      >
        <ChevronRight className="w-5 h-5 text-gray-700 dark:text-gray-200" />
      </button>
    </div>
  );
}

export function VerticalStepper({
  steps,
  currentStep,
  setCurrentStep,
  setDirection,
  handleCalculate,
  goToStep,
  isStepUnlocked,
}) {
  // Step-specific colors
  const stepConfigs: Record<number, { color: string; icon: React.ReactNode }> = {
    1: { color: "#f0514e", icon: <FileText className="w-5 h-5" /> },
    2: { color: "#ea580c", icon: <HardHat className="w-5 h-5" /> },
    3: { color: "#ca8a04", icon: <Newspaper className="w-5 h-5" /> },
    4: { color: "#65a30d", icon: <Earth className="w-5 h-5" /> },
    5: { color: "#16a34a", icon: <Building className="w-5 h-5" /> },
    6: { color: "#0891b2", icon: <Paintbrush className="w-5 h-5" /> },
    7: { color: "#d97706", icon: <Zap className="w-5 h-5" /> },
    8: { color: "#7c3aed", icon: <FileSpreadsheet className="w-5 h-5" /> },
    9: { color: "#2563eb", icon: <ListStartIcon className="w-5 h-5" /> },
    10: { color: "#0d9488", icon: <Calculator className="w-5 h-5" /> },
  };

  return (
    <div className="flex flex-col h-full py-2 space-y-4">
      {/* Header */}
      <div className="flex items-center gap-3 px-1">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f0514e]">
          <FileText className="h-5 w-5 text-white" />
        </div>
        <div className="min-w-0">
          <h3 className="truncate text-base font-bold tracking-tight text-gray-900 dark:text-white">Quote Builder</h3>
          <p className="text-xs font-medium text-gray-500 dark:text-[#7f8a97]">{steps.length} steps</p>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mx-1 h-1.5 overflow-hidden rounded-full bg-gray-100 dark:bg-white/10">
        <div
          className="h-full rounded-full bg-[hsl(217,46%,20%)] transition-all duration-500 ease-out"
          style={{
            width: `${((currentStep - 1) / (steps.length - 1)) * 100}%`,
          }}
        />
      </div>

      {/* Steps List */}
      <div className="flex-1 space-y-1 overflow-y-auto pr-1">
        {steps.map((step) => {
          const newStep = step.id;
          const isCurrent = currentStep === step.id;
          const isCompleted = step.id < currentStep;
          const stepLocked = isStepUnlocked ? !isStepUnlocked(step.id) : false;
          const config = stepConfigs[step.id] || { color: "#9ca3af", icon: step.icon };

          return (
            <button
              key={step.id}
              id={`step-${step.id}`}
              onClick={() => goToStep(newStep)}
              className={`flex w-full items-center gap-3 rounded-none px-3 py-2.5 text-left transition-colors ${
                stepLocked
                  ? "cursor-not-allowed opacity-40"
                  : isCurrent
                  ? "bg-[hsl(217,46%,92%)] dark:bg-[hsl(217,46%,20%)]"
                  : "hover:bg-gray-100 dark:hover:bg-white/5"
              }`}
            >
              {/* Step icon - always the step icon in real colors */}
              {isCurrent ? (
                <span className="shrink-0 text-[hsl(217,46%,20%)] dark:text-white [&>svg]:h-5 [&>svg]:w-5">
                  {config.icon}
                </span>
              ) : (
                <span className="shrink-0 [&>svg]:h-5 [&>svg]:w-5" style={{ color: config.color }}>
                  {config.icon}
                </span>
              )}

              {/* Step info */}
              <span className="min-w-0 flex-1">
                <span
                  className={`block truncate text-sm leading-tight ${
                    isCurrent
                      ? "font-bold text-[hsl(217,46%,20%)] dark:text-white"
                      : isCompleted
                      ? "font-semibold text-green-700 dark:text-green-400"
                      : "font-medium text-gray-500 dark:text-[#98a3b0]"
                  }`}
                >
                  {step.name}
                </span>
                <span className="mt-0.5 block text-[11px] font-medium text-gray-400 dark:text-white/40">
                  {isCompleted
                    ? "Completed"
                    : isCurrent
                    ? "Current"
                    : "Upcoming"}
                </span>
              </span>

              {/* Status checkbox - ticked once the step is complete */}
              <span
                className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-[4px] border ${
                  isCompleted
                    ? "border-[hsl(217,46%,20%)] bg-[hsl(217,46%,20%)] dark:border-white dark:bg-white"
                    : isCurrent
                    ? "border-[hsl(217,46%,20%)] dark:border-white"
                    : "border-gray-300 dark:border-white/20"
                }`}
              >
                {isCompleted && (
                  <Check className="h-3 w-3 text-white dark:text-[hsl(217,46%,20%)]" strokeWidth={4} />
                )}
              </span>
            </button>
          );
        })}
      </div>

    </div>
  );
}

const steps = [
  { id: 1, name: "Project Details", icon: <FileText className="w-5 h-5" /> },
  { id: 2, name: "QS Settings", icon: <HardHat className="w-5 h-5" /> },
  { id: 3, name: "Preliminaries", icon: <Newspaper className="w-5 h-5" /> },
  { id: 4, name: "Substructures", icon: <Earth className="w-5 h-5" /> },
  { id: 5, name: "Superstructures", icon: <Building className="w-5 h-5" /> },
  { id: 6, name: "Finishes", icon: <Paintbrush className="w-5 h-5" /> },
  { id: 7, name: "Extras", icon: <Zap className="w-5 h-5" /> },
  {
    id: 8,
    name: "Preliminaries and Legal",
    icon: <FileSpreadsheet className="w-5 h-5" />,
  },
  { id: 9, name: "BOQ Builder", icon: <ListStartIcon className="w-5 h-5" /> },
  { id: 10, name: "Review & Export", icon: <Calculator className="w-5 h-5" /> },
];

const regions = [
  { value: "Baringo", label: "Baringo" },
  { value: "Bomet", label: "Bomet" },
  { value: "Bungoma", label: "Bungoma" },
  { value: "Busia", label: "Busia" },
  { value: "Elgeyo-Marakwet", label: "Elgeyo-Marakwet" },
  { value: "Embu", label: "Embu" },
  { value: "Garissa", label: "Garissa" },
  { value: "Homa Bay", label: "Homa Bay" },
  { value: "Isiolo", label: "Isiolo" },
  { value: "Kajiado", label: "Kajiado" },
  { value: "Kakamega", label: "Kakamega" },
  { value: "Kericho", label: "Kericho" },
  { value: "Kiambu", label: "Kiambu" },
  { value: "Kilifi", label: "Kilifi" },
  { value: "Kirinyaga", label: "Kirinyaga" },
  { value: "Kisii", label: "Kisii" },
  { value: "Kisumu", label: "Kisumu" },
  { value: "Kitui", label: "Kitui" },
  { value: "Kwale", label: "Kwale" },
  { value: "Laikipia", label: "Laikipia" },
  { value: "Lamu", label: "Lamu" },
  { value: "Machakos", label: "Machakos" },
  { value: "Makueni", label: "Makueni" },
  { value: "Mandera", label: "Mandera" },
  { value: "Marsabit", label: "Marsabit" },
  { value: "Meru", label: "Meru" },
  { value: "Migori", label: "Migori" },
  { value: "Mombasa", label: "Mombasa" },
  { value: "Murang'a", label: "Murang'a" },
  { value: "Nairobi", label: "Nairobi" },
  { value: "Nakuru", label: "Nakuru" },
  { value: "Nandi", label: "Nandi" },
  { value: "Narok", label: "Narok" },
  { value: "Nyamira", label: "Nyamira" },
  { value: "Nyandarua", label: "Nyandarua" },
  { value: "Nyeri", label: "Nyeri" },
  { value: "Samburu", label: "Samburu" },
  { value: "Siaya", label: "Siaya" },
  { value: "Taita-Taveta", label: "Taita-Taveta" },
  { value: "Tana River", label: "Tana River" },
  { value: "Tharaka-Nithi", label: "Tharaka-Nithi" },
  { value: "Trans Nzoia", label: "Trans Nzoia" },
  { value: "Turkana", label: "Turkana" },
  { value: "Uasin Gishu", label: "Uasin Gishu" },
  { value: "Vihiga", label: "Vihiga" },
  { value: "Wajir", label: "Wajir" },
  { value: "West Pokot", label: "West Pokot" },
];

const projects = [
  { value: "residential", label: "Residential" },
  { value: "commercial", label: "Commercial" },
  { value: "industrial", label: "Industrial" },
  { value: "institutional", label: "Institutional" },
];

const countries = [
  { value: "Kenya", label: "Kenya" },
  { value: "Uganda", label: "Uganda" },
  { value: "Tanzania", label: "Tanzania" },
  { value: "Rwanda", label: "Rwanda" },
  { value: "Burundi", label: "Burundi" },
  { value: "Ethiopia", label: "Ethiopia" },
  { value: "Somalia", label: "Somalia" },
  { value: "South Sudan", label: "South Sudan" },
  { value: "DR Congo", label: "DR Congo" },
];

export default function QuoteBuilderPage() {
  const {
    currentStep,
    setCurrentStep,
    direction,
    setDirection,
    substructureTab,
    setSubstructureTab,
    superstructureTab,
    setSuperstructureTab,
    finishesTab,
    setFinishesTab,
    extrasTab,
    setExtrasTab,
    countertopsTab,
    setCountertopsTab,
    wallingFinishesTab,
    setWallingFinishesTab,
    otherFinishesTab,
    setOtherFinishesTab,
    quoteData,
    setQuoteData,
    materials,
    plumbingSystems,
    setPlumbingSystems,
    electricalSystems,
    setElectricalSystems,
    finishes,
    roofStructure,
    setRoofStructure,
    earthwork,
    setEarthWorks,
    wardrobes,
    setWardrobes,
    kitchenCabinets,
    setKitchenCabinets,
    countertops,
    setCountertops,
    calculation,
    boqData,
    setBoqData,
    preliminaries,
    setPreliminaries,
    subContractors,
    transportCost,
    calculationLoading,
    settingsLoading,
    equipmentRates,
    services,
    customEquipment,
    materialBasePrices,
    userMaterialPrices,
    regionalMultipliers,
    getEffectiveMaterialPrice,
    handleFinishesUpdate,
    handleScreeningSkirtingUpdate,
    handleFoundationWallingUpdate,
    handleCeilingTypeChange,
    handleInternalWallTypeChange,
    handleExternalWallTypeChange,
    updatePercentageField,
    nextStep,
    prevStep,
    handleCalculate,
    handleSaveQuote,
    validateStep,
    isStepUnlocked,
    goToStep,
    stepErrors,
    showStepErrors,
    focusStepError,
    markTabVisited,
    goToTab,
    getNextTab,
  } = useQuoteBuilder();

  const navigate = useNavigate();

  // Mark the currently visible tabs as viewed (Next is blocked until all
  // tabs of a tabbed step have been seen, so every page's auto-seeding
  // and totals run before continuing).
  useEffect(() => {
    markVisibleTabs();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentStep]);

  // Per-tab Next button (below each tab's prices): walks the step's tabs
  // in order. On the last tab there is no button — the bottom nav Next
  // (outside the page) takes you to the next step.
  const renderTabNext = (step: number, tab?: string, subTab?: string) => {
    const next = getNextTab(step, tab, subTab);
    if (!next || next.isStepEnd) return null;
    return (
      <div className="flex justify-end pt-2">
        <Button
          onClick={() => {
            goToTab(step, next.tab, next.subTab);
            markTabVisited(next.key);
          }}
          variant="outline"
          className="rounded-full px-6 bg-background shadow-md hover:shadow-lg"
        >
          Next: {next.label}
          <ArrowRight className="w-4 h-4 ml-2" />
        </Button>
      </div>
    );
  };

  const markVisibleTabs = () => {
    if (currentStep === 4) markTabVisited(`4:${substructureTab}`);
    else if (currentStep === 5) markTabVisited(`5:${superstructureTab}`);
    else if (currentStep === 6) {
      markTabVisited(`6:${finishesTab}`);
      if (finishesTab === "walling")
        markTabVisited(`6:walling:${wallingFinishesTab}`);
      if (finishesTab === "others")
        markTabVisited(`6:others:${otherFinishesTab}`);
    } else if (currentStep === 7) markTabVisited(`7:${extrasTab}`);
  };

  // "Calculating" wait popup: shown when newly opened tab still has no
  // data (its auto-seeding and totals are running), plus during quote calc.
  const [prepTabLabel, setPrepTabLabel] = useState<string | null>(null);
  const tabPrepInfo = (): { empty: boolean; label: string } => {
    const q: any = quoteData;
    const rows = (a: any) => (Array.isArray(a) ? a : []);
    const dims = q.wallDimensions || {};
    const intOk =
      (dims.internalWallPerimiter || 0) > 0 &&
      (dims.internalWallHeight || 0) > 0;
    const extOk =
      (dims.externalWallPerimiter || 0) > 0 &&
      (dims.externalWallHeight || 0) > 0;
    const catCount = (c: string) =>
      finishes.filter((f) => f.category === c).length;
    const interiorPainted = rows(q.paintings_specifications).some(
      (p: any) => p?.location === "Interior Walls",
    );
    const slabRows = rows(q.concrete_rows).filter(
      (r: any) =>
        String(r?.element).toLowerCase() === "slab" &&
        String(r?.name || "").toLowerCase().includes("ground"),
    );
    const slabArea = slabRows.reduce(
      (s: number, r: any) => s + (parseFloat(r?.slabArea) || 0),
      0,
    );
    if (currentStep === 4) {
      if (substructureTab === "earthworks")
        return { empty: earthwork.length === 0, label: "Earthworks" };
      if (substructureTab === "concrete")
        return {
          empty: rows(q.concrete_rows).length === 0,
          label: "Concrete",
        };
      if (substructureTab === "foundation-walling")
        return {
          empty: rows(q.foundationWalls).length === 0,
          label: "Foundation walling",
        };
      return {
        empty:
          rows(q.rebar_rows).length === 0 &&
          rows(q.bar_schedule).length === 0,
        label: "Reinforcement",
      };
    }
    if (currentStep === 5) {
      if (superstructureTab === "doors-windows")
        return {
          empty: rows(q.wallSections).length === 0,
          label: "Doors & windows",
        };
      if (superstructureTab === "masonry")
        return { empty: !(intOk && extOk), label: "Masonry" };
      if (superstructureTab === "plumbing")
        return { empty: plumbingSystems.length === 0, label: "Plumbing" };
      if (superstructureTab === "electrical")
        return {
          empty: electricalSystems.length === 0,
          label: "Electrical",
        };
      return { empty: !q.roofing_breakdown, label: "Roofing" };
    }
    if (currentStep === 6) {
      if (finishesTab === "flooring")
        return { empty: catCount("flooring") === 0, label: "Flooring" };
      if (finishesTab === "walling") {
        if (wallingFinishesTab === "internalFinishes")
          return {
            empty:
              !interiorPainted &&
              catCount("internal-walling") === 0 &&
              !intOk,
            label: "Internal walling",
          };
        return {
          empty: catCount("external-walling") === 0 && !extOk,
          label: "External walling",
        };
      }
      if (finishesTab === "ceiling")
        return {
          empty: catCount("ceiling") === 0 && !(slabArea > 0),
          label: "Ceiling",
        };
      if (otherFinishesTab === "door-paint")
        return {
          empty:
            rows(q.doorWindowPaints).length === 0 &&
            rows(q.wallSections).length > 0,
          label: "Wood/metal paint",
        };
      return { empty: false, label: "" };
    }
    if (currentStep === 7 && extrasTab === "equipment")
      return {
        empty:
          rows(q.equipment).length === 0 &&
          rows(q.concrete_rows).length + rows(q.earthwork_items).length > 0,
        label: "Equipment",
      };
    return { empty: false, label: "" };
  };
  useEffect(() => {
    if (![4, 5, 6, 7].includes(currentStep)) return;
    const info = tabPrepInfo();
    if (!info.empty) return;
    setPrepTabLabel(info.label);
    const t = setTimeout(() => setPrepTabLabel(null), 1100);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    currentStep,
    substructureTab,
    superstructureTab,
    finishesTab,
    wallingFinishesTab,
    otherFinishesTab,
    extrasTab,
  ]);

  // Errors currently surfaced for this step (only after a blocked
  // navigation attempt) and the set of highlighted section anchors.
  const visibleErrors = showStepErrors ? stepErrors : [];
  const errorSectionIds = new Set(visibleErrors.map((e) => e.sectionId));
  const hasSectionError = (sectionId: string) => errorSectionIds.has(sectionId);
  const sectionClass = (sectionId: string) =>
    hasSectionError(sectionId)
      ? "scroll-mt-24 rounded-lg ring-2 ring-destructive ring-offset-2 ring-offset-background"
      : "scroll-mt-24";
  const fieldErrorClass = (sectionId: string) =>
    hasSectionError(sectionId) ? "border-destructive ring-1 ring-destructive" : "";
  const labelErrorClass = (sectionId: string) =>
    hasSectionError(sectionId) ? "text-destructive" : "";

  // Local storage quote recovery
  const { loadQuoteFromStorage, deleteQuoteFromStorage, hasSavedQuote } =
    useLocalStorageQuote();

  const [showSavedQuoteDialog, setShowSavedQuoteDialog] = useState(false);
  const [savedQuoteData, setSavedQuoteData] = useState<any>(null);

  // Check for saved quote on mount
  useEffect(() => {
    if (hasSavedQuote()) {
      const saved = loadQuoteFromStorage();
      if (saved) {
        setSavedQuoteData(saved.data);
        setShowSavedQuoteDialog(true);
      }
    }
  }, []);

  const handleContinueSavedQuote = () => {
    if (savedQuoteData) {
      setQuoteData(savedQuoteData);
      setShowSavedQuoteDialog(false);
    }
  };

  const handleDeleteSavedQuote = () => {
    deleteQuoteFromStorage();
    setShowSavedQuoteDialog(false);
    setSavedQuoteData(null);
  };

  const handleStartFreshQuote = () => {
    deleteQuoteFromStorage();
    setShowSavedQuoteDialog(false);
    setSavedQuoteData(null);
  };

  if (settingsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex flex-col items-center gap-4"
        >
          <Loader className="animate-spin h-8 w-8" />
          <p className="text-gray-600 dark:text-gray-300">
            Loading quote builder...
          </p>
        </motion.div>
      </div>
    );
  }

  const renderStepContent = () => {
    const projectDetailsGuidance = useQuoteGuidance("projectDetails");
    const qsSettingsGuidance = useQuoteGuidance("qsSettings");
    const preliminariesGuidance = useQuoteGuidance("preliminaries");
    const earthworksGuidance = useQuoteGuidance("earthworks");
    const concreteGuidance = useQuoteGuidance("concrete");
    const foundationWallingGuidance = useQuoteGuidance("foundationWalling");
    const rebarGuidance = useQuoteGuidance("rebar");
    const doorsWindowsGuidance = useQuoteGuidance("doorsWindows");
    const masonryGuidance = useQuoteGuidance("masonry");
    const plumbingGuidance = useQuoteGuidance("plumbing");
    const electricalGuidance = useQuoteGuidance("electrical");
    const roofingGuidance = useQuoteGuidance("roofing");
    const flooringGuidance = useQuoteGuidance("flooring");
    const internalFinishesGuidance = useQuoteGuidance("internalFinishes");
    const externalFinishesGuidance = useQuoteGuidance("externalFinishes");
    const ceilingGuidance = useQuoteGuidance("ceiling");
    const kitchenWardrobGuidance = useQuoteGuidance("kitchenWardrobe");
    const paintDoorsGuidance = useQuoteGuidance("paintDoors");
    const otherFinishesGuidance = useQuoteGuidance("otherFinishes");
    const equipmentGuidance = useQuoteGuidance("equipment");
    const servicesGuidance = useQuoteGuidance("services");
    const subcontractorsGuidance = useQuoteGuidance("subcontractors");
    const boqGuidance = useQuoteGuidance("boq");
    const reviewGuidance = useQuoteGuidance("review");

    switch (currentStep) {
      case 1:
        return (
          <QuoteGuidanceSidebar
            guidanceData={projectDetailsGuidance}
            title="Project Details Guide"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 mx-2 gap-6">
              <div className="space-y-4">
                <div id="project-basics" className={sectionClass("project-basics")}>
                  <Label
                    htmlFor="projectName"
                    className={`flex items-center gap-2 mb-2 ${labelErrorClass("project-basics")}`}
                  >
                    <Pickaxe className="w-4 h-4 text-amber-600" />
                    Project Name
                  </Label>
                  <Input
                    id="projectName"
                    required
                    placeholder="Enter project name"
                    value={quoteData.title}
                    onChange={(e) =>
                      setQuoteData((prev) => ({
                        ...prev,
                        title: e.target.value,
                      }))
                    }
                    className={fieldErrorClass("project-basics")}
                  />
                </div>
                <div id="project-client" className={sectionClass("project-client")}>
                <div className="grid grid-cols-1 gap-4">
                  <div>
                    <Label
                      htmlFor="clientName"
                      className={`flex items-center gap-2 mb-2 ${labelErrorClass("project-client")}`}
                    >
                      <Users className="w-4 h-4 text-blue-600" />
                      Client Name
                    </Label>
                    <Input
                      id="clientName"
                      required
                      placeholder="Enter client name"
                      value={quoteData.client_name}
                      onChange={(e) =>
                        setQuoteData((prev) => ({
                          ...prev,
                          client_name: e.target.value,
                        }))
                      }
                      className={fieldErrorClass("project-client")}
                    />
                  </div>
                  <div>
                    <Label
                      htmlFor="clientEmail"
                      className={`flex items-center gap-2 mb-2 ${labelErrorClass("project-client")}`}
                    >
                      <Mailbox className="w-4 h-4 text-rose-500" />
                      Client Email
                    </Label>
                    <Input
                      id="clientEmail"
                      type="email"
                      required
                      placeholder="client@example.com"
                      value={quoteData.client_email}
                      onChange={(e) =>
                        setQuoteData((prev) => ({
                          ...prev,
                          client_email: e.target.value,
                        }))
                      }
                      className={fieldErrorClass("project-client")}
                    />
                  </div>
                </div>
                </div>
                <div id="project-contract" className={sectionClass("project-contract")}>
                  <Label className="flex items-center gap-2 mb-2">
                    <ClipboardList className="w-4 h-4 text-purple-600" />
                    Contract Type
                  </Label>
                  <Select
                    value={quoteData.contract_type}
                    onValueChange={(value: "full_contract" | "labor_only") =>
                      setQuoteData((prev) => ({
                        ...prev,
                        contract_type: value,
                      }))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select contract type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="full_contract">
                        Full Contract (Materials + Labor)
                      </SelectItem>
                      <SelectItem value="labor_only">
                        Labor Only (Client Provides Materials)
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-4">
                <div className={sectionClass("project-contract")}>
                  <Label
                    htmlFor="projectType"
                    className={`flex items-center gap-2 mb-2 ${labelErrorClass("project-contract")}`}
                  >
                    <Building className="w-4 h-4 text-emerald-600" />
                    Project Type
                  </Label>
                  <Select
                    value={quoteData.project_type}
                    onValueChange={(value) =>
                      setQuoteData((prev) => ({ ...prev, project_type: value }))
                    }
                  >
                    <SelectTrigger className={fieldErrorClass("project-contract")}>
                      <SelectValue placeholder="Select project type" />
                    </SelectTrigger>
                    <SelectContent>
                      {projects.map((p) => (
                        <SelectItem key={p.value} value={p.value}>
                          {p.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div id="project-location" className={sectionClass("project-location")}>
                <div>
                  <Label
                    htmlFor="location"
                    className={`flex items-center gap-2 mb-2 ${labelErrorClass("project-location")}`}
                  >
                    <MapPin className="w-4 h-4 text-red-500" />
                    Project Location
                  </Label>
                  <Input
                    id="location"
                    placeholder="Enter specific location"
                    required
                    value={quoteData.location}
                    onChange={(e) =>
                      setQuoteData((prev) => ({
                        ...prev,
                        location: e.target.value,
                      }))
                    }
                    className={fieldErrorClass("project-location")}
                  />
                </div>
                <div>
                  <Label
                    htmlFor="region"
                    className={`flex items-center gap-2 mb-2 ${labelErrorClass("project-location")}`}
                  >
                    <MapPin className="w-4 h-4 text-red-500" />
                    Region
                  </Label>
                  <Select
                    value={quoteData.region}
                    onValueChange={(value) =>
                      setQuoteData((prev) => ({ ...prev, region: value }))
                    }
                  >
                    <SelectTrigger className={fieldErrorClass("project-location")}>
                      <SelectValue placeholder="Select region" />
                    </SelectTrigger>
                    <SelectContent>
                      {regions.map((r) => (
                        <SelectItem key={r.value} value={r.value}>
                          {r.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                </div>
                <div>
                  <Label
                    htmlFor="country"
                    className="flex items-center gap-2 mb-2"
                  >
                    <MapPin className="w-4 h-4 text-red-500" />
                    Country
                  </Label>
                  <Select
                    value={quoteData.country || "Kenya"}
                    onValueChange={(value) =>
                      setQuoteData((prev) => ({ ...prev, country: value }))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select country" />
                    </SelectTrigger>
                    <SelectContent>
                      {countries.map((c) => (
                        <SelectItem key={c.value} value={c.value}>
                          {c.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p className="text-sm text-gray-600 dark:text-gray-300 mt-2">
                    Transport cost: KES {transportCost.toLocaleString()} (regional base rate)
                  </p>
                </div>
              </div>
            </div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="mt-8 text-center"
            >
              <UploadCloud className="w-12 h-12 mx-auto mb-4 text-[hsl(217,46%,20%)] dark:text-white" />
              <h3 className="text-lg mb-2">Upload Construction Plans</h3>
              <p className="text-gray-600 dark:text-gray-300 mb-4">
                Upload your construction plans for automatic room detection
                and measurements
              </p>
              <Button
                onClick={() =>
                  validateStep(1) &&
                  navigate("/upload/plan", { state: { quoteData } })
                }
                disabled={!validateStep(1)}
                className="rounded-full shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <UploadCloud className="w-4 h-4 mr-2" />
                Upload Plan
              </Button>
              {!validateStep(1) ? (
                <p className="mt-3 text-xs text-gray-500 dark:text-[#7f8a97]">
                  Fill in all project details above to unlock plan upload and
                  the next step.
                </p>
              ) : (
                <p className="mt-3 text-xs font-medium text-green-700 dark:text-green-400">
                  Project details complete - continue from the QS Settings step
                  in the steps panel.
                </p>
              )}
            </motion.div>
          </QuoteGuidanceSidebar>
        );
      case 2:
        return (
          <QuoteGuidanceSidebar
            guidanceData={qsSettingsGuidance}
            title="QS Settings Guide"
          >
            <div id="qs-house-type" className={sectionClass("qs-house-type")}>
            <QSSettings
              quoteData={quoteData}
              setQuoteData={setQuoteData}
              updatePercentageField={updatePercentageField}
              houseTypeError={hasSectionError("qs-house-type")}
            />
            </div>
          </QuoteGuidanceSidebar>
        );
      case 3:
        return (
          <QuoteGuidanceSidebar
            guidanceData={preliminariesGuidance}
            title="Preliminaries Guide"
          >
            <div id="prelim-options" className={sectionClass("prelim-options")}>
            <PreliminariesOptionsPage
              quoteData={quoteData}
              onPreliminaryUpdate={(options) =>
                setQuoteData((prev) => ({
                  ...prev,
                  preliminaryOptions: options,
                }))
              }
            />
            </div>
          </QuoteGuidanceSidebar>
        );
      case 4:
        return (
          <QuoteGuidanceSidebar
            guidanceData={
              substructureTab === "earthworks"
                ? earthworksGuidance
                : substructureTab === "concrete"
                  ? concreteGuidance
                  : substructureTab === "foundation-walling"
                    ? foundationWallingGuidance
                    : rebarGuidance
            }
            title={`${substructureTab.charAt(0).toUpperCase() + substructureTab.slice(1).replace("-", " ")} Guide`}
          >
            <div className="space-y-6">
              <Tabs value={substructureTab} onValueChange={(v) => { markTabVisited(`4:${v}`); setSubstructureTab(v); }}>
                <TabsList className="grid w-full grid-cols-4">
                  <TabsTrigger value="earthworks">Earthworks</TabsTrigger>
                  <TabsTrigger value="concrete">Concrete</TabsTrigger>
                  <TabsTrigger value="foundation-walling">
                    Foundation Walling
                  </TabsTrigger>
                  <TabsTrigger value="rebar">Reinforcement</TabsTrigger>
                </TabsList>
                <TabsContent value="earthworks" id="sub-earthworks" className={sectionClass("sub-earthworks")}>
                  <EarthworksForm
                    earthworks={earthwork}
                    excavationRates={materials}
                    setEarthworks={setEarthWorks}
                    setQuoteData={setQuoteData}
                    setQuote={setQuoteData}
                    quote={quoteData}
                  />
                </TabsContent>
                <TabsContent value="concrete" id="sub-concrete" className={sectionClass("sub-concrete")}>
                  <ConcreteCalculatorForm
                    quote={quoteData}
                    setQuote={setQuoteData}
                    materialBasePrices={materialBasePrices}
                    userMaterialPrices={userMaterialPrices}
                    getEffectiveMaterialPrice={getEffectiveMaterialPrice}
                  />
                </TabsContent>
                <TabsContent value="foundation-walling" id="sub-foundation" className={sectionClass("sub-foundation")}>
                  <FoundationWallingCalculator
                    quote={quoteData}
                    onUpdate={(walls) =>
                      setQuoteData((prev) => ({
                        ...prev,
                        foundationWalls: walls,
                      }))
                    }
                    onFoundationWallingUpdate={handleFoundationWallingUpdate}
                    materials={materials}
                  />
                </TabsContent>
                <TabsContent value="rebar" id="sub-rebar" className={sectionClass("sub-rebar")}>
                  <h3 className="text-2xl mb-3">Reinforcement Calculator</h3>
                  <RebarCalculatorForm
                    quote={quoteData}
                    setQuote={setQuoteData}
                    onExport={() => {}}
                  />
                </TabsContent>
              </Tabs>
              {renderTabNext(4, substructureTab)}
            </div>
          </QuoteGuidanceSidebar>
        );
      case 5:
        return (
          <QuoteGuidanceSidebar
            guidanceData={
              superstructureTab === "doors-windows"
                ? doorsWindowsGuidance
                : superstructureTab === "masonry"
                  ? masonryGuidance
                  : superstructureTab === "plumbing"
                    ? plumbingGuidance
                    : superstructureTab === "electrical"
                      ? electricalGuidance
                      : roofingGuidance
            }
            title={`${superstructureTab.replace("-", " ").charAt(0).toUpperCase() + superstructureTab.replace("-", " ").slice(1)} Guide`}
          >
            <div className="space-y-6">
              <Tabs
                value={superstructureTab}
                onValueChange={(v) => { markTabVisited(`5:${v}`); setSuperstructureTab(v); }}
              >
                <TabsList className="grid w-full grid-cols-5 mb-3">
                  <TabsTrigger value="doors-windows">
                    Doors & Windows
                  </TabsTrigger>
                  <TabsTrigger value="masonry">Masonry</TabsTrigger>
                  <TabsTrigger value="plumbing">Plumbing</TabsTrigger>
                  <TabsTrigger value="electrical">Electrical</TabsTrigger>
                  <TabsTrigger value="roofing">Roofing</TabsTrigger>
                </TabsList>
                <TabsContent value="doors-windows" id="sup-doors" className={sectionClass("sup-doors")}>
                  <DoorsWindowsEditor
                    wallSections={quoteData.wallSections || []}
                    onUpdate={(sections) =>
                      setQuoteData((prev) => ({
                        ...prev,
                        wallSections: sections,
                      }))
                    }
                    materialData={materials}
                  />
                </TabsContent>
                <TabsContent value="masonry" id="sup-masonry" className={sectionClass("sup-masonry")}>
                  <MasonryCalculatorForm
                    quote={quoteData}
                    setQuote={setQuoteData}
                    regionalMultipliers={regionalMultipliers}
                    userRegion={quoteData.region}
                    materialBasePrices={materialBasePrices}
                    userMaterialPrices={userMaterialPrices}
                    getEffectiveMaterialPrice={getEffectiveMaterialPrice}
                  />
                </TabsContent>
                <TabsContent value="plumbing" id="sup-plumbing" className={sectionClass("sup-plumbing")}>
                  <PlumbingCalculator
                    plumbingSystems={plumbingSystems}
                    onPlumbingSystemsUpdate={setPlumbingSystems}
                    materialPrices={materials}
                    setQuoteData={setQuoteData}
                    quote={quoteData}
                  />
                </TabsContent>
                <TabsContent value="roofing" id="sup-roofing" className={sectionClass("sup-roofing")}>
                  <RoofingCalculator
                    materialPrices={materials}
                    onCalculationResult={(result) =>
                      setQuoteData((prev) => ({
                        ...prev,
                        roofing_breakdown: result,
                      }))
                    }
                    setQuoteData={setQuoteData}
                    quote={quoteData}
                  />
                </TabsContent>
                <TabsContent value="electrical" id="sup-electrical" className={sectionClass("sup-electrical")}>
                  <ElectricalCalculator
                    electricalSystems={electricalSystems}
                    materialPrices={materials}
                    onElectricalSystemsUpdate={setElectricalSystems}
                    setQuoteData={setQuoteData}
                    quote={quoteData}
                  />
                </TabsContent>
              </Tabs>
              {renderTabNext(5, superstructureTab)}
            </div>
          </QuoteGuidanceSidebar>
        );
      case 6:
        return (
          <QuoteGuidanceSidebar
            guidanceData={
              finishesTab === "flooring"
                ? flooringGuidance
                : finishesTab === "walling"
                  ? wallingFinishesTab === "internalFinishes"
                    ? internalFinishesGuidance
                    : externalFinishesGuidance
                  : finishesTab === "ceiling"
                    ? ceilingGuidance
                    : otherFinishesTab === "kitchen-wardrobes"
                      ? kitchenWardrobGuidance
                      : otherFinishesTab === "door-paint"
                        ? paintDoorsGuidance
                        : otherFinishesGuidance
            }
            title={`${finishesTab.charAt(0).toUpperCase() + finishesTab.slice(1)} Guide`}
          >
            <div className="space-y-6">
              <Tabs value={finishesTab} onValueChange={(v) => { markTabVisited(`6:${v}`); if (v === "walling") markTabVisited(`6:walling:${wallingFinishesTab}`); if (v === "others") markTabVisited(`6:others:${otherFinishesTab}`); setFinishesTab(v); }}>
                <TabsList className="grid w-full grid-cols-4">
                  <TabsTrigger value="flooring">Flooring</TabsTrigger>
                  <TabsTrigger value="walling">Walling</TabsTrigger>
                  <TabsTrigger value="ceiling">Ceiling</TabsTrigger>
                  <TabsTrigger value="others">Extra/Other Finishes</TabsTrigger>
                </TabsList>
                <TabsContent value="flooring" id="fin-flooring" className={sectionClass("fin-flooring")}>
                  <FlooringCalculator
                    finishes={finishes}
                    onFinishesUpdate={handleFinishesUpdate}
                    onScreeningSkirtingUpdate={handleScreeningSkirtingUpdate}
                    materialPrices={materials}
                    quote={quoteData}
                  />
                </TabsContent>
                <TabsContent value="walling" id="fin-walling" className={sectionClass("fin-walling")}>
                  <Tabs
                    value={wallingFinishesTab}
                    onValueChange={(v) => { markTabVisited(`6:walling:${v}`); setWallingFinishesTab(v); }}
                  >
                    <TabsList className="grid w-full grid-cols-2 mb-3">
                      <TabsTrigger value="internalFinishes">
                        Internal Walling
                      </TabsTrigger>
                      <TabsTrigger value="externalFinishes">
                        External Walling
                      </TabsTrigger>
                    </TabsList>
                    <TabsContent value="internalFinishes">
                      <InternalFinishesCalculator
                        finishes={finishes}
                        onFinishesUpdate={handleFinishesUpdate}
                        onFinishTypeChange={handleInternalWallTypeChange}
                        materialPrices={materials}
                        quote={quoteData}
                        wallDimensions={quoteData.wallDimensions}
                      />
                    </TabsContent>
                    <TabsContent value="externalFinishes">
                      <ExternalFinishesCalculator
                        finishes={finishes}
                        onFinishesUpdate={handleFinishesUpdate}
                        onFinishTypeChange={handleExternalWallTypeChange}
                        materialPrices={materials}
                        quote={quoteData}
                        wallDimensions={quoteData.wallDimensions}
                      />
                    </TabsContent>
                  </Tabs>
                </TabsContent>
                <TabsContent value="ceiling" id="fin-ceiling" className={sectionClass("fin-ceiling")}>
                  <CeilingCalculator
                    finishes={finishes}
                    onFinishesUpdate={handleFinishesUpdate}
                    onCeilingTypeChange={handleCeilingTypeChange}
                    materialPrices={materials}
                    quote={quoteData}
                  />
                </TabsContent>
                <TabsContent value="others" id="fin-others" className={sectionClass("fin-others")}>
                  <Tabs
                    value={otherFinishesTab}
                    onValueChange={(v) => { markTabVisited(`6:others:${v}`); setOtherFinishesTab(v); }}
                  >
                    <TabsList className="grid w-full grid-cols-3 mb-3">
                      <TabsTrigger value="kitchen-wardrobes">
                        Wardrobes & Kitchen Cabinets
                      </TabsTrigger>
                      <TabsTrigger value="door-paint">
                        Wood/Metal Paint
                      </TabsTrigger>
                      <TabsTrigger value="otherFinishes">
                        Extra/Other Finishes
                      </TabsTrigger>
                    </TabsList>
                    <TabsContent value="kitchen-wardrobes">
                      <KitchenAndWardrobesCalculator
                        wardrobes={wardrobes}
                        setWardrobes={setWardrobes}
                        kitchenCabinets={kitchenCabinets}
                        setKitchenCabinets={setKitchenCabinets}
                        countertops={countertops}
                        setCountertops={setCountertops}
                        quote={quoteData}
                        materialPrices={materials}
                      />
                    </TabsContent>
                    <TabsContent value="door-paint">
                      <DoorWindowPaintCalculator
                        paints={quoteData.doorWindowPaints || []}
                        onPaintsUpdate={(paints) =>
                          setQuoteData((prev) => ({
                            ...prev,
                            doorWindowPaints: paints,
                          }))
                        }
                        materialPrices={materials}
                        readonly={false}
                        wallSections={quoteData.wallSections || []}
                      />
                    </TabsContent>
                    <TabsContent value="otherFinishes">
                      <OtherFinishesCalculator
                        otherFinishes={finishes}
                        onOtherFinishesUpdate={handleFinishesUpdate}
                        materialPrices={materials}
                        quote={quoteData}
                        wallDimensions={quoteData.wallDimensions}
                      />
                    </TabsContent>
                  </Tabs>
                </TabsContent>
              </Tabs>
              {renderTabNext(6, finishesTab, finishesTab === "walling" ? wallingFinishesTab : finishesTab === "others" ? otherFinishesTab : undefined)}
            </div>
          </QuoteGuidanceSidebar>
        );
      case 7:
        return (
          <QuoteGuidanceSidebar
            guidanceData={
              extrasTab === "equipment"
                ? equipmentGuidance
                : extrasTab === "services"
                  ? servicesGuidance
                  : subcontractorsGuidance
            }
            title={`${extrasTab.charAt(0).toUpperCase() + extrasTab.slice(1)} Guide`}
          >
            <div className="space-y-6">
              <Tabs value={extrasTab} onValueChange={(v) => { markTabVisited(`7:${v}`); setExtrasTab(v); }}>
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="equipment">Equipment</TabsTrigger>
                  <TabsTrigger value="services">Services & Extras</TabsTrigger>
                  <TabsTrigger value="subcontractors">
                    Subcontractors
                  </TabsTrigger>
                </TabsList>
                <TabsContent value="equipment">
                  <EquipmentSelector
                    quoteData={quoteData}
                    setQuoteData={setQuoteData}
                    equipmentRates={equipmentRates}
                    customEquipment={customEquipment}
                  />
                </TabsContent>
                <TabsContent value="services">
                  <ServicesSelector
                    quoteData={quoteData}
                    setQuoteData={setQuoteData}
                    services={services}
                  />
                  <div className="mt-4">
                    <Label htmlFor="customSpecs">
                      Additional Specifications
                    </Label>
                    <Textarea
                      id="customSpecs"
                      placeholder="Any additional requirements..."
                      rows={4}
                      value={quoteData.custom_specs}
                      onChange={(e) =>
                        setQuoteData((prev) => ({
                          ...prev,
                          custom_specs: e.target.value,
                        }))
                      }
                    />
                  </div>
                </TabsContent>
                <TabsContent value="subcontractors">
                  <SubcontractorsSelector
                    quoteData={quoteData}
                    setQuoteData={setQuoteData}
                    subContractors={subContractors}
                  />
                </TabsContent>
              </Tabs>
              {renderTabNext(7, extrasTab)}
            </div>
          </QuoteGuidanceSidebar>
        );
      case 8:
        return (
          <QuoteGuidanceSidebar
            guidanceData={preliminariesGuidance}
            title="Preliminaries Builder Guide"
          >
            <div id="prelim-builder" className={sectionClass("prelim-builder")}>
            <PreliminariesBuilder
              quoteData={quoteData}
              onPreliminariesUpdate={setPreliminaries}
              onSaveToQuote={(sections) =>
                setQuoteData((prev) => ({ ...prev, preliminaries: sections }))
              }
            />
            </div>
          </QuoteGuidanceSidebar>
        );
      case 9:
        return (
          <QuoteGuidanceSidebar
            guidanceData={boqGuidance}
            title="Bill of Quantities Guide"
          >
            <BOQBuilder quoteData={quoteData} onBOQUpdate={setBoqData} />
          </QuoteGuidanceSidebar>
        );
      case 10:
        return (
          <QuoteGuidanceSidebar
            guidanceData={reviewGuidance}
            title="Review & Export Guide"
          >
            <div className="space-y-6">
              {calculation ? (
                <>
                  {boqData.length > 0 && (
                    <div>
                      <h3 className="text-lg font-semibold tracking-tight text-gray-900 dark:text-white">Bill of Quantities</h3>
                      <p className="mt-0.5 mb-4 text-xs text-gray-500 dark:text-[#7f8a97]">
                        Itemised breakdown by section
                      </p>
                      {boqData.map((section, idx) => (
                        <div key={idx} className="mb-4">
                          <h4 className="text-base font-semibold tracking-tight text-gray-900 dark:text-white mb-2">{section.title}</h4>
                          <div>
                            <Table>
                              <TableHeader>
                                <TableRow>
                                  <TableHead>Item</TableHead>
                                  <TableHead>Description</TableHead>
                                  <TableHead>Element</TableHead>
                                  <TableHead>Unit</TableHead>
                                  <TableHead>Qty</TableHead>
                                  <TableHead>Rate</TableHead>
                                  <TableHead>Amount</TableHead>
                                </TableRow>
                              </TableHeader>
                              <TableBody>
                                {section.items.length ? (
                                  section.items.map((item, i) => {
                                    const isHeader =
                                      item.element?.toLowerCase() === "header";
                                    return isHeader ? (
                                      <TableRow key={i}>
                                        <TableCell
                                          colSpan={8}
                                          className="font-bold"
                                        >
                                          {item.description}
                                        </TableCell>
                                      </TableRow>
                                    ) : (
                                      <TableRow key={i}>
                                        <TableCell>
                                          {item.itemNo || "-"}
                                        </TableCell>
                                        <TableCell>
                                          {item.description}
                                        </TableCell>
                                        <TableCell>{item.element}</TableCell>
                                        <TableCell>{item.unit}</TableCell>
                                        <TableCell>{item.quantity}</TableCell>
                                        <TableCell>
                                          {item.rate?.toLocaleString()}
                                        </TableCell>
                                        <TableCell>
                                          {item.amount?.toLocaleString()}
                                        </TableCell>
                                      </TableRow>
                                    );
                                  })
                                ) : (
                                  <TableRow>
                                    <TableCell
                                      colSpan={8}
                                      className="text-center"
                                    >
                                      No items
                                    </TableCell>
                                  </TableRow>
                                )}
                              </TableBody>
                            </Table>
                            <div className="mt-4 text-right font-bold">
                              Total: KSh{" "}
                              {section.items
                                .reduce((sum, i) => sum + (i.amount || 0), 0)
                                .toLocaleString()}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  <div>
                    <h3 className="text-lg font-semibold tracking-tight text-gray-900 dark:text-white">Labour and Total</h3>
                    <p className="mt-0.5 mb-4 text-xs text-gray-500 dark:text-[#7f8a97]">
                      Labour, margins and cost summary
                    </p>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span>Labour</span>
                        <span>
                          KSh {calculation.labor_cost?.toLocaleString()}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>Profit</span>
                        <span>
                          KSh {calculation.profit_amount?.toLocaleString()}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>Contingency</span>
                        <span>
                          KSh {calculation.contingency_amount?.toLocaleString()}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>Unknown Unknowns Reserve</span>
                        <span>
                          KSh{" "}
                          {calculation.unknown_contingency_amount?.toLocaleString()}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>Overhead</span>
                        <span>
                          KSh {calculation.overhead_amount?.toLocaleString()}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>Materials</span>
                        <span>
                          KSh {calculation.materials_cost?.toLocaleString()}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>Preliminaries</span>
                        <span>
                          KSh {calculation.preliminariesCost?.toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex justify-between font-bold text-lg">
                    <span>Total:</span>
                    <span>KSh {calculation.total_amount.toLocaleString()}</span>
                  </div>
                </>
              ) : (
                <div className="text-center py-5 text-gray-500">
                  No calculation done. Click on calculate to generate quotation.
                </div>
              )}
              <div className="flex items-center gap-3">
                {calculation && (
                  <Button
                    onClick={handleSaveQuote}
                    size="sm"
                    className="rounded-full px-6 bg-blue-600 hover:bg-blue-700 text-white"
                  >
                    Save Quote
                  </Button>
                )}
                <Button
                  onClick={handleCalculate}
                  disabled={calculationLoading}
                  size="sm"
                  className="rounded-full px-6 bg-green-600 hover:bg-green-700 text-white"
                >
                  {calculationLoading ? "Calculating..." : "Recalculate"}
                </Button>
              </div>
            </div>
          </QuoteGuidanceSidebar>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen animate-fade-in transition-colors duration-500 bg-white dark:bg-[#08090b]">
      <div className="flex h-screen overflow-hidden">
        {/* Right Sidebar - Steps Navigation */}
        <aside className="w-80 flex-shrink-0 hidden lg:block h-screen sticky top-0 overflow-y-auto mr-2 p-4">
          <VerticalStepper
            steps={steps}
            currentStep={currentStep}
            setCurrentStep={setCurrentStep}
            setDirection={setDirection}
            handleCalculate={handleCalculate}
            goToStep={goToStep}
            isStepUnlocked={isStepUnlocked}
          />
        </aside>

        {/* Mobile stepper - visible only on small screens */}
        <div className="lg:hidden border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-[#08090b]">
          <div className="p-4">
            <div className="flex items-center gap-3 mb-4">
              <BuildingIcon className="w-7 h-7 text-primary dark:text-white" />
              <h2 className="text-xl font-bold text-foreground tracking-tight">Quote Builder</h2>
            </div>
            <Stepper
              steps={steps}
              currentStep={currentStep}
              setCurrentStep={setCurrentStep}
              setDirection={setDirection}
              handleCalculate={handleCalculate}
              goToStep={goToStep}
              isStepUnlocked={isStepUnlocked}
            />
          </div>
        </div>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto p-6 lg:p-8 lg:pr-20">
          <div key={`step-${currentStep}`} className="max-w-4xl mx-auto">
            {/* Form Card Wrapper - Glassmorphism like Auth page */}
            <div className="bg-gray-100 dark:bg-[#10151c] border-2 border-gray-300 dark:border-white/15 rounded-none shadow-[0_24px_60px_rgba(0,0,0,0.18)] dark:shadow-[0_24px_60px_rgba(0,0,0,0.55)] p-6 md:p-8">
              {/* Step Header - Top Left */}
              <div className="mb-8">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#f0514e] to-[#d84315] flex items-center justify-center shadow-[0_4px_16px_rgba(240,81,78,0.35)]">
                    {React.cloneElement(steps[currentStep - 1]?.icon, { className: "w-6 h-6 text-white" })}
                  </div>
                  <div>
                    <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight">
                      {steps[currentStep - 1]?.name}
                    </h1>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                      Step {currentStep} of {steps.length}
                    </p>
                  </div>
                </div>
              </div>

              <StepErrorSummary errors={visibleErrors} onSelect={focusStepError} />
              {prepTabLabel && (
                <CalculatingModal
                  title={`Preparing ${prepTabLabel}…`}
                  detail="Measuring quantities and applying standard rates"
                />
              )}
              {calculationLoading && (
                <CalculatingModal
                  title="Calculating quote…"
                  detail="Building BOQ totals from every step"
                />
              )}
              {renderStepContent()}
            </div>
          </div>

          {/* Navigation Buttons (hidden on Project Details - use Upload + sidebar steps) */}
          {currentStep !== 1 && (
          <div className="fixed bottom-0 left-0 right-0 lg:relative lg:static flex justify-between items-center mb-8 p-4 lg:p-0 border-t border-gray-200 dark:border-gray-700 bg-white/80 dark:bg-[#0f141b]/80 lg:bg-transparent lg:border-0 lg:backdrop-blur-sm z-50 max-w-7xl mx-auto">
            <Button
              onClick={prevStep}
              variant="outline"
              className="rounded-full px-6 bg-background shadow-md hover:shadow-lg"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Previous
            </Button>
            {currentStep < steps.length && (
              <Button
                onClick={nextStep}
                className="rounded-full px-6 shadow-md hover:shadow-lg"
              >
                Next
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            )}
          </div>
          )}
        </main>
      </div>

      {/* Saved Quote Dialog */}
      <SavedQuoteDialog
        open={showSavedQuoteDialog}
        savedQuoteTimestamp={savedQuoteData?.timestamp || Date.now()}
        projectName={savedQuoteData?.title || "Untitled Project"}
        clientName={savedQuoteData?.client_name || "Unknown Client"}
        onContinue={handleContinueSavedQuote}
        onStart={handleStartFreshQuote}
        onDelete={handleDeleteSavedQuote}
      />
    </div>
  );
}
