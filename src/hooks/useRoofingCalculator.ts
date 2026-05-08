// © 2025 Jeff. All rights reserved.
// Unauthorized copying, distribution, or modification of this file is strictly prohibited.

import { useState, useCallback, useEffect } from "react";
import { apiService } from "@/services/apiService";

/**
 * Deterministic Roof Material Calculation System
 * For single-storey bungalows in Kenya
 * All calculations are geometry-driven using only specified defaults and formulas
 */

// ============================================================================
// TYPES AND INTERFACES
// ============================================================================

export type RoofType = "gable" | "hip" | "pitched" | "flat";
export type RoofMaterial =
  | "concrete-tiles"
  | "clay-tiles"
  | "metal-sheets"
  | "box-profile"
  | "thatch"
  | "slate"
  | "asphalt-shingles";

/**
 * Global defaults for roof calculations
 * These can be overridden by user input
 */
export interface RoofDefaults {
  roofType: RoofType;
  pitchDegrees: number;
  eaveWidthM: number;
  rasterSpacingMm: number;
  trussSpacingMm: number;
  structuralTimberWastagePercent: number;
  roofingSheetWastagePercent: number;
  miscellaneousAllowancePercent: number;
}

/**
 * Required building inputs for calculation
 */
export interface BuildingInputs {
  footprintAreaM2: number; // A (m²)
  externalPerimeterM: number; // P (m)
  internalPerimeterM?: number; // Optional internal perimeter for wall plates
  roofTrussTypeKingPost: boolean;
  purlinSpacingM: number;
  roofingSheetEffectiveCoverWidthM: number;
  roofingSheetLengthM: number;
  // Optional overrides
  roofType?: RoofType;
  pitchDegrees?: number;
  eaveWidthM?: number;
  rasterSpacingMm?: number;
  trussSpacingMm?: number;
  structuralTimberWastagePercent?: number;
  roofingSheetWastagePercent?: number;
  miscellaneousAllowancePercent?: number;
}

/**
 * Calculated roof geometry values
 */
export interface RoofGeometry {
  projectedRoofAreaM2: number;
  effectiveRoofAreaM2: number;
  halfSpanM: number;
  rasterLengthM: number;
  pitchRadians: number;
}

/**
 * Detailed timber calculations
 */
export interface TimberCalculation {
  name: string;
  sizeXxY: string; // e.g., "100x50"
  quantityPcs: number;
  quantityWithWastagePercent: number;
  lengthPerPieceM: number;
  totalLengthM: number;
  totalLengthWithWastageM: number;
  wasteageAllowanceM: number;
  unitLm: string; // "m"
  unitPrice?: number; // Price per unit (per meter)
  totalPrice?: number; // Total price before wastage
  totalPriceWithWastage?: number; // Total price with wastage
}

/**
 * Detailed roofing sheet calculations
 */
export interface RoofingSheetCalculation {
  sheetCoverAreaM2: number;
  quantityRequired: number;
  quantityWithWastagePercent: number;
  wastageAllowancePercent: number;
  unitPcs: string; // "pcs"
  unitPrice?: number; // Price per sheet
  totalPrice?: number; // Total price before wastage
  totalPriceWithWastage?: number; // Total price with wastage
}

/**
 * Complete material breakdown with all calculations
 */
export interface RoofMaterialBreakdown {
  defaults: RoofDefaults;
  buildingInputs: BuildingInputs;
  geometry: RoofGeometry;

  // Structural timber (all in meters, then converted to quantity)
  wallPlates: TimberCalculation;
  tieBeams: TimberCalculation;
  kingPosts?: TimberCalculation;
  rafters: TimberCalculation;
  purlins: TimberCalculation;
  struts: TimberCalculation;

  // Roofing sheets
  roofingSheets: RoofingSheetCalculation;

  // Gutters and Fascia
  gutters: TimberCalculation;
  fascia: TimberCalculation;

  // Miscellaneous allowance (5% applied last)
  miscellaneousAllowancePercent: number;

  // Pricing totals
  totalCost?: number; // Total cost before wastage allowance
  totalCostWithWastage?: number; // Total cost with wastage allowance
}

export interface RoofStructure {
  id: string;
  name: string;
  type: RoofType;
  material: RoofMaterial;
  area: number; // m² (footprintAreaM2)
  pitch: number; // degrees (pitchDegrees)
  length: number; // meters (buildingLengthM)
  width: number; // meters (buildingWidthM)
  eavesOverhang: number; // meters (eaveWidthM)
  externalPerimeterM: number; // P (m) - REQUIRED for calculations
  internalPerimeterM?: number; // Optional internal perimeter for wall plates
  roofTrussTypeKingPost: boolean; // REQUIRED - whether to include king posts
  purlinSpacingM: number; // REQUIRED - spacing between purlins
  roofingSheetEffectiveCoverWidthM: number; // REQUIRED - effective cover width of sheets
  roofingSheetLengthM: number; // REQUIRED - length of roofing sheets
  ridgeLength?: number; // meters
  covering: any;
  grade?: string;
  treatment?: string;
  timbers: any[];
  accessories?: any;
  isLumpSum?: boolean;
  lumpSumAmount?: number;
  // Optional overrides for defaults
  rasterSpacingMm?: number;
  trussSpacingMm?: number;
  structuralTimberWastagePercent?: number;
  roofingSheetWastagePercent?: number;
  miscellaneousAllowancePercent?: number;
}

