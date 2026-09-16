// © 2025 Jeff. All rights reserved.
// Unauthorized copying, distribution, or modification of this file is strictly prohibited.

import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useMemo, useEffect, useState, useCallback } from "react";
import { Category } from "./useConcreteCalculator";
import { useMaterialPrices } from "./useMaterialPrices";
import { Material } from "./useQuoteCalculations";
import {
  standardRebarRate,
  standardMeshRate,
  STANDARD_BINDING_WIRE_PER_KG,
} from "@/utils/materialCatalog";

export type ElementTypes =
  | "slab"
  | "beam"
  | "column"
  | "raft-foundation"
  | "strip-footing"
  | "retaining-wall"
  | "tank";
export type RebarSize =
  | "R6"
  | "D6"
  | "D8"
  | "D10"
  | "D12"
  | "D14"
  | "D16"
  | "D18"
  | "D20"
  | "D22"
  | "D25"
  | "D28"
  | "D32"
  | "D36"
  | "D40"
  | "D50";

export type ReinforcementType = "individual_bars" | "mesh";
export type FootingType = "isolated" | "strip" | "combined";
export type TankType =
  | "septic"
  | "underground"
  | "overhead"
  | "water"
  | "circular";
export type TankWallType = "walls" | "base" | "cover" | "all";

export interface TankReinforcement {
  walls: {
    verticalBars: RebarSize;
    horizontalBars: RebarSize;
    verticalSpacing: number;
    horizontalSpacing: number;
  };
  base: {
    mainBars: RebarSize;
    distributionBars: RebarSize;
    mainSpacing: number;
    distributionSpacing: number;
  };
  cover?: {
    mainBars: RebarSize;
    distributionBars: RebarSize;
    mainSpacing: number;
    distributionSpacing: number;
  };
}

export const DEFAULT_TANK_REINFORCEMENT: Record<TankType, TankReinforcement> = {
  septic: {
    walls: {
      verticalBars: "D12",
      horizontalBars: "D10",
      verticalSpacing: 150,
      horizontalSpacing: 200,
    },
    base: {
      mainBars: "D12",
      distributionBars: "D10",
      mainSpacing: 150,
      distributionSpacing: 200,
    },
    cover: {
      mainBars: "D10",
      distributionBars: "D8",
      mainSpacing: 200,
      distributionSpacing: 250,
    },
  },
  underground: {
    walls: {
      verticalBars: "D16",
      horizontalBars: "D12",
      verticalSpacing: 150,
      horizontalSpacing: 150,
    },
    base: {
      mainBars: "D16",
      distributionBars: "D12",
      mainSpacing: 150,
      distributionSpacing: 150,
    },
    cover: {
      mainBars: "D12",
      distributionBars: "D10",
      mainSpacing: 200,
      distributionSpacing: 200,
    },
  },
  overhead: {
    walls: {
      verticalBars: "D12",
      horizontalBars: "D10",
      verticalSpacing: 150,
      horizontalSpacing: 200,
    },
    base: {
      mainBars: "D12",
      distributionBars: "D10",
      mainSpacing: 150,
      distributionSpacing: 200,
    },
    cover: {
      mainBars: "D10",
      distributionBars: "D8",
      mainSpacing: 200,
      distributionSpacing: 250,
    },
  },
  water: {
    walls: {
      verticalBars: "D12",
      horizontalBars: "D10",
      verticalSpacing: 150,
      horizontalSpacing: 200,
    },
    base: {
      mainBars: "D12",
      distributionBars: "D10",
      mainSpacing: 150,
      distributionSpacing: 200,
    },
  },
  circular: {
    walls: {
      verticalBars: "D12",
      horizontalBars: "D10",
      verticalSpacing: 150,
      horizontalSpacing: 200,
    },
    base: {
      mainBars: "D12",
      distributionBars: "D10",
      mainSpacing: 150,
      distributionSpacing: 200,
    },
    cover: {
      mainBars: "D10",
      distributionBars: "D8",
      mainSpacing: 200,
      distributionSpacing: 250,
    },
  },
};

export type RetainingWallType = "cantilever" | "gravity" | "counterfort";
export type WallSection = "stem" | "base" | "heel" | "toe";

// Rebar calculation modes
export type RebarCalculationMode =
  | "DETAILED_REBAR_MODE"
  | "NORMAL_REBAR_MODE"
  | "BBS_MODE";

// Steel grade for intensity-based calculations (affects pricing)
export type SteelGrade = "415" | "500" | "550" | "600";

// Area selection mode - choose between providing area directly or calculating from length x width
export type AreaSelectionMode = "LENGTH_WIDTH" | "DIRECT_AREA";

// BBS Row interface for bar bending schedule items
export interface BBSRow {
  id: string;
  bar_type: RebarSize; // D6, D8, D10, etc.
  bar_length: string | number; // meters
  quantity: string | number; // total count
  weight_per_meter?: number; // kg/m (auto-calculated from rebar properties)
  total_weight?: number; // kg (auto-calculated: weight_per_meter * bar_length * quantity)
  description?: string; // optional description for the bar
}

// Default steel intensities (kg/m³) by element type
export const DEFAULT_STEEL_INTENSITIES: Record<ElementTypes, number> = {
  "strip-footing": 80,
  slab: 80,
  beam: 120,
  column: 150,
  "raft-foundation": 90,
  "retaining-wall": 110,
  tank: 100,
};

// Intensity bounds for validation
export const INTENSITY_BOUNDS = {
  min: 40,
  max: 200,
};

export interface RetainingWallReinforcement {
  stem: {
    verticalBars: RebarSize;
    horizontalBars: RebarSize;
    verticalSpacing: number;
    horizontalSpacing: number;
  };
  base: {
    mainBars: RebarSize;
    distributionBars: RebarSize;
    mainSpacing: number;
    distributionSpacing: number;
  };
  heel?: {
    mainBars: RebarSize;
    distributionBars: RebarSize;
    mainSpacing: number;
    distributionSpacing: number;
  };
  toe?: {
    mainBars: RebarSize;
    distributionBars: RebarSize;
    mainSpacing: number;
    distributionSpacing: number;
  };
}

export const REBAR_PROPERTIES: Record<
  RebarSize,
  {
    diameterMm: number;
    weightKgPerM: number;
    areaMm2: number;
    yieldStrength: number;
    standardLengths: number[];
  }
> = {
  R6: {
    diameterMm: 6,
    areaMm2: 28.27,
    weightKgPerM: 0.222,
    yieldStrength: 500,
    standardLengths: [6, 9, 12],
  },
  D6: {
    diameterMm: 6,
    areaMm2: 28.27,
    weightKgPerM: 0.222,
    yieldStrength: 500,
    standardLengths: [6, 9, 12],
  },
  D8: {
    diameterMm: 8,
    areaMm2: 50.27,
    weightKgPerM: 0.395,
    yieldStrength: 500,
    standardLengths: [6, 9, 12],
  },
  D10: {
    diameterMm: 10,
    areaMm2: 78.54,
    weightKgPerM: 0.617,
    yieldStrength: 500,
    standardLengths: [6, 9, 12],
  },
  D12: {
    diameterMm: 12,
    areaMm2: 113.1,
    weightKgPerM: 0.888,
    yieldStrength: 500,
    standardLengths: [6, 9, 12],
  },
  D14: {
    diameterMm: 14,
    areaMm2: 153.94,
    weightKgPerM: 1.209,
    yieldStrength: 500,
    standardLengths: [6, 9, 12],
  },
  D16: {
    diameterMm: 16,
    areaMm2: 201.06,
    weightKgPerM: 1.58,
    yieldStrength: 500,
    standardLengths: [6, 9, 12],
  },
  D18: {
    diameterMm: 18,
    areaMm2: 254.47,
    weightKgPerM: 2.0,
    yieldStrength: 500,
    standardLengths: [6, 9, 12],
  },
  D20: {
    diameterMm: 20,
    areaMm2: 314.16,
    weightKgPerM: 2.466,
    yieldStrength: 500,
    standardLengths: [6, 9, 12],
  },
  D22: {
    diameterMm: 22,
    areaMm2: 380.13,
    weightKgPerM: 2.985,
    yieldStrength: 500,
    standardLengths: [6, 9, 12],
  },
  D25: {
    diameterMm: 25,
    areaMm2: 490.87,
    weightKgPerM: 3.853,
    yieldStrength: 500,
    standardLengths: [6, 9, 12],
  },
  D28: {
    diameterMm: 28,
    areaMm2: 615.75,
    weightKgPerM: 4.834,
    yieldStrength: 500,
    standardLengths: [6, 9, 12],
  },
  D32: {
    diameterMm: 32,
    areaMm2: 804.25,
    weightKgPerM: 6.313,
    yieldStrength: 500,
    standardLengths: [6, 9, 12],
  },
  D36: {
    diameterMm: 36,
    areaMm2: 1017.88,
    weightKgPerM: 7.99,
    yieldStrength: 500,
    standardLengths: [6, 9, 12],
  },
  D40: {
    diameterMm: 40,
    areaMm2: 1256.64,
    weightKgPerM: 9.864,
    yieldStrength: 500,
    standardLengths: [6, 9, 12],
  },
  D50: {
    diameterMm: 50,
    areaMm2: 1963.5,
    weightKgPerM: 15.413,
    yieldStrength: 500,
    standardLengths: [6, 9, 12],
  },
};

// BRC Mesh properties
export const MESH_PROPERTIES: Record<
  string,
  { weightPerSqm: number; wireDiameter: number; spacing: number }
> = {
  A98: {
    weightPerSqm: 1.54,
    wireDiameter: 5,
    spacing: 200,
  },
  A142: {
    weightPerSqm: 2.22,
    wireDiameter: 6,
    spacing: 200,
  },
  A193: {
    weightPerSqm: 3.02,
    wireDiameter: 7,
    spacing: 200,
  },
  A252: {
    weightPerSqm: 3.95,
    wireDiameter: 8,
    spacing: 200,
  },
  A393: {
    weightPerSqm: 6.16,
    wireDiameter: 10,
    spacing: 200,
  },
  B196: {
    weightPerSqm: 2.45,
    wireDiameter: 6,
    spacing: 100,
  },
  B283: {
    weightPerSqm: 3.73,
    wireDiameter: 7,
    spacing: 100,
  },
  B385: {
    weightPerSqm: 5.0,
    wireDiameter: 8,
    spacing: 100,
  },
  B503: {
    weightPerSqm: 6.72,
    wireDiameter: 9,
    spacing: 100,
  },
  B785: {
    weightPerSqm: 10.9,
    wireDiameter: 11,
    spacing: 100,
  },
  C283: {
    weightPerSqm: 4.34,
    wireDiameter: 7,
    spacing: 100,
  },
  C385: {
    weightPerSqm: 6.0,
    wireDiameter: 8.5,
    spacing: 100,
  },
};

export const STANDARD_MESH_SHEETS = [
  { width: 2.4, length: 4.8 },
  { width: 2.4, length: 6.0 },
  { width: 2.4, length: 7.2 },
  { width: 3.0, length: 6.0 },
  { width: 3.6, length: 6.0 },
];

// BRC Roll definitions
export const BRC_ROLLS = [
  { width: 2.1, length: 48, name: "2.1m × 48m" },
  { width: 2.4, length: 48, name: "2.4m × 48m" },
];

export interface CodeComplianceLimits {
  minSlabReinforcement: number;
  maxSlabReinforcement: number;
  minBeamReinforcement: number;
  maxBeamReinforcement: number;
  minColumnReinforcement: number;
  maxColumnReinforcement: number;
  minStripFootingReinforcement: number;
  maxStripFootingReinforcement: number;
  minBarSpacing: number;
  maxBarSpacing: number;
  minSlabCover: number;
  minBeamCover: number;
  minColumnCover: number;
  minFoundationCover: number;
  maxCrackControlSpacing: number;
  minTankWallReinforcement: number;
  maxTankWallReinforcement: number;
  minTankBaseReinforcement: number;
  maxTankBaseReinforcement: number;
  minTankCoverReinforcement: number;
  maxTankCoverReinforcement: number;
  minTankCover: number;
  minRetainingWallStemReinforcement: number;
  maxRetainingWallStemReinforcement: number;
  minRetainingWallBaseReinforcement: number;
  maxRetainingWallBaseReinforcement: number;
  minRetainingWallHeelReinforcement: number;
  maxRetainingWallHeelReinforcement: number;
  minRetainingWallToeReinforcement: number;
  maxRetainingWallToeReinforcement: number;
}

export interface BarScheduleItem {
  barMark: string;
  diameter: number;
  shape: string;
  cuttingLength: number;
  numberRequired: number;
  totalLength: number;
  weight: number;
  bendingInstructions?: string;
  bendingDiagram?: string;
}

export interface EfficiencyMetrics {
  materialUtilization: number;
  standardBarUtilization: number;
  wastePercentage: number;
  cuttingEfficiency: number;
  complianceScore: number;
}

export interface CuttingPattern {
  standardLength: number;
  requiredLengths: number[];
  cuts: Array<{
    requiredLength: number;
    waste: number;
    position: number;
  }>;
  totalWaste: number;
  efficiency: number;
}

export interface MeshReinforcementResult {
  totalSheets: number;
  totalArea: number;
  totalWeight: number;
  lapArea: number;
  netArea: number;
  wastePercentage: number;
  productType: "sheet" | "roll"; // Whether this is a sheet or roll calculation
  rollType?: "2.1x48" | "2.4x48"; // Roll type if productType is "roll"
  productArea?: number; // Area of a single sheet or roll (width × length)
}

export interface RebarQSSettings {
  wastagePercent: number;
  bindingWirePercent: number;
  standardBarLength: number;
  lapLengthFactor: number;
  developmentLengthFactor: number;
  slabCover: number;
  beamCover: number;
  columnCover: number;
  foundationCover: number;
  beamMainReinforcementRatio: number;
  beamDistributionReinforcementRatio: number;
  columnReinforcementRatio: number;
  stripFootingMainReinforcementRatio: number;
  stripFootingDistributionReinforcementRatio: number;
  minSlabBars: number;
  minBeamMainBars: number;
  minBeamDistributionBars: number;
  minColumnBars: number;
  minStripFootingBars: number;
  complianceLimits: CodeComplianceLimits;
  optimizeCutting: boolean;
  allowMultipleStandardLengths: boolean;
  // Mesh settings
  meshWastagePercent: number;
  standardMeshLap: number;
  tankWallReinforcementRatio: number;
  tankBaseReinforcementRatio: number;
  tankCoverReinforcementRatio: number;
  minTankWallBars: number;
  minTankBaseBars: number;
  minTankCoverBars: number;

  retainingWallStemReinforcementRatio: number;
  retainingWallBaseReinforcementRatio: number;
  retainingWallHeelReinforcementRatio: number;
  retainingWallToeReinforcementRatio: number;
  minRetainingWallStemBars: number;
  minRetainingWallBaseBars: number;
  minRetainingWallHeelBars: number;
  minRetainingWallToeBars: number;
}

export interface CalcInput {
  id: string;
  element: ElementTypes;
  name: string;
  length: string;
  width: string;
  depth: string;
  columnHeight?: string;
  mainBarSpacing?: string;
  distributionBarSpacing?: string;
  mainBarsCount?: string;
  distributionBarsCount?: string;
  slabLayers?: string;
  mainBarSize: RebarSize;
  distributionBarSize?: RebarSize;
  stirrupSize?: RebarSize;
  tieSize?: RebarSize;
  stirrupSpacing?: string;
  tieSpacing?: string;
  category: Category;
  number: string;
  reinforcementType: ReinforcementType;
  meshGrade?: string;
  meshSheetWidth?: string;
  meshSheetLength?: string;
  meshLapLength?: string;
  // BRC Product Type Selection
  brcProductType?: "sheet" | "roll"; // "sheet" for standard sheets, "roll" for BRC rolls
  brcRollType?: "2.1x48" | "2.4x48"; // Roll size when using rolls (default: "2.1x48")
  footingType?: FootingType;
  longitudinalBars?: string;
  transverseBars?: string;
  topReinforcement?: string;
  bottomReinforcement?: string;

