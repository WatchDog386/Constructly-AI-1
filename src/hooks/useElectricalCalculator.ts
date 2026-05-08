// © 2025 Jeff. All rights reserved.
// Unauthorized copying, distribution, or modification of this file is strictly prohibited.

import { useState, useCallback, useEffect } from "react";
import { apiService } from "../services/apiService";

export type ElectricalSystemType =
  | "lighting"
  | "power"
  | "data"
  | "security"
  | "cctv"
  | "fire-alarm"
  | "access-control"
  | "av-systems"
  | "emergency-lighting"
  | "renewable-energy";

export type CableType =
  | "NYM-J"
  | "PVC/PVC"
  | "XLPE"
  | "MICC"
  | "SWA"
  | "Data-CAT6"
  | "Ethernet"
  | "Fiber-Optic"
  | "Coaxial";

export type OutletType =
  | "power-socket"
  | "light-switch"
  | "dimmer-switch"
  | "data-port"
  | "tv-point"
  | "telephone"
  | "usb-charger"
  | "gpo";

export type LightingType =
  | "led-downlight"
  | "fluorescent"
  | "halogen"
  | "emergency-light"
  | "floodlight"
  | "street-light"
  | "decorative";

export type InstallationMethod =
  | "surface"
  | "concealed"
  | "underground"
  | "trunking";

export interface ElectricalRates {
  installationMethodMultipliers: Record<InstallationMethod, number>;
  gangMultipliers: Record<number, number>;
  controlMultipliers: {
    switch: number;
    dimmer: number;
    sensor: number;
    smart: number;
  };
  emergencyMultiplier: number;
}

export interface CableRun {
  id: string;
  type: CableType;
  size: number; // mm²
  length: number; // meters
  quantity: number;
  circuit: string;
  protection: string;
  installationMethod: InstallationMethod;
}

export interface ElectricalOutlet {
  id: string;
  type: OutletType;
  count: number;
  location: string;
  circuit: string;
  rating: number; // Amps
  gang: number;
  mounting: "surface" | "flush";
}

export interface LightingFixture {
  id: string;
  type: LightingType;
  count: number;
  location: string;
  circuit: string;
  wattage: number;
  controlType: "switch" | "dimmer" | "sensor" | "smart";
  emergency: boolean;
}

export interface DistributionBoard {
  id: string;
  type: "main" | "sub";
  circuits: number;
  rating: number; // Amps
  mounting: "surface" | "flush";
  accessories: string[];
}

export interface ElectricalSystem {
  id: string;
  name: string;
  systemType: ElectricalSystemType;
  cables: CableRun[];
  outlets: ElectricalOutlet[];
  lighting: LightingFixture[];
  distributionBoards: DistributionBoard[];
  protectionDevices: any[];
  isLumpsum: boolean;
  lumpsumAmount?: number;
  voltage: number;
}

// Phase 6: Quick Mode Settings
export interface ElectricalQuickModeSettings {
  mode: "detailed" | "quick"; // defaults to "detailed"
  quickMode?: {
    numberOfRooms?: number;
    numberOfFloors?: number;
    hasSolarSystem?: boolean;
    hasBoiler?: boolean;
    hasCCTV?: boolean;
    hasFireAlarm?: boolean;
    hasAccessControl?: boolean;
    hasAVSystem?: boolean;
    // Calculated totals
    roomsCost?: number;
    floorsCost?: number;
    solarSystemCost?: number;
    boilerCost?: number;
    cctvCost?: number;
    fireAlarmCost?: number;
    accessControlCost?: number;
    avSystemCost?: number;
    totalQuickCost?: number;
  };
}

export interface ElectricalCalculation {
  id: string;
  name: string;
  systemType: ElectricalSystemType;
  totalCableLength: number;
  totalOutlets: number;
  totalLighting: number;
  materialCost: number;
  totalCost: number;
  breakdown: {
    cables: number;
    outlets: number;
    lighting: number;
    distribution: number;
    protection: number;
    accessories: number;
  };
  efficiency: {
    cableUtilization: number;
    circuitEfficiency: number;
    energyEfficiency: number;
  };
  powerLoad: number; // kW
  wastage: {
    percentage: number;
    adjustedQuantities: {
      cables: Array<{
        id: string;
        originalQuantity: number;
        adjustedQuantity: number;
        wastageAmount: number;
      }>;
      outlets: Array<{
        id: string;
        originalCount: number;
        adjustedCount: number;
        wastageAmount: number;
      }>;
      lighting: Array<{
        id: string;
        originalCount: number;
        adjustedCount: number;
        wastageAmount: number;
      }>;
    };
    totalWastageItems: number;
  };
}

