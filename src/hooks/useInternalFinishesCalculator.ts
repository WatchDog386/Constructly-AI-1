// © 2025 Jeff. All rights reserved.
// Unauthorized copying, distribution, or modification of this file is strictly prohibited.

import { useState, useCallback, useEffect } from "react";
import { FinishElement } from "@/hooks/useUniversalFinishesCalculator";
import { apiService } from "@/services/apiService";

export interface InternalFinishCalculation {
  id: string;
  material: string;
  quantity: number;
  adjustedQuantity: number;
  unit: string;
  unitRate: number;
  materialCost: number;
  materialCostWithWastage: number;
  totalCost: number;
  totalCostWithWastage: number;
  wastage: {
    percentage: number;
    wastageQuantity: number;
    totalWastageCost: number;
  };
}

export interface InternalFinishTotals {
  totalArea: number;
  totalQuantity: number;
  totalAdjustedQuantity: number;
  totalMaterialCost: number;
  totalMaterialCostWithWastage: number;
  totalCost: number;
  totalCostWithWastage: number;
  wastage: {
    percentage: number;
    totalWastageQuantity: number;
    totalWastageCost: number;
  };
}

export default function useInternalFinishesCalculator(
  finishes: FinishElement[],
  materialPrices: any[],
  quote: any,
) {
  const [calculations, setCalculations] = useState<InternalFinishCalculation[]>(
    [],
  );
  const [totals, setTotals] = useState<InternalFinishTotals>({
    totalArea: 0,
    totalQuantity: 0,
    totalAdjustedQuantity: 0,
    totalMaterialCost: 0,
    totalMaterialCostWithWastage: 0,
    totalCost: 0,
    totalCostWithWastage: 0,
    wastage: {
      percentage: 0,
      totalWastageQuantity: 0,
      totalWastageCost: 0,
    },
  });
  const [isCalculating, setIsCalculating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const calculateAll = useCallback(async () => {
    if (!finishes || finishes.length === 0) {
      setCalculations([]);
      setTotals({
        totalArea: 0,
        totalQuantity: 0,
        totalAdjustedQuantity: 0,
        totalMaterialCost: 0,
        totalMaterialCostWithWastage: 0,
        totalCost: 0,
        totalCostWithWastage: 0,
        wastage: {
          percentage: 0,
          totalWastageQuantity: 0,
          totalWastageCost: 0,
        },
      });
      return;
    }

    setIsCalculating(true);
    setError(null);

    try {
      const response = await apiService.calculateInternalFinishes({
        finishes,
        materialPrices,
        quote,
      });

      if (response.calculations && response.totals) {
        setCalculations(response.calculations);
        setTotals(response.totals);
      } else {
        throw new Error("Invalid response structure from backend");
      }
    } catch (err) {
      const errorMsg =
        err instanceof Error
          ? err.message
          : "Failed to calculate internal finishes";
      setError(errorMsg);
      console.error("Internal finishes calculation error:", err);
    } finally {
      setIsCalculating(false);
    }
  }, [finishes, materialPrices, quote]);

  return {
    calculations,
    totals,
    calculateAll,
    wastagePercentage: quote?.qsSettings?.wastageFinishes
      ? typeof quote.qsSettings.wastageFinishes === "number"
        ? quote.qsSettings.wastageFinishes / 100
        : 0.1
      : 0.1,
    isCalculating,
    error,
  };
}