  // Tank specific fields
  tankType?: TankType;
  tankShape?: "rectangular" | "circular";
  wallThickness?: string;
  baseThickness?: string;
  coverThickness?: string;
  includeCover?: boolean;
  wallVerticalBarSize?: RebarSize;
  wallHorizontalBarSize?: RebarSize;
  wallVerticalSpacing?: string;
  wallHorizontalSpacing?: string;
  baseMainBarSize?: RebarSize;
  baseDistributionBarSize?: RebarSize;
  baseMainSpacing?: string;
  baseDistributionSpacing?: string;
  coverMainBarSize?: RebarSize;
  coverDistributionBarSize?: RebarSize;
  coverMainSpacing?: string;
  coverDistributionSpacing?: string;

  // Retaining wall specific fields
  retainingWallType?: RetainingWallType;
  heelLength?: string;
  toeLength?: string;
  stemVerticalBarSize?: RebarSize;
  stemHorizontalBarSize?: RebarSize;
  stemVerticalSpacing?: string;
  stemHorizontalSpacing?: string;

  // Rebar calculation mode fields
  rebarCalculationMode?: RebarCalculationMode;
  steelIntensityKgPerM3?: string; // kg/m³ for INTENSITY_REBAR_MODE
  concreteVolumeM3?: number; // Calculated volume (m³)
  steelGrade?: SteelGrade; // For pricing in intensity mode
  estimatedSteelKg?: number; // Calculated: concreteVolumeM3 * steelIntensityKgPerM3

  // Area selection fields - choose between direct area input or length x width
  areaSelectionMode?: AreaSelectionMode; // "LENGTH_WIDTH" or "DIRECT_AREA"
  area?: string; // Direct area input (m²) when using DIRECT_AREA mode
}
export interface CalcBreakdown {
  // Existing fields
  mainBarsLength?: number;
  distributionBarsLength?: number;
  stirrupsLength?: number;
  tiesLength?: number;
  mainBarsCount?: number;
  distributionBarsCount?: number;
  stirrupsCount?: number;
  tiesCount?: number;

  // Tank specific fields
  wallVerticalBarsLength?: number;
  wallHorizontalBarsLength?: number;
  baseMainBarsLength?: number;
  baseDistributionBarsLength?: number;
  coverMainBarsLength?: number;
  coverDistributionBarsLength?: number;
  wallVerticalBarsCount?: number;
  wallHorizontalBarsCount?: number;
  baseMainBarsCount?: number;
  baseDistributionBarsCount?: number;
  coverMainBarsCount?: number;
  coverDistributionBarsCount?: number;
  stemVerticalBarsLength?: number;
  stemHorizontalBarsLength?: number;
  heelMainBarsLength?: number;
  heelDistributionBarsLength?: number;
  toeMainBarsLength?: number;
  toeDistributionBarsLength?: number;
  stemVerticalBarsCount?: number;
  stemHorizontalBarsCount?: number;
  heelMainBarsCount?: number;
  heelDistributionBarsCount?: number;
  toeMainBarsCount?: number;
  toeDistributionBarsCount?: number;
  weightBreakdownKg?: any;
}

export interface WeightBreakdownKg {
  // Existing fields
  mainBars?: number;
  distributionBars?: number;
  stirrups?: number;
  ties?: number;

  // Tank specific fields
  wallVerticalBars?: number;
  wallHorizontalBars?: number;
  baseMainBars?: number;
  baseDistributionBars?: number;
  coverMainBars?: number;
  coverDistributionBars?: number;

  // Retaining wall specific fields
  stemVerticalBars?: number;
  stemHorizontalBars?: number;
  heelMainBars?: number;
  heelDistributionBars?: number;
  toeMainBars?: number;
  toeDistributionBars?: number;
}
type PriceMap = Record<RebarSize, number>;

export interface CalcResult {
  id: string;
  name: string;
  element: ElementTypes;
  mainBarSize: string;
  totalBars: number;
  totalLengthM: number;
  totalWeightKg: number;
  pricePerKg: number;
  totalPrice: number;
  bindingWireWeightKg: number;
  bindingWirePrice: number;
  breakdown: CalcBreakdown;
  number: string;
  rate: number;
  category: Category;
  weightBreakdownKg: WeightBreakdownKg;
  requiredSteelAreaMm2?: number;
  providedSteelAreaMm2?: number;
  reinforcementRatio?: number;
  barSchedule: BarScheduleItem[];
  efficiency: EfficiencyMetrics;
  compliance: {
    isValid: boolean;
    warnings: string[];
    errors: string[];
    score: number;
  };
  wasteOptimization: {
    actualWastePercentage: number;
    optimizedWastePercentage: number;
    cuttingPatterns: CuttingPattern[];
    savedMaterialKg: number;
  };
  // New mesh reinforcement fields
  reinforcementType: ReinforcementType;
  meshResult?: MeshReinforcementResult;
  meshPricePerSqm?: number;
  meshTotalPrice?: number;
  // Strip footing specific fields
  footingType?: FootingType;
  // Intensity-based rebar calculation fields
  rebarCalculationMode?: RebarCalculationMode;
  steelIntensityKgPerM3?: number; // kg/m³ used in calculation
  concreteVolumeM3?: number; // Concrete volume (m³)
  steelGrade?: SteelGrade; // Steel grade used for pricing

  // Area selection fields - persisted from input
  areaSelectionMode?: AreaSelectionMode; // "LENGTH_WIDTH" or "DIRECT_AREA"
  area?: number; // Direct area (m²) when using DIRECT_AREA mode
}

const mmToM = (mm: number) => (isNaN(mm) ? 0 : mm / 1000);
const withWaste = (quantity: number, wastePct: number) =>
  isNaN(quantity) || isNaN(wastePct) ? 0 : quantity * (1 + wastePct / 100);
const safeParseFloat = (
  value: string | undefined,
  defaultValue: number = 0,
): number => {
  if (!value) return defaultValue;
  const parsed = parseFloat(value);
  return isNaN(parsed) ? defaultValue : parsed;
};
const safeParseInt = (
  value: string | undefined,
  defaultValue: number = 0,
): number => {
  if (!value || value.trim() === "") return defaultValue;
  const parsed = parseInt(value, 10);
  return isNaN(parsed) ? defaultValue : parsed;
};

function optimizeCuttingPatterns(
  requiredLengths: number[],
  availableLengths: number[],
  allowMultipleLengths: boolean = false,
): CuttingPattern[] {
  const patterns: CuttingPattern[] = [];
  const sortedLengths = [...requiredLengths].sort((a, b) => b - a);
  const remainingLengths = [...sortedLengths];
  while (remainingLengths.length > 0) {
    let bestPattern: CuttingPattern | null = null;
    let bestEfficiency = 0;
    for (const standardLength of availableLengths) {
      const cuts: Array<{
        requiredLength: number;
        waste: number;
        position: number;
      }> = [];
      let currentPosition = 0;
      let remainingStandard = standardLength;
      for (let i = 0; i < remainingLengths.length; i++) {
        const length = remainingLengths[i];
        if (length <= remainingStandard) {
          const waste = remainingStandard - length;
          cuts.push({
            requiredLength: length,
            waste,
            position: currentPosition,
          });
          currentPosition += length;
          remainingStandard -= length;
        }
      }
      const totalWaste = cuts.reduce((sum, cut) => sum + cut.waste, 0);
      const efficiency = (standardLength - totalWaste) / standardLength;
      if (efficiency > bestEfficiency && cuts.length > 0) {
        bestPattern = {
          standardLength,
          requiredLengths: cuts.map((c) => c.requiredLength),
          cuts,
          totalWaste,
          efficiency,
        };
        bestEfficiency = efficiency;
      }
    }
    if (bestPattern) {
      patterns.push(bestPattern);
      bestPattern.requiredLengths.forEach((usedLength) => {
        const index = remainingLengths.indexOf(usedLength);
        if (index > -1) {
          remainingLengths.splice(index, 1);
        }
      });
    } else {
      break;
    }
    if (!allowMultipleLengths) break;
  }
  return patterns;
}

function calculateActualWaste(
  requiredLengths: number[],
  standardLength: number,
  settings: RebarQSSettings,
): {
  actualWastePercentage: number;
  optimizedWastePercentage: number;
  patterns: CuttingPattern[];
} {
  const availableLengths = settings.allowMultipleStandardLengths
    ? REBAR_PROPERTIES.D12.standardLengths
    : [settings.standardBarLength];
  const patterns = optimizeCuttingPatterns(
    requiredLengths,
    availableLengths,
    settings.allowMultipleStandardLengths,
  );
  const totalRequiredLength = requiredLengths.reduce(
    (sum, len) => sum + len,
    0,
  );
  const totalUsedLength = patterns.reduce(
    (sum, pattern) =>
      sum + pattern.standardLength * Math.ceil(pattern.requiredLengths.length),
    0,
  );
  const actualWastePercentage =
    totalUsedLength > 0
      ? ((totalUsedLength - totalRequiredLength) / totalUsedLength) * 100
      : settings.wastagePercent;
  const optimizedWastePercentage = Math.max(
    2,
    Math.min(actualWastePercentage, 15),
  );
  return {
    actualWastePercentage,
    optimizedWastePercentage,
    patterns,
  };
}

