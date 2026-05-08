// © 2025 Jeff. All rights reserved.
// Unauthorized copying, distribution, or modification of this file is strictly prohibited.

import { useAuth } from "@/contexts/AuthContext";
import { useState, useEffect, useCallback } from "react";
import { RebarSize, REBAR_PROPERTIES, PriceMap } from "@/types/rebar";
import { supabase } from "@/integrations/supabase/client";
import { apiService } from "@/services/apiService";

// ============ DOOR & WINDOW INTERFACES (UI only) ============

export interface Door {
  sizeType: string;
  standardSize: string;
  price?: number;
  custom: { height: string; width: string; price?: number };
  type: string;
  count: number;
  wallThickness: number;
  frame: {
    type: string;
    price?: number;
    sizeType: string;
    standardSize: string;
    height: string;
    width: string;
    thickness?: string;
    custom: { height: string; width: string; price?: number };
  };
  architrave?: {
    selected?: { type?: string; size?: string };
    customSize?: string;
    quantity?: number;
    price?: number;
  };
  quarterRound?: {
    selected?: { type?: string; size?: string };
    customSize?: string;
    quantity?: number;
    price?: number;
  };
  ironmongery?: {
    hinges?: {
      selected?: { type?: string; size?: string };
      customSize?: string;
      quantity?: number;
      price?: number;
      enabled?: boolean;
    };
    locks?: {
      selected?: { type?: string; size?: string };
      customSize?: string;
      quantity?: number;
      price?: number;
      enabled?: boolean;
    };
    handles?: {
      selected?: { type?: string; size?: string };
      customSize?: string;
      quantity?: number;
      price?: number;
      enabled?: boolean;
    };
    bolts?: {
      selected?: { type?: string; size?: string };
      customSize?: string;
      quantity?: number;
      price?: number;
      enabled?: boolean;
    };
    closers?: {
      selected?: { type?: string; size?: string };
      customSize?: string;
      quantity?: number;
      price?: number;
      enabled?: boolean;
    };
  };
  transom?: {
    enabled?: boolean;
    height?: string;
    width?: string;
    quantity?: number;
    price?: number;
    glazing?: {
      included?: boolean;
      glassAreaM2?: number;
      glassPricePerM2?: number;
      glassType?: string;
    };
  };
}

export interface Window {
  sizeType: string;
  standardSize: string;
  price?: number;
  custom: { height: string; width: string; price?: number };
  type: string;
  count: number;
  wallThickness?: number;
  frame: {
    type: string;
    price?: number;
    sizeType: string;
    standardSize: string;
    height: string;
    width: string;
    thickness?: string;
    custom: { height: string; width: string; price?: number };
  };
  ironmongery?: {
    hinges?: {
      selected?: { type?: string; size?: string };
      customSize?: string;
      quantity?: number;
      price?: number;
      enabled?: boolean;
    };
    locks?: {
      selected?: { type?: string; size?: string };
      customSize?: string;
      quantity?: number;
      price?: number;
      enabled?: boolean;
    };
    handles?: {
      selected?: { type?: string; size?: string };
      customSize?: string;
      quantity?: number;
      price?: number;
      enabled?: boolean;
    };
    bolts?: {
      selected?: { type?: string; size?: string };
      customSize?: string;
      quantity?: number;
      price?: number;
      enabled?: boolean;
    };
    closers?: {
      selected?: { type?: string; size?: string };
      customSize?: string;
      quantity?: number;
      price?: number;
      enabled?: boolean;
    };
  };
  glazing?: {
    glass?: {
      type?: string;
      thickness?: number;
      quantity?: number;
      pricePerM2?: number;
    };
    putty?: {
      quantity?: number;
      unit?: string;
      price?: number;
      size?: string;
      color?: string;
      lengthNeeded?: number;
      tinsNeeded?: number;
    };
  };
  glassType?: string;
  glassThickness?: number;
  span?: number;
  isGlassUnderSized?: boolean;
  recommendedGlassThickness?: number;
}

// ============ GLASS HELPERS (still needed for UI feedback) ============

export const getRecommendedGlassThickness = (spanM: number): number => {
  if (spanM <= 1.2) return 3;
  if (spanM <= 1.5) return 4;
  if (spanM <= 2.0) return 5;
  if (spanM <= 2.4) return 6;
  if (spanM <= 3.0) return 8;
  if (spanM <= 3.6) return 10;
  return 12;
};

