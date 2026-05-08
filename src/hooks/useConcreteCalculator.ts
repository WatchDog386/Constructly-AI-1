// © 2025 Jeff. All rights reserved.
// Unauthorized copying, distribution, or modification of this file is strictly prohibited.

import { useCallback, useEffect, useState } from "react";
import { apiService } from "@/services/api/api";
import { RebarSize } from "@/types/rebar";
import { MasonryQSSettings } from "./useMasonryCalculatorNew";

export type Category = "substructure" | "superstructure";
export type ElementType =
  | "slab"
  | "beam"
  | "column"
  | "septic-tank"
  | "underground-tank"
  | "staircase"
  | "strip-footing"
  | "raft-foundation"
  | "pile-cap"
  | "water-tank"
  | "ramp"
  | "retaining-wall"
  | "culvert"
  | "swimming-pool"
  | "paving"
  | "kerb"
  | "drainage-channel"
  | "manhole"
  | "inspection-chamber"
  | "soak-pit"
  | "soakaway";

export interface FoundationStep {
  id: string;
  length: string;
  width: string;
  depth: string;
  offset: string;
}

export interface ConnectionDetails {
  lapLength?: number;
  developmentLength?: number;
  hookType?: "standard" | "seismic" | "special";
  spliceType?: "lap" | "mechanical" | "welded";
}

export interface WaterproofingDetails {
  includesDPC: boolean;
  dpcWidth?: string;
  dpcMaterial?: string;
  dpcSize?: string; // New: selected size from DPC options
  includesPolythene: boolean;
  polytheneGauge?: string;
  includesWaterproofing: boolean;
  waterproofingType?: "bituminous" | "crystalline" | "membrane";
}

export interface DPCPricing {
  type: string; // e.g., "Polyethylene", "Bituminous Felt", "PVC DPC Roll"
  sizes_m: string[]; // e.g., ["0.15 × 30", "0.20 × 30"]
  price_kes: Record<string, number>; // e.g., { "0.15 × 30 m": 1800 }
  thickness_mm: number[]; // e.g., [250, 500, 1000]
}

export interface SepticTankDetails {
  capacity: string;
  numberOfChambers: number;
  wallThickness: string;
  baseThickness: string;
  coverType: "slab" | "precast" | "none";
  depth: string;
  includesBaffles: boolean;
  includesManhole: boolean;
  manholeSize?: string;
}

export interface UndergroundTankDetails {
  capacity: string;
  wallThickness: string;
  baseThickness: string;
  coverType: "slab" | "precast" | "none";
  includesManhole: boolean;
  manholeSize?: string;
  waterProofingRequired: boolean;
}

export interface SoakPitDetails {
  diameter: string;
  depth: string;
  wallThickness: string;
  baseThickness: string;
  liningType: "brick" | "concrete" | "precast";
  includesGravel: boolean;
  gravelDepth?: string;
  includesGeotextile: boolean;
}

export interface SoakawayDetails {
  length: string;
  width: string;
  depth: string;
  wallThickness: string;
  baseThickness: string;
  includesGravel: boolean;
  gravelDepth?: string;
  includesPerforatedPipes: boolean;
}

export interface ConcreteRow {
  id: string;
  name: string;
  element: ElementType;
  length: string;
  width: string;
  height: string;
  mix: string;
  formwork?: string;
  category: Category;
  number: string;
  hasConcreteBed?: boolean;
  bedDepth?: string;
  hasAggregateBed?: boolean;
  aggregateDepth?: string;
  hasBlinding?: boolean;
  blindingDepth?: string;
  blindingRatio?: string;
  blindingMix?: string;
  hasMaramBlinding?: boolean;
  maramBlindingDepth?: string;
  hasAntiTermiteTreatment?: boolean;
  hasCompaction?: boolean;
  compactionArea?: string;
  hasReturnFill?: boolean;
  returnFillDepth?: string;
  hasBackFill?: boolean;
  backFillDepth?: string;