function generateBarSchedule(
  element: ElementTypes,
  breakdown: CalcBreakdown,
  weightBreakdown: WeightBreakdownKg,
  mainBarSize: RebarSize,
  distributionBarSize: RebarSize,
  stirrupSize: RebarSize,
  tieSize: RebarSize,
  footingType?: FootingType,
  tankType?: TankType,
  input?: CalcInput,
): BarScheduleItem[] {
  const schedule: BarScheduleItem[] = [];
  let markCounter = 1;
  const createMark = (type: string) =>
    `${element.charAt(0).toUpperCase()}${type}${markCounter++}`;
  // In the generateBarSchedule function, replace the retaining wall section with this complete version:
  if (element === "retaining-wall") {
    // Stem vertical bars
    if (
      breakdown.stemVerticalBarsCount &&
      breakdown.stemVerticalBarsCount > 0
    ) {
      schedule.push({
        barMark: createMark("SV"),
        diameter:
          REBAR_PROPERTIES[input.stemVerticalBarSize || "D12"]?.diameterMm,
        shape: "Straight",
        cuttingLength:
          (breakdown.stemVerticalBarsLength || 0) /
          (breakdown.stemVerticalBarsCount || 1),
        numberRequired: breakdown.stemVerticalBarsCount,
        totalLength: breakdown.stemVerticalBarsLength || 0,
        weight: weightBreakdown.stemVerticalBars || 0,
        bendingInstructions:
          "Stem vertical bars - straight, full height with development length",
      });
    }

    // Stem horizontal bars
    if (
      breakdown.stemHorizontalBarsCount &&
      breakdown.stemHorizontalBarsCount > 0
    ) {
      schedule.push({
        barMark: createMark("SH"),
        diameter:
          REBAR_PROPERTIES[input.stemHorizontalBarSize || "D10"]?.diameterMm,
        shape: "Straight",
        cuttingLength:
          (breakdown.stemHorizontalBarsLength || 0) /
          (breakdown.stemHorizontalBarsCount || 1),
        numberRequired: breakdown.stemHorizontalBarsCount,
        totalLength: breakdown.stemHorizontalBarsLength || 0,
        weight: weightBreakdown.stemHorizontalBars || 0,
        bendingInstructions:
          "Stem horizontal bars - straight, along wall length with development length",
      });
    }

    // Base main bars
    if (breakdown.baseMainBarsCount && breakdown.baseMainBarsCount > 0) {
      schedule.push({
        barMark: createMark("BM"),
        diameter: REBAR_PROPERTIES[input.baseMainBarSize || "D12"]?.diameterMm,
        shape: "Straight",
        cuttingLength:
          (breakdown.baseMainBarsLength || 0) /
          (breakdown.baseMainBarsCount || 1),
        numberRequired: breakdown.baseMainBarsCount,
        totalLength: breakdown.baseMainBarsLength || 0,
        weight: weightBreakdown.baseMainBars || 0,
        bendingInstructions:
          "Base main bars - straight, full length with development length",
      });
    }

    // Base distribution bars
    if (
      breakdown.baseDistributionBarsCount &&
      breakdown.baseDistributionBarsCount > 0
    ) {
      schedule.push({
        barMark: createMark("BD"),
        diameter:
          REBAR_PROPERTIES[input.baseDistributionBarSize || "D10"]?.diameterMm,
        shape: "Straight",
        cuttingLength:
          (breakdown.baseDistributionBarsLength || 0) /
          (breakdown.baseDistributionBarsCount || 1),
        numberRequired: breakdown.baseDistributionBarsCount,
        totalLength: breakdown.baseDistributionBarsLength || 0,
        weight: weightBreakdown.baseDistributionBars || 0,
        bendingInstructions:
          "Base distribution bars - straight, full width with development length",
      });
    }

    // Heel main bars (if heel exists)
    if (breakdown.heelMainBarsCount && breakdown.heelMainBarsCount > 0) {
      schedule.push({
        barMark: createMark("HM"),
        diameter: REBAR_PROPERTIES[input.baseMainBarSize || "D12"]?.diameterMm,
        shape: "Straight",
        cuttingLength:
          (breakdown.heelMainBarsLength || 0) /
          (breakdown.heelMainBarsCount || 1),
        numberRequired: breakdown.heelMainBarsCount,
        totalLength: breakdown.heelMainBarsLength || 0,
        weight: weightBreakdown.heelMainBars || 0,
        bendingInstructions:
          "Heel main bars - straight, full length with development length",
      });
    }

    // Heel distribution bars (if heel exists)
    if (
      breakdown.heelDistributionBarsCount &&
      breakdown.heelDistributionBarsCount > 0
    ) {
      schedule.push({
        barMark: createMark("HD"),
        diameter:
          REBAR_PROPERTIES[input.baseDistributionBarSize || "D10"]?.diameterMm,
        shape: "Straight",
        cuttingLength:
          (breakdown.heelDistributionBarsLength || 0) /
          (breakdown.heelDistributionBarsCount || 1),
        numberRequired: breakdown.heelDistributionBarsCount,
        totalLength: breakdown.heelDistributionBarsLength || 0,
        weight: weightBreakdown.heelDistributionBars || 0,
        bendingInstructions:
          "Heel distribution bars - straight, full width with development length",
      });
    }

    // Toe main bars (if toe exists)
    if (breakdown.toeMainBarsCount && breakdown.toeMainBarsCount > 0) {
      schedule.push({
        barMark: createMark("TM"),
        diameter: REBAR_PROPERTIES[input.baseMainBarSize || "D12"]?.diameterMm,
        shape: "Straight",
        cuttingLength:
          (breakdown.toeMainBarsLength || 0) /
          (breakdown.toeMainBarsCount || 1),
        numberRequired: breakdown.toeMainBarsCount,
        totalLength: breakdown.toeMainBarsLength || 0,
        weight: weightBreakdown.toeMainBars || 0,
        bendingInstructions:
          "Toe main bars - straight, full length with development length",
      });
    }

    // Toe distribution bars (if toe exists)
    if (
      breakdown.toeDistributionBarsCount &&
      breakdown.toeDistributionBarsCount > 0
    ) {
      schedule.push({
        barMark: createMark("TD"),
        diameter:
          REBAR_PROPERTIES[input.baseDistributionBarSize || "D10"]?.diameterMm,
        shape: "Straight",
        cuttingLength:
          (breakdown.toeDistributionBarsLength || 0) /
          (breakdown.toeDistributionBarsCount || 1),
        numberRequired: breakdown.toeDistributionBarsCount,
        totalLength: breakdown.toeDistributionBarsLength || 0,
        weight: weightBreakdown.toeDistributionBars || 0,
        bendingInstructions:
          "Toe distribution bars - straight, full width with development length",
      });
    }
  }

  if (element === "tank") {
    // Tank Wall Vertical Bars
    if (
      breakdown.wallVerticalBarsCount &&
      breakdown.wallVerticalBarsCount > 0
    ) {
      const wallVerticalBarSize = input?.wallVerticalBarSize || mainBarSize;
      schedule.push({
        barMark: createMark("WV"),
        diameter: REBAR_PROPERTIES[wallVerticalBarSize]?.diameterMm,
        shape: "Straight",
        cuttingLength:
          (breakdown.wallVerticalBarsLength || 0) /
          (breakdown.wallVerticalBarsCount || 1),
        numberRequired: breakdown.wallVerticalBarsCount,
        totalLength: breakdown.wallVerticalBarsLength || 0,
        weight: weightBreakdown.wallVerticalBars || 0,
        bendingInstructions: "Wall vertical bars - straight, full height",
      });
    }

    // Tank Wall Horizontal Bars
    if (
      breakdown.wallHorizontalBarsCount &&
      breakdown.wallHorizontalBarsCount > 0
    ) {
      const wallHorizontalBarSize =
        input?.wallHorizontalBarSize || distributionBarSize;
      schedule.push({
        barMark: createMark("WH"),
        diameter: REBAR_PROPERTIES[wallHorizontalBarSize]?.diameterMm,
        shape: "Straight",
        cuttingLength:
          (breakdown.wallHorizontalBarsLength || 0) /
          (breakdown.wallHorizontalBarsCount || 1),
        numberRequired: breakdown.wallHorizontalBarsCount,
        totalLength: breakdown.wallHorizontalBarsLength || 0,
        weight: weightBreakdown.wallHorizontalBars || 0,
        bendingInstructions:
          "Wall horizontal bars - straight, around perimeter",
      });
    }

    // Tank Base Main Bars
    if (breakdown.baseMainBarsCount && breakdown.baseMainBarsCount > 0) {
      const baseMainBarSize = input?.baseMainBarSize || mainBarSize;
      schedule.push({
        barMark: createMark("BM"),
        diameter: REBAR_PROPERTIES[baseMainBarSize]?.diameterMm,
        shape: "Straight",
        cuttingLength:
          (breakdown.baseMainBarsLength || 0) /
          (breakdown.baseMainBarsCount || 1),
        numberRequired: breakdown.baseMainBarsCount,
        totalLength: breakdown.baseMainBarsLength || 0,
        weight: weightBreakdown.baseMainBars || 0,
        bendingInstructions: "Base main bars - straight, full length",
      });
    }

    // Tank Base Distribution Bars
    if (
      breakdown.baseDistributionBarsCount &&
      breakdown.baseDistributionBarsCount > 0
    ) {
      const baseDistributionBarSize =
        input?.baseDistributionBarSize || distributionBarSize;
      schedule.push({
        barMark: createMark("BD"),
        diameter: REBAR_PROPERTIES[baseDistributionBarSize]?.diameterMm,
        shape: "Straight",
        cuttingLength:
          (breakdown.baseDistributionBarsLength || 0) /
          (breakdown.baseDistributionBarsCount || 1),
        numberRequired: breakdown.baseDistributionBarsCount,
        totalLength: breakdown.baseDistributionBarsLength || 0,
        weight: weightBreakdown.baseDistributionBars || 0,
        bendingInstructions: "Base distribution bars - straight, full width",
      });
    }

    // Tank Cover Main Bars (if included)
    if (breakdown.coverMainBarsCount && breakdown.coverMainBarsCount > 0) {
      const coverMainBarSize = input?.coverMainBarSize || "D10";
      schedule.push({
        barMark: createMark("CM"),
        diameter: REBAR_PROPERTIES[coverMainBarSize]?.diameterMm,
        shape: "Straight",
        cuttingLength:
          (breakdown.coverMainBarsLength || 0) /
          (breakdown.coverMainBarsCount || 1),
        numberRequired: breakdown.coverMainBarsCount,
        totalLength: breakdown.coverMainBarsLength || 0,
        weight: weightBreakdown.coverMainBars || 0,
        bendingInstructions: "Cover main bars - straight, full length",
      });
    }

    // Tank Cover Distribution Bars (if included)
    if (
      breakdown.coverDistributionBarsCount &&
      breakdown.coverDistributionBarsCount > 0
    ) {
      const coverDistributionBarSize = input?.coverDistributionBarSize || "D8";
      schedule.push({
        barMark: createMark("CD"),
        diameter: REBAR_PROPERTIES[coverDistributionBarSize]?.diameterMm,
        shape: "Straight",
        cuttingLength:
          (breakdown.coverDistributionBarsLength || 0) /
          (breakdown.coverDistributionBarsCount || 1),
        numberRequired: breakdown.coverDistributionBarsCount,
        totalLength: breakdown.coverDistributionBarsLength || 0,
        weight: weightBreakdown.coverDistributionBars || 0,
        bendingInstructions: "Cover distribution bars - straight, full width",
      });
    }
  } else if (footingType) {
    // Strip footing bar schedule
    if (breakdown.mainBarsCount && breakdown.mainBarsCount > 0) {
      schedule.push({
        barMark: createMark("LB"),
        diameter: REBAR_PROPERTIES[mainBarSize]?.diameterMm,
        shape: "Straight",
        cuttingLength:
          (breakdown.mainBarsLength || 0) / (breakdown.mainBarsCount || 1),
        numberRequired: breakdown.mainBarsCount,
        totalLength: breakdown.mainBarsLength || 0,
        weight: weightBreakdown.mainBars || 0,
        bendingInstructions: "Longitudinal bars - straight",
      });
    }

    if (
      breakdown.distributionBarsCount &&
      breakdown.distributionBarsCount > 0
    ) {
      schedule.push({
        barMark: createMark("TB"),
        diameter: REBAR_PROPERTIES[distributionBarSize]?.diameterMm,
        shape: "Straight",
        cuttingLength:
          (breakdown.distributionBarsLength || 0) /
          (breakdown.distributionBarsCount || 1),
        numberRequired: breakdown.distributionBarsCount,
        totalLength: breakdown.distributionBarsLength || 0,
        weight: weightBreakdown.distributionBars || 0,
        bendingInstructions: "Transverse bars - straight",
      });
    }
  } else {
    // Original bar schedule for other elements (slab, beam, column, foundation)

    // Main Bars
    if (breakdown.mainBarsCount && breakdown.mainBarsCount > 0) {
      schedule.push({
        barMark: createMark("MB"),
        diameter: REBAR_PROPERTIES[mainBarSize]?.diameterMm,
        shape: "Straight",
        cuttingLength:
          (breakdown.mainBarsLength || 0) / (breakdown.mainBarsCount || 1),
        numberRequired: breakdown.mainBarsCount,
        totalLength: breakdown.mainBarsLength || 0,
        weight: weightBreakdown.mainBars || 0,
        bendingInstructions: getBendingInstructions(
          element,
          "main",
          mainBarSize,
        ),
      });
    }

    // Distribution Bars
    if (
      breakdown.distributionBarsCount &&
      breakdown.distributionBarsCount > 0
    ) {
      schedule.push({
        barMark: createMark("DB"),
        diameter: REBAR_PROPERTIES[distributionBarSize]?.diameterMm,
        shape: "Straight",
        cuttingLength:
          (breakdown.distributionBarsLength || 0) /
          (breakdown.distributionBarsCount || 1),
        numberRequired: breakdown.distributionBarsCount,
        totalLength: breakdown.distributionBarsLength || 0,
        weight: weightBreakdown.distributionBars || 0,
        bendingInstructions: getBendingInstructions(
          element,
          "distribution",
          distributionBarSize,
        ),
      });
    }

    // Stirrups (for beams)
    if (breakdown.stirrupsCount && breakdown.stirrupsCount > 0) {
      const stirrupShape = element === "beam" ? "U-shaped" : "Rectangular";
      schedule.push({
        barMark: createMark("ST"),
        diameter: REBAR_PROPERTIES[stirrupSize]?.diameterMm,
        shape: stirrupShape,
        cuttingLength:
          (breakdown.stirrupsLength || 0) / (breakdown.stirrupsCount || 1),
        numberRequired: breakdown.stirrupsCount,
        totalLength: breakdown.stirrupsLength || 0,
        weight: weightBreakdown.stirrups || 0,
        bendingInstructions: getBendingInstructions(
          element,
          "stirrup",
          stirrupSize,
        ),
        bendingDiagram: getBendingDiagram(element, "stirrup"),
      });
    }

    // Ties (for columns)
    if (breakdown.tiesCount && breakdown.tiesCount > 0) {
      schedule.push({
        barMark: createMark("TI"),
        diameter: REBAR_PROPERTIES[tieSize]?.diameterMm,
        shape: "Rectangular",
        cuttingLength: (breakdown.tiesLength || 0) / (breakdown.tiesCount || 1),
        numberRequired: breakdown.tiesCount,
        totalLength: breakdown.tiesLength || 0,
        weight: weightBreakdown.ties || 0,
        bendingInstructions: getBendingInstructions(element, "tie", tieSize),
        bendingDiagram: getBendingDiagram(element, "tie"),
      });
    }
  }

  return schedule;
}

// Helper function for bending instructions
function getBendingInstructions(
  element: ElementTypes,
  barType: "main" | "distribution" | "stirrup" | "tie",
  barSize: RebarSize,
): string {
  const diameter = REBAR_PROPERTIES[barSize]?.diameterMm || 12;

  switch (element) {
    case "slab":
    case "raft-foundation":
      if (barType === "main" || barType === "distribution") {
        return "Straight bar - no bending required";
      }
      break;

    case "beam":
      if (barType === "main") {
        return "Straight bar with end hooks if required by development length";
      }
      if (barType === "stirrup") {
        return `Bend to U-shape with 135° hooks at ends, minimum bend radius ${
          diameter * 4
        }mm`;
      }
      break;

    case "column":
      if (barType === "main") {
        return "Straight bar - no bending required for vertical reinforcement";
      }
      if (barType === "tie") {
        return `Bend to rectangular shape with 135° hooks, minimum bend radius ${
          diameter * 4
        }mm`;
      }
      break;

    case "strip-footing":
      if (barType === "main" || barType === "distribution") {
        return "Straight bar - no bending required";
      }
      break;
  }

  return "Straight bar - no bending required";
}

// Helper function for bending diagrams
function getBendingDiagram(
  element: ElementTypes,
  barType: "stirrup" | "tie",
): string {
  switch (element) {
    case "beam":
      if (barType === "stirrup") {
        return "U-shape with dimensions: width = (beam width - 2×cover), height = (beam depth - 2×cover)";
      }
      break;
    case "column":
      if (barType === "tie") {
        return "Rectangle with dimensions: width = (column width - 2×cover), depth = (column depth - 2×cover)";
      }
      break;
  }

  return "";
}

function calculateRetainingWallReinforcement(
  input: CalcInput,
  settings: RebarQSSettings,
  cover: number,
): {
  stem: {
    verticalBarsLength: number;
    horizontalBarsLength: number;
    verticalBarsCount: number;
    horizontalBarsCount: number;
  };
  base: {
    mainBarsLength: number;
    distributionBarsLength: number;
    mainBarsCount: number;
    distributionBarsCount: number;
  };
  heel?: {
    mainBarsLength: number;
    distributionBarsLength: number;
    mainBarsCount: number;
    distributionBarsCount: number;
  };
  toe?: {
    mainBarsLength: number;
    distributionBarsLength: number;
    mainBarsCount: number;
    distributionBarsCount: number;
  };
  totalBars: number;
  weightBreakdown: {
    stemVertical: number;
    stemHorizontal: number;
    baseMain: number;
    baseDistribution: number;
    heelMain: number;
    heelDistribution: number;
    toeMain: number;
    toeDistribution: number;
  };
} {
  const L = safeParseFloat(input.length, 0); // Wall length
  const H = safeParseFloat(input.depth, 0); // Wall height
  const baseWidth = safeParseFloat(input.width, 0); // Base width - FIXED: using input.width
  const stemThickness = safeParseFloat(input.wallThickness, 0.3); // Stem thickness
  const baseThickness = safeParseFloat(input.baseThickness, 0.4); // Base thickness
  const heelLength = safeParseFloat(input.heelLength, 0.5); // Heel length
  const toeLength = safeParseFloat(input.toeLength, 0.5); // Toe length
  const count = safeParseInt(input.number, 1);
  const wallType = input.retainingWallType || "cantilever";

  // Reinforcement settings
  const stemVerticalBarSize = input.stemVerticalBarSize || "D12";
  const stemHorizontalBarSize = input.stemHorizontalBarSize || "D10";
  const stemVerticalSpacing = mmToM(
    safeParseFloat(input.stemVerticalSpacing, 150),
  );
  const stemHorizontalSpacing = mmToM(
    safeParseFloat(input.stemHorizontalSpacing, 200),
  );

  const baseMainBarSize = input.baseMainBarSize || "D12";
  const baseDistributionBarSize = input.baseDistributionBarSize || "D10";
  const baseMainSpacing = mmToM(safeParseFloat(input.baseMainSpacing, 150));
  const baseDistributionSpacing = mmToM(
    safeParseFloat(input.baseDistributionSpacing, 200),
  );

  // Development lengths
  const devLengthStemVert = calculateDevelopmentLength(
    settings.developmentLengthFactor,
    stemVerticalBarSize,
  );
  const devLengthStemHoriz = calculateDevelopmentLength(
    settings.developmentLengthFactor,
    stemHorizontalBarSize,
  );
  const devLengthBaseMain = calculateDevelopmentLength(
    settings.developmentLengthFactor,
    baseMainBarSize,
  );
  const devLengthBaseDist = calculateDevelopmentLength(
    settings.developmentLengthFactor,
    baseDistributionBarSize,
  );

  // STEM REINFORCEMENT
  const stemHeight = H - baseThickness;

  // Vertical bars in stem (main reinforcement)
  const verticalBarsCount = Math.max(
    settings.minRetainingWallStemBars,
    Math.ceil(L / Math.max(stemVerticalSpacing, 0.001)) + 1,
  );
  const verticalBarLength = stemHeight + devLengthStemVert;
  const verticalBarsLength = verticalBarsCount * verticalBarLength * count;

  // Horizontal bars in stem (distribution/temperature reinforcement)
  const horizontalBarsCount = Math.max(
    2,
    Math.ceil(stemHeight / Math.max(stemHorizontalSpacing, 0.001)) + 1,
  );
  const horizontalBarLength = L + 2 * devLengthStemHoriz;
  const horizontalBarsLength =
    horizontalBarsCount * horizontalBarLength * count;

  // BASE REINFORCEMENT
  const baseMainBarsCount = Math.max(
    settings.minRetainingWallBaseBars,
    Math.ceil(baseWidth / Math.max(baseMainSpacing, 0.001)) + 1,
  );
  const baseDistributionBarsCount = Math.max(
    settings.minRetainingWallBaseBars,
    Math.ceil(L / Math.max(baseDistributionSpacing, 0.001)) + 1,
  );

  const baseMainBarLength = L + 2 * devLengthBaseMain;
  const baseDistributionBarLength = baseWidth + 2 * devLengthBaseDist;

  const baseMainBarsLength = baseMainBarsCount * baseMainBarLength * count;
  const baseDistributionBarsLength =
    baseDistributionBarsCount * baseDistributionBarLength * count;

  // HEEL AND TOE REINFORCEMENT (for cantilever walls)
  let heelMainBarsLength = 0;
  let heelDistributionBarsLength = 0;
  let heelMainBarsCount = 0;
  let heelDistributionBarsCount = 0;

  let toeMainBarsLength = 0;
  let toeDistributionBarsLength = 0;
  let toeMainBarsCount = 0;
  let toeDistributionBarsCount = 0;

  if (wallType === "cantilever" && heelLength > 0) {
    // Heel reinforcement (similar to base but for heel section)
    heelMainBarsCount = Math.max(
      settings.minRetainingWallHeelBars,
      Math.ceil(heelLength / Math.max(baseMainSpacing, 0.001)) + 1,
    );
    heelDistributionBarsCount = Math.max(
      settings.minRetainingWallHeelBars,
      Math.ceil(L / Math.max(baseDistributionSpacing, 0.001)) + 1,
    );

    heelMainBarsLength = heelMainBarsCount * baseMainBarLength * count;
    heelDistributionBarsLength =
      heelDistributionBarsCount * baseDistributionBarLength * count;
  }

  if (wallType === "cantilever" && toeLength > 0) {
    // Toe reinforcement
    toeMainBarsCount = Math.max(
      settings.minRetainingWallToeBars,
      Math.ceil(toeLength / Math.max(baseMainSpacing, 0.001)) + 1,
    );
    toeDistributionBarsCount = Math.max(
      settings.minRetainingWallToeBars,
      Math.ceil(L / Math.max(baseDistributionSpacing, 0.001)) + 1,
    );

    toeMainBarsLength = toeMainBarsCount * baseMainBarLength * count;
    toeDistributionBarsLength =
      toeDistributionBarsCount * baseDistributionBarLength * count;
  }

  const totalBars =
    (verticalBarsCount +
      horizontalBarsCount +
      baseMainBarsCount +
      baseDistributionBarsCount +
      heelMainBarsCount +
      heelDistributionBarsCount +
      toeMainBarsCount +
      toeDistributionBarsCount) *
    count;

  // Calculate weights using correct bar sizes
  const getWeight = (length: number, size: RebarSize) =>
    length * (REBAR_PROPERTIES[size]?.weightKgPerM || 0.888);

  const weightBreakdown = {
    stemVertical: getWeight(verticalBarsLength, stemVerticalBarSize),
    stemHorizontal: getWeight(horizontalBarsLength, stemHorizontalBarSize),
    baseMain: getWeight(baseMainBarsLength, baseMainBarSize),
    baseDistribution: getWeight(
      baseDistributionBarsLength,
      baseDistributionBarSize,
    ),
    heelMain: getWeight(heelMainBarsLength, baseMainBarSize),
    heelDistribution: getWeight(
      heelDistributionBarsLength,
      baseDistributionBarSize,
    ),
    toeMain: getWeight(toeMainBarsLength, baseMainBarSize),
    toeDistribution: getWeight(
      toeDistributionBarsLength,
      baseDistributionBarSize,
    ),
  };

  return {
    stem: {
      verticalBarsLength,
      horizontalBarsLength,
      verticalBarsCount,
      horizontalBarsCount,
    },
    base: {
      mainBarsLength: baseMainBarsLength,
      distributionBarsLength: baseDistributionBarsLength,
      mainBarsCount: baseMainBarsCount,
      distributionBarsCount: baseDistributionBarsCount,
    },
    heel:
      heelLength > 0
        ? {
            mainBarsLength: heelMainBarsLength,
            distributionBarsLength: heelDistributionBarsLength,
            mainBarsCount: heelMainBarsCount,
            distributionBarsCount: heelDistributionBarsCount,
          }
        : undefined,
    toe:
      toeLength > 0
        ? {
            mainBarsLength: toeMainBarsLength,
            distributionBarsLength: toeDistributionBarsLength,
            mainBarsCount: toeMainBarsCount,
            distributionBarsCount: toeDistributionBarsCount,
          }
        : undefined,
    totalBars,
    weightBreakdown,
  };
}

