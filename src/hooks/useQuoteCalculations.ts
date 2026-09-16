// © 2025 Jeff. All rights reserved.
// Unauthorized copying, distribution, or modification of this file is strictly prohibited.

import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { RegionalMultiplier } from "@/hooks/useDynamicPricing";
import { AdditionalService } from "@/hooks/useUserSettings";
import { UserEquipmentRate } from "@/hooks/useUserSettings";
import { UserServiceRate } from "@/hooks/useUserSettings";
import { useLocation } from "react-router-dom";
import { ElectricalSystem } from "./useElectricalCalculator";
import { PlumbingSystem } from "./usePlumbingCalculator";
import { FinishElement } from "./useUniversalFinishesCalculator";
import { RoofStructure } from "./useRoofingCalculator";
import { MasonryQSSettings } from "./useMasonryCalculatorNew";
import {
  Dimensions,
  WallSection,
  WallProperties,
} from "./useMasonryCalculatorNew";

export interface Material {
  id: string;
  name: string;
  unit: string;
  region: string;
  price: number;
  type: any;
  category: string;
}

export interface EquipmentItem {
  name: string;
  total_cost: number;
  equipment_type_id: string;
  rate_per_unit?: number;
  usage_quantity: number;
  usage_unit: string;
}

export interface Percentage {
  labour: number;
  overhead: number;
  profit: number;
  contingency: number;
  unknowns_contingency: number;
  unknownMode: "percent" | "cash";
  labourMode: "percent" | "cash";
  overheadMode: "percent" | "cash";
  profitMode: "percent" | "cash";
  contingencyMode: "percent" | "cash";
}

export interface Subcontractors {
  id: string;
  name: string;
  subcontractor_payment_plan: string;
  price: number;
  days: number;
  total: number;
}

export interface Addons {
  name: string;
  price: number;
}

export interface QuoteCalculation {
  // New wall-based structure
  wallDimensions?: Dimensions;
  wallSections?: WallSection[];
  wallProperties?: WallProperties;

  id: string;
  user_id: string;
  title: string;
  client_name: string;
  client_email: string;
  contractor_name?: string;
  company_name?: string;
  house_type: string;
  location: string;
  subcontractors: Subcontractors[];
  custom_specs: string;
  qsSettings: any;
  floors: number;

  earthwork_items: any[];
  earthwork_total: any[];
  status: string;
  concrete_rows: Array<{
    id: string;
    name: string;
    element: string;
    length: string;
    width: string;
    height: string;
    mix: string;
    formwork: string;
    category: string;
    number: string;
    hasConcreteBed: boolean;
    bedDepth: string;
    hasAggregateBed: boolean;
    aggregateDepth: string;
    foundationType?: string;
    clientProvidesWater: boolean;
    cementWaterRatio: string;
    reinforcement: {
      mainBarSize: string;
      mainBarSpacing: string;
    };
    staircaseDetails?: any;
    tankDetails?: any;
  }>;

  rebar_rows: Array<{
    id: string;
    element: string;
    name: string;
    length: string;
    width: string;
    depth: string;
    mainBarSize: string;
    mainBarSpacing: string;
    distributionBarSize?: string;
    distributionBarSpacing?: string;
  }>;

  mortar_ratio: string;
  concrete_mix_ratio: string;
  plaster_thickness: number;
  electrical_systems: ElectricalSystem[];
  plumbing_systems: PlumbingSystem[];
  finishes: FinishElement[];
  roof_structures: RoofStructure[];
  electrical_calculations: any[];
  plumbing_calculations: any[];
  finishes_calculations: any[];
  roofing_calculations: any[];
  include_wastage: boolean;
  equipment: EquipmentItem[];
  services: AdditionalService[];
  boqData: any[];
  boq_data: any[];
  distance_km: number;
  percentages: Percentage[];
  contract_type: "full_contract" | "labor_only";
  region: string;
  materials_cost: number;
  masonry_materials: any;
  concrete_materials: any[];
  rebar_calculations: any[];
  preliminaries: any[];
  earthwork: any[];
  project_type: string;
  equipment_costs: number;
  additional_services_cost: number;
  transport_costs: number;
  show_profit_to_client: boolean;
  labor_percentages: number;
  overhead_percentages: number;
  profit_percentages: number;
  contingency_percentages: number;
  unknown_contingency_percentages: number;
  permit_cost: number;
  foundationDetails: {};
  foundationWalls?: Array<{
    id: string;
    type: "external" | "internal";
    blockDimensions: string;
    wallLength: string;
    wallHeight: string;
    numberOfWalls: number;
    mortarRatio: string;
  }>;
  wardrobes_cabinets?: any[];
  paintings_specifications?: any[];
  paintings_totals?: any;
}