  foundationType?: string;
  clientProvidesWater?: boolean;
  cementWaterRatio?: string;

  isSteppedFoundation?: boolean;
  foundationSteps?: FoundationStep[];
  totalFoundationDepth?: string;

  waterproofing?: WaterproofingDetails;

  reinforcement?: {
    mainBarSize?: RebarSize;
    mainBarSpacing?: string;
    distributionBarSize?: RebarSize;
    distributionBarSpacing?: string;
    connectionDetails?: ConnectionDetails;
  };

  staircaseDetails?: {
    riserHeight?: number;
    treadWidth?: number;
    numberOfSteps?: number;
  };

  tankDetails?: {
    capacity?: string;
    wallThickness?: string;
    coverType?: string;
  };

  septicTankDetails?: SepticTankDetails;
  undergroundTankDetails?: UndergroundTankDetails;
  soakPitDetails?: SoakPitDetails;
  soakawayDetails?: SoakawayDetails;

  slabArea?: string;
  verandahArea?: string;
  corridorLobbyArea?: string;

  // Area selection fields - choose between direct area input or length x width
  areaSelectionMode?: "LENGTH_WIDTH" | "DIRECT_AREA"; // "LENGTH_WIDTH" or "DIRECT_AREA"
  area?: string; // Direct area input (m²) when using DIRECT_AREA mode

  // Wall type for strip footings (external or internal)
  wallType?: "external" | "internal"; // External or internal wall - for strip footings
}

export interface ConcreteResult {
  id: string;
  name: string;
  element: ElementType;
  volumeM3: number;
  cementBags: number;
  sandM3: number;
  stoneM3: number;
  number: string;
  totalVolume: number;
  formworkM2: number;
  bedVolume?: number;
  bedArea?: number;
  aggregateVolume?: number;
  aggregateArea?: number;

  waterRequired?: number;
  waterCost?: number;
  cementWaterRatio?: number;
  netCementBags: number;
  netSandM3: number;
  netStoneM3: number;
  netWaterRequiredL: number;

  blocksCost?: number;
  grossCementBags: number;
  grossSandM3: number;
  grossStoneM3: number;
  grossWaterRequiredL: number;
  waterMixingL: number;
  waterCuringL: number;
  waterOtherL: number;
  waterAggregateAdjustmentL: number;
  materialCost: number;
  totalConcreteCost: number;
  unitRate: number;

  steppedFoundationVolume?: number;
  dpcArea?: number;
  dpcCost?: number;
  polytheneArea?: number;
  polytheneCost?: number;
  waterproofingArea?: number;
  waterproofingCost?: number;
  connectionDetails?: ConnectionDetails;
  gravelVolume?: number;
  gravelCost?: number;
  blindingVolume?: number;
  blindingCost?: number;
  maramBlindingVolume?: number;
  maramBlindingCost?: number;
  compactionArea?: number;
  compactionCost?: number;
  antiTermiteTreatmentArea?: number;
  antiTermiteTreatmentCost?: number;
  returnFillVolume?: number;
  returnFillCost?: number;
  backFillVolume?: number;
  backFillCost?: number;

  // Area selection fields - persisted from input
  areaSelectionMode?: "LENGTH_WIDTH" | "DIRECT_AREA"; // "LENGTH_WIDTH" or "DIRECT_AREA"
  area?: number; // Direct area (m²) when using DIRECT_AREA mode
}

const CEMENT_DENSITY = 1440;
const SAND_DENSITY = 1600;
const STONE_DENSITY = 1500;
const CEMENT_BAG_KG = 50;
const CEMENT_BAG_VOLUME_M3 = 0.035;
const METERS_TO_FEET = 3.28084;
const STANDARD_MIXES: {
  [key: string]: {
    cement: number;
    sand: number;
    stone: number;
  };
} = {
  "1:2:4": { cement: 1, sand: 2, stone: 4 },
  "1:1.5:3": { cement: 1, sand: 1.5, stone: 3 },
  "1:3:6": { cement: 1, sand: 3, stone: 6 },
  "1:4:8": { cement: 1, sand: 4, stone: 8 },
};