export interface RoofingCalculation {
  id: string;
  name: string;
  type: RoofType;
  material: RoofMaterial;
  area: number;
  totalTimberVolume: number;
  coveringArea: number;
  materialCost: number;
  materialCostWithWastage: number;
  totalCost: number;
  totalCostWithWastage: number;
  breakdown: any;
  breakdownWithWastage: any;
  efficiency: any;
  wastage: any;
}

export interface RoofingTotals {
  totalArea: number;
  totalTimberVolume: number;
  totalCoveringArea: number;
  totalMaterialCost: number;
  totalMaterialCostWithWastage: number;
  totalCost: number;
  totalCostWithWastage: number;
  breakdown: any;
  breakdownWithWastage: any;
  wastage: any;
}

// All calculation logic moved to backend at /api/roofing/calculate

/**
 * Calculate roof materials by calling the backend API
 * This function builds a payload from BuildingInputs and calls the backend
 * @param inputs BuildingInputs with all required parameters
 * @param materialPrices Material prices for cost calculations
 * @returns RoofMaterialBreakdown with complete calculations from backend
 */
export async function calculateRoofMaterialsAsync(
  inputs: BuildingInputs,
  materialPrices?: any,
): Promise<RoofMaterialBreakdown> {
  // Build a roof structure from the building inputs
  const roofStructure = {
    id: "single-roof",
    name: "Building Roof",
    type: (inputs.roofType || "gable") as RoofType,
    material: "metal-sheets" as RoofMaterial,
    area: inputs.footprintAreaM2,
    pitch: inputs.pitchDegrees || 25,
    length: 0, // Not used in backend
    width: 0, // Not used in backend
    eavesOverhang: inputs.eaveWidthM || 0.8,
    externalPerimeterM: inputs.externalPerimeterM,
    internalPerimeterM: inputs.internalPerimeterM,
    roofTrussTypeKingPost: inputs.roofTrussTypeKingPost,
    purlinSpacingM: inputs.purlinSpacingM,
    roofingSheetEffectiveCoverWidthM: inputs.roofingSheetEffectiveCoverWidthM,
    roofingSheetLengthM: inputs.roofingSheetLengthM,
    ridgeLength: 0, // Not used in backend
    rasterSpacingMm: inputs.rasterSpacingMm,
    trussSpacingMm: inputs.trussSpacingMm,
    structuralTimberWastagePercent: inputs.structuralTimberWastagePercent,
    roofingSheetWastagePercent: inputs.roofingSheetWastagePercent,
    miscellaneousAllowancePercent: inputs.miscellaneousAllowancePercent,
  };

  try {
    // Call the backend API
    const response = await apiService.calculateRoofing({
      roofStructures: [roofStructure],
      materialPrices: materialPrices || [],
    });

    // Extract the first calculation result (since we're doing a single roof)
    if (response && response.calculations && response.calculations.length > 0) {
      const calculation = response.calculations[0];

      // Convert the response to RoofMaterialBreakdown format
      return {
        defaults: {
          roofType: (inputs.roofType || "gable") as RoofType,
          pitchDegrees: inputs.pitchDegrees || 25,
          eaveWidthM: inputs.eaveWidthM || 0.8,
          rasterSpacingMm: inputs.rasterSpacingMm || 600,
          trussSpacingMm: inputs.trussSpacingMm || 600,
          structuralTimberWastagePercent:
            inputs.structuralTimberWastagePercent || 15,
          roofingSheetWastagePercent: inputs.roofingSheetWastagePercent || 15,
          miscellaneousAllowancePercent:
            inputs.miscellaneousAllowancePercent || 5,
        },
        buildingInputs: inputs,
        geometry: calculation.geometry,
        wallPlates: calculation.wallPlates,
        tieBeams: calculation.tieBeams,
        kingPosts: calculation.kingPosts,
        rafters: calculation.rafters,
        purlins: calculation.purlins,
        struts: calculation.struts,
        gutters: calculation.gutters,
        fascia: calculation.fascia,
        roofingSheets: calculation.roofingSheets,
        miscellaneousAllowancePercent:
          inputs.miscellaneousAllowancePercent || 5,
        totalCost: calculation.totalCost,
        totalCostWithWastage: calculation.totalCostWithWastage,
      };
    }

    throw new Error("No calculations returned from backend");
  } catch (error) {
    console.error("Backend roofing calculation error:", error);
    throw error;
  }
}

