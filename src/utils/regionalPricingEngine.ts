import { supabase } from "@/integrations/supabase/client";
import { geminiService } from "@/services/geminiService";

export type ContractType = "full_contract" | "renovation" | "material_schedule";

export interface RegionalPrice {
  materialId: string;
  materialName: string;
  basePrice: number;
  regionMultiplier: number;
  contractMultiplier: number;
  effectivePrice: number;
  unit: string;
  source: "database" | "ai_estimated" | "fallback";
  confidence: "high" | "medium" | "low";
  contractType?: ContractType;
  breakdown?: {
    materialCost: number;
    laborCost: number;
    transportCost: number;
    margin: number;
  };
}

export interface RegionalMultiplier {
  region: string;
  multiplier: number;
}

const CONTRACT_MULTIPLIERS: Record<ContractType, {
  baseMultiplier: number;
  laborMultiplier: number;
  transportMultiplier: number;
  marginRate: number;
  description: string;
}> = {
  full_contract: {
    baseMultiplier: 1.0,
    laborMultiplier: 1.0,
    transportMultiplier: 1.0,
    marginRate: 0.15,
    description: "Full contract pricing — materials + labor + transport + 15% margin",
  },
  renovation: {
    baseMultiplier: 1.25,
    laborMultiplier: 1.3,
    transportMultiplier: 1.1,
    marginRate: 0.2,
    description: "Renovation pricing — higher due to selective demolition, existing structure work, 25% material uplift",
  },
  material_schedule: {
    baseMultiplier: 0.92,
    laborMultiplier: 0,
    transportMultiplier: 0.85,
    marginRate: 0.08,
    description: "Material-only pricing — supplier rates, no labor, bulk discount applied",
  },
};

export class RegionalPricingEngine {
  private multipliers: RegionalMultiplier[] = [];
  private basePrices: Map<string, any> = new Map();
  private userOverrides: Map<string, any> = new Map();
  private loaded = false;
  private currentRegion = "Nairobi";
  private currentContractType: ContractType = "full_contract";

  constructor(region?: string) {
    if (region) this.currentRegion = region;
  }

  async initialize(userId?: string, region?: string): Promise<void> {
    if (region) this.currentRegion = region;
    try {
      const [multipliersRes, pricesRes] = await Promise.all([
        supabase.from("regional_multipliers").select("*"),
        supabase.from("material_base_prices").select("*"),
      ]);

      if (multipliersRes.data) this.multipliers = multipliersRes.data;
      if (pricesRes.data) {
        for (const p of pricesRes.data) {
          this.basePrices.set(p.id, p);
        }
      }

      if (userId) {
        const overridesRes = await supabase
          .from("user_material_prices")
          .select("*")
          .eq("user_id", userId)
          .eq("region", this.currentRegion);
        if (overridesRes.data) {
          for (const o of overridesRes.data) {
            this.userOverrides.set(o.material_id, o);
          }
        }
      }
      this.loaded = true;
    } catch (error) {
      console.warn("Failed to load pricing data:", error);
      this.loaded = false;
    }
  }

  setContractType(type: ContractType): void {
    this.currentContractType = type;
  }

  getContractType(): ContractType {
    return this.currentContractType;
  }

  getContractConfig(type?: ContractType) {
    return CONTRACT_MULTIPLIERS[type || this.currentContractType];
  }

  getRegionMultiplier(region?: string): number {
    const r = region || this.currentRegion;
    const found = this.multipliers.find(
      (m) => m.region.toLowerCase() === r.toLowerCase(),
    );
    return found?.multiplier || 1.0;
  }