const MORTAR_DRY_VOLUME_FACTOR = 1.3;
const STANDARD_BLOCK_SIZE = { length: 0.4, height: 0.2, thickness: 0.2 };
const BRICK_SIZE = { length: 0.225, height: 0.075, thickness: 0.1125 };

function parseMortarRatio(ratio: string): {
  sand: number;
  cement: number;
} {
  if (!ratio) return { cement: 1, sand: 4 };
  const parts = ratio.split(":").map((part) => parseFloat(part.trim()));
  if (parts.length !== 2 || parts.some(isNaN) || parts.some((p) => p <= 0)) {
    return { cement: 1, sand: 4 };
  }
  return { cement: parts[0], sand: parts[1] };
}

export function parseMix(mix?: string): {
  cement: number;
  sand: number;
  stone: number;
} {
  if (!mix) return STANDARD_MIXES["1:2:4"];
  return STANDARD_MIXES[mix] || STANDARD_MIXES["1:2:4"];
}

export function parseCementWaterRatio(ratio: string): number {
  const parsed = parseFloat(ratio);
  return isNaN(parsed) || parsed <= 0 ? 0.5 : parsed;
}

export function calculateConcreteMaterials(
  volumeM3: number,
  mix: string,
  settings: MasonryQSSettings,
): {
  cementBags: number;
  sandM3: number;
  stoneM3: number;
  cementMass: number;
  sandMass: number;
  stoneMass: number;
} {
  const mixRatio = parseMix(mix);
  const totalParts = mixRatio.cement + mixRatio.sand + mixRatio.stone;
  const cementVolumeM3 = (mixRatio.cement / totalParts) * volumeM3;
  const sandVolumeM3 = (mixRatio.sand / totalParts) * volumeM3;
  const stoneVolumeM3 = (mixRatio.stone / totalParts) * volumeM3;
  const cementBags = cementVolumeM3 / CEMENT_BAG_VOLUME_M3;
  const sandM3 = sandVolumeM3;
  const stoneM3 = stoneVolumeM3;
  const cementMass = cementVolumeM3 * CEMENT_DENSITY;
  const sandMass = sandVolumeM3 * SAND_DENSITY;
  const stoneMass = stoneVolumeM3 * STONE_DENSITY;
  return {
    cementBags,
    sandM3,
    stoneM3,
    cementMass,
    sandMass,
    stoneMass,
  };
}