function calculateTankReinforcement(
  input: CalcInput,
  settings: RebarQSSettings,
  cover: number,
): {
  walls: {
    verticalBarsLength: number;
    horizontalBarsLength: number;
    verticalBarsCount: number;
    horizontalBarsCount: number;
  };
  base: {
    mainBarsLength: number;
    distributionBarsLength: number;
    mainBarsCount: number;
    distributionBarsCount: number;
  };
  cover?: {
    mainBarsLength: number;
    distributionBarsLength: number;
    mainBarsCount: number;
    distributionBarsCount: number;
  };
  totalBars: number;
  weightBreakdown: {
    wallsVertical: number;
    wallsHorizontal: number;
    baseMain: number;
    baseDistribution: number;
    coverMain: number;
    coverDistribution: number;
  };
} {
  const L = safeParseFloat(input.length, 0);
  const W = safeParseFloat(input.width, 0);
  const H = safeParseFloat(input.depth, 0);
  const wallThickness = safeParseFloat(input.wallThickness, 0.2);
  const baseThickness = safeParseFloat(input.baseThickness, 0.2);
  const coverThickness = safeParseFloat(input.coverThickness, 0.15);
  const count = safeParseInt(input.number, 1);
  const includeCover = input.includeCover !== false;
  const tankShape = input.tankShape || "rectangular";
  let verticalBarsLength,
    horizontalBarsLength,
    verticalBarsCount,
    horizontalBarsCount = 0;

  // Get reinforcement settings
  const tankType = input.tankType || "septic";
  const defaultReinforcement = DEFAULT_TANK_REINFORCEMENT[tankType];

  const wallVerticalBarSize =
    input.wallVerticalBarSize || defaultReinforcement.walls.verticalBars;
  const wallHorizontalBarSize =
    input.wallHorizontalBarSize || defaultReinforcement.walls.horizontalBars;
  const wallVerticalSpacing = mmToM(
    safeParseFloat(
      input.wallVerticalSpacing,
      defaultReinforcement?.walls?.verticalSpacing,
    ),
  );
  const wallHorizontalSpacing = mmToM(
    safeParseFloat(
      input.wallHorizontalSpacing,
      defaultReinforcement?.walls?.horizontalSpacing,
    ),
  );

  const baseMainBarSize =
    input.baseMainBarSize || defaultReinforcement?.base?.mainBars;
  const baseDistributionBarSize =
    input.baseDistributionBarSize ||
    defaultReinforcement?.base?.distributionBars;
  const baseMainSpacing = mmToM(
    safeParseFloat(
      input.baseMainSpacing,
      defaultReinforcement?.base?.mainSpacing,
    ),
  );
  const baseDistributionSpacing = mmToM(
    safeParseFloat(
      input.baseDistributionSpacing,
      defaultReinforcement.base?.distributionSpacing,
    ),
  );

  const coverMainBarSize =
    input.coverMainBarSize || defaultReinforcement.cover?.mainBars || "D10";
  const coverDistributionBarSize =
    input.coverDistributionBarSize ||
    defaultReinforcement.cover?.distributionBars ||
    "D8";
  const coverMainSpacing = mmToM(
    safeParseFloat(
      input.coverMainSpacing,
      defaultReinforcement.cover?.mainSpacing || 200,
    ),
  );
  const coverDistributionSpacing = mmToM(
    safeParseFloat(
      input.coverDistributionSpacing,
      defaultReinforcement.cover?.distributionSpacing || 250,
    ),
  );

  // Development lengths for each bar size
  const devLengthWallVert = calculateDevelopmentLength(
    settings.developmentLengthFactor,
    wallVerticalBarSize,
  );
  const devLengthWallHoriz = calculateDevelopmentLength(
    settings.developmentLengthFactor,
    wallHorizontalBarSize,
  );
  const devLengthBaseMain = calculateDevelopmentLength(
    settings.developmentLengthFactor,
    baseMainBarSize,
  );
  const devLengthBaseDist = calculateDevelopmentLength(
    settings.developmentLengthFactor,
    baseDistributionBarSize,
  );
  const devLengthCoverMain = calculateDevelopmentLength(
    settings.developmentLengthFactor,
    coverMainBarSize,
  );
  const devLengthCoverDist = calculateDevelopmentLength(
    settings.developmentLengthFactor,
    coverDistributionBarSize,
  );

  // WALL REINFORCEMENT - Rectangular tank
  let wallVerticalBarsLength = 0;
  let wallHorizontalBarsLength = 0;
  let wallVerticalBarsCount = 0;
  let wallHorizontalBarsCount = 0;

  if (tankShape === "rectangular") {
    const wallHeight = H - baseThickness;
    const wallLength1 = L - 2 * wallThickness; // Internal dimensions for reinforcement
    const wallLength2 = W - 2 * wallThickness;

    // Vertical bars in walls (both long and short walls)
    const verticalBarsLongWalls =
      Math.ceil(wallLength1 / Math.max(wallVerticalSpacing, 0.001)) + 1;
    const verticalBarsShortWalls =
      Math.ceil(wallLength2 / Math.max(wallVerticalSpacing, 0.001)) + 1;
    wallVerticalBarsCount =
      2 * (verticalBarsLongWalls + verticalBarsShortWalls);
    const verticalBarLength = wallHeight + 2 * devLengthWallVert; // Development at top and bottom
    wallVerticalBarsLength = wallVerticalBarsCount * verticalBarLength * count;

    // Horizontal bars in walls
    const horizontalBarsPerWall =
      Math.ceil(wallHeight / Math.max(wallHorizontalSpacing, 0.001)) + 1;
    const horizontalBarsLongWalls = horizontalBarsPerWall * 2;
    const horizontalBarsShortWalls = horizontalBarsPerWall * 2;
    wallHorizontalBarsCount =
      horizontalBarsLongWalls + horizontalBarsShortWalls;

    const horizontalBarLengthLong = wallLength1 + 2 * devLengthWallHoriz;
    const horizontalBarLengthShort = wallLength2 + 2 * devLengthWallHoriz;
    wallHorizontalBarsLength =
      (horizontalBarsLongWalls * horizontalBarLengthLong +
        horizontalBarsShortWalls * horizontalBarLengthShort) *
      count;
  } else {
    // Circular tank calculation
    const circumference = Math.PI * L; // Using length as diameter
    const wallHeight = H - baseThickness;

    // Vertical bars (evenly spaced around circumference)
    wallVerticalBarsCount = Math.ceil(
      circumference / Math.max(wallVerticalSpacing, 0.001),
    );
    const verticalBarLength = wallHeight + 2 * devLengthWallVert;
    wallVerticalBarsLength = wallVerticalBarsCount * verticalBarLength * count;

    // Horizontal bars (hoops)
    const horizontalBarsCount =
      Math.ceil(wallHeight / Math.max(wallHorizontalSpacing, 0.001)) + 1;
    wallHorizontalBarsCount = horizontalBarsCount;
    const horizontalBarLength = circumference + 2 * devLengthWallHoriz; // Lap length
    wallHorizontalBarsLength =
      horizontalBarsCount * horizontalBarLength * count;
  }

  // BASE REINFORCEMENT
  const baseMainBarsCount = Math.ceil(W / Math.max(baseMainSpacing, 0.001)) + 1;
  const baseDistributionBarsCount =
    Math.ceil(L / Math.max(baseDistributionSpacing, 0.001)) + 1;
  const baseMainBarLength = L + 2 * devLengthBaseMain;
  const baseDistributionBarLength = W + 2 * devLengthBaseDist;
  const baseMainBarsLength = baseMainBarsCount * baseMainBarLength * count;
  const baseDistributionBarsLength =
    baseDistributionBarsCount * baseDistributionBarLength * count;

  // COVER REINFORCEMENT
  let coverMainBarsLength = 0;
  let coverDistributionBarsLength = 0;
  let coverMainBarsCount = 0;
  let coverDistributionBarsCount = 0;

  if (includeCover) {
    coverMainBarsCount = Math.ceil(W / Math.max(coverMainSpacing, 0.001)) + 1;
    coverDistributionBarsCount =
      Math.ceil(L / Math.max(coverDistributionSpacing, 0.001)) + 1;
    const coverMainBarLength = L + 2 * devLengthCoverMain;
    const coverDistributionBarLength = W + 2 * devLengthCoverDist;
    coverMainBarsLength = coverMainBarsCount * coverMainBarLength * count;
    coverDistributionBarsLength =
      coverDistributionBarsCount * coverDistributionBarLength * count;
  }

  const totalBars =
    (wallVerticalBarsCount +
      wallHorizontalBarsCount +
      baseMainBarsCount +
      baseDistributionBarsCount +
      coverMainBarsCount +
      coverDistributionBarsCount) *
    count;

  // Calculate weights using correct bar sizes
  const getWeight = (length: number, size: RebarSize) =>
    length * (REBAR_PROPERTIES[size]?.weightKgPerM || 0.888);

  const weightBreakdown = {
    wallsVertical: getWeight(wallVerticalBarsLength, wallVerticalBarSize),
    wallsHorizontal: getWeight(wallHorizontalBarsLength, wallHorizontalBarSize),
    baseMain: getWeight(baseMainBarsLength, baseMainBarSize),
    baseDistribution: getWeight(
      baseDistributionBarsLength,
      baseDistributionBarSize,
    ),
    coverMain: includeCover
      ? getWeight(coverMainBarsLength, coverMainBarSize)
      : 0,
    coverDistribution: includeCover
      ? getWeight(coverDistributionBarsLength, coverDistributionBarSize)
      : 0,
  };

  return {
    walls: {
      verticalBarsLength: wallVerticalBarsLength,
      horizontalBarsLength: wallHorizontalBarsLength,
      verticalBarsCount: wallVerticalBarsCount,
      horizontalBarsCount: wallHorizontalBarsCount,
    },
    base: {
      mainBarsLength: baseMainBarsLength,
      distributionBarsLength: baseDistributionBarsLength,
      mainBarsCount: baseMainBarsCount,
      distributionBarsCount: baseDistributionBarsCount,
    },
    cover: includeCover
      ? {
          mainBarsLength: coverMainBarsLength,
          distributionBarsLength: coverDistributionBarsLength,
          mainBarsCount: coverMainBarsCount,
          distributionBarsCount: coverDistributionBarsCount,
        }
      : undefined,
    totalBars,
    weightBreakdown,
  };
}