/**
 * Sync roofing dimensions from slab geometry
 * @param slabArea Building footprint area in m²
 * @param externalPerimeter External perimeter in meters
 */
export function syncRoofingFromSlabGeometry(
  slabArea: number,
  externalPerimeter: number,
) {
  return {
    roofingAreaM2: slabArea,
    roofingPerimeterM: externalPerimeter,
  };
}

export default function useRoofingCalculator(
  roofStructures: RoofStructure[],
  materialPrices: any,
  quote: any,
  setQuoteData,
) {
  const [results, setResults] = useState<RoofMaterialBreakdown | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [calculations, setCalculations] = useState<RoofingCalculation[]>([]);
  const [totals, setTotals] = useState<RoofingTotals>({
    totalArea: 0,
    totalTimberVolume: 0,
    totalCoveringArea: 0,
    totalMaterialCost: 0,
    totalMaterialCostWithWastage: 0,
    totalCost: 0,
    totalCostWithWastage: 0,
    breakdown: {
      timber: 0,
      covering: 0,
      accessories: 0,
      insulation: 0,
      underlayment: 0,
    },
    breakdownWithWastage: {
      timber: 0,
      covering: 0,
      accessories: 0,
      insulation: 0,
      underlayment: 0,
    },
    wastage: {
      percentage: 0,
      totalAdjustedItems: 0,
      totalWastageItems: 0,
    },
  });

  /**
   * Calculate roof materials for building inputs
   * Calls the backend API and updates state
   */
  const calculateRoofing = useCallback(
    async (inputs: BuildingInputs) => {
      setLoading(true);
      setError(null);
      try {
        const result = await calculateRoofMaterialsAsync(
          inputs,
          materialPrices,
        );
        setResults(result);

        // Update quote data if setQuoteData is provided
        if (setQuoteData) {
          setQuoteData((prev: any) => ({
            ...prev,
            roof_structures: result,
            roofing_calculation: result,
          }));
        }

        return result;
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : "Unknown error";
        setError(errorMessage);
        console.error("Roofing calculation error:", err);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [materialPrices, setQuoteData],
  );

  /**
   * Calculate all roof structures (for batch operations)
   * Used for multiple roof calculations
   */
  const calculateAll = useCallback(async () => {
    try {
      const response = await apiService.calculateRoofing({
        roofStructures: roofStructures.map((roof) => ({
          id: roof.id,
          name: roof.name,
          type: roof.type,
          material: roof.material,
          area: roof.area,
          pitch: roof.pitch,
          length: roof.length,
          width: roof.width,
          eavesOverhang: roof.eavesOverhang,
          externalPerimeterM: roof.externalPerimeterM,
          internalPerimeterM: roof.internalPerimeterM,
          roofTrussTypeKingPost: roof.roofTrussTypeKingPost,
          purlinSpacingM: roof.purlinSpacingM,
          roofingSheetEffectiveCoverWidthM:
            roof.roofingSheetEffectiveCoverWidthM,
          roofingSheetLengthM: roof.roofingSheetLengthM,
          ridgeLength: roof.ridgeLength,
          rasterSpacingMm: roof.rasterSpacingMm,
          trussSpacingMm: roof.trussSpacingMm,
          structuralTimberWastagePercent: roof.structuralTimberWastagePercent,
          roofingSheetWastagePercent: roof.roofingSheetWastagePercent,
          miscellaneousAllowancePercent: roof.miscellaneousAllowancePercent,
        })),
        materialPrices,
      });

      if (response && response.calculations && response.totals) {
        setCalculations(response.calculations);
        setTotals(response.totals);
      }
    } catch (error) {
      console.error("Error calculating roofing:", error);
      setCalculations([]);
      setTotals({
        totalArea: 0,
        totalTimberVolume: 0,
        totalCoveringArea: 0,
        totalMaterialCost: 0,
        totalMaterialCostWithWastage: 0,
        totalCost: 0,
        totalCostWithWastage: 0,
        breakdown: {
          timber: 0,
          covering: 0,
          accessories: 0,
          insulation: 0,
          underlayment: 0,
        },
        breakdownWithWastage: {
          timber: 0,
          covering: 0,
          accessories: 0,
          insulation: 0,
          underlayment: 0,
        },
        wastage: {
          percentage: 0,
          totalAdjustedItems: 0,
          totalWastageItems: 0,
        },
      });
    }
  }, [roofStructures, materialPrices]);

  const combined = { ...totals, calculations };

  useEffect(() => {
    if (setQuoteData && combined) {
      setQuoteData((prev: any) => ({
        ...prev,
        roofing_calculations: combined,
        roof_structures: roofStructures,
      }));
    }
  }, [combined, roofStructures, setQuoteData]);

  return {
    results,
    loading,
    error,
    calculateRoofing,
    calculations,
    totals,
    calculateAll,
    calculateRoofMaterials: calculateRoofMaterialsAsync, // Keep for backward compatibility
  };
}