function calculateSurfaceArea(
  element: ElementType,
  len: number,
  wid: number,
  hei: number,
  num: number,
  staircaseDetails?,
): number {
  switch (element) {
    case "slab":
    case "raft-foundation":
    case "paving":
      return len * wid * num;
    case "beam":
      return (2 * (len * hei) + len * wid) * num;
    case "column":
      return 2 * (len + wid) * hei * num;
    case "strip-footing":
    case "pile-cap":
      return len * wid * num;
    case "septic-tank":
    case "underground-tank":
    case "water-tank":
    case "swimming-pool":
      return 2 * (len + wid) * hei * num + len * wid * num;
    case "staircase":
      const treadWidth = staircaseDetails?.treadWidth || 0.3;
      const riserHeight = staircaseDetails?.riserHeight || 0.15;
      const steps = staircaseDetails?.numberOfSteps || 10;
      return (treadWidth + riserHeight) * wid * steps * num;
    case "ramp":
      return len * wid * num;
    case "retaining-wall":
      return len * hei * num * 2;
    case "culvert":
      return 2 * (len + wid) * hei * num + len * wid * num;
    case "kerb":
      return (2 * hei * len + wid * len) * num;
    case "drainage-channel":
      return (len * hei * 2 + len * wid) * num;
    case "manhole":
    case "inspection-chamber":
      const diameter = Math.sqrt(len * wid);
      const circumference = Math.PI * diameter;
      return (circumference * hei + len * wid) * num;
    case "soak-pit":
      const radius = len / 2;
      return (2 * Math.PI * radius * hei + Math.PI * radius * radius) * num;
    case "soakaway":
      return 2 * (len + wid) * hei * num + len * wid * num;
    default:
      return len * wid * num;
  }
}
export function calculateWaterRequirements(
  cementMass: number,
  cementWaterRatio: string,
  settings: MasonryQSSettings,
  sandMass: number,
  stoneMass: number,
  surfaceAreaM2: number,
  totalConcreteVolume: number,
): {
  waterMixingL: number;
  waterCuringL: number;
  waterOtherL: number;
  waterAggregateAdjustmentL: number;
  totalWaterL: number;
} {
  const ratio = parseCementWaterRatio(cementWaterRatio);
  const hydrationWater = cementMass * ratio;
  const waterInSand =
    sandMass * (settings.aggregateMoistureContentPercent / 100);
  const waterInStone =
    stoneMass * (settings.aggregateMoistureContentPercent / 100);
  const waterAbsorbedBySand =
    sandMass * (settings.aggregateAbsorptionPercent / 100);
  const waterAbsorbedByStone =
    stoneMass * (settings.aggregateAbsorptionPercent / 100);
  const totalWaterInAggregate = waterInSand + waterInStone;
  const totalWaterAbsorbed = waterAbsorbedBySand + waterAbsorbedByStone;
  const waterAggregateAdjustment = totalWaterInAggregate - totalWaterAbsorbed;
  const waterMixingL = Math.max(0, hydrationWater - waterAggregateAdjustment);
  const waterCuringL =
    surfaceAreaM2 * settings.curingWaterRateLM2PerDay * settings.curingDays;
  const waterOtherL = totalConcreteVolume * settings.otherSiteWaterAllowanceLM3;
  const totalWaterL = waterMixingL + waterCuringL + waterOtherL;
  return {
    waterMixingL,
    waterCuringL,
    waterOtherL,
    waterAggregateAdjustmentL: waterAggregateAdjustment,
    totalWaterL,
  };
}