function validateCodeCompliance(
  input: CalcInput,
  settings: RebarQSSettings,
  providedSteelAreaMm2?: number,
  reinforcementRatio?: number,
): {
  isValid: boolean;
  warnings: string[];
  errors: string[];
  score: number;
} {
  const warnings: string[] = [];
  const errors: string[] = [];
  let complianceScore = 100;
  const limits = settings.complianceLimits;
  const L = safeParseFloat(input.length, 0);
  const W = safeParseFloat(input.width, 0);
  const D = safeParseFloat(input.depth, 0);

  if (reinforcementRatio !== undefined) {
    let minRatio = 0;
    let maxRatio = 0;
    switch (input.element) {
      case "slab":
        minRatio = limits.minSlabReinforcement;
        maxRatio = limits.maxSlabReinforcement;
        break;
      case "beam":
        minRatio = limits.minBeamReinforcement;
        maxRatio = limits.maxBeamReinforcement;
        break;
      case "column":
        minRatio = limits.minColumnReinforcement;
        maxRatio = limits.maxColumnReinforcement;
        break;
      case "strip-footing":
        minRatio = limits.minStripFootingReinforcement;
        maxRatio = limits.maxStripFootingReinforcement;
        break;
    }
    if (reinforcementRatio < minRatio) {
      errors.push(
        `Under-reinforced: ${(reinforcementRatio * 100).toFixed(
          2,
        )}% < minimum ${(minRatio * 100).toFixed(2)}%`,
      );
      complianceScore -= 30;
    } else if (reinforcementRatio > maxRatio) {
      errors.push(
        `Over-reinforced: ${(reinforcementRatio * 100).toFixed(
          2,
        )}% > maximum ${(maxRatio * 100).toFixed(2)}%`,
      );
      complianceScore -= 30;
    }
  }

  const mainSpacing = safeParseFloat(input.mainBarSpacing, 200);
  if (mainSpacing < limits.minBarSpacing) {
    warnings.push(
      `Main bar spacing (${mainSpacing}mm) is less than minimum (${limits.minBarSpacing}mm)`,
    );
    complianceScore -= 10;
  }
  if (mainSpacing > limits.maxBarSpacing) {
    warnings.push(
      `Main bar spacing (${mainSpacing}mm) exceeds maximum (${limits.maxBarSpacing}mm)`,
    );
    complianceScore -= 10;
  }

  const currentCover =
    input.element === "slab"
      ? settings.slabCover * 1000
      : input.element === "beam"
        ? settings.beamCover * 1000
        : input.element === "column"
          ? settings.columnCover * 1000
          : settings.foundationCover * 1000;
  const minCover =
    input.element === "slab"
      ? limits.minSlabCover
      : input.element === "beam"
        ? limits.minBeamCover
        : input.element === "column"
          ? limits.minColumnCover
          : limits.minFoundationCover;
  if (currentCover < minCover) {
    warnings.push(
      `Concrete cover (${currentCover}mm) is less than minimum (${minCover}mm)`,
    );
    complianceScore -= 15;
  }

  const barDiameter = REBAR_PROPERTIES[input.mainBarSize]?.diameterMm;
  const requiredDevLength = barDiameter * settings.developmentLengthFactor;
  const availableDevLength = (Math.min(L, W, D) * 1000) / 2;
  if (requiredDevLength > availableDevLength) {
    warnings.push(
      `Development length (${requiredDevLength.toFixed(
        0,
      )}mm) may exceed available space`,
    );
    complianceScore -= 10;
  }

  return {
    isValid: errors.length === 0,
    warnings,
    errors,
    score: Math.max(0, complianceScore),
  };
}

function calculateEfficiencyMetrics(
  totalWeightKg: number,
  theoreticalWeightKg: number,
  wasteOptimization: any,
  complianceScore: number,
): EfficiencyMetrics {
  const materialUtilization =
    theoreticalWeightKg > 0 ? (totalWeightKg / theoreticalWeightKg) * 100 : 95;
  const standardBarUtilization =
    wasteOptimization.patterns.length > 0
      ? (wasteOptimization.patterns.reduce(
          (sum: number, pattern: CuttingPattern) => sum + pattern.efficiency,
          0,
        ) /
          wasteOptimization.patterns.length) *
        100
      : 85;
  const wastePercentage = wasteOptimization.optimizedWastePercentage;
  const cuttingEfficiency = 100 - wastePercentage;
  return {
    materialUtilization: Math.min(100, materialUtilization),
    standardBarUtilization: Math.min(100, standardBarUtilization),
    wastePercentage,
    cuttingEfficiency,
    complianceScore,
  };
}

function calculateHookLength(barSize: RebarSize): number {
  const diaM = REBAR_PROPERTIES[barSize]?.diameterMm / 1000 || 0.012;
  return Math.max(0.075, 10 * diaM);
}

function calculateBendDeduction(barSize: RebarSize, bends: number = 2): number {
  const diaM = REBAR_PROPERTIES[barSize]?.diameterMm / 1000 || 0.012;
  return bends * diaM;
}

function calculateDevelopmentLength(
  factor: number,
  barSize: RebarSize,
): number {
  const diaM = REBAR_PROPERTIES[barSize]?.diameterMm / 1000 || 0.012;
  return (isNaN(factor) ? 40 : factor) * diaM;
}

function calculateLapLength(lapFactor: number, barSize: RebarSize): number {
  const diaM = REBAR_PROPERTIES[barSize]?.diameterMm / 1000 || 0.012;
  return (isNaN(lapFactor) ? 50 : lapFactor) * diaM;
}

function calculateOptimizedBars(
  requiredLength: number,
  standardBarLength: number,
  lapLength: number,
): {
  barsNeeded: number;
  totalLength: number;
} {
  const req = Math.max(0, requiredLength);
  const std = Math.max(0.1, standardBarLength);
  const lap = Math.max(0, lapLength);
  if (req === 0) return { barsNeeded: 0, totalLength: 0 };
  if (req <= std) return { barsNeeded: 1, totalLength: std };
  const effectiveLength = std - lap;
  const barsNeeded = Math.ceil(req / effectiveLength);
  const totalLength = barsNeeded * std;
  return { barsNeeded, totalLength };
}

function calculateBarCountsByRatio(
  element: "beam" | "column" | "strip-footing",
  crossSectionM2: number,
  barSize: RebarSize,
  ratio: number,
  minBars: number,
): {
  barCount: number;
  requiredArea: number;
  providedArea: number;
  actualRatio: number;
} {
  const requiredArea = crossSectionM2 * ratio * 1000000;
  const singleBarArea = REBAR_PROPERTIES[barSize]?.areaMm2 || 113.1;
  const calcCount = Math.ceil(requiredArea / singleBarArea);
  const barCount = Math.max(minBars, calcCount);
  const providedArea = barCount * singleBarArea;
  const actualRatio = providedArea / (crossSectionM2 * 1000000);
  return { barCount, requiredArea, providedArea, actualRatio };
}

function createEmptyResult(
  input: CalcInput,
  rebarPrices: Record<RebarSize, number>,
  bindingWirePrice: number,
  errorMessage?: string,
): CalcResult {
  const errors: string[] = [];
  if (errorMessage) {
    errors.push(errorMessage);
  }

  return {
    id: input.id,
    name: input.name,
    element: input.element,
    category: input.category,
    number: input.number,
    mainBarSize: input.mainBarSize,
    totalBars: 0,
    totalLengthM: 0,
    totalWeightKg: 0,
    pricePerKg: rebarPrices[input.mainBarSize] || 0,
    totalPrice: 0,
    bindingWireWeightKg: 0,
    bindingWirePrice: 0,
    rate: rebarPrices[input.mainBarSize] || 0,
    breakdown: {},
    weightBreakdownKg: {},
    barSchedule: [],
    efficiency: {
      materialUtilization: 0,
      standardBarUtilization: 0,
      wastePercentage: 0,
      cuttingEfficiency: 0,
      complianceScore: 0,
    },
    compliance: {
      isValid: false,
      warnings: [],
      errors,
      score: 0,
    },
    wasteOptimization: {
      actualWastePercentage: 0,
      optimizedWastePercentage: 0,
      cuttingPatterns: [],
      savedMaterialKg: 0,
    },
    reinforcementType: input.reinforcementType || "individual_bars",
    footingType: input.footingType,
  };
}

function createEmptyMeshResult(
  input: CalcInput,
  meshPrices: Record<string, number>,
  errorMessage?: string,
): CalcResult {
  return {
    ...createEmptyResult(
      input,
      {} as Record<RebarSize, number>,
      0,
      errorMessage,
    ),
    reinforcementType: "mesh",
    meshResult: {
      totalSheets: 0,
      totalArea: 0,
      totalWeight: 0,
      lapArea: 0,
      netArea: 0,
      wastePercentage: 0,
      productType: (input.brcProductType || "roll") as "sheet" | "roll",
      rollType: (input.brcRollType || "2.1x48") as "2.1x48" | "2.4x48",
      productArea: 0,
    },
    meshPricePerSqm: meshPrices[input.meshGrade || "A142"] || 0,
    meshTotalPrice: 0,
  };
}

function calculateStripFootingReinforcement(
  input: CalcInput,
  settings: RebarQSSettings,
  cover: number,
): {
  mainBarsLength: number;
  distributionBarsLength: number;
  mainBarsCount: number;
  distributionBarsCount: number;
  requiredSteelAreaMm2: number;
  providedSteelAreaMm2: number;
  reinforcementRatio: number;
} {
  const L = safeParseFloat(input.length, 0);
  const W = safeParseFloat(input.width, 0);
  const D = safeParseFloat(input.depth, 0);
  const count = safeParseInt(input.number, 1);

  const mainSpacing = mmToM(safeParseFloat(input.mainBarSpacing, 150));
  const distSpacing = mmToM(safeParseFloat(input.distributionBarSpacing, 200));

  const devLengthMain = calculateDevelopmentLength(
    settings.developmentLengthFactor,
    input.mainBarSize,
  );
  const devLengthDist = calculateDevelopmentLength(
    settings.developmentLengthFactor,
    input.distributionBarSize || input.mainBarSize,
  );

  // Calculate bar counts - main bars run along length, distribution bars along width
  const mainBarsCount = Math.max(
    settings.minStripFootingBars,
    Math.ceil(W / Math.max(mainSpacing, 0.001)) + 1,
  );
  const distributionBarsCount = Math.max(
    settings.minStripFootingBars,
    Math.ceil(L / Math.max(distSpacing, 0.001)) + 1,
  );

  // Calculate bar lengths with development length
  const mainBarLength = L + 2 * devLengthMain; // Main bars run full length
  const distBarLength = W + 2 * devLengthDist; // Distribution bars run full width

  // Total lengths
  const mainBarsLength = mainBarsCount * mainBarLength * count;
  const distributionBarsLength = distributionBarsCount * distBarLength * count;

  // Steel area calculations
  const crossSectionArea = W * D;
  const mainBarArea = REBAR_PROPERTIES[input.mainBarSize]?.areaMm2 || 113.1;
  const distBarArea =
    REBAR_PROPERTIES[input.distributionBarSize || input.mainBarSize]?.areaMm2 ||
    113.1;

  const providedSteelAreaMm2 =
    mainBarsCount * mainBarArea + distributionBarsCount * distBarArea;
  const requiredSteelAreaMm2 =
    crossSectionArea * 1000000 * settings.stripFootingMainReinforcementRatio;
  const reinforcementRatio =
    providedSteelAreaMm2 / (crossSectionArea * 1000000);

  return {
    mainBarsLength,
    distributionBarsLength,
    mainBarsCount,
    distributionBarsCount,
    requiredSteelAreaMm2,
    providedSteelAreaMm2,
    reinforcementRatio,
  };
}

function calculateMeshReinforcement(
  area: number,
  meshGrade: string,
  productType: "sheet" | "roll" = "sheet",
  productWidth: number = 2.4,
  productLength: number = 4.8,
  rollType?: "2.1x48" | "2.4x48",
  wastagePercent: number = 5,
): MeshReinforcementResult {
  // Get mesh properties for weight calculation
  const meshProps = MESH_PROPERTIES[meshGrade] || MESH_PROPERTIES["A142"];

  // Calculate product dimensions based on type
  let width = productWidth;
  let length = productLength;

  if (productType === "roll") {
    if (rollType === "2.1x48") {
      width = 2.1;
      length = 48;
    } else if (rollType === "2.4x48") {
      width = 2.4;
      length = 48;
    } else {
      // Default to 2.1x48
      width = 2.1;
      length = 48;
    }
  }

  // Calculate product area (single sheet or roll)
  const productArea = width * length;

  // Calculate number of products needed based on total area
  // Using Math.ceil to round up to ensure full coverage
  const totalProducts = Math.ceil(area / productArea);

  // Calculate areas
  const totalArea = totalProducts * productArea;
  const netArea = area;

  // Calculate weight based on net area (actual coverage area)
  const netWeight = netArea * meshProps.weightPerSqm;
  const totalWeight = withWaste(netWeight, wastagePercent);

  // Calculate lap area (overlap wastage)
  const lapArea = totalArea - netArea;

  return {
    totalSheets: totalProducts, // Using name "totalSheets" for compatibility
    totalArea,
    totalWeight: Math.round(totalWeight),
    lapArea,
    netArea,
    wastePercentage: wastagePercent,
    productType,
    rollType: productType === "roll" ? rollType : undefined,
    productArea,
  };
}

function generateMeshBarSchedule(
  meshResult: MeshReinforcementResult,
  meshGrade: string,
): BarScheduleItem[] {
  return [
    {
      barMark: "MESH-01",
      diameter: MESH_PROPERTIES[meshGrade]?.wireDiameter || 6,
      shape: "Sheet",
      cuttingLength: 0,
      numberRequired: meshResult.totalSheets,
      totalLength: 0,
      weight: meshResult.totalWeight,
      bendingInstructions: "BRC Mesh - lay flat with specified lap length",
    },
  ];
}

function calculateMeshRebar(
  input: CalcInput,
  settings: RebarQSSettings,
  {
    meshPrices,
  }: {
    meshPrices: Record<string, number>;
  },
): CalcResult {
  const {
    id,
    name,
    element,
    length,
    width,
    category,
    number,
    meshGrade = "A142",
    meshSheetWidth = "2.4",
    meshSheetLength = "4.8",
    meshLapLength = "0.3",
  } = input;

  const L = safeParseFloat(length, 0);
  const W = safeParseFloat(width, 0);
  const count = safeParseInt(number, 1);
  const sheetWidth = safeParseFloat(meshSheetWidth, 2.4);
  const sheetLength = safeParseFloat(meshSheetLength, 4.8);
  const lapLength = safeParseFloat(meshLapLength, 0.3);

  // Handle area selection mode
  let effectiveL = L;
  let effectiveW = W;
  if (input.areaSelectionMode === "DIRECT_AREA" && input.area) {
    const directArea = safeParseFloat(input.area, 0);
    if (directArea > 0) {
      if (W > 0) {
        effectiveL = directArea / W;
      } else {
        effectiveL = Math.sqrt(directArea);
        effectiveW = effectiveL;
      }
    }
  }

  if (effectiveL <= 0 || effectiveW <= 0) {
    let errorMsg = "Invalid dimensions: ";
    if (input.areaSelectionMode === "DIRECT_AREA") {
      errorMsg += "Area-based mode - ";
      if (input.area && parseFloat(input.area) <= 0) {
        errorMsg += "area must be greater than 0";
      } else if (!input.area) {
        errorMsg += "area is required";
      }
    } else {
      errorMsg += "Length/Width mode - ";
      if (L <= 0) {
        errorMsg += "length must be greater than 0";
      } else if (W <= 0) {
        errorMsg += "width must be greater than 0";
      }
    }
    return createEmptyMeshResult(input, meshPrices, errorMsg);
  }

  // Calculate area
  const area = effectiveL * effectiveW;

  // Determine BRC product type and roll type
  const brcProductType = input.brcProductType || "roll";
  const brcRollType = input.brcRollType || "2.1x48";

  // Calculate mesh reinforcement using area-based calculation
  const meshResult = calculateMeshReinforcement(
    area,
    meshGrade,
    brcProductType as "sheet" | "roll",
    sheetWidth,
    sheetLength,
    brcRollType as "2.1x48" | "2.4x48",
    settings.meshWastagePercent,
  );

  const meshPricePerSqm = meshPrices[meshGrade] || 0;
  const meshTotalPrice = Math.round(meshResult.totalWeight * meshPricePerSqm);

  return {
    id,
    name,
    element,
    mainBarSize: meshGrade,
    totalBars: meshResult.totalSheets,
    totalLengthM: 0,
    totalWeightKg: meshResult.totalWeight,
    pricePerKg: meshPricePerSqm,
    totalPrice: meshTotalPrice,
    bindingWireWeightKg: 0, // No binding wire for mesh
    bindingWirePrice: 0,
    breakdown: {},
    number: input.number,
    rate: meshPricePerSqm,
    category,
    weightBreakdownKg: {},
    barSchedule: generateMeshBarSchedule(meshResult, meshGrade),
    efficiency: {
      materialUtilization: 95, // Mesh typically has high utilization
      standardBarUtilization: 0,
      wastePercentage: settings.meshWastagePercent,
      cuttingEfficiency: 100 - settings.meshWastagePercent,
      complianceScore: 100,
    },
    compliance: {
      isValid: true,
      warnings: [],
      errors: [],
      score: 100,
    },
    wasteOptimization: {
      actualWastePercentage: settings.meshWastagePercent,
      optimizedWastePercentage: settings.meshWastagePercent,
      cuttingPatterns: [],
      savedMaterialKg: 0,
    },
    reinforcementType: "mesh",
    meshResult,
    meshPricePerSqm,
    meshTotalPrice,
    footingType: input.footingType,
    // Area selection fields - persisted from input
    areaSelectionMode: input.areaSelectionMode,
    area: input.area ? safeParseFloat(input.area, 0) : undefined,
  };
}