  async getPrice(
    materialId: string,
    materialName: string,
    unit: string,
    options?: {
      region?: string;
      quantity?: number;
      specification?: string;
      contractType?: ContractType;
    },
  ): Promise<RegionalPrice> {
    const region = options?.region || this.currentRegion;
    const ct = options?.contractType || this.currentContractType;
    const regionMultiplier = this.getRegionMultiplier(region);
    const contractCfg = CONTRACT_MULTIPLIERS[ct];
    const contractMultiplier = contractCfg.baseMultiplier;
    const totalMultiplier = regionMultiplier * contractMultiplier;

    const userOverride = this.userOverrides.get(materialId);
    if (userOverride?.price) {
      const effectivePrice = userOverride.price * contractMultiplier;
      return {
        materialId,
        materialName,
        basePrice: userOverride.price,
        regionMultiplier: 1,
        contractMultiplier,
        effectivePrice,
        unit,
        source: "database",
        confidence: "high",
        contractType: ct,
        breakdown: ct === "material_schedule" ? undefined : {
          materialCost: effectivePrice * 0.6,
          laborCost: effectivePrice * 0.25 * contractCfg.laborMultiplier,
          transportCost: effectivePrice * 0.05 * contractCfg.transportMultiplier,
          margin: effectivePrice * contractCfg.marginRate,
        },
      };
    }

    const baseMaterial = this.basePrices.get(materialId);
    if (baseMaterial?.price) {
      const effectivePrice = baseMaterial.price * totalMultiplier;
      return {
        materialId,
        materialName,
        basePrice: baseMaterial.price,
        regionMultiplier,
        contractMultiplier,
        effectivePrice,
        unit,
        source: "database",
        confidence: "high",
        contractType: ct,
        breakdown: ct === "material_schedule" ? undefined : {
          materialCost: effectivePrice * 0.6,
          laborCost: effectivePrice * 0.25 * contractCfg.laborMultiplier,
          transportCost: effectivePrice * 0.05 * contractCfg.transportMultiplier,
          margin: effectivePrice * contractCfg.marginRate,
        },
      };
    }

    if (baseMaterial?.type) {
      return {
        materialId,
        materialName,
        basePrice: 0,
        regionMultiplier,
        contractMultiplier,
        effectivePrice: 0,
        unit,
        source: "database",
        confidence: "medium",
        contractType: ct,
      };
    }

    return this.estimatePriceViaAI(materialName, unit, region, totalMultiplier, ct);
  }

  async sourceMaterialPrices(
    region: string,
    contractType: ContractType,
    materialIds?: string[],
  ): Promise<RegionalPrice[]> {
    const prices: RegionalPrice[] = [];

    if (materialIds) {
      for (const id of materialIds) {
        const base = this.basePrices.get(id);
        if (base) {
          const price = await this.getPrice(id, base.name || base.material_name || id, base.unit || "No", { region, contractType });
          prices.push(price);
        }
      }
    } else {
      for (const [, base] of this.basePrices) {
        const price = await this.getPrice(base.id, base.name || base.material_name || base.id, base.unit || "No", { region, contractType });
        prices.push(price);
      }
    }

    return prices.sort((a, b) => a.materialName.localeCompare(b.materialName));
  }

  async sourceFromAISupplier(
    supplierName: string,
    region: string,
    contractType: ContractType,
  ): Promise<{ supplier: string; prices: RegionalPrice[]; sourcedAt: string }> {
    const baseMaterials = Array.from(this.basePrices.values());
    const prompt = `You are a construction procurement assistant. Generate a supplier quotation for "${supplierName}" in ${region}, Kenya.

Contract type: ${contractType} (${CONTRACT_MULTIPLIERS[contractType].description})

Provide pricing for the following materials as a JSON array:
${baseMaterials.map((m: any) => `- ${m.name || m.material_name || m.id} (${m.unit || "No"})`).join("\n")}

Return ONLY a JSON array of { materialName: string, unit: string, unitPrice: number } with competitive market rates for ${region} in KES.`;

    try {
      if (!geminiService.isAvailable()) return { supplier: supplierName, prices: [], sourcedAt: new Date().toISOString() };

      const response = await geminiService.generateStructuredJSONArray<{
        materialName: string;
        unit: string;
        unitPrice: number;
      }>(
        "You are a construction procurement assistant. Return only valid JSON.",
        prompt,
        { temperature: 0.2 },
      );

      const prices: RegionalPrice[] = response.map((r: any) => ({
        materialId: `supplier-${supplierName.toLowerCase().replace(/\s+/g, "-")}-${r.materialName.toLowerCase().replace(/\s+/g, "-")}`,
        materialName: r.materialName,
        basePrice: r.unitPrice,
        regionMultiplier: 1,
        contractMultiplier: 1,
        effectivePrice: r.unitPrice,
        unit: r.unit,
        source: "ai_estimated" as const,
        confidence: "medium" as const,
        contractType,
      }));

      return { supplier: supplierName, prices, sourcedAt: new Date().toISOString() };
    } catch {
      return { supplier: supplierName, prices: [], sourcedAt: new Date().toISOString() };
    }
  }