export const isGlassThicknessSufficient = (
  spanM: number,
  thicknessMm: number,
): boolean => {
  return thicknessMm >= getRecommendedGlassThickness(spanM);
};

// ============ DIMENSIONS & WALL SECTIONS (UI state) ============

export interface Dimensions {
  externalWallPerimiter: number;
  internalWallPerimiter: number;
  externalWallHeight: number;
  internalWallHeight: number;
  length: number;
  width: number;
}

export interface WallSection {
  type: "external" | "internal";
  doors: Door[];
  windows: Window[];
  blockType?: string;
  thickness?: number;
  plaster?: "None" | "One Side" | "Both Sides";
  customBlockName?: string;
  customBlockLength?: number;
  customBlockHeight?: number;
  customBlockPrice?: number;
}

export interface WallProperties {
  externalBlockType: string;
  internalBlockType: string;
  plaster: "None" | "One Side" | "Both Sides";
}

// ============ QS SETTINGS (same as before) ============

export interface MasonryQSSettings {
  wastageConcrete: number;
  wastageReinforcement: number;
  wastageMasonry: number;
  wastageRoofing: number;
  wastageFinishes: number;
  wastageFinishesFlooring: number;
  wastageFinishesWalls: number;
  wastageFinishesCeiling: number;
  wastageFinishesOthers: number;
  wastageElectricals: number;
  labour_fixed: number;
  overhead_fixed: number;
  profit_fixed: number;
  contingency_fixed: number;
  permit_cost_fixed: number;
  unknowns_contingency_fixed: number;
  financialModes: {
    labour: "percentage" | "fixed";
    overhead: "percentage" | "fixed";
    profit: "percentage" | "fixed";
    contingency: "percentage" | "fixed";
    permit_cost: "percentage" | "fixed";
    unknowns_contingency: "percentage" | "fixed";
  };
  wastageWater: number;
  wastagePlumbing: number;
  clientProvidesWater: boolean;
  cementWaterRatio: string;
  sandMoistureContentPercent: number;
  otherSiteWaterAllowanceLM3: number;
  aggregateMoistureContentPercent: number;
  aggregateAbsorptionPercent: number;
  curingWaterRateLM2PerDay: number;
  curingDays: number;
  mortarJointThicknessM: number;
  includesLintels: boolean;
  includesReinforcement: boolean;
  includesDPC: boolean;
  includesScaffolding: boolean;
  includesMovementJoints: boolean;
  includesWasteRemoval: boolean;
  includesRingBeams?: boolean;
  lintelDepth: number;
  lintelWidth: number;
  ringBeamDepth?: number;
  ringBeamWidth?: number;
  reinforcementSpacing: number;
  verticalReinforcementSpacing: number;
  DPCWidth: number;
  movementJointSpacing: number;
  scaffoldingDailyRate: number;
  wasteRemovalRate: number;
  concreteMixRatio: string;
  concreteWaterCementRatio: number;
  lintelRebarSize: RebarSize;
  verticalRebarSize: RebarSize;
  bedJointRebarSize: RebarSize;
  ringBeamRebarSize?: RebarSize;
  ringBeamMainBarsCount?: number;
  ringBeamStirrupSize?: RebarSize;
  ringBeamStirrupSpacing?: number;
  developmentLengthFactor?: number;
  lapLengthFactor?: number;
  mortarRatio?: string;
  plaster_ratio?: string;
}

// ============ CALCULATION TOTALS (matches Python output) ============