export interface CalculationResult {
  labor_cost: number;
  subcontractors_profit: number;
  subcontractors_cost: number;
  material_profits: number;
  equipment_cost: number;
  transport_cost: number;
  selected_services_cost: number;
  distance_km: number;
  permit_cost: number;
  contract_type: string;
  contingency_amount: number;
  subtotal: number;
  overhead_amount: number;
  profit_amount: number;
  unknown_contingency_amount?: number;
  total_amount: number;
  materials_cost: number;
  preliminariesCost: number;
  regional_multiplier: number;
  subcontractors: Subcontractors[];
  percentages: Percentage[];
  materialPrices: Material[];
  qsSettings: MasonryQSSettings[];
  labor: Array<{
    type: string;
    percentage: number;
    cost: number;
  }>;
  equipment: Array<{
    name: string;
    total_cost: number;
  }>;
  services: Array<{
    name: string;
    price: number;
  }>;
}

export type FullQuoteCalculation = QuoteCalculation & CalculationResult;

export const useQuoteCalculations = () => {
  const [region, setRegion] = useState(null);
  const updateRegion = (newRegion) => setRegion(newRegion);

  const { user, profile } = useAuth();
  const [services, setServices] = useState<UserServiceRate[]>([]);
  const [materials, setMaterials] = useState<Material[]>([]);
  const [loading, setLoading] = useState(false);
  const [subContractors, setSubcontractors] = useState<Subcontractors[]>([]);
  const location = useLocation();
  const [equipmentRates, setEquipmentRates] = useState<UserEquipmentRate[]>([]);
  const [regionalMultipliers] = useState<RegionalMultiplier[]>([]);

  const fetchMaterials = useCallback(async () => {
    if (!profile?.id) return;
    const { data: baseMaterials, error: baseError } = await supabase
      .from("material_base_prices")
      .select("*");
    const { data: overrides, error: overrideError } = await supabase
      .from("user_material_prices")
      .select("material_id, region, price")
      .eq("user_id", profile.id);
    const { data: customMaterials, error: customError } = await supabase
      .from("user_materials")
      .select("*")
      .eq("user_id", profile.id);
    if (baseError) console.error("Base materials error:", baseError);
    if (overrideError) console.error("Overrides error:", overrideError);
    if (customError) console.error("Custom materials error:", customError);

    const userRegion = region || "Nairobi";
    const multiplier =
      regionalMultipliers.find((r) => r.region === userRegion)?.multiplier || 1;

    const merged = baseMaterials.map((material) => {
      const userRegion = region || "Nairobi";
      const userRate = overrides?.find(
        (o) => o.material_id === material.id && o.region === userRegion,
      );
      const price = userRate ? userRate.price : (material.price ?? 0);
      const multiplier =
        regionalMultipliers.find((r) => r.region === userRegion)?.multiplier ||
        1;
      const result = price * multiplier;
      return {
        ...material,
        result,
        region: userRegion,
        source: userRate ? "user" : material.price != null ? "base" : "none",
      };
    });

    // Add custom materials
    const customMaterialsItems = (customMaterials || []).map((custom) => ({
      id: custom.id,
      name: custom.material_name,
      unit: custom.unit,
      region: userRegion,
      price: custom.price_per_unit,
      result: custom.price_per_unit * multiplier,
      category: custom.category || "Custom",
      description: custom.description,
      type: custom.type,
      source: "custom",
    }));

    setMaterials([...merged, ...customMaterialsItems]);
  }, [user, location, profile?.id]);

  const fetchServices = useCallback(async () => {
    const { data: baseServices, error: baseError } = await supabase
      .from("additional_services")
      .select("*");
    const { data: overrides, error: overrideError } = await supabase
      .from("user_service_rates")
      .select("service_id, price")
      .eq("user_id", profile?.id);
    if (baseError) console.error("Base services error:", baseError);
    if (overrideError) console.error("Overrides error:", overrideError);
    const merged = baseServices.map((service) => {
      const userRate = overrides?.find((o) => o.service_id === service.id);
      const price = userRate ? userRate.price : (service.price ?? 0);
      return {
        ...service,
        price,
        region: region || "Nairobi",
        service_id: service.id,
        total: price,
        days: 0,
        source: userRate ? "user" : service.price != null ? "base" : "none",
      };
    });
    setServices(merged);
  }, [user, profile]);

  const fetchRates = async () => {
    if (!profile?.id) return;
    const { data: baseServices, error: baseError } = await supabase
      .from("subcontractor_prices")
      .select("*");
    const { data: overrides, error: overrideError } = await supabase
      .from("user_subcontractor_rates")
      .select("service_id, price")
      .eq("user_id", profile.id);
    if (baseError) console.error("Base rates error:", baseError);
    if (overrideError) console.error("Overrides error:", overrideError);
    const merged = baseServices.map((service) => {
      const userRate = overrides?.find((o) => o.service_id === service.id);
      const rate = userRate
        ? Number(userRate.price)
        : service.price != null
          ? Number(service.price)
          : 0;
      return {
        ...service,
        price: rate,
        unit: service.unit ?? "unit",
        name: service.name,
        subcontractor_payment_plan: "full",
        total: 0,
        days: 0,
        source: userRate ? "user" : service.price != null ? "base" : "none",
      };
    });
    setSubcontractors(merged);
  };

  const fetchEquipment = useCallback(async () => {
    if (!profile?.id) return;
    const { data: baseEquipment, error: baseError } = await supabase
      .from("equipment_types")
      .select("*");
    const { data: overrides, error: overrideError } = await supabase
      .from("user_equipment_rates")
      .select("equipment_type_id, total_cost")
      .eq("user_id", profile.id);
    const { data: customEquipment, error: customError } = await supabase
      .from("user_equipment")
      .select("*")
      .eq("user_id", profile.id);
    if (baseError) console.error("Base equipment error:", baseError);
    if (overrideError) console.error("Overrides error:", overrideError);
    if (customError) console.error("Custom equipment error:", customError);

    const merged = baseEquipment.map((equipment) => {
      const userRate = overrides?.find(
        (o) => o.equipment_type_id === equipment.id,
      );
      const rate = userRate ? userRate.total_cost : (equipment.total_cost ?? 0);
      return {
        ...equipment,
        total_cost: rate,
        source: userRate
          ? "user"
          : equipment.total_cost != null
            ? "base"
            : "none",
      };
    });

    // Add custom equipment
    const customEquipmentItems = (customEquipment || []).map((custom) => ({
      id: custom.id,
      name: custom.equipment_name,
      description: custom.description,
      total_cost: custom.daily_rate || custom.hourly_rate || 0,
      rate_per_unit: custom.daily_rate || custom.hourly_rate || 0,
      usage_quantity: 1,
      usage_unit: "day",
      source: "custom",
    }));

    setEquipmentRates([...merged, ...customEquipmentItems] as any);
  }, [user, profile?.id]);

  useEffect(() => {
    if (user && profile !== null) {
      fetchMaterials();
      fetchServices();
      fetchEquipment();
      fetchRates();
    }
  }, [user, profile]);

  const calculateQuote = async (
    params: QuoteCalculation,
  ): Promise<CalculationResult> => {
    if (!user || !profile) throw new Error("User not authenticated");
    setLoading(true);
    try {
      const {
        include_wastage,
        boqData,
        equipment,
        location,
        boq_data,
        transport_costs,
        services,
        region,
        subcontractors,
        distance_km,
        permit_cost,
        contract_type,
        preliminaries,
        qsSettings,
      } = params;

      // Get percentage settings from either percentages array or qsSettings.
      // Absent settings fall back to QS standard margins (labour 25% of
      // materials, overhead 5%, profit 10%, contingency 10%, unknowns 5%)
      // so totals never silently zero out on old drafts or skipped steps.
      // An explicitly saved entry (even zeros) is always respected.
      const STANDARD_MARGINS = {
        labour: 25,
        overhead: 5,
        profit: 10,
        contingency: 10,
        unknowns_contingency: 5,
        labourMode: "percent" as const,
        overheadMode: "percent" as const,
        profitMode: "percent" as const,
        contingencyMode: "percent" as const,
        unknownMode: "percent" as const,
      };
      const percentageSettings =
        params.percentages && params.percentages.length > 0
          ? params.percentages[0]
          : {
              labour: params.labor_percentages || STANDARD_MARGINS.labour,
              overhead:
                params.overhead_percentages || STANDARD_MARGINS.overhead,
              profit: params.profit_percentages || STANDARD_MARGINS.profit,
              contingency:
                params.contingency_percentages || STANDARD_MARGINS.contingency,
              unknowns_contingency:
                params.unknown_contingency_percentages ||
                STANDARD_MARGINS.unknowns_contingency,
              labourMode: "percent" as const,
              overheadMode: "percent" as const,
              profitMode: "percent" as const,
              contingencyMode: "percent" as const,
              unknownMode: "percent" as const,
            };

      // Missing financial modes default to percentage mode (structural
      // default — modes are not values, so this cannot override intent).
      const modes = {
        labour: qsSettings?.financialModes?.labour || "percentage",
        overhead: qsSettings?.financialModes?.overhead || "percentage",
        profit: qsSettings?.financialModes?.profit || "percentage",
        contingency:
          qsSettings?.financialModes?.contingency || "percentage",
        unknowns_contingency:
          qsSettings?.financialModes?.unknowns_contingency || "percentage",
        permit_cost: qsSettings?.financialModes?.permit_cost || "percentage",
      };

      const calculatePreliminariesTotal = (): number => {
        return preliminaries.reduce((total, prelim) => {
          return (
            total +
            prelim.items.reduce((subTotal, item) => {
              if (item.isHeader) return subTotal;
              return subTotal + (item.amount || 0);
            }, 0)
          );
        }, 0);
      };

      const calculateMaterialTotals = (): number => {
        let total = 0;
        const boqItems = params.boqData || params.boq_data || [];
        if (boqItems) {
          boqItems.forEach((section) => {
            section.items.forEach((item) => {
              if (!item.isHeader) {
                total += item.amount || 0;
              }
            });
          });
        }
        return total;
      };

      const materials_cost = calculateMaterialTotals();
      const preliminariesCost = calculatePreliminariesTotal();

      // Calculate material profits based on profit mode
      const materialProfits =
        modes.profit === "percentage"
          ? materials_cost * (percentageSettings.profit / 100)
          : 0; // If profit is fixed, material profits are handled separately

      const equipmentCost = equipment.reduce((total, item) => {
        return total + item.total_cost;
      }, 0);

      const selectedSubcontractors = subcontractors ?? [];
      const { updatedSubcontractors, subcontractorRates, subcontractorProfit } =
        (() => {
          let totalAll = 0;
          let profitSub = 0;
          const updated = selectedSubcontractors.map((sub) => {
            let total = 0;
            if (sub.subcontractor_payment_plan?.toLowerCase() === "daily") {
              total = (Number(sub.price) || 10) * (Number(sub.days) || 0);
            } else if (
              sub.subcontractor_payment_plan?.toLowerCase() === "full"
            ) {
              total = Number(sub.total) || 0;
            }
            sub.total = total;

            // Calculate subcontractor profit based on profit mode
            if (modes.profit === "percentage") {
              profitSub += total * (percentageSettings.profit / 100);
            }

            totalAll += total;
            return {
              ...sub,
              total,
            };
          });
          return {
            updatedSubcontractors: updated,
            subcontractorRates: totalAll,
            subcontractorProfit: profitSub,
          };
        })();

      const servicesCost = services.reduce((total, s) => {
        return total + (s.price ?? 0);
      }, 0);

      // Handle permit cost based on mode (if stored in qsSettings)
      const permitCostMode = modes.permit_cost;
      const permitCost =
        permitCostMode === "percentage"
          ? permit_cost || 0
          : qsSettings?.permit_cost_fixed || 0;
      const laborCost =
        modes.labour === "percentage"
          ? Math.round(materials_cost * (percentageSettings.labour / 100))
          : qsSettings?.labour_fixed || 0;

      // Calculate subtotal based on contract type
      let subtotalBeforeExtras;
      if (contract_type === "full_contract") {
        subtotalBeforeExtras =
          materials_cost + laborCost + subcontractorRates + preliminariesCost;
      } else {
        subtotalBeforeExtras =
          laborCost + preliminariesCost + subcontractorRates;
      }

      // Calculate overhead based on mode
      const overheadAmount =
        modes.overhead === "percentage"
          ? Math.round(
              subtotalBeforeExtras * (percentageSettings.overhead / 100),
            )
          : qsSettings?.overhead_fixed || 0;

      // Calculate contingency based on mode
      const contingencyAmount =
        modes.contingency === "percentage"
          ? Math.round(
              subtotalBeforeExtras * (percentageSettings.contingency / 100),
            )
          : qsSettings?.contingency_fixed || 0;
      const unknownContingencyAmount =
        modes.unknowns_contingency === "percentage"
          ? Math.round(
              subtotalBeforeExtras *
                ((percentageSettings.unknowns_contingency || 0) / 100),
            )
          : qsSettings?.unknown_contingency_amount || 0;

      // Calculate profit based on mode
      const profitAmount =
        modes.profit === "percentage"
          ? Math.round(subcontractorProfit + materialProfits)
          : qsSettings?.profit_fixed || 0;

      const subtotalWithExtras =
        subtotalBeforeExtras +
        overheadAmount +
        contingencyAmount +
        unknownContingencyAmount;
      const totalAmount = Math.round(subtotalWithExtras + profitAmount);

      return {
        labor_cost: laborCost,
        equipment_cost: equipmentCost,
        transport_cost: transport_costs,
        selected_services_cost: servicesCost,
        subcontractors_cost: subcontractorRates,
        subcontractors_profit: subcontractorProfit,
        material_profits: materialProfits,
        distance_km: distance_km,
        permit_cost: permitCost,
        contingency_amount: contingencyAmount,
        subtotal: subtotalBeforeExtras,
        overhead_amount: overheadAmount,
        profit_amount: profitAmount,
        total_amount: totalAmount,
        materials_cost: materials_cost,
        preliminariesCost: preliminariesCost,
        subcontractors: updatedSubcontractors,
        unknown_contingency_amount: unknownContingencyAmount,
        qsSettings: qsSettings,
        percentages: [percentageSettings],
        materialPrices: materials,
        labor: [
          {
            type: percentageSettings.labour ? "calculated" : "fixed",
            percentage: percentageSettings.labour,
            cost: laborCost,
          },
        ],
        equipment: equipment.map((item) => {
          return {
            ...item,
            total_cost: item.total_cost,
          };
        }),
        services: services.map((s) => ({
          id: s.id,
          name: s.name,
          price: s.price ?? 0,
        })),
        regional_multiplier:
          regionalMultipliers.find((r) => r.region === (region || "Nairobi"))
            ?.multiplier || 1,
        contract_type: contract_type,
      };
    } finally {
      setLoading(false);
    }
  };

  return {
    materials,
    equipmentRates,
    services,
    loading,
    updateRegion,
    calculateQuote,
  };
};