/**
 * Calculate rebar quantity based on steel intensity (kg/m³)
 * Geometry → Volume → Intensity → Steel Quantity → Cost
 */
function calculateIntensityRebar(
  input: CalcInput,
  settings: RebarQSSettings,
  {
    rebarPrices,
    bindingWirePrice,
  }: {
    rebarPrices: Record<RebarSize, number>;
    bindingWirePrice: number;
  },
): CalcResult {
  const {
    id,
    name,
    element,
    category = "superstructure",
    number = "1",
    steelIntensityKgPerM3,
    concreteVolumeM3,
    steelGrade = "415",
  } = input;

  // Validate intensity mode inputs
  const intensity = steelIntensityKgPerM3
    ? parseFloat(steelIntensityKgPerM3)
    : DEFAULT_STEEL_INTENSITIES[element];
  const volume = concreteVolumeM3 || 0;

  if (volume <= 0 || intensity <= 0) {
    let errorMsg = "Invalid intensity-based calculation: ";
    if (volume <= 0) {
      errorMsg += "concrete volume must be greater than 0";
    } else if (intensity <= 0) {
      errorMsg += "steel intensity must be greater than 0";
    }
    return createEmptyResult(input, rebarPrices, bindingWirePrice, errorMsg);
  }

  // Core calculation: steel_kg = volume_m3 × steel_kg_per_m3
  const netSteelKg = volume * intensity;

  // Apply rebar wastage percentage
  const totalSteelKg = withWaste(netSteelKg, settings.wastagePercent);

  // Use average rebar price for intensity mode (no specific bars)
  // Use D12 as representative bar for pricing
  const representativeSize: RebarSize = "D12";
  const pricePerKg =
    rebarPrices[representativeSize] || standardRebarRate(representativeSize);

  const totalPrice = totalSteelKg * pricePerKg;

  // Binding wire estimate: typically 1-2% of steel weight for ties/connections
  const bindingWireEstimateKg = totalSteelKg * 0.015; // 1.5%
  const bindingWirePriceTotal = bindingWireEstimateKg * bindingWirePrice;

  const count = safeParseInt(number, 1);

  return {
    id,
    name,
    element,
    mainBarSize: representativeSize,
    totalBars: 0, // Not applicable in intensity mode
    totalLengthM: 0, // Not calculated in intensity mode
    totalWeightKg: totalSteelKg * count,
    pricePerKg,
    totalPrice: totalPrice * count + bindingWirePriceTotal * count,
    bindingWireWeightKg: bindingWireEstimateKg * count,
    bindingWirePrice: bindingWirePriceTotal * count,
    breakdown: {
      weightBreakdownKg: {
        mainBars: totalSteelKg * count,
      },
    },
    weightBreakdownKg: {
      mainBars: totalSteelKg * count,
    },
    number,
    rate: pricePerKg,
    category,
    barSchedule: [],
    efficiency: {
      materialUtilization: (netSteelKg / totalSteelKg) * 100,
      standardBarUtilization: 0,
      wastePercentage: settings.wastagePercent,
      cuttingEfficiency: 100 - settings.wastagePercent,
      complianceScore: 0,
    },
    compliance: {
      isValid: true,
      warnings: [],
      errors: [],
      score: 100,
    },
    wasteOptimization: {
      actualWastePercentage: settings.wastagePercent,
      optimizedWastePercentage: settings.wastagePercent,
      cuttingPatterns: [],
      savedMaterialKg: 0,
    },
    reinforcementType: input.reinforcementType || "individual_bars",
    rebarCalculationMode: "NORMAL_REBAR_MODE",
    steelIntensityKgPerM3: intensity,
    concreteVolumeM3: volume,
    steelGrade,
  };
}

