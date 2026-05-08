// © 2025 Jeff. All rights reserved.
// Unauthorized copying, distribution, or modification of this file is strictly prohibited.

import { Category } from "@/hooks/useConcreteCalculator";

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
export type RetainingWallType = "cantilever" | "gravity" | "counterfort";
export type WallSection = "stem" | "base" | "heel" | "toe";
export type RebarCalculationMode =
  | "DETAILED_REBAR_MODE"
  | "NORMAL_REBAR_MODE"
  | "BBS_MODE";
export type SteelGrade = "415" | "500" | "550" | "600";
export type AreaSelectionMode = "LENGTH_WIDTH" | "DIRECT_AREA";
export type PriceMap = Record<RebarSize, number>;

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

export interface BBSRow {
  id: string;
  bar_type: RebarSize;
  bar_length: string | number;
  quantity: string | number;
  weight_per_meter?: number;
  total_weight?: number;
  description?: string;
}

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
  productType: "sheet" | "roll";
  rollType?: "2.1x48" | "2.4x48";
  productArea?: number;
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
  estimatedSteelKg?: number;
  tieSpacing?: string;
  category: Category;
  number: string;
  reinforcementType: ReinforcementType;
  meshGrade?: string;
  meshSheetWidth?: string;
  meshSheetLength?: string;
  meshLapLength?: string;
  brcProductType?: "sheet" | "roll";
  brcRollType?: "2.1x48" | "2.4x48";
  footingType?: FootingType;
  longitudinalBars?: string;
  transverseBars?: string;
  topReinforcement?: string;
  bottomReinforcement?: string;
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
  retainingWallType?: RetainingWallType;
  heelLength?: string;
  toeLength?: string;
  stemVerticalBarSize?: RebarSize;
  stemHorizontalBarSize?: RebarSize;
  stemVerticalSpacing?: string;
  stemHorizontalSpacing?: string;
  rebarCalculationMode?: RebarCalculationMode;
  steelIntensityKgPerM3?: string;
  concreteVolumeM3?: number;
  steelGrade?: SteelGrade;
  areaSelectionMode?: AreaSelectionMode;
  area?: string;
}

export interface CalcBreakdown {
  mainBarsLength?: number;
  distributionBarsLength?: number;
  stirrupsLength?: number;
  tiesLength?: number;
  mainBarsCount?: number;
  distributionBarsCount?: number;
  stirrupsCount?: number;
  tiesCount?: number;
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
  mainBars?: number;
  distributionBars?: number;
  stirrups?: number;
  ties?: number;
  wallVerticalBars?: number;
  wallHorizontalBars?: number;
  baseMainBars?: number;
  baseDistributionBars?: number;
  coverMainBars?: number;
  coverDistributionBars?: number;
  stemVerticalBars?: number;
  stemHorizontalBars?: number;
  heelMainBars?: number;
  heelDistributionBars?: number;
  toeMainBars?: number;
  toeDistributionBars?: number;
}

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
  reinforcementType: ReinforcementType;
  meshResult?: MeshReinforcementResult;
  meshPricePerSqm?: number;
  meshTotalPrice?: number;
  footingType?: FootingType;
  rebarCalculationMode?: RebarCalculationMode;
  steelIntensityKgPerM3?: number;
  concreteVolumeM3?: number;
  steelGrade?: SteelGrade;
  areaSelectionMode?: AreaSelectionMode;
  area?: number;
}

// Constants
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

export const DEFAULT_STEEL_INTENSITIES: Record<ElementTypes, number> = {
  "strip-footing": 80,
  slab: 80,
  beam: 120,
  column: 150,
  "raft-foundation": 90,
  "retaining-wall": 110,
  tank: 100,
};

export const INTENSITY_BOUNDS = {
  min: 40,
  max: 200,
};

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

export const BRC_ROLLS = [
  { width: 2.1, length: 48, name: "2.1m × 48m" },
  { width: 2.4, length: 48, name: "2.4m × 48m" },
];
