// © 2025 Jeff. All rights reserved.
// Unauthorized copying, distribution, or modification of this file is strictly prohibited.

import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { apiService } from "@/services/apiService";
import {
  RegionalMultiplier,
  useDynamicPricing,
} from "@/hooks/useDynamicPricing";
import { useUserSettings } from "@/hooks/useUserSettings";
import { EquipmentType } from "@/hooks/useUserSettings";
import { AdditionalService } from "@/hooks/useUserSettings";
import { UserEquipmentRate } from "@/hooks/useUserSettings";
import { UserServiceRate } from "@/hooks/useUserSettings";
import { UserSubcontractorRate } from "@/hooks/useUserSettings";
import { UserMaterialPrice } from "@/hooks/useUserSettings";
import { UserTransportRate } from "@/hooks/useUserSettings";
import { useLocation } from "react-router-dom";
import { Sun } from "lucide-react";
import ConcreteCalculatorForm from "@/components/ConcreteCalculatorForm";
import { ElectricalSystem } from "./useElectricalCalculator";
import { PlumbingSystem } from "./usePlumbingCalculator";
import {
  FinishCalculation,
  FinishElement,
} from "./useUniversalFinishesCalculator";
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
  }, [user, location]);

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

    setEquipmentRates([...merged, ...customEquipmentItems]);
  }, [user]);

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
      // Call backend API with all calculation parameters
      const response = await apiService.calculateQuote({
        include_wastage: params.include_wastage || false,
        location: params.location || "Nairobi",
        region: params.region || "Nairobi",
        distance_km: params.distance_km || 0,
        permit_cost: params.permit_cost || 0,
        contract_type: params.contract_type || "full_contract",
        boq_data: params.boq_data || params.boqData || [],
        equipment: params.equipment || [],
        services: params.services || [],
        subcontractors: params.subcontractors || [],
        preliminaries: params.preliminaries || [],
        percentages: params.percentages || [],
        labor_percentages: params.labor_percentages || 0,
        overhead_percentages: params.overhead_percentages || 0,
        profit_percentages: params.profit_percentages || 0,
        contingency_percentages: params.contingency_percentages || 0,
        unknown_contingency_percentages:
          params.unknown_contingency_percentages || 0,
        qsSettings: params.qsSettings || {},
        transport_costs: params.distance_km || 0,
      });

      // Backend returns the result object directly
      if (response) {
        // Add material prices from hook state and regional multiplier
        return {
          ...response.result,
          materialPrices: materials,
          regional_multiplier:
            regionalMultipliers.find(
              (r) => r.region === (params.region || "Nairobi"),
            )?.multiplier || 1,
        };
      }
    } catch (error) {
      console.error("Error calculating quote:", error);
      throw error;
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