export function calculateRebar(
  input: CalcInput,
  settings: RebarQSSettings,
  {
    rebarPrices,
    bindingWirePrice,
    meshPrices,
  }: {
    rebarPrices: Record<RebarSize, number>;
    bindingWirePrice: number;
    meshPrices: Record<string, number>;
  },
): CalcResult {
  // Check if using intensity-based calculation
  if (input.rebarCalculationMode === "NORMAL_REBAR_MODE") {
    return calculateIntensityRebar(input, settings, {
      rebarPrices,
      bindingWirePrice,
    });
  }

  const { reinforcementType = "individual_bars", meshGrade = "A142" } = input;
  let retainingWallReinforcement;

  // If it's mesh reinforcement, calculate mesh instead of individual bars
  if (
    reinforcementType === "mesh" &&
    (input.element === "slab" || input.element === "raft-foundation")
  ) {
    return calculateMeshRebar(input, settings, { meshPrices });
  }

  // Original individual bar calculation code
  const {
    id,
    name,
    element,
    length,
    width,
    depth,
    columnHeight,
    mainBarSpacing = "200",
    distributionBarSpacing = "200",
    stirrupSpacing = "200",
    tieSpacing = "250",
    mainBarsCount,
    distributionBarsCount,
    slabLayers = "1",
    mainBarSize = "D12",
    distributionBarSize = mainBarSize,
    stirrupSize = "D8",
    tieSize = "D8",
    category = "superstructure",
    number = "1",
    footingType,
  } = input;

  const L = safeParseFloat(length, 0);
  const W = safeParseFloat(width, 0);
  const D = safeParseFloat(depth, 0);
  const H = safeParseFloat(columnHeight || length, 0);
  const count = safeParseInt(number, 1);
  const layers = safeParseInt(slabLayers, 1);

  // Handle area selection mode
  let effectiveL = L;
  let effectiveW = W;
  if (input.areaSelectionMode === "DIRECT_AREA" && input.area) {
    const directArea = safeParseFloat(input.area, 0);
    // For direct area, we assume square dimensions for simplicity in calculations
    // If width is also provided, use it; otherwise calculate width from area
    if (directArea > 0) {
      if (W > 0) {
        // If width is provided, calculate length from area
        effectiveL = directArea / W;
      } else {
        // If only area is provided, assume square
        effectiveL = Math.sqrt(directArea);
        effectiveW = effectiveL;
      }
    }
  }

  if (
    effectiveL <= 0 ||
    effectiveW <= 0 ||
    D <= 0 ||
    (element === "column" && H <= 0)
  ) {
    let errorMsg = "Invalid dimensions: ";
    if (input.areaSelectionMode === "DIRECT_AREA") {
      errorMsg += "Area-based mode - ";
      if (input.area && parseFloat(input.area) <= 0) {
        errorMsg += "area must be greater than 0";
      } else if (!input.area) {
        errorMsg += "area is required";
      } else if (D <= 0) {
        errorMsg += "depth must be greater than 0";
      } else if (element === "column" && H <= 0) {
        errorMsg += "height must be greater than 0";
      }
    } else {
      errorMsg += "Length/Width mode - ";
      if (L <= 0) {
        errorMsg += "length must be greater than 0";
      } else if (W <= 0) {
        errorMsg += "width must be greater than 0";
      } else if (D <= 0) {
        errorMsg += "depth must be greater than 0";
      } else if (element === "column" && H <= 0) {
        errorMsg += "height must be greater than 0";
      }
    }
    return createEmptyResult(input, rebarPrices, bindingWirePrice, errorMsg);
  }

  const mainSpacing = mmToM(safeParseFloat(mainBarSpacing, 200));
  const distSpacing = mmToM(safeParseFloat(distributionBarSpacing, 200));
  const stirrupSpacingM = mmToM(safeParseFloat(stirrupSpacing, 200));
  const tieSpacingM = mmToM(safeParseFloat(tieSpacing, 250));

  const devLengthMain = calculateDevelopmentLength(
    settings.developmentLengthFactor,
    mainBarSize,
  );
  const devLengthDist = calculateDevelopmentLength(
    settings.developmentLengthFactor,
    distributionBarSize,
  );
  const hookLengthStirrup = calculateHookLength(stirrupSize);
  const hookLengthTie = calculateHookLength(tieSize);
  const lapLength = calculateLapLength(settings.lapLengthFactor, mainBarSize);

  const cover =
    element === "slab"
      ? settings.slabCover
      : element === "beam"
        ? settings.beamCover
        : element === "column"
          ? settings.columnCover
          : settings.foundationCover;

  let mainBarsLength = 0;
  let distributionBarsLength = 0;
  let stirrupsLength = 0;
  let tiesLength = 0;
  let tankReinforcement: any = null;
  let wallsVerticalWeight = 0;
  let wallsHorizontalWeight = 0;
  let baseMainWeight = 0;
  let baseDistributionWeight = 0;
  let coverMainWeight = 0;
  let coverDistributionWeight = 0;
  let totalBars = 0;
  let mainBarsCountResult = 0;
  let distributionBarsCountResult = 0;
  let stirrupsCount = 0;
  let tiesCount = 0;
  let requiredSteelAreaMm2 = 0;
  let providedSteelAreaMm2 = 0;
  let reinforcementRatio = 0;
  let totalWeightKgRaw = 0;
  let weightBreakdownKg: WeightBreakdownKg = {
    mainBars: 0,
    distributionBars: 0,
    stirrups: 0,
    ties: 0,
  };

  const getWeight = (length: number, size: RebarSize) =>
    length * (REBAR_PROPERTIES[size]?.weightKgPerM || 0.888);

  if (
    (element === "slab" || element === "raft-foundation") &&
    effectiveL > 0 &&
    effectiveW > 0
  ) {
    const mainBarsCountRaw =
      Math.ceil(effectiveL / Math.max(mainSpacing, 0.001)) + 1;
    const distBarsCountRaw =
      Math.ceil(effectiveW / Math.max(distSpacing, 0.001)) + 1;
    mainBarsCountResult = Math.max(settings.minSlabBars, mainBarsCountRaw);
    distributionBarsCountResult = Math.max(
      settings.minSlabBars,
      distBarsCountRaw,
    );
    const mainBarLength = effectiveW + 2 * devLengthMain;
    const distBarLength = effectiveL + 2 * devLengthDist;
    mainBarsLength = mainBarsCountResult * mainBarLength * layers * count;
    distributionBarsLength =
      distributionBarsCountResult * distBarLength * layers * count;
    totalBars =
      (mainBarsCountResult + distributionBarsCountResult) * layers * count;
  }

  if (
    element === "retaining-wall" &&
    effectiveL > 0 &&
    H > 0 &&
    effectiveW > 0
  ) {
    retainingWallReinforcement = calculateRetainingWallReinforcement(
      input,
      settings,
      cover,
    );

    // Use the pre-calculated weight breakdown
    const {
      stemVertical,
      stemHorizontal,
      baseMain,
      baseDistribution,
      heelMain,
      heelDistribution,
      toeMain,
      toeDistribution,
    } = retainingWallReinforcement.weightBreakdown;

    totalWeightKgRaw =
      stemVertical +
      stemHorizontal +
      baseMain +
      baseDistribution +
      heelMain +
      heelDistribution +
      toeMain +
      toeDistribution;

    // Set lengths and counts from the retaining wall reinforcement calculation
    mainBarsLength =
      retainingWallReinforcement.stem.verticalBarsLength +
      retainingWallReinforcement.base.mainBarsLength +
      (retainingWallReinforcement.heel?.mainBarsLength || 0) +
      (retainingWallReinforcement.toe?.mainBarsLength || 0);

    distributionBarsLength =
      retainingWallReinforcement.stem.horizontalBarsLength +
      retainingWallReinforcement.base.distributionBarsLength +
      (retainingWallReinforcement.heel?.distributionBarsLength || 0) +
      (retainingWallReinforcement.toe?.distributionBarsLength || 0);

    mainBarsCountResult =
      retainingWallReinforcement.stem.verticalBarsCount +
      retainingWallReinforcement.base.mainBarsCount +
      (retainingWallReinforcement.heel?.mainBarsCount || 0) +
      (retainingWallReinforcement.toe?.mainBarsCount || 0);

    distributionBarsCountResult =
      retainingWallReinforcement.stem.horizontalBarsCount +
      retainingWallReinforcement.base.distributionBarsCount +
      (retainingWallReinforcement.heel?.distributionBarsCount || 0) +
      (retainingWallReinforcement.toe?.distributionBarsCount || 0);

    totalBars = retainingWallReinforcement.totalBars;

    // Update weight breakdown with correct values
    weightBreakdownKg = {
      mainBars: Math.round(stemVertical + baseMain + heelMain + toeMain),
      distributionBars: Math.round(
        stemHorizontal + baseDistribution + heelDistribution + toeDistribution,
      ),
      stirrups: 0,
      ties: 0,
      // Retaining wall specific weight breakdown
      stemVerticalBars: Math.round(stemVertical),
      stemHorizontalBars: Math.round(stemHorizontal),
      baseMainBars: Math.round(baseMain),
      baseDistributionBars: Math.round(baseDistribution),
      heelMainBars: Math.round(heelMain),
      heelDistributionBars: Math.round(heelDistribution),
      toeMainBars: Math.round(toeMain),
      toeDistributionBars: Math.round(toeDistribution),
    };
  }

  if (element === "tank" && L > 0 && W > 0 && D > 0) {
    const tankReinforcement = calculateTankReinforcement(
      input,
      settings,
      cover,
    );

    // Use the pre-calculated weight breakdown
    const {
      wallsVertical,
      wallsHorizontal,
      baseMain,
      baseDistribution,
      coverMain,
      coverDistribution,
    } = tankReinforcement.weightBreakdown;

    totalWeightKgRaw =
      wallsVertical +
      wallsHorizontal +
      baseMain +
      baseDistribution +
      coverMain +
      coverDistribution;

    // Set lengths and counts from the tank reinforcement calculation
    mainBarsLength =
      tankReinforcement.walls.verticalBarsLength +
      tankReinforcement.base.mainBarsLength +
      (tankReinforcement.cover?.mainBarsLength || 0);

    distributionBarsLength =
      tankReinforcement.walls.horizontalBarsLength +
      tankReinforcement.base.distributionBarsLength +
      (tankReinforcement.cover?.distributionBarsLength || 0);

    mainBarsCountResult =
      tankReinforcement.walls.verticalBarsCount +
      tankReinforcement.base.mainBarsCount +
      (tankReinforcement.cover?.mainBarsCount || 0);

    distributionBarsCountResult =
      tankReinforcement.walls.horizontalBarsCount +
      tankReinforcement.base.distributionBarsCount +
      (tankReinforcement.cover?.distributionBarsCount || 0);

    totalBars = tankReinforcement.totalBars;

    // Update weight breakdown with correct values
    weightBreakdownKg = {
      mainBars: Math.round(wallsVertical + baseMain + coverMain),
      distributionBars: Math.round(
        wallsHorizontal + baseDistribution + coverDistribution,
      ),
      stirrups: 0,
      ties: 0,
      // Tank specific weight breakdown
      wallVerticalBars: Math.round(wallsVertical),
      wallHorizontalBars: Math.round(wallsHorizontal),
      baseMainBars: Math.round(baseMain),
      baseDistributionBars: Math.round(baseDistribution),
      coverMainBars: Math.round(coverMain),
      coverDistributionBars: Math.round(coverDistribution),
    };
  }

  if (element === "beam" && effectiveL > 0 && W > 0 && D > 0) {
    const crossSection = W * D;
    let mainCalc;
    const userMainCount = safeParseInt(mainBarsCount, 0);
    if (userMainCount > 0) {
      mainBarsCountResult = userMainCount;
      const area = mainBarsCountResult * REBAR_PROPERTIES[mainBarSize]?.areaMm2;
      mainCalc = {
        barCount: mainBarsCountResult,
        requiredArea: 0,
        providedArea: area,
        actualRatio: area / (crossSection * 1000000),
      };
    } else {
      mainCalc = calculateBarCountsByRatio(
        "beam",
        crossSection,
        mainBarSize,
        settings.beamMainReinforcementRatio,
        settings.minBeamMainBars,
      );
      mainBarsCountResult = mainCalc.barCount;
    }
    let distCalc;
    const userDistCount = safeParseInt(distributionBarsCount, 0);
    if (userDistCount > 0) {
      distributionBarsCountResult = userDistCount;
      const area =
        distributionBarsCountResult *
        REBAR_PROPERTIES[distributionBarSize]?.areaMm2;
      distCalc = {
        barCount: distributionBarsCountResult,
        requiredArea: 0,
        providedArea: area,
        actualRatio: area / (crossSection * 1000000),
      };
    } else {
      distCalc = calculateBarCountsByRatio(
        "beam",
        crossSection,
        distributionBarSize,
        settings.beamDistributionReinforcementRatio,
        settings.minBeamDistributionBars,
      );
      distributionBarsCountResult = distCalc.barCount;
    }
    requiredSteelAreaMm2 = mainCalc.requiredArea + distCalc.requiredArea;
    providedSteelAreaMm2 = mainCalc.providedArea + distCalc.providedArea;
    reinforcementRatio = providedSteelAreaMm2 / (crossSection * 1000000);
    const clearLength = Math.max(0, effectiveL - 2 * cover);
    const reqMainLength = clearLength + 2 * devLengthMain;
    const reqDistLength = clearLength + 2 * devLengthDist;
    const mainBarOpt = calculateOptimizedBars(
      reqMainLength,
      settings.standardBarLength,
      lapLength,
    );
    const distBarOpt = calculateOptimizedBars(
      reqDistLength,
      settings.standardBarLength,
      lapLength,
    );
    mainBarsLength = mainBarsCountResult * mainBarOpt.totalLength * count;
    distributionBarsLength =
      distributionBarsCountResult * distBarOpt.totalLength * count;
    totalBars +=
      (mainBarsCountResult * mainBarOpt.barsNeeded +
        distributionBarsCountResult * distBarOpt.barsNeeded) *
      count;
    stirrupsCount = Math.max(
      2,
      Math.floor(clearLength / Math.max(stirrupSpacingM, 0.001)) + 1,
    );
    const stirrupWidth = Math.max(0, W - 2 * cover);
    const stirrupHeight = Math.max(0, D - 2 * cover);
    const stirrupPerimeter = 2 * (stirrupWidth + stirrupHeight);
    const stirrupBendDeduction = calculateBendDeduction(stirrupSize, 2);
    const stirrupLength = Math.max(
      0,
      stirrupPerimeter + 2 * hookLengthStirrup - stirrupBendDeduction,
    );
    stirrupsLength = stirrupsCount * stirrupLength * count;
    totalBars += stirrupsCount * count;
  }

  if (element === "column" && H > 0 && W > 0 && D > 0) {
    const crossSection = W * D;
    let mainCalc;
    const userMainCount = safeParseInt(mainBarsCount, 0);
    if (userMainCount > 0) {
      mainBarsCountResult = userMainCount;
      const area = mainBarsCountResult * REBAR_PROPERTIES[mainBarSize]?.areaMm2;
      mainCalc = {
        barCount: mainBarsCountResult,
        requiredArea: 0,
        providedArea: area,
        actualRatio: area / (crossSection * 1000000),
      };
    } else {
      mainCalc = calculateBarCountsByRatio(
        "column",
        crossSection,
        mainBarSize,
        settings.columnReinforcementRatio,
        settings.minColumnBars,
      );
      mainBarsCountResult = mainCalc.barCount;
    }
    requiredSteelAreaMm2 = mainCalc.requiredArea;
    providedSteelAreaMm2 = mainCalc.providedArea;
    reinforcementRatio = mainCalc.actualRatio;
    const clearHeight = Math.max(0, H - 2 * cover);
    const reqBarLength = clearHeight + 2 * devLengthMain;
    const mainBarOpt = calculateOptimizedBars(
      reqBarLength,
      settings.standardBarLength,
      lapLength,
    );
    mainBarsLength = mainBarsCountResult * mainBarOpt.totalLength * count;
    totalBars += mainBarsCountResult * mainBarOpt.barsNeeded * count;
    tiesCount = Math.max(
      2,
      Math.floor(clearHeight / Math.max(tieSpacingM, 0.001)) + 1,
    );
    const tieWidth = Math.max(0, W - 2 * cover);
    const tieDepth = Math.max(0, D - 2 * cover);
    const tiePerimeter = 2 * (tieWidth + tieDepth);
    const tieBendDeduction = calculateBendDeduction(tieSize, 2);
    const tieLength = Math.max(
      0,
      tiePerimeter + 2 * hookLengthTie - tieBendDeduction,
    );
    tiesLength = tiesCount * tieLength * count;
    totalBars += tiesCount * count;
  }

  if (
    element === "strip-footing" &&
    effectiveL > 0 &&
    effectiveW > 0 &&
    D > 0
  ) {
    const stripFootingCalc = calculateStripFootingReinforcement(
      input,
      settings,
      cover,
    );

    mainBarsLength = stripFootingCalc.mainBarsLength;
    distributionBarsLength = stripFootingCalc.distributionBarsLength;
    mainBarsCountResult = stripFootingCalc.mainBarsCount;
    distributionBarsCountResult = stripFootingCalc.distributionBarsCount;
    totalBars = (mainBarsCountResult + distributionBarsCountResult) * count;
    requiredSteelAreaMm2 = stripFootingCalc.requiredSteelAreaMm2;
    providedSteelAreaMm2 = stripFootingCalc.providedSteelAreaMm2;
    reinforcementRatio = stripFootingCalc.reinforcementRatio;
  }

  const mainBarsWeight = getWeight(mainBarsLength, mainBarSize);
  const distributionBarsWeight = getWeight(
    distributionBarsLength,
    distributionBarSize,
  );
  const stirrupsWeight = getWeight(stirrupsLength, stirrupSize);
  const tiesWeight = getWeight(tiesLength, tieSize);

  const requiredLengths: number[] = [];
  if (mainBarsLength > 0)
    requiredLengths.push(mainBarsLength / (mainBarsCountResult || 1));
  if (distributionBarsLength > 0)
    requiredLengths.push(
      distributionBarsLength / (distributionBarsCountResult || 1),
    );
  if (stirrupsLength > 0)
    requiredLengths.push(stirrupsLength / (stirrupsCount || 1));
  if (tiesLength > 0) requiredLengths.push(tiesLength / (tiesCount || 1));

  // Add tank-specific lengths if it's a tank
  if (input.element === "tank") {
    const wallVerticalBarSize = input.wallVerticalBarSize || "D12";
    const wallVerticalLength =
      wallsVerticalWeight /
      (REBAR_PROPERTIES[wallVerticalBarSize]?.weightKgPerM || 1);
    if (wallVerticalLength > 0)
      requiredLengths.push(wallVerticalLength / (mainBarsCountResult || 1));

    const wallHorizontalBarSize = input.wallHorizontalBarSize || "D10";
    const wallHorizontalLength =
      wallsHorizontalWeight /
      (REBAR_PROPERTIES[wallHorizontalBarSize]?.weightKgPerM || 1);
    if (wallHorizontalLength > 0)
      requiredLengths.push(
        wallHorizontalLength / (distributionBarsCountResult || 1),
      );
  }

  const wasteCalculation = calculateActualWaste(
    requiredLengths,
    settings.standardBarLength,
    settings,
  );
  const totalLengthM = Math.round(
    mainBarsLength + distributionBarsLength + stirrupsLength + tiesLength,
  );
  const finalTotalWeightKgRaw =
    input.element === "tank"
      ? totalWeightKgRaw
      : mainBarsWeight + distributionBarsWeight + stirrupsWeight + tiesWeight;

  const totalWeightKg = Math.round(
    withWaste(finalTotalWeightKgRaw, settings.wastagePercent),
  );
  const bindingWireWeightKg = Math.ceil(
    totalWeightKg * (settings.bindingWirePercent / 100),
  );
  const bindingWirePriceTotal = Math.ceil(
    bindingWireWeightKg * bindingWirePrice,
  );
  const pricePerKg = rebarPrices[input.mainBarSize] || standardRebarRate(input.mainBarSize);
  const totalPrice = Math.round(totalWeightKg * pricePerKg);
  // In calculateRebar function, replace the existing generateBarSchedule call with:
  const barSchedule = generateBarSchedule(
    input.element,
    {
      // Existing breakdown fields
      mainBarsLength: Math.round(mainBarsLength),
      distributionBarsLength: Math.round(distributionBarsLength),
      stirrupsLength: Math.round(stirrupsLength),
      tiesLength: Math.round(tiesLength),
      mainBarsCount: mainBarsCountResult,
      distributionBarsCount: distributionBarsCountResult,
      stirrupsCount,
      tiesCount,

      // Tank specific breakdown fields (if element is tank)
      ...(input.element === "tank" && {
        wallVerticalBarsLength: Math.round(
          wallsVerticalWeight /
            (REBAR_PROPERTIES[input.wallVerticalBarSize || "D12"]
              ?.weightKgPerM || 1),
        ),
        wallHorizontalBarsLength: Math.round(
          wallsHorizontalWeight /
            (REBAR_PROPERTIES[input.wallHorizontalBarSize || "D10"]
              ?.weightKgPerM || 1),
        ),
        baseMainBarsLength: Math.round(
          baseMainWeight /
            (REBAR_PROPERTIES[input.baseMainBarSize || "D12"]?.weightKgPerM ||
              1),
        ),
        baseDistributionBarsLength: Math.round(
          baseDistributionWeight /
            (REBAR_PROPERTIES[input.baseDistributionBarSize || "D10"]
              ?.weightKgPerM || 1),
        ),
        coverMainBarsLength:
          coverMainWeight > 0
            ? Math.round(
                coverMainWeight /
                  (REBAR_PROPERTIES[input.coverMainBarSize || "D10"]
                    ?.weightKgPerM || 1),
              )
            : 0,
        coverDistributionBarsLength:
          coverDistributionWeight > 0
            ? Math.round(
                coverDistributionWeight /
                  (REBAR_PROPERTIES[input.coverDistributionBarSize || "D8"]
                    ?.weightKgPerM || 1),
              )
            : 0,
        wallVerticalBarsCount: Math.ceil(
          wallsVerticalWeight /
            (REBAR_PROPERTIES[input.wallVerticalBarSize || "D12"]
              ?.weightKgPerM || 1) /
            (L > 0 ? L : 1),
        ),
        wallHorizontalBarsCount: Math.ceil(
          wallsHorizontalWeight /
            (REBAR_PROPERTIES[input.wallHorizontalBarSize || "D10"]
              ?.weightKgPerM || 1) /
            (W > 0 ? W : 1),
        ),
        baseMainBarsCount: Math.ceil(
          baseMainWeight /
            (REBAR_PROPERTIES[input.baseMainBarSize || "D12"]?.weightKgPerM ||
              1) /
            (L > 0 ? L : 1),
        ),
        baseDistributionBarsCount: Math.ceil(
          baseDistributionWeight /
            (REBAR_PROPERTIES[input.baseDistributionBarSize || "D10"]
              ?.weightKgPerM || 1) /
            (W > 0 ? W : 1),
        ),
        coverMainBarsCount:
          coverMainWeight > 0
            ? Math.ceil(
                coverMainWeight /
                  (REBAR_PROPERTIES[input.coverMainBarSize || "D10"]
                    ?.weightKgPerM || 1) /
                  (L > 0 ? L : 1),
              )
            : 0,
        coverDistributionBarsCount:
          coverDistributionWeight > 0
            ? Math.ceil(
                coverDistributionWeight /
                  (REBAR_PROPERTIES[input.coverDistributionBarSize || "D8"]
                    ?.weightKgPerM || 1) /
                  (W > 0 ? W : 1),
              )
            : 0,
      }),
    },
    {
      // Existing weight breakdown
      mainBars: Math.round(mainBarsWeight),
      distributionBars: Math.round(distributionBarsWeight),
      stirrups: Math.round(stirrupsWeight),
      ties: Math.round(tiesWeight),

      // Tank specific weight breakdown (if element is tank)
      ...(input.element === "tank" && {
        wallVerticalBars: Math.round(wallsVerticalWeight),
        wallHorizontalBars: Math.round(wallsHorizontalWeight),
        baseMainBars: Math.round(baseMainWeight),
        baseDistributionBars: Math.round(baseDistributionWeight),
        coverMainBars: Math.round(coverMainWeight),
        coverDistributionBars: Math.round(coverDistributionWeight),
      }),
    },
    input.mainBarSize,
    input.distributionBarSize || input.mainBarSize,
    input.stirrupSize || "D8",
    input.tieSize || "D8",
    input.footingType,
    input.tankType,
    input,
  );

  const compliance = validateCodeCompliance(
    input,
    settings,
    providedSteelAreaMm2,
    reinforcementRatio,
  );
  const theoreticalWeightKg = totalWeightKgRaw;
  const efficiency = calculateEfficiencyMetrics(
    totalWeightKg,
    theoreticalWeightKg,
    {
      patterns: wasteCalculation.patterns,
      optimizedWastePercentage: wasteCalculation.optimizedWastePercentage,
    },
    compliance.score,
  );
  const savedMaterialKg = Math.round(
    ((wasteCalculation.optimizedWastePercentage - settings.wastagePercent) /
      100) *
      totalWeightKgRaw,
  );

  return {
    id: input.id,
    name: input.name,
    element: input.element,
    category: input.category,
    number: input.number,
    mainBarSize: input.mainBarSize,
    totalBars: Math.max(0, totalBars),
    totalLengthM: Math.max(0, totalLengthM),
    totalWeightKg: Math.max(0, totalWeightKg),
    pricePerKg,
    totalPrice: Math.max(0, totalPrice),
    bindingWireWeightKg: Math.max(0, bindingWireWeightKg),
    bindingWirePrice: Math.max(0, bindingWirePriceTotal),
    rate: pricePerKg,
    breakdown: {
      mainBarsLength: Math.round(mainBarsLength),
      distributionBarsLength: Math.round(distributionBarsLength),
      stirrupsLength: Math.round(stirrupsLength),
      tiesLength: Math.round(tiesLength),
      mainBarsCount: mainBarsCountResult,
      distributionBarsCount: distributionBarsCountResult,
      stirrupsCount,
      stemVerticalBarsLength: Math.round(
        retainingWallReinforcement?.stem.verticalBarsLength,
      ),
      stemHorizontalBarsLength: Math.round(
        retainingWallReinforcement?.stem.horizontalBarsLength,
      ),
      baseMainBarsLength: Math.round(
        retainingWallReinforcement?.base.mainBarsLength,
      ),
      baseDistributionBarsLength: Math.round(
        retainingWallReinforcement?.base.distributionBarsLength,
      ),
      heelMainBarsLength: Math.round(
        retainingWallReinforcement?.heel?.mainBarsLength || 0,
      ),
      heelDistributionBarsLength: Math.round(
        retainingWallReinforcement?.heel?.distributionBarsLength || 0,
      ),
      toeMainBarsLength: Math.round(
        retainingWallReinforcement?.toe?.mainBarsLength || 0,
      ),
      toeDistributionBarsLength: Math.round(
        retainingWallReinforcement?.toe?.distributionBarsLength || 0,
      ),
      stemVerticalBarsCount: retainingWallReinforcement?.stem.verticalBarsCount,
      stemHorizontalBarsCount:
        retainingWallReinforcement?.stem.horizontalBarsCount,
      baseMainBarsCount: retainingWallReinforcement?.base.mainBarsCount,
      baseDistributionBarsCount:
        retainingWallReinforcement?.base.distributionBarsCount,
      heelMainBarsCount: retainingWallReinforcement?.heel?.mainBarsCount || 0,
      heelDistributionBarsCount:
        retainingWallReinforcement?.heel?.distributionBarsCount || 0,
      toeMainBarsCount: retainingWallReinforcement?.toe?.mainBarsCount || 0,
      toeDistributionBarsCount:
        retainingWallReinforcement?.toe?.distributionBarsCount || 0,
      tiesCount,
      ...(input.element === "tank" && {
        wallVerticalBarsLength: Math.round(
          wallsVerticalWeight /
            (REBAR_PROPERTIES[input.wallVerticalBarSize || "D12"]
              ?.weightKgPerM || 1),
        ),
        wallHorizontalBarsLength: Math.round(
          wallsHorizontalWeight /
            (REBAR_PROPERTIES[input.wallHorizontalBarSize || "D10"]
              ?.weightKgPerM || 1),
        ),
        baseMainBarsLength: Math.round(
          baseMainWeight /
            (REBAR_PROPERTIES[input.baseMainBarSize || "D12"]?.weightKgPerM ||
              1),
        ),
        baseDistributionBarsLength: Math.round(
          baseDistributionWeight /
            (REBAR_PROPERTIES[input.baseDistributionBarSize || "D10"]
              ?.weightKgPerM || 1),
        ),
        coverMainBarsLength: Math.round(
          coverMainWeight /
            (REBAR_PROPERTIES[input.coverMainBarSize || "D10"]?.weightKgPerM ||
              1),
        ),
        coverDistributionBarsLength: Math.round(
          coverDistributionWeight /
            (REBAR_PROPERTIES[input.coverDistributionBarSize || "D8"]
              ?.weightKgPerM || 1),
        ),
      }),
      weightBreakdownKg,
    },
    weightBreakdownKg: {
      mainBars: Math.round(mainBarsWeight),
      distributionBars: Math.round(distributionBarsWeight),
      stirrups: Math.round(stirrupsWeight),
      ties: Math.round(tiesWeight),
      wallVerticalBars: Math.ceil(weightBreakdownKg.wallVerticalBars),
      wallHorizontalBars: Math.ceil(weightBreakdownKg.wallHorizontalBars),
      baseMainBars: Math.ceil(weightBreakdownKg.baseMainBars),
      baseDistributionBars: Math.ceil(weightBreakdownKg.baseDistributionBars),
      coverMainBars: Math.ceil(weightBreakdownKg.coverMainBars),
      coverDistributionBars: Math.ceil(weightBreakdownKg.coverDistributionBars),
    },
    requiredSteelAreaMm2:
      input.element === "beam" ||
      input.element === "column" ||
      input.element === "strip-footing"
        ? requiredSteelAreaMm2
        : undefined,
    providedSteelAreaMm2:
      input.element === "beam" ||
      input.element === "column" ||
      input.element === "strip-footing"
        ? providedSteelAreaMm2
        : undefined,
    reinforcementRatio:
      input.element === "beam" ||
      input.element === "column" ||
      input.element === "strip-footing"
        ? reinforcementRatio
        : undefined,
    barSchedule,
    efficiency,
    compliance,
    wasteOptimization: {
      actualWastePercentage: wasteCalculation.actualWastePercentage,
      optimizedWastePercentage: wasteCalculation.optimizedWastePercentage,
      cuttingPatterns: wasteCalculation.patterns,
      savedMaterialKg: Math.max(0, savedMaterialKg),
    },
    reinforcementType: "individual_bars",
    footingType: input.footingType,
    // Area selection fields - persisted from input
    areaSelectionMode: input.areaSelectionMode,
    area: input.area ? safeParseFloat(input.area, 0) : undefined,
  };
}