  getContractTypeOptions(): Array<{ value: ContractType; label: string; description: string }> {
    return [
      { value: "full_contract", label: "Full Contract", description: CONTRACT_MULTIPLIERS.full_contract.description },
      { value: "renovation", label: "Renovation", description: CONTRACT_MULTIPLIERS.renovation.description },
      { value: "material_schedule", label: "Material Schedule", description: CONTRACT_MULTIPLIERS.material_schedule.description },
    ];
  }

  private async estimatePriceViaAI(
    materialName: string,
    unit: string,
    region: string,
    multiplier: number,
    contractType?: ContractType,
  ): Promise<RegionalPrice> {
    const ct = contractType || this.currentContractType;
    const contractCfg = CONTRACT_MULTIPLIERS[ct];
    try {
      if (!geminiService.isAvailable()) {
        return this.getFallbackPrice(materialName, unit, multiplier, ct);
      }

      const prompt = `You are a construction cost database. Return ONLY a JSON object with the estimated market price for this material in ${region}, Kenya.

Material: "${materialName}"
Unit: "${unit}"
Region: "${region}"
Contract Type: "${ct}" — ${contractCfg.description}

Consider current market rates (2026) for construction materials in ${region}. Return:
{ "price": <number>, "confidence": "high" | "medium" | "low", "notes": "<brief source note>" }`;

      const response = await geminiService.generateStructuredJSON<{
        price: number;
        confidence: string;
        notes: string;
      }>(
        "You are a construction pricing expert for Kenya. Return only valid JSON with numeric price.",
        prompt,
        { temperature: 0.1 },
      );

      const effectivePrice = response.price * multiplier;
      return {
        materialId: `ai-${materialName.toLowerCase().replace(/\s+/g, "-")}`,
        materialName,
        basePrice: response.price,
        regionMultiplier: multiplier,
        contractMultiplier: contractCfg.baseMultiplier,
        effectivePrice,
        unit,
        source: "ai_estimated",
        confidence: response.confidence as "high" | "medium" | "low",
        contractType: ct,
        breakdown: ct === "material_schedule" ? undefined : {
          materialCost: effectivePrice * 0.6,
          laborCost: effectivePrice * 0.25 * contractCfg.laborMultiplier,
          transportCost: effectivePrice * 0.05 * contractCfg.transportMultiplier,
          margin: effectivePrice * contractCfg.marginRate,
        },
      };
    } catch {
      return this.getFallbackPrice(materialName, unit, multiplier, ct);
    }
  }

  private getFallbackPrice(
    materialName: string,
    unit: string,
    multiplier: number,
    contractType?: ContractType,
  ): RegionalPrice {
    const ct = contractType || this.currentContractType;
    const contractCfg = CONTRACT_MULTIPLIERS[ct];
    const fallbacks: Record<string, number> = {
      "cement": 750,
      "sand": 45,
      "ballast": 50,
      "stone": 65,
      "blocks": 25,
      "rebar": 180,
      "steel": 180,
      "timber": 55,
      "paint": 850,
      "tiles": 1200,
      "gravel": 40,
      "murram": 35,
      "hardcore": 30,
    };

    const lower = materialName.toLowerCase();
    let price = 0;
    for (const [key, val] of Object.entries(fallbacks)) {
      if (lower.includes(key)) {
        price = val;
        break;
      }
    }
    if (price === 0) price = unit === "m³" ? 15000 : unit === "m²" ? 1200 : unit === "kg" ? 180 : unit === "No" ? 2500 : 1000;

    const effectivePrice = price * multiplier * contractCfg.baseMultiplier;
    return {
      materialId: `fallback-${materialName.toLowerCase().replace(/\s+/g, "-")}`,
      materialName,
      basePrice: price,
      regionMultiplier: multiplier,
      contractMultiplier: contractCfg.baseMultiplier,
      effectivePrice,
      unit,
      source: "fallback",
      confidence: "low",
      contractType: ct,
    };
  }

  getAllRegions(): string[] {
    const regions = this.multipliers.map((m) => m.region);
    return [...new Set(regions)];
  }
}

export const regionalPricing = new RegionalPricingEngine();