export interface CalculationTotals {
  netArea: number;
  netBlocks: number;
  netBlocksFeet: number;
  netMortar: number;
  netPlaster: number;
  netCement: number;
  netSand: number;
  netWater: number;
  netDoors: number;
  netWindows: number;
  netDoorFrames: number;
  netWindowFrames: number;
  grossArea: number;
  grossBlocks: number;
  grossBlocksFeet: number;
  grossMortar: number;
  grossPlaster: number;
  grossCement: number;
  grossSand: number;
  grossWater: number;
  grossDoors: number;
  grossWindows: number;
  grossDoorFrames: number;
  grossWindowFrames: number;
  netBlocksCost: number;
  netMortarCost: number;
  netPlasterCost: number;
  netWaterCost: number;
  netDoorsCost: number;
  netWindowsCost: number;
  netDoorFramesCost: number;
  netWindowFramesCost: number;
  netOpeningsCost: number;
  netTotalCost: number;
  grossBlocksCost: number;
  grossMortarCost: number;
  grossPlasterCost: number;
  grossWaterCost: number;
  grossDoorsCost: number;
  grossWindowsCost: number;
  grossDoorFramesCost: number;
  grossWindowFramesCost: number;
  grossOpeningsCost: number;
  grossTotalCost: number;
  waterPrice: number;
  netConcrete: number;
  grossConcrete: number;
  netConcreteCement: number;
  grossConcreteCement: number;
  netConcreteSand: number;
  grossConcreteSand: number;
  netReinforcementKg: number;
  netReinforcementBars: number;
  grossReinforcementKg: number;
  grossReinforcementBars: number;
  netConcreteBallast: number;
  netDPC: number;
  grossDPC: number;
  netSealantLiters: number;
  grossSealantLiters: number;
  grossConcreteBallast: number;
  netConcreteWater: number;
  grossConcreteWater: number;
  breakdown: any[];
  netLintelsCost: number;
  grossLintelsCost: number;
  netLintelRebar: number;
  grossLintelRebar: number;
  netLintelRebarCost: number;
  grossLintelRebarCost: number;
  netLintelConcrete?: number;
  grossLintelConcrete?: number;
  netRingBeamsCost?: number;
  grossRingBeamsCost?: number;
  netRingBeamRebar?: number;
  grossRingBeamRebar?: number;
  netRingBeamRebarCost?: number;
  grossRingBeamRebarCost?: number;
  netRingBeamConcrete?: number;
  grossRingBeamConcrete?: number;
  netWallRebar: number;
  grossWallRebar: number;
  netWallRebarCost: number;
  grossWallRebarCost: number;
  netDPCArea: number;
  grossDPCArea: number;
  netDPCCost: number;
  grossDPCCost: number;
  netMovementJoints: number;
  grossMovementJoints: number;
  netMovementJointsCost: number;
  grossMovementJointsCost: number;
  netScaffoldingArea: number;
  grossScaffoldingArea: number;
  netScaffoldingCost: number;
  grossScaffoldingCost: number;
  netWasteVolume: number;
  grossWasteVolume: number;
  netWasteRemovalCost: number;
  grossWasteRemovalCost: number;
  netDoorArchitraveCost: number;
  grossDoorArchitraveCost: number;
  netWindowArchitraveCost: number;
  grossWindowArchitraveCost: number;
  netDoorArchitraveQty: number;
  grossDoorArchitraveQty: number;
  netWindowArchitraveQty: number;
  grossWindowArchitraveQty: number;
  netDoorQuarterRoundCost: number;
  grossDoorQuarterRoundCost: number;
  netDoorQuarterRoundQty: number;
  grossDoorQuarterRoundQty: number;
  netDoorIronmongCost: number;
  grossDoorIronmongCost: number;
  netDoorIronmongQty: number;
  grossDoorIronmongQty: number;
  netDoorTransomCost: number;
  grossDoorTransomCost: number;
  netDoorTransomQty: number;
  grossDoorTransomQty: number;
  netWindowGlassArea: number;
  grossWindowGlassArea: number;
  netWindowPuttyLength: number;
  grossWindowPuttyLength: number;
  netWindowGlassCost: number;
  grossWindowGlassCost: number;
  netWindowPuttyCost: number;
  grossWindowPuttyCost: number;
  netTransomGlassArea: number;
  grossTransomGlassArea: number;
  netTransomPuttyLength: number;
  grossTransomPuttyLength: number;
  netTransomGlassCost: number;
  grossTransomGlassCost: number;
  netTransomPuttyCost: number;
  grossTransomPuttyCost: number;
  professionalElementsTotalCost: number;
  hoopIronLength: number;
  hoopIronCoils: number;
}

// ============ HOOK PROPS ============

interface UseMasonryCalculatorProps {
  setQuote: (updater: any) => void;
  quote: any;
  materialBasePrices: any[];
  userMaterialPrices: any[];
  regionalMultipliers: any[];
  userRegion: string;
  getEffectiveMaterialPrice: (
    materialId: string,
    userRegion: string,
    userOverride: any,
    materialBasePrices: any[],
    regionalMultipliers: any[],
  ) => any;
}