export const defaultRebarQSSettings: RebarQSSettings = {
  wastagePercent: 5,
  bindingWirePercent: 0.8,
  standardBarLength: 12,
  lapLengthFactor: 50,
  developmentLengthFactor: 40,
  slabCover: 0.02,
  beamCover: 0.025,
  columnCover: 0.025,
  foundationCover: 0.04,
  beamMainReinforcementRatio: 0.01,
  beamDistributionReinforcementRatio: 0.005,
  columnReinforcementRatio: 0.02,
  stripFootingMainReinforcementRatio: 0.0015,
  stripFootingDistributionReinforcementRatio: 0.0012,
  minSlabBars: 1,
  minBeamMainBars: 2,
  minBeamDistributionBars: 2,
  minColumnBars: 4,
  minStripFootingBars: 4,
  tankWallReinforcementRatio: 0.0025,
  tankBaseReinforcementRatio: 0.0018,
  tankCoverReinforcementRatio: 0.0012,
  minTankWallBars: 4,
  minTankBaseBars: 4,
  minTankCoverBars: 4,
  retainingWallStemReinforcementRatio: 0.0025,
  retainingWallBaseReinforcementRatio: 0.0018,
  retainingWallHeelReinforcementRatio: 0.002,
  retainingWallToeReinforcementRatio: 0.002,
  minRetainingWallStemBars: 4,
  minRetainingWallBaseBars: 4,
  minRetainingWallHeelBars: 4,
  minRetainingWallToeBars: 4,
  complianceLimits: {
    minRetainingWallStemReinforcement: 0.002,
    maxRetainingWallStemReinforcement: 0.04,
    minRetainingWallBaseReinforcement: 0.0015,
    maxRetainingWallBaseReinforcement: 0.04,
    minRetainingWallHeelReinforcement: 0.0018,
    maxRetainingWallHeelReinforcement: 0.04,
    minRetainingWallToeReinforcement: 0.0018,
    maxRetainingWallToeReinforcement: 0.04,
    minSlabReinforcement: 0.0024,
    maxSlabReinforcement: 0.04,
    minBeamReinforcement: 0.0013,
    maxBeamReinforcement: 0.04,
    minColumnReinforcement: 0.008,
    maxColumnReinforcement: 0.06,
    minStripFootingReinforcement: 0.0012,
    maxStripFootingReinforcement: 0.04,
    minBarSpacing: 25,
    maxBarSpacing: 300,
    minSlabCover: 20,
    minBeamCover: 25,
    minColumnCover: 25,
    minFoundationCover: 40,
    maxCrackControlSpacing: 300,
    minTankWallReinforcement: 0.002,
    maxTankWallReinforcement: 0.04,
    minTankBaseReinforcement: 0.0015,
    maxTankBaseReinforcement: 0.04,
    minTankCoverReinforcement: 0.001,
    maxTankCoverReinforcement: 0.04,
    minTankCover: 20,
  },
  optimizeCutting: true,
  allowMultipleStandardLengths: true,
  // Mesh settings
  meshWastagePercent: 10,
  standardMeshLap: 0.3,
};

export const useRebarPrices = (region: string) => {
  const { user, profile } = useAuth() ?? {};
  const { multipliers } = useMaterialPrices() ?? { multipliers: [] };
  const [priceMap, setPriceMap] = useState<PriceMap>({} as PriceMap);
  const [bindingWirePrice, setBindingWirePrice] = useState<number>(0);
  const [meshPrices, setMeshPrices] = useState<Record<string, number>>({});
  const [materials, setMaterials] = useState<Material[]>([]);

  const fetchMaterials = useCallback(async () => {
    if (!profile?.id) return;
    const { data: baseMaterials, error: baseError } = await supabase
      .from("material_base_prices")
      .select("*");
    const { data: overrides, error: overrideError } = await supabase
      .from("user_material_prices")
      .select("material_id, region, price")
      .eq("user_id", profile.id);
    if (baseError) console.error("Base materials error:", baseError);
    if (overrideError) console.error("Overrides error:", overrideError);
    const merged =
      baseMaterials?.map((material) => {
        const userRegion = profile?.location || "Nairobi";
        const userRate = overrides?.find(
          (o) => o.material_id === material.id && o.region === userRegion,
        );
        const multiplier =
          multipliers.find((r) => r.region === userRegion)?.multiplier || 1;
        const materialP = (material.price || 0) * multiplier;
        const price = userRate ? userRate.price : (materialP ?? 0);
        return {
          ...material,
          region: userRegion,
          price,
          source: userRate ? "user" : material.price != null ? "base" : "none",
        };
      }) || [];
    setMaterials(merged);
  }, [profile, multipliers]);

  useEffect(() => {
    if (user && profile !== null) {
      fetchMaterials();
    }
  }, [user, profile, fetchMaterials]);

  useEffect(() => {
    if (!profile?.id) return;
    const fetchAndProcessPrices = async () => {
      try {
        let prices: PriceMap = {} as PriceMap;
        let meshPriceMap: Record<string, number> = {};

        setBindingWirePrice(
          materials.find((m) => m.name?.toLowerCase() === "binding wire")
            ?.price || STANDARD_BINDING_WIRE_PER_KG,
        );

        // Fetch mesh prices
        const { data: meshBase } = await supabase
          .from("material_base_prices")
          .select("type")
          .eq("name", "BRC Mesh")
          .single();

        if (meshBase?.type && Array.isArray(meshBase.type)) {
          (meshBase.type as any[]).forEach((item: any) => {
            if (item.grade && MESH_PROPERTIES[item.grade]) {
              meshPriceMap[item.grade] = item.price_kes_per_sqm || 0;
            }
          });
        }

        const { data: base } = await supabase
          .from("material_base_prices")
          .select("type")
          .eq("name", "Rebar")
          .single();

        if (base?.type && Array.isArray(base.type)) {
          (base.type as any[]).forEach((item: any) => {
            if (item.size && REBAR_PROPERTIES[item.size as RebarSize]) {
              prices[item.size as RebarSize] = item.price_kes_per_kg || 0;
            }
          });
        }

        if (user) {
          const { data: userOverride } = await supabase
            .from("user_material_prices")
            .select("type")
            .eq("user_id", user.id)
            .eq("region", region)
            .maybeSingle();

          if (userOverride?.type && Array.isArray(userOverride.type)) {
            (userOverride.type as any[]).forEach((item: any) => {
              if (item.size && REBAR_PROPERTIES[item.size as RebarSize]) {
                prices[item.size as RebarSize] = item.price_kes_per_kg || 0;
              }
              if (item.grade && MESH_PROPERTIES[item.grade]) {
                meshPriceMap[item.grade] = item.price_kes_per_sqm || 0;
              }
            });
          }
        }

        // Kenya standard fallbacks for sizes/grades missing from the book.
        (Object.keys(REBAR_PROPERTIES) as RebarSize[]).forEach((size) => {
          if (!(prices[size] > 0)) prices[size] = standardRebarRate(size);
        });
        Object.keys(MESH_PROPERTIES).forEach((grade) => {
          if (!(meshPriceMap[grade] > 0))
            meshPriceMap[grade] = standardMeshRate(grade);
        });

        const { data: regionMult } = await supabase
          .from("regional_multipliers")
          .select("multiplier")
          .eq("region", region)
          .maybeSingle();

        if (regionMult?.multiplier) {
          Object.keys(prices).forEach((key) => {
            prices[key as RebarSize] =
              prices[key as RebarSize] * regionMult.multiplier;
          });
          Object.keys(meshPriceMap).forEach((key) => {
            meshPriceMap[key] = meshPriceMap[key] * regionMult.multiplier;
          });
        }

        setPriceMap(prices);
        setMeshPrices(meshPriceMap);
      } catch (err) {
        console.error("Error fetching rebar prices:", err);
      }
    };
    fetchAndProcessPrices();
  }, [user, profile, multipliers, materials, region]);

  return { rebarPrices: priceMap, bindingWirePrice, meshPrices };
};

export function useRebarCalculator(
  rows: CalcInput[],
  settings: RebarQSSettings,
  region: string,
) {
  const [results, setResults] = useState<CalcResult[]>([]);
  const [totals, setTotals] = useState<any>({});
  const prices = useRebarPrices(region);

  useEffect(() => {
    const calculatedResults = rows.map((row) =>
      calculateRebar(row, settings, prices),
    );
    setResults(calculatedResults);
  }, [rows, settings, prices]);

  useEffect(() => {
    const newTotals = results.reduce(
      (acc, r) => {
        if (r.reinforcementType === "mesh") {
          // Mesh totals
          acc.totalWeightKg += r.totalWeightKg;
          acc.totalPrice += r.meshTotalPrice || 0;
          acc.totalSheets += r.totalBars;
          acc.meshArea += r.meshResult?.netArea || 0;
        } else {
          // Individual bar totals
          acc.totalWeightKg += r.totalWeightKg;
          acc.totalLengthM += r.totalLengthM;
          acc.totalBars += r.totalBars;
          acc.totalPrice += r.totalPrice;
          acc.bindingWireWeightKg += r.bindingWireWeightKg;
          acc.bindingWirePrice += r.bindingWirePrice;

          // Breakdown calculations
          acc.breakdown.mainBarsLength += r.breakdown.mainBarsLength || 0;
          acc.breakdown.distributionBarsLength +=
            r.breakdown.distributionBarsLength || 0;
          acc.breakdown.stirrupsLength += r.breakdown.stirrupsLength || 0;
          acc.breakdown.tiesLength += r.breakdown.tiesLength || 0;

          acc.weightBreakdown.mainBars += r.weightBreakdownKg.mainBars || 0;
          acc.weightBreakdown.distributionBars +=
            r.weightBreakdownKg.distributionBars || 0;
          acc.weightBreakdown.stirrups += r.weightBreakdownKg.stirrups || 0;
          acc.weightBreakdown.ties += r.weightBreakdownKg.ties || 0;
        }
        return acc;
      },
      {
        totalWeightKg: 0,
        totalLengthM: 0,
        totalBars: 0,
        totalSheets: 0,
        totalPrice: 0,
        bindingWireWeightKg: 0,
        bindingWirePrice: 0,
        meshArea: 0,
        breakdown: {
          mainBarsLength: 0,
          distributionBarsLength: 0,
          stirrupsLength: 0,
          tiesLength: 0,
        },
        weightBreakdown: {
          mainBars: 0,
          distributionBars: 0,
          stirrups: 0,
          ties: 0,
        },
      },
    );
    setTotals(newTotals);
  }, [results, prices]);

  return { results, totals };
}

export function useRebarCalculatorRow(
  input: CalcInput,
  settings: RebarQSSettings,
  region: string,
) {
  const prices = useRebarPrices(region);
  return useMemo(
    () => calculateRebar(input, settings, prices),
    [input, settings, prices],
  );
}

export type RebarRow = CalcInput & {
  id: string;
};

export interface RebarProjectSnapshot {
  version: 1;
  createdAt: string;
  rows: RebarRow[];
  settings: RebarQSSettings;
}

export function createRebarSnapshot(
  rows: RebarRow[],
  settings: RebarQSSettings,
): RebarProjectSnapshot {
  return {
    version: 1,
    createdAt: new Date().toISOString(),
    rows,
    settings,
  };
}

export function parseRebarSnapshot(json: string): {
  rows: RebarRow[];
  settings: RebarQSSettings;
} {
  const parsed = JSON.parse(json) as RebarProjectSnapshot;
  if (!parsed || parsed.version !== 1 || !Array.isArray(parsed.rows)) {
    throw new Error("Invalid rebar snapshot");
  }
  return {
    rows: parsed.rows,
    settings: parsed.settings || defaultRebarQSSettings,
  };
}

export {
  REBAR_PROPERTIES as rebarProperties,
  MESH_PROPERTIES as meshProperties,
  calculateDevelopmentLength,
  calculateLapLength,
  calculateHookLength,
  calculateBendDeduction,
  calculateOptimizedBars,
};