export function computeConcreteRatePerM3(
  mix: string,
  cementWaterRatio: string,
  prices: {
    cementPrice: number;
    sandPrice: number;
    stonePrice: number;
    waterPrice: number;
  },
  settings: MasonryQSSettings,
  element: ElementType,
  length: number,
  width: number,
  height: number,
  number: number = 1,
): number {
  // Use the same calculations as calculateConcrete
  const volume = length * width * height * number;
  const materials = calculateConcreteMaterials(volume, mix, settings);

  // Apply wastage with Math.ceil() to match calculateConcrete
  const grossCementBags = Math.ceil(
    materials.cementBags * 1.54 * (1 + settings.wastageConcrete / 100),
  );
  const grossSandM3 =
    materials.sandM3 * 1.54 * (1 + settings.wastageConcrete / 100);
  const grossStoneM3 =
    materials.stoneM3 * 1.54 * (1 + settings.wastageConcrete / 100);

  // Calculate water
  const surfaceArea = calculateSurfaceArea(
    element,
    length,
    width,
    height,
    number,
  );
  const waterCalc = calculateWaterRequirements(
    materials.cementMass,
    cementWaterRatio,
    settings,
    materials.sandMass,
    materials.stoneMass,
    surfaceArea,
    volume,
  );

  const grossWaterRequiredL =
    waterCalc.totalWaterL * (1 + settings.wastageWater / 100);

  // Calculate costs (NO formwork, DPC, etc. - just concrete materials)
  const effectiveWaterPrice = settings.clientProvidesWater
    ? 0
    : grossWaterRequiredL;
  const cementCost = grossCementBags * prices.cementPrice;
  const sandCost = grossSandM3 * prices.sandPrice;
  const stoneCost = grossStoneM3 * prices.stonePrice;
  const waterCost = (grossWaterRequiredL / 1000) * effectiveWaterPrice;

  const totalCost = cementCost + sandCost + stoneCost + waterCost;
  return volume > 0 ? totalCost / volume : 0;
}
export function useConcreteCalculator(
  rows: ConcreteRow[],
  materials: any[],
  settings: MasonryQSSettings,
  quote,
) {
  const [results, setResults] = useState<ConcreteResult[]>([]);
  const [totals, setTotals] = useState<any>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Transform materials to match backend schema
  const transformMaterials = useCallback((mats: any[]) => {
    return (mats || [])
      .map((material) => {
        const transformed: any = {
          id: material.id || material.material_id || "",
          name: material.name || material.material_name || "",
          category: material.category || "",
          price: typeof material.price === "number" ? material.price : 0,
          unit: material.unit || "",
        };

        // Handle type field - convert arrays to dicts, keep valid dicts, omit invalid types
        if (material.type) {
          if (Array.isArray(material.type)) {
            // Convert array to dict: use index or type name as key, preserve structure
            const typeDict: any = {};
            material.type.forEach((item: any, idx: number) => {
              const key =
                item.type || item.name || item.fixture || `option-${idx}`;
              typeDict[key] = item;
            });
            if (Object.keys(typeDict).length > 0) {
              transformed.type = typeDict;
            }
          } else if (
            typeof material.type === "object" &&
            Object.keys(material.type).length > 0
          ) {
            // Valid dict - keep as-is
            transformed.type = material.type;
          }
        }

        return transformed;
      })
      .filter((mat) => mat.id && mat.name && mat.category && mat.unit);
  }, []);

  // Validate and transform request data
  const validateRequestData = useCallback(
    (requestRows: ConcreteRow[], requestSettings: MasonryQSSettings) => {
      // Define schema fields to include (whitelist approach)
      const schemaFields = [
        "id",
        "name",
        "element",
        "length",
        "width",
        "height",
        "mix",
        "formwork",
        "category",
        "number",
        "hasConcreteBed",
        "bedDepth",
        "hasAggregateBed",
        "aggregateDepth",
        "hasBlinding",
        "blindingDepth",
        "blindingRatio",
        "blindingMix",
        "hasMaramBlinding",
        "maramBlindingDepth",
        "hasAntiTermiteTreatment",
        "hasCompaction",
        "compactionArea",
        "hasReturnFill",
        "returnFillDepth",
        "hasBackFill",
        "backFillDepth",
        "foundationType",
        "clientProvidesWater",
        "cementWaterRatio",
        "isSteppedFoundation",
        "foundationSteps",
        "totalFoundationDepth",
        "waterproofing",
        "reinforcement",
        "staircaseDetails",
        "tankDetails",
        "septicTankDetails",
        "undergroundTankDetails",
        "soakPitDetails",
        "soakawayDetails",
        "slabArea",
        "verandahArea",
        "corridorLobbyArea",
        "areaSelectionMode",
        "area",
        "wallType",
      ];

      // Ensure all required row fields are present, strip extra fields
      const validatedRows = requestRows.map((row) => {
        const cleanRow: any = {};

        // Only include schema fields
        schemaFields.forEach((field) => {
          if (field in row) {
            const value = (row as any)[field];
            // Convert strings to proper types
            if (
              [
                "hasConcreteBed",
                "hasAggregateBed",
                "hasBlinding",
                "hasMaramBlinding",
                "hasAntiTermiteTreatment",
                "hasCompaction",
                "hasReturnFill",
                "hasBackFill",
                "isSteppedFoundation",
                "clientProvidesWater",
              ].includes(field)
            ) {
              cleanRow[field] = Boolean(value);
            } else if (
              ["length", "width", "height", "number"].includes(field)
            ) {
              cleanRow[field] = String(value || "0");
            } else if (
              [
                "slabArea",
                "verandahArea",
                "corridorLobbyArea",
                "area",
              ].includes(field)
            ) {
              // These fields must be strings, not numbers
              cleanRow[field] = value ? String(value) : undefined;
            } else {
              cleanRow[field] = value;
            }
          }
        });

        // Ensure required fields
        cleanRow.id = cleanRow.id || "";
        cleanRow.name = cleanRow.name || "";
        cleanRow.element = cleanRow.element || "";
        cleanRow.length = String(cleanRow.length || "0");
        cleanRow.width = String(cleanRow.width || "0");
        cleanRow.height = String(cleanRow.height || "0");
        cleanRow.mix = cleanRow.mix || "1:2:4";
        cleanRow.category = cleanRow.category || "superstructure";
        cleanRow.number = String(cleanRow.number || "1");

        return cleanRow;
      });

      // Ensure settings has all required fields with proper types
      const validatedSettings = {
        cementWaterRatio: Number(requestSettings.cementWaterRatio) || 0.5,
        wastageConcrete: Number(requestSettings.wastageConcrete) || 15,
        wastageWater: Number(requestSettings.wastageWater) || 10,
        aggregateMoistureContentPercent:
          Number(requestSettings.aggregateMoistureContentPercent) || 5,
        aggregateAbsorptionPercent:
          Number(requestSettings.aggregateAbsorptionPercent) || 2,
        curingWaterRateLM2PerDay:
          Number(requestSettings.curingWaterRateLM2PerDay) || 1.5,
        curingDays: Number(requestSettings.curingDays) || 7,
        otherSiteWaterAllowanceLM3:
          Number(requestSettings.otherSiteWaterAllowanceLM3) || 20,
        mortarJointThicknessM:
          Number(requestSettings.mortarJointThicknessM) || 0.01,
        clientProvidesWater: Boolean(requestSettings.clientProvidesWater),
      };

      return { validatedRows, validatedSettings };
    },
    [],
  );

  // Manual calculation function - called only when user clicks Calculate button
  const calculate = useCallback(async () => {
    if (!rows || rows.length === 0) {
      setResults([]);
      setTotals({});
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Validate and transform materials before sending
      const validatedMaterials = transformMaterials(materials);

      if (validatedMaterials.length === 0 && materials.length > 0) {
        console.warn(
          "⚠️  No valid materials after transformation. Original materials:",
          materials,
        );
      }

      // Validate and transform rows and settings
      const { validatedRows, validatedSettings } = validateRequestData(
        rows,
        settings,
      );

      const response = await apiService.calculateConcrete({
        rows: validatedRows,
        materials: validatedMaterials,
        settings: validatedSettings,
        quote: quote,
      });

      setResults(response.results);
      setTotals(response.totals);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to calculate concrete";
      setError(errorMessage);
      console.error("Concrete calculation error:", errorMessage);
      console.error("Full error:", err);
      setResults([]);
      setTotals({});
    } finally {
      setLoading(false);
    }
  }, [rows, materials, settings, quote, transformMaterials]);

  // Calculate rate per m3 for a specific row
  const calculateConcreteRateForRow = useCallback(
    (rowId: string): number => {
      const row = rows.find((r) => r.id === rowId);
      if (!row) return 0;

      const cement = materials.find((m) => m.category === "cement");
      const sand = materials.find((m) => m.category === "sand");
      const stone = materials.find((m) => m.category === "stone");
      const water = materials.find((m) => m.category === "water");

      if (!cement || !sand || !stone) return 0;

      const len = parseFloat(row.length) || 0;
      const wid = parseFloat(row.width) || 0;
      const hei = parseFloat(row.height) || 0;
      const num = parseInt(row.number) || 1;

      return computeConcreteRatePerM3(
        row.mix,
        row.cementWaterRatio || settings.cementWaterRatio,
        {
          cementPrice: cement.price,
          sandPrice: sand.price,
          stonePrice: stone.price,
          waterPrice: water?.price || 0,
        },
        settings,
        row.element,
        len,
        wid,
        hei,
        num,
      );
    },
    [rows, materials, settings],
  );

  return {
    results,
    totals,
    loading,
    error,
    calculate,
    calculateConcreteRateForRow,
  };
}