// ============ MAIN HOOK ============

export default function useMasonryCalculatorNew({
  setQuote,
  quote,
  materialBasePrices,
  userMaterialPrices,
  regionalMultipliers,
  userRegion,
  getEffectiveMaterialPrice,
}: UseMasonryCalculatorProps) {
  const { user, profile } = useAuth();

  // UI state
  const [results, setResults] = useState<CalculationTotals>({
    netArea: 0,
    netBlocks: 0,
    netBlocksFeet: 0,
    netMortar: 0,
    netPlaster: 0,
    netCement: 0,
    netSand: 0,
    netWater: 0,
    netDoors: 0,
    netWindows: 0,
    netDoorFrames: 0,
    netWindowFrames: 0,
    netReinforcementKg: 0,
    netReinforcementBars: 0,
    grossReinforcementKg: 0,
    grossReinforcementBars: 0,
    netDPC: 0,
    grossDPC: 0,
    netSealantLiters: 0,
    grossSealantLiters: 0,
    grossArea: 0,
    grossBlocks: 0,
    grossBlocksFeet: 0,
    grossMortar: 0,
    grossPlaster: 0,
    grossCement: 0,
    grossSand: 0,
    grossWater: 0,
    grossDoors: 0,
    grossWindows: 0,
    grossDoorFrames: 0,
    grossWindowFrames: 0,
    netBlocksCost: 0,
    netMortarCost: 0,
    netPlasterCost: 0,
    netWaterCost: 0,
    netDoorsCost: 0,
    netWindowsCost: 0,
    netDoorFramesCost: 0,
    netWindowFramesCost: 0,
    netOpeningsCost: 0,
    netTotalCost: 0,
    grossBlocksCost: 0,
    grossMortarCost: 0,
    grossPlasterCost: 0,
    grossWaterCost: 0,
    grossDoorsCost: 0,
    grossWindowsCost: 0,
    grossDoorFramesCost: 0,
    grossWindowFramesCost: 0,
    grossOpeningsCost: 0,
    grossTotalCost: 0,
    waterPrice: 0,
    netConcrete: 0,
    grossConcrete: 0,
    netConcreteCement: 0,
    grossConcreteCement: 0,
    netConcreteSand: 0,
    grossConcreteSand: 0,
    netConcreteBallast: 0,
    grossConcreteBallast: 0,
    netConcreteWater: 0,
    grossConcreteWater: 0,
    breakdown: [],
    netLintelsCost: 0,
    grossLintelsCost: 0,
    netLintelRebar: 0,
    grossLintelRebar: 0,
    netLintelRebarCost: 0,
    grossLintelRebarCost: 0,
    netLintelConcrete: 0,
    grossLintelConcrete: 0,
    netRingBeamsCost: 0,
    grossRingBeamsCost: 0,
    netRingBeamRebar: 0,
    grossRingBeamRebar: 0,
    netRingBeamRebarCost: 0,
    grossRingBeamRebarCost: 0,
    netRingBeamConcrete: 0,
    grossRingBeamConcrete: 0,
    netWallRebar: 0,
    grossWallRebar: 0,
    netWallRebarCost: 0,
    grossWallRebarCost: 0,
    netDPCArea: 0,
    grossDPCArea: 0,
    netDPCCost: 0,
    grossDPCCost: 0,
    netMovementJoints: 0,
    grossMovementJoints: 0,
    netMovementJointsCost: 0,
    grossMovementJointsCost: 0,
    netScaffoldingArea: 0,
    grossScaffoldingArea: 0,
    netScaffoldingCost: 0,
    grossScaffoldingCost: 0,
    netWasteVolume: 0,
    grossWasteVolume: 0,
    netWasteRemovalCost: 0,
    grossWasteRemovalCost: 0,
    professionalElementsTotalCost: 0,
    netDoorArchitraveCost: 0,
    grossDoorArchitraveCost: 0,
    netWindowArchitraveCost: 0,
    grossWindowArchitraveCost: 0,
    netDoorArchitraveQty: 0,
    grossDoorArchitraveQty: 0,
    netWindowArchitraveQty: 0,
    grossWindowArchitraveQty: 0,
    netDoorQuarterRoundCost: 0,
    grossDoorQuarterRoundCost: 0,
    netDoorQuarterRoundQty: 0,
    grossDoorQuarterRoundQty: 0,
    netDoorIronmongCost: 0,
    grossDoorIronmongCost: 0,
    netDoorIronmongQty: 0,
    grossDoorIronmongQty: 0,
    netDoorTransomCost: 0,
    grossDoorTransomCost: 0,
    netDoorTransomQty: 0,
    grossDoorTransomQty: 0,
    netWindowGlassArea: 0,
    grossWindowGlassArea: 0,
    netWindowPuttyLength: 0,
    grossWindowPuttyLength: 0,
    netWindowGlassCost: 0,
    grossWindowGlassCost: 0,
    netWindowPuttyCost: 0,
    grossWindowPuttyCost: 0,
    netTransomGlassArea: 0,
    grossTransomGlassArea: 0,
    netTransomPuttyLength: 0,
    grossTransomPuttyLength: 0,
    netTransomGlassCost: 0,
    grossTransomGlassCost: 0,
    netTransomPuttyCost: 0,
    grossTransomPuttyCost: 0,
    hoopIronLength: 0,
    hoopIronCoils: 0,
  });

  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Get data from quote
  const wallDimensions = quote?.wallDimensions as Dimensions | undefined;
  const wallSections = quote?.wallSections as WallSection[] | undefined;
  const wallProperties = (quote?.wallProperties || {}) as WallProperties;
  const qsSettings = quote?.qsSettings as MasonryQSSettings | undefined;

  // ============ WALL MANAGEMENT FUNCTIONS (UI only) ============

  const updateWallDimensions = (dimensions: Partial<Dimensions>) => {
    setQuote((prev: any) => ({
      ...prev,
      wallDimensions: { ...prev.wallDimensions, ...dimensions },
    }));
  };

  const updateWallProperties = (props: Partial<WallProperties>) => {
    setQuote((prev: any) => ({
      ...prev,
      wallProperties: { ...prev.wallProperties, ...props },
    }));
  };

  const addWallSection = (type: "external" | "internal") => {
    setQuote((prev: any) => ({
      ...prev,
      wallSections: [
        ...(prev.wallSections || []),
        { type, doors: [], windows: [], plaster: "Both Sides" },
      ],
    }));
  };

  const removeWallSection = (index: number) => {
    setQuote((prev: any) => ({
      ...prev,
      wallSections: (prev.wallSections || []).filter(
        (_: any, i: number) => i !== index,
      ),
    }));
  };

  const addDoorToSection = (sectionIndex: number) => {
    setQuote((prev: any) => {
      const sections = [...(prev.wallSections || [])];
      const section = sections[sectionIndex];
      sections[sectionIndex].doors.push({
        sizeType: "standard",
        standardSize: "0.9 × 2.1 m",
        price: 0,
        custom: { height: "2.1", width: "0.9", price: 0 },
        type: "Panel",
        count: 1,
        wallThickness: section.thickness || 0.2,
        frame: {
          type: "Wood",
          price: 0,
          sizeType: "standard",
          standardSize: "0.9 × 2.1 m",
          height: "2.1",
          width: "0.9",
          custom: { height: "2.1", width: "0.9", price: 0 },
        },
        architrave: {
          selected: { type: "", size: "" },
          quantity: 0,
          price: 0,
        },
        quarterRound: {
          selected: { type: "", size: "" },
          quantity: 0,
          price: 0,
        },
        ironmongery: {
          hinges: {
            selected: { type: "", size: "" },
            quantity: 0,
            price: 0,
          },
          locks: {
            selected: { type: "", size: "" },
            quantity: 0,
            price: 0,
          },
          handles: {
            selected: { type: "", size: "" },
            quantity: 0,
            price: 0,
          },
          bolts: {
            selected: { type: "", size: "" },
            quantity: 0,
            price: 0,
          },
          closers: {
            selected: { type: "", size: "" },
            quantity: 0,
            price: 0,
          },
        },
        transom: {
          enabled: false,
          height: "",
          width: "",
          quantity: 0,
          price: 0,
          glazing: {
            included: false,
            glassAreaM2: 0,
            puttyLengthM: 0,
            glassPricePerM2: 0,
            puttyPricePerM: 0,
          },
        },
      });
      return { ...prev, wallSections: sections };
    });
  };

  const addWindowToSection = (sectionIndex: number) => {
    setQuote((prev: any) => {
      const sections = [...(prev.wallSections || [])];
      const section = sections[sectionIndex];
      sections[sectionIndex].windows.push({
        sizeType: "standard",
        standardSize: "1.2 × 1.2 m",
        price: 0,
        custom: { height: "1.2", width: "1.2", price: 0 },
        type: "Clear",
        count: 1,
        wallThickness: section.thickness || 0.2,
        frame: {
          type: "Steel",
          price: 0,
          sizeType: "standard",
          standardSize: "1.2 × 1.2 m",
          height: "1.2",
          width: "1.2",
          custom: { height: "1.2", width: "1.2", price: 0 },
        },
        architrave: {
          selected: { type: "", size: "" },
          quantity: 0,
          price: 0,
        },
        quarterRound: {
          selected: { type: "", size: "" },
          quantity: 0,
          price: 0,
        },
        ironmongery: {
          hinges: {
            selected: { type: "", size: "" },
            quantity: 0,
            price: 0,
          },
          locks: {
            selected: { type: "", size: "" },
            quantity: 0,
            price: 0,
          },
          handles: {
            selected: { type: "", size: "" },
            quantity: 0,
            price: 0,
          },
          bolts: {
            selected: { type: "", size: "" },
            quantity: 0,
            price: 0,
          },
          closers: {
            selected: { type: "", size: "" },
            quantity: 0,
            price: 0,
          },
        },
        glassType: "Clear",
        glassThickness: 3,
        span: 1.2,
        isGlassUnderSized: false,
        recommendedGlassThickness: 3,
        glazing: {
          glass: {
            type: "Clear",
            thickness: 3,
            quantity: 1,
            pricePerM2: 0,
          },
          putty: {
            quantity: 0,
            unit: "m",
            price: 0,
          },
        },
      });
      return { ...prev, wallSections: sections };
    });
  };

  const removeDoorFromSection = (sectionIndex: number, doorIndex: number) => {
    setQuote((prev: any) => {
      const sections = [...(prev.wallSections || [])];
      sections[sectionIndex].doors.splice(doorIndex, 1);
      return { ...prev, wallSections: sections };
    });
  };

  const removeWindowFromSection = (
    sectionIndex: number,
    windowIndex: number,
  ) => {
    setQuote((prev: any) => {
      const sections = [...(prev.wallSections || [])];
      sections[sectionIndex].windows.splice(windowIndex, 1);
      return { ...prev, wallSections: sections };
    });
  };

  const updateDoorInSection = (
    sectionIndex: number,
    doorIndex: number,
    field: string,
    value: any,
  ) => {
    setQuote((prev: any) => {
      const sections = [...(prev.wallSections || [])];
      const door = { ...sections[sectionIndex].doors[doorIndex] };
      if (field.startsWith("frame.")) {
        door.frame = { ...door.frame, [field.split(".")[1]]: value };
      } else if (field.startsWith("custom.")) {
        door.custom = { ...door.custom, [field.split(".")[1]]: value };
      } else {
        door[field] = value;
      }
      sections[sectionIndex].doors[doorIndex] = door;
      return { ...prev, wallSections: sections };
    });
  };

  const updateWindowInSection = (
    sectionIndex: number,
    windowIndex: number,
    field: string,
    value: any,
  ) => {
    setQuote((prev: any) => {
      const sections = [...(prev.wallSections || [])];
      const window = { ...sections[sectionIndex].windows[windowIndex] };
      if (field.startsWith("frame.")) {
        window.frame = { ...window.frame, [field.split(".")[1]]: value };
      } else if (field.startsWith("custom.")) {
        window.custom = { ...window.custom, [field.split(".")[1]]: value };
      } else {
        window[field] = value;
      }
      sections[sectionIndex].windows[windowIndex] = window;
      return { ...prev, wallSections: sections };
    });
  };

  const updateWallSectionProperties = (
    sectionIndex: number,
    properties: Partial<WallSection>,
  ) => {
    setQuote((prev: any) => {
      const sections = [...(prev.wallSections || [])];
      sections[sectionIndex] = {
        ...sections[sectionIndex],
        ...properties,
      };
      return { ...prev, wallSections: sections };
    });
  };

  // ============ MAIN CALCULATION (calls Python backend) ============

  const calculateMasonry = useCallback(async () => {
    if (!wallDimensions || !qsSettings) {
      console.warn("Missing wall dimensions or QS settings");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Prepare payload for backend
      const payload = {
        wallDimensions: {
          externalWallPerimiter: wallDimensions.externalWallPerimiter,
          internalWallPerimiter: wallDimensions.internalWallPerimiter,
          externalWallHeight: wallDimensions.externalWallHeight,
          internalWallHeight: wallDimensions.internalWallHeight,
          length: wallDimensions.length,
          width: wallDimensions.width,
        },
        wallSections: wallSections || [],
        wallProperties: {
          externalBlockType:
            wallProperties.externalBlockType || "Standard Block",
          internalBlockType:
            wallProperties.internalBlockType || "Standard Block",
          plaster: wallProperties.plaster || "None",
        },
        qsSettings: qsSettings,
        materialPrices: materialBasePrices || [],
        userMaterialPrices: userMaterialPrices || [],
        regionalMultipliers: regionalMultipliers || [],
        userRegion: userRegion || "Nairobi",
      };

      const response = await apiService.calculateMasonry(payload);

      if (response?.results) {
        setResults(response.results);

        // Update quote with masonry materials
        setQuote((prev: any) => ({
          ...prev,
          masonry_materials: {
            ...response.results,
            materials: response.results.breakdown || [],
            summary: {
              netTotalCost: response.results.netTotalCost,
              grossTotalCost: response.results.grossTotalCost,
              totalWastageCost:
                response.results.grossTotalCost - response.results.netTotalCost,
              wastagePercentage:
                ((response.results.grossTotalCost -
                  response.results.netTotalCost) /
                  response.results.netTotalCost) *
                  100 || 0,
            },
          },
          hoop_iron: {
            input: {
              rollWeight: quote?.hoopIronRollWeight || "20kg",
            },
            results: {
              length: response.results.hoopIronLength,
              coils: response.results.hoopIronCoils,
              totalCost: 0, // Price will be added later
            },
          },
        }));
      } else {
        throw new Error("No results returned from backend");
      }
    } catch (err: any) {
      const errorMessage = err?.message || "Failed to calculate masonry";
      setError(errorMessage);
      console.error("Masonry calculation error:", err);
    } finally {
      setLoading(false);
    }
  }, [
    wallDimensions,
    wallSections,
    wallProperties,
    qsSettings,
    materialBasePrices,
    userMaterialPrices,
    regionalMultipliers,
    userRegion,
    setQuote,
    quote?.hoopIronRollWeight,
  ]);

  // ============ EFFECTS ============

  // Trigger calculation whenever relevant inputs change
  // useEffect(() => {
  //   if (wallDimensions && qsSettings) {
  //     calculateMasonry();
  //   }
  // }, [
  //   wallDimensions,
  //   wallSections,
  //   wallProperties,
  //   qsSettings,
  //   calculateMasonry,
  // ]);

  // ============ RETURN ============

  return {
    // State
    wallDimensions,
    wallSections,
    wallProperties,
    results,
    loading,
    error,
    // UI actions
    updateWallDimensions,
    updateWallProperties,
    addWallSection,
    removeWallSection,
    addDoorToSection,
    addWindowToSection,
    removeDoorFromSection,
    removeWindowFromSection,
    updateDoorInSection,
    updateWindowInSection,
    updateWallSectionProperties,
    // Calculation trigger
    calculateMasonry,
    // Legacy price helpers (can be removed if not used elsewhere)
    getMaterialPrice: () => 0, // No longer used, kept for API compatibility
    materialBasePrices,
    qsSettings,
    waterPrice: results.waterPrice,
    // Placeholder for old price calculation functions (unused)
    calculateDoorPrice: () => 0,
    calculateFramePrice: () => 0,
    calculateWindowPrice: () => 0,
    calculateFastenerPrice: () => 0,
    calculateIronmongeryPrice: () => 0,
    calculateDoorTotalCost: () => ({
      doorCost: 0,
      frameCost: 0,
      accessories: 0,
      total: 0,
    }),
    calculateWindowTotalCost: () => ({
      windowCost: 0,
      frameCost: 0,
      glass: 0,
      putty: 0,
      total: 0,
    }),
  };
}