export interface ElectricalTotals {
  totalCableLength: number;
  totalOutlets: number;
  totalLighting: number;
  totalMaterialCost: number;
  totalCost: number;
  totalPowerLoad: number;
  breakdown: {
    cables: number;
    outlets: number;
    lighting: number;
    distribution: number;
    protection: number;
    accessories: number;
  };
  wastage: {
    percentage: number;
    totalAdjustedItems: number;
    totalWastageItems: number;
  };
}

export default function useElectricalCalculator(
  electricalSystems: ElectricalSystem[],
  materialPrices: any[],
  quote: any,
  setQuoteData: (data: any) => void,
) {
  const [calculations, setCalculations] = useState<ElectricalCalculation[]>([]);
  const [totals, setTotals] = useState<ElectricalTotals>({
    totalCableLength: 0,
    totalOutlets: 0,
    totalLighting: 0,
    totalMaterialCost: 0,
    totalCost: 0,
    totalPowerLoad: 0,
    breakdown: {
      cables: 0,
      outlets: 0,
      lighting: 0,
      distribution: 0,
      protection: 0,
      accessories: 0,
    },
    wastage: {
      percentage: 0,
      totalAdjustedItems: 0,
      totalWastageItems: 0,
    },
  });

  // Get wastage percentage from quote settings with fallback
  const getWastagePercentage = useCallback((): number => {
    const wastageSetting = quote?.qsSettings?.wastageElectricals;

    if (typeof wastageSetting === "number") {
      return wastageSetting / 100;
    }

    if (typeof wastageSetting === "string") {
      const parsed = parseFloat(wastageSetting);
      return isNaN(parsed) ? 0.1 : parsed / 100;
    }

    return 0.1; // Default to 10% wastage
  }, [quote]);

  const calculateAll = useCallback(async () => {
    if (!electricalSystems || electricalSystems.length === 0) {
      setCalculations([]);
      const wastagePercentage = getWastagePercentage();
      setTotals({
        totalCableLength: 0,
        totalOutlets: 0,
        totalLighting: 0,
        totalMaterialCost: 0,
        totalCost: 0,
        totalPowerLoad: 0,
        breakdown: {
          cables: 0,
          outlets: 0,
          lighting: 0,
          distribution: 0,
          protection: 0,
          accessories: 0,
        },
        wastage: {
          percentage: wastagePercentage,
          totalAdjustedItems: 0,
          totalWastageItems: 0,
        },
      });
      return;
    }

    try {
      const wastagePercentage = getWastagePercentage();

      // Call backend API using ApiService
      const data = await apiService.calculateElectrical({
        electricalSystems,
        materialPrices,
        wastagePercentage,
        quoteSettings: quote?.qsSettings,
      });

      setCalculations(data.calculations || []);
      setTotals(
        data.totals || {
          totalCableLength: 0,
          totalOutlets: 0,
          totalLighting: 0,
          totalMaterialCost: 0,
          totalCost: 0,
          totalPowerLoad: 0,
          breakdown: {
            cables: 0,
            outlets: 0,
            lighting: 0,
            distribution: 0,
            protection: 0,
            accessories: 0,
          },
          wastage: {
            percentage: wastagePercentage,
            totalAdjustedItems: 0,
            totalWastageItems: 0,
          },
        },
      );
    } catch (error) {
      console.error("❌ Electrical calculation error:", error);
      // Fallback to empty state on error
      setCalculations([]);
      setTotals({
        totalCableLength: 0,
        totalOutlets: 0,
        totalLighting: 0,
        totalMaterialCost: 0,
        totalCost: 0,
        totalPowerLoad: 0,
        breakdown: {
          cables: 0,
          outlets: 0,
          lighting: 0,
          distribution: 0,
          protection: 0,
          accessories: 0,
        },
        wastage: {
          percentage: getWastagePercentage(),
          totalAdjustedItems: 0,
          totalWastageItems: 0,
        },
      });
    }
  }, [electricalSystems, materialPrices, getWastagePercentage, quote]);

  const combined = { ...totals, calculations };

  useEffect(() => {
    setQuoteData((prev: any) => ({
      ...prev,
      electrical_calculations: combined,
    }));
  }, [combined]);

  return {
    calculations,
    totals,
    calculateAll,
    wastagePercentage: getWastagePercentage(),
  };
}

// Helper function to estimate cable requirements
export function estimateCableRequirements(
  outlets: ElectricalOutlet[],
  lighting: LightingFixture[],
): number {
  const averageLengthPerPoint = 18;
  const totalPoints =
    outlets.reduce((sum, outlet) => sum + outlet.count, 0) +
    lighting.reduce((sum, light) => sum + light.count, 0);
  return totalPoints * averageLengthPerPoint;
}
