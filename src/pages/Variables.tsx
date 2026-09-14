// © 2025 Jeff. All rights reserved.
// Unauthorized copying, distribution, or modification of this file is strictly prohibited.

import { useState, useEffect, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { UserTransportRate, useUserSettings } from "@/hooks/useUserSettings";
import { useDynamicPricing } from "@/hooks/useDynamicPricing";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import {
  DollarSign,
  Wrench,
  Truck,
  Users,
  Building,
  Plus,
  Edit,
  Save,
  Trash,
  Loader,
  Bot,
  Sparkles,
  X,
} from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import renderMaterialEditor from "@/components/RenderMaterialEditor";
import { geminiService } from "@/services/geminiService";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
const Variables = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const { profile, user } = useAuth();
  const [loading, setLoading] = useState(false);
  const location = useLocation();
  const [services, setServices] = useState<any[]>([]);
  const {
    equipmentTypes,
    additionalServices,
    equipmentRates,
    customEquipment,
    customMaterials,
    serviceRates,
    updateEquipmentRate,
    updateTransportRate,
    updateServiceRate,
    updateSubcontractorRate,
    addCustomEquipment,
    updateCustomEquipment,
    deleteCustomEquipment,
    addCustomMaterial,
    updateCustomMaterial,
    deleteCustomMaterial,
  } = useUserSettings();
  const {
    materialBasePrices,
    userMaterialPrices,
    regionalMultipliers,
    updateMaterialPrice,
    getEffectiveMaterialPrice,
    getEffectiveMaterialPriceSingle,
    updateMaterialPriceSingle,
  } = useDynamicPricing();
  const [tempValues, setTempValues] = useState<{
    [key: string]: number | string;
  }>({});
  const [showAddEquipment, setShowAddEquipment] = useState(false);
  const [newEquipment, setNewEquipment] = useState({
    name: "",
    dailyRate: 0,
    hourlyRate: 0,
    unit: "day",
    description: "",
  });
  const [editingEquipment, setEditingEquipment] = useState<string | null>(null);
  const [showAddMaterial, setShowAddMaterial] = useState(false);
  const [newMaterial, setNewMaterial] = useState({
    name: "",
    pricePerUnit: 0,
    unit: "unit",
    category: "",
    description: "",
    type: {} as Record<string, any>,
  });
  const [editingMaterial, setEditingMaterial] = useState<string | null>(null);
  const [materialInputMode, setMaterialInputMode] = useState<"simple" | "json">(
    "simple",
  );
  const [materialJsonInput, setMaterialJsonInput] = useState(
    '[\n  {\n    "material_name": "Custom Tile",\n    "price_per_unit": 2500,\n    "unit": "sq m",\n    "category": "Flooring",\n    "type": {\n      "thickness_mm": 10,\n      "color": "white",\n      "finish": "glossy",\n      "origin": "Italy"\n    }\n  }\n]',
  );
  const fetchRates = async () => {
    if (!profile?.id) return;
    setLoading(true);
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
        source: userRate ? "user" : service.price != null ? "base" : "none",
      };
    });
    setServices(merged);
    setLoading(false);
  };

  useEffect(() => {
    if (user && profile !== null) {
      fetchTransportRates();
      fetchRates();
    }
  }, [user, profile]);

  // Handle material editing
  useEffect(() => {
    if (editingMaterial && customMaterials) {
      const material = customMaterials.find((m) => m.id === editingMaterial);
      if (material) {
        // Safely parse type field - it may come as object or need parsing
        let parsedType = {};
        try {
          if (material.type) {
            if (typeof material.type === "string") {
              parsedType = JSON.parse(material.type);
            } else if (typeof material.type === "object") {
              parsedType = material.type;
            }
          }
        } catch (e) {
          console.error("Error parsing material type:", e);
          parsedType = {};
        }

        setNewMaterial({
          name: material.material_name,
          pricePerUnit: material.price_per_unit || 0,
          unit: material.unit || "unit",
          category: material.category || "",
          description: material.description || "",
          type: parsedType,
        });
        setShowAddMaterial(true);
      }
    }
  }, [editingMaterial, customMaterials]);

  type SaveType =
    | "material"
    | "equipment"
    | "service"
    | "subcontractor"
    | "transport"
    | "material_no_type";
  const [transportRates, setTransportRates] = useState<UserTransportRate[]>([]);

  const fetchTransportRates = useCallback(async () => {
    if (!profile?.id) return;
    const { data: baseRates, error: baseError } = await supabase
      .from("transport_rates")
      .select("*");
    const { data: overrides, error: overrideError } = await supabase
      .from("user_transport_rates")
      .select("region, cost_per_km, base_cost")
      .eq("user_id", profile.id);
    if (baseError) console.error("Base transport rates error:", baseError);
    if (overrideError) console.error("Overrides error:", overrideError);
    const allRegions = [
      "Nairobi",
      "Mombasa",
      "Kisumu",
      "Nakuru",
      "Eldoret",
      "Thika",
      "Machakos",
    ];
    const merged = allRegions.map((region) => {
      const base = baseRates.find(
        (r) => r.region.toLowerCase() === region.toLowerCase(),
      );
      const userRate = overrides?.find(
        (o) => o.region.toLowerCase() === region.toLowerCase(),
      );
      return {
        id: profile.id,
        region,
        cost_per_km: userRate?.cost_per_km ?? base?.cost_per_km ?? 50,
        base_cost: userRate?.base_cost ?? base?.base_cost ?? 500,
        source: userRate ? "user" : base ? "base" : "default",
      };
    });
    setTransportRates(merged);
  }, [user, profile?.id]);

  const handleSaveEquipment = async (
    equipmentTypeId: string,
    rate: number,
    quantity: number,
    unit: string,
  ) => {
    setLoading(true);
    try {
      await updateEquipmentRate(equipmentTypeId, rate, quantity, unit);
      // Clear temp values for this equipment after successful save
      setTempValues((prev) => {
        const newValues = { ...prev };
        delete newValues[`equipment-rate-${equipmentTypeId}`];
        delete newValues[`equipment-quantity-${equipmentTypeId}`];
        delete newValues[`equipment-unit-${equipmentTypeId}`];
        return newValues;
      });
      toast({
        title: "Success",
        description: "Equipment rate updated successfully",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update equipment rate",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleAddCustomEquipment = async () => {
    if (!newEquipment.name.trim()) {
      toast({
        title: "Error",
        description: "Equipment name is required",
        variant: "destructive",
      });
      return;
    }
    setLoading(true);
    try {
      const { error } = await addCustomEquipment(
        newEquipment.name,
        newEquipment.dailyRate,
        newEquipment.hourlyRate,
        newEquipment.description,
        newEquipment.unit,
      );
      if (error) throw new Error(error);
      toast({
        title: "Success",
        description: "Custom equipment added successfully",
      });
      setNewEquipment({
        name: "",
        dailyRate: 0,
        hourlyRate: 0,
        unit: "day",
        description: "",
      });
      setShowAddEquipment(false);
    } catch (error) {
      toast({
        title: "Error",
        description:
          error instanceof Error ? error.message : "Failed to add equipment",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateCustomEquipment = async (
    equipmentId: string,
    equipment: any,
  ) => {
    setLoading(true);
    try {
      const { error } = await updateCustomEquipment(
        equipmentId,
        equipment.equipment_name,
        equipment.daily_rate,
        equipment.hourly_rate,
        equipment.description,
      );
      if (error) throw new Error(error);
      toast({
        title: "Success",
        description: "Custom equipment updated successfully",
      });
      setEditingEquipment(null);
    } catch (error) {
      toast({
        title: "Error",
        description:
          error instanceof Error ? error.message : "Failed to update equipment",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteCustomEquipment = async (equipmentId: string) => {
    setLoading(true);
    try {
      const { error } = await deleteCustomEquipment(equipmentId);
      if (error) throw new Error(error);
      toast({
        title: "Success",
        description: "Custom equipment deleted successfully",
      });
    } catch (error) {
      toast({
        title: "Error",
        description:
          error instanceof Error ? error.message : "Failed to delete equipment",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleAddCustomMaterial = async () => {
    if (!newMaterial.name.trim()) {
      toast({
        title: "Error",
        description: "Material name is required",
        variant: "destructive",
      });
      return;
    }
    setLoading(true);
    try {
      if (editingMaterial) {
        // Update existing material
        const { error } = await updateCustomMaterial(
          editingMaterial,
          newMaterial.name,
          newMaterial.pricePerUnit,
          newMaterial.unit,
          newMaterial.category || undefined,
          newMaterial.description || undefined,
          Object.keys(newMaterial.type).length > 0
            ? newMaterial.type
            : undefined,
        );
        if (error) throw new Error(error);
        toast({
          title: "Success",
          description: "Custom material updated successfully",
        });
      } else {
        // Add new material
        const { error } = await addCustomMaterial(
          newMaterial.name,
          newMaterial.pricePerUnit,
          newMaterial.unit,
          newMaterial.category || undefined,
          newMaterial.description || undefined,
          Object.keys(newMaterial.type).length > 0
            ? newMaterial.type
            : undefined,
        );
        if (error) throw new Error(error);
        toast({
          title: "Success",
          description: "Custom material added successfully",
        });
      }
      setNewMaterial({
        name: "",
        pricePerUnit: 0,
        unit: "unit",
        category: "",
        description: "",
        type: {},
      });
      setShowAddMaterial(false);
      setEditingMaterial(null);
    } catch (error) {
      toast({
        title: "Error",
        description:
          error instanceof Error ? error.message : "Failed to save material",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteCustomMaterial = async (materialId: string) => {
    setLoading(true);
    try {
      const { error } = await deleteCustomMaterial(materialId);
      if (error) throw new Error(error);
      toast({
        title: "Success",
        description: "Custom material deleted successfully",
      });
    } catch (error) {
      toast({
        title: "Error",
        description:
          error instanceof Error ? error.message : "Failed to delete material",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleAddMaterialsFromJSON = async () => {
    try {
      const parsed = JSON.parse(materialJsonInput);
      if (!Array.isArray(parsed)) {
        throw new Error("JSON must be an array of materials");
      }
      if (parsed.length === 0) {
        throw new Error("Array is empty");
      }
      setLoading(true);
      let successCount = 0;
      let errorCount = 0;

      for (const material of parsed) {
        if (!material.material_name || !material.price_per_unit) {
          errorCount++;
          continue;
        }
        const { error } = await addCustomMaterial(
          material.material_name,
          parseFloat(material.price_per_unit),
          material.unit || "unit",
          material.category || undefined,
          material.description || undefined,
          material.type || undefined,
        );
        if (error) {
          errorCount++;
        } else {
          successCount++;
        }
      }

      setLoading(false);
      if (successCount > 0) {
        toast({
          title: "Success",
          description: `${successCount} material(s) added successfully${
            errorCount > 0 ? `, ${errorCount} failed` : ""
          }`,
        });
      } else {
        toast({
          title: "Error",
          description: `Failed to add ${errorCount} material(s)`,
          variant: "destructive",
        });
      }

      setMaterialJsonInput("[]");
      setMaterialInputMode("simple");
      setShowAddMaterial(false);
    } catch (error) {
      toast({
        title: "Error",
        description:
          error instanceof Error ? error.message : "Invalid JSON format",
        variant: "destructive",
      });
    }
  };

  const handleSave = async (
    material_type: string | undefined,
    type: SaveType,
    id: string,
    name: string,
    value: any,
    index?: number,
  ) => {
    setLoading(true);
    try {
      const userRegion = profile?.location || "Nairobi";
      switch (type) {
        case "material_no_type":
          await updateMaterialPriceSingle(id, name, value, userRegion);
          break;
        case "material":
          await updateMaterialPrice(
            material_type,
            id,
            userRegion,
            value,
            index,
          );
          break;
        case "service":
          await updateServiceRate(id, value);
          break;
        case "subcontractor":
          await updateSubcontractorRate(id, value);
          await fetchRates();
          break;
        case "transport": {
          const [region, field] = id.split("-");
          const currentRate = transportRates.find((r) => r.region === region);
          if (field === "km") {
            await updateTransportRate(
              region,
              value,
              currentRate?.base_cost || 500,
            );
          } else {
            await updateTransportRate(
              region,
              currentRate?.cost_per_km || 50,
              value,
            );
          }
          fetchTransportRates();
          break;
        }
      }
      toast({
        title: "Success",
        description: "Variable updated successfully",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update variable",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };
  const [showAIAssistant, setShowAIAssistant] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiSuggestion, setAiSuggestion] = useState<string | null>(null);
  const [aiQuery, setAiQuery] = useState("");

  const handleAIQuery = async () => {
    if (!aiQuery.trim() || !geminiService.isAvailable()) return;
    setAiLoading(true);
    setAiSuggestion(null);
    try {
      const result = await geminiService.generateWithSystemPrompt(
        "You are a Kenyan construction pricing expert. Provide concise market price intelligence.",
        `Query: ${aiQuery}\n\nProvide current market rates for Kenyan construction in KES. Be specific with numbers.`,
        { temperature: 0.2, maxTokens: 500 },
      );
      setAiSuggestion(result);
    } catch {
      setAiSuggestion("AI pricing lookup failed. Check your Gemini key.");
    } finally {
      setAiLoading(false);
    }
  };

  if (!user) {
    navigate("/dashboard");
  }
  return (
    <div className="w-full min-h-screen animate-fade-in bg-white dark:bg-gray-950 text-gray-900 dark:text-white">
      <div className="w-full px-3 py-5 sm:px-6 sm:py-6 min-h-[calc(100vh-4rem)] overflow-visible">
        <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center mb-6 animate-fade-in">
          <div>
            <span className="text-gray-400 dark:text-white/40 text-[10px] font-bold uppercase tracking-[2px]">
              Pricing Setup
            </span>
            <h2 className="mt-1 text-2xl tracking-tight text-gray-900 dark:text-white">
              Variables & <span className="text-[#D85C2C]">Pricing</span>
            </h2>
            <p className="mt-1 text-xs text-gray-500 dark:text-[#7f8a97]">
              Configure all pricing variables for your construction projects.
            </p>
          </div>
        </div>

        <Tabs defaultValue="materials" className="w-full">
          <TabsList className="grid w-full grid-cols-5 gap-1 rounded-2xl border border-gray-200 dark:border-white/10 bg-gray-100 dark:bg-[#0f141b] p-1.5 shadow-sm mb-6">
            {[
              { value: "materials", icon: Building, label: "Materials" },
              { value: "equipment", icon: Wrench, label: "Equipment" },
              { value: "transport", icon: Truck, label: "Transport" },
              { value: "services", icon: Plus, label: "Services" },
              { value: "subcontractors", icon: Users, label: "Subcontractors" },
            ].map((tab) => (
              <TabsTrigger
                key={tab.value}
                value={tab.value}
                className="inline-flex items-center justify-center gap-1.5 rounded-2xl px-2 py-2.5 text-xs font-medium sm:text-sm data-[state=active]:bg-white dark:data-[state=active]:bg-[#131923] data-[state=active]:text-gray-900 dark:data-[state=active]:text-white data-[state=active]:shadow-sm text-gray-500 dark:text-[#98a3b0] hover:text-gray-700 dark:hover:text-white"
              >
                <tab.icon className="h-4 w-4 shrink-0" />
                <span className="hidden md:inline">{tab.label}</span>
              </TabsTrigger>
            ))}
          </TabsList>

          <TabsContent
            value="materials"
            className="space-y-3 sm:space-y-4 animate-fade-in"
          >
            <div className="animate-slide-in">
              <div className="mb-4 flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#D85C2C]/10 text-[#D85C2C] dark:bg-[#D85C2C]/15">
                  <Building className="h-4 w-4" />
                </span>
                <div>
                  <h3 className="text-lg font-semibold tracking-tight text-gray-900 dark:text-white">Material Prices</h3>
                  <p className="text-xs text-gray-500 dark:text-[#7f8a97]">
                    Base rates · {profile?.location || "Nairobi"} region
                  </p>
                </div>
              </div>
              <div className="mb-4 rounded-xl border border-gray-200 dark:border-white/10 bg-gray-50 dark:bg-[#0f141b] p-3 sm:p-4">
                <p className="text-xs sm:text-sm text-gray-600 dark:text-white/75">
                  <strong className="font-semibold text-gray-900 dark:text-white">Region:</strong> {profile?.location || "Nairobi"} — prices include regional multipliers for base prices.
                </p>
              </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                  {materialBasePrices.map((material) => {
                    const userRegion = profile?.location || "Nairobi";
                    const userOverride = userMaterialPrices.find(
                      (p) =>
                        p.material_id === material.id &&
                        p.region === userRegion,
                    );
                    const effectivePrice = getEffectiveMaterialPriceSingle(
                      material.id,
                      userRegion,
                    );
                    const isCustomPrice = !!userOverride;
                    return (
                      <div key={material.id} className="p-4 border rounded-lg bg-white dark:bg-gray-800">
                        <div className="flex justify-between items-center mb-2">
                          <div>
                            <h4 className="text-sm font-semibold tracking-tight text-gray-900 dark:text-white">{material.name}</h4>
                            {material.description && (
                              <p className="text-xs text-gray-500 dark:text-[#7f8a97]">
                                {material.description}
                              </p>
                            )}
                          </div>
                          <div className="text-right">
                            <Badge
                              className="rounded-r-full rounded-bl-full rounded-tl-none bg-gray-200/70 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-gray-600 dark:bg-white/10 dark:text-white/70"
                              variant="secondary"
                            >
                              {material.unit}
                            </Badge>
                            {isCustomPrice && (
                              <Badge
                                variant="outline"
                                className="ml-1 text-xs"
                              >
                                Custom
                              </Badge>
                            )}
                          </div>
                        </div>
                          <div className="space-y-2">
                            {![
                              "Bricks",
                              "Doors",
                              "Windows",
                              "DPC",
                              "Rebar",
                              "Window Frames",
                              "Door Frames",
                              "Ceiling",
                              "Cable",
                              "Flooring",
                              "Accesories",
                              "BRC Mesh",
                              "Fasteners",
                              "Fixtures",
                              "Glazing",
                              "Insulation",
                              "Paint",
                              "Sealant",
                              "Pipes",
                              "Hoop Iron",
                              "Outlets",
                              "Countertops",
                              "Polythene",
                              "Insulation",
                              "Joinery",
                              "Lighting",
                              "Roof-Covering",
                              "Timber",
                              "UnderLayment",
                              "Wall-Finishes",
                              "Waterproof",
                            ].includes(material.name) && (
                              <div className="text-sm text-gray-500 dark:text-[#7f8a97]">
                                Base: KSh {material.price.toLocaleString()}
                                {!isCustomPrice && (
                                  <span className="text-xs ml-1">
                                    (
                                    {regionalMultipliers.find(
                                      (r) => r.region === userRegion,
                                    )?.multiplier || 1}
                                    )
                                  </span>
                                )}
                              </div>
                            )}
                            {![
                              "Bricks",
                              "Doors",
                              "Windows",
                              "Rebar",
                              "Window Frames",
                              "Door Frames",
                              "Ceiling",
                              "Sealant",
                              "Cable",
                              "Flooring",
                              "Accesories",
                              "BRC Mesh",
                              "Fasteners",
                              "Fixtures",
                              "DPC",
                              "Glazing",
                              "Countertops",
                              "Insulation",
                              "Paint",
                              "Pipes",
                              "Outlets",
                              "Insulation",
                              "Hoop Iron",
                              "Joinery",
                              "Lighting",
                              "Polythene",
                              "Roof-Covering",
                              "Timber",
                              "UnderLayment",
                              "Wall-Finishes",
                              "Waterproof",
                            ].includes(material.name) && (
                              <div className="flex items-center space-x-2">
                                <Input
                                  type="number"
                                  min="0"
                                  placeholder={effectivePrice.toLocaleString()}
                                  onChange={(e) =>
                                    setTempValues({
                                      ...tempValues,
                                      [`material-${material.id}`]:
                                        parseFloat(e.target.value) || 0,
                                    })
                                  }
                                  className="flex-1"
                                />
                                <Button
                                  size="sm"
                                  onClick={() =>
                                    handleSave(
                                      undefined,
                                      "material_no_type",
                                      material.id,
                                      material.name,
                                      tempValues[`material-${material.id}`] ||
                                        effectivePrice,
                                      0,
                                    )
                                  }
                                  disabled={loading}
                                >
                                  <Save className="w-4 h-4 text-white" />
                                </Button>
                              </div>
                            )}
                            {![
                              "Bricks",
                              "Doors",
                              "Windows",
                              "Rebar",
                              "Window Frames",
                              "Door Frames",
                              "Ceiling",
                              "Cable",
                              "Flooring",
                              "Sealant",
                              "DPC",
                              "Accesories",
                              "BRC Mesh",
                              "Fasteners",
                              "Fixtures",
                              "Glazing",
                              "Insulation",
                              "Paint",
                              "Pipes",
                              "Outlets",
                              "Polythene",
                              "Insulation",
                              "Countertops",
                              "Hoop Iron",
                              "Joinery",
                              "Lighting",
                              "Roof-Covering",
                              "Timber",
                              "UnderLayment",
                              "Wall-Finishes",
                              "Waterproof",
                            ].includes(material.name) && (
                              <div className="text-xs text-emerald-600 font-medium">
                                Current: KSh {effectivePrice.toLocaleString()}
                              </div>
                            )}
                          </div>
                          {renderMaterialEditor(
                            material,
                            tempValues,
                            setTempValues,
                            handleSave,
                            materialBasePrices,
                            userMaterialPrices,
                            regionalMultipliers,
                            userRegion,
                            getEffectiveMaterialPrice,
                          )}
                        </div>
                    );
                  })}
                </div>
              </div>

              {/* Custom Materials Section */}
            <div className="animate-slide-in">
              <div className="mb-4 flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300">
                  <Building className="h-4 w-4" />
                </span>
                <div>
                  <h3 className="text-lg font-semibold tracking-tight text-gray-900 dark:text-white">My Custom Materials</h3>
                  <p className="text-xs text-gray-500 dark:text-[#7f8a97]">
                    Your own catalogue · overrides base prices
                  </p>
                </div>
                <Button
                  size="sm"
                  onClick={() => setShowAddMaterial(!showAddMaterial)}
                  className="ml-auto rounded-full bg-[#D85C2C] px-4 py-2 text-xs font-bold text-white shadow-[0_8px_20px_rgba(216,92,44,0.28)] hover:bg-[#e3733a]"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add Material
                </Button>
              </div>
                {showAddMaterial && (
                  <div className="mb-4 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border">
                    <div className="flex gap-2 mb-4">
                      <Button
                        size="sm"
                        variant={
                          materialInputMode === "simple" ? "default" : "outline"
                        }
                        onClick={() => setMaterialInputMode("simple")}
                      >
                        Single Material
                      </Button>
                      <Button
                        size="sm"
                        variant={
                          materialInputMode === "json" ? "default" : "outline"
                        }
                        onClick={() => setMaterialInputMode("json")}
                      >
                        Bulk (JSON)
                      </Button>
                    </div>

                    {materialInputMode === "simple" && (
                      <>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                          <div className="space-y-2">
                            <Label>Material Name *</Label>
                            <Input
                              placeholder="e.g., Custom Stone, Imported Tile"
                              value={newMaterial.name}
                              onChange={(e) =>
                                setNewMaterial({
                                  ...newMaterial,
                                  name: e.target.value,
                                })
                              }
                            />
                          </div>
                          <div className="space-y-2">
                            <Label>Price Per Unit (KSh)</Label>
                            <Input
                              type="number"
                              placeholder="5000"
                              value={newMaterial.pricePerUnit}
                              onChange={(e) =>
                                setNewMaterial({
                                  ...newMaterial,
                                  pricePerUnit: parseFloat(e.target.value) || 0,
                                })
                              }
                            />
                          </div>
                          <div className="space-y-2">
                            <Label>Unit</Label>
                            <Select
                              value={newMaterial.unit}
                              onValueChange={(value) =>
                                setNewMaterial({
                                  ...newMaterial,
                                  unit: value,
                                })
                              }
                            >
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="unit">Unit</SelectItem>
                                <SelectItem value="sq m">
                                  Square Meter (sq m)
                                </SelectItem>
                                <SelectItem value="bag">Bag</SelectItem>
                                <SelectItem value="kg">
                                  Kilogram (kg)
                                </SelectItem>
                                <SelectItem value="liter">Liter</SelectItem>
                                <SelectItem value="meter">Meter (m)</SelectItem>
                                <SelectItem value="pcs">
                                  Pieces (pcs)
                                </SelectItem>
                                <SelectItem value="set">Set</SelectItem>
                                <SelectItem value="day">Day</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="space-y-2">
                            <Label>Category (Optional)</Label>
                            <Input
                              placeholder="e.g., Flooring, Paint, Finishing"
                              value={newMaterial.category}
                              onChange={(e) =>
                                setNewMaterial({
                                  ...newMaterial,
                                  category: e.target.value,
                                })
                              }
                            />
                          </div>
                          <div className="space-y-2 md:col-span-2">
                            <Label>Description</Label>
                            <Input
                              placeholder="Additional details about this material"
                              value={newMaterial.description}
                              onChange={(e) =>
                                setNewMaterial({
                                  ...newMaterial,
                                  description: e.target.value,
                                })
                              }
                            />
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            onClick={handleAddCustomMaterial}
                            disabled={loading}
                            className="rounded-full bg-[#D85C2C] px-4 py-2 text-xs font-bold text-white shadow-[0_8px_20px_rgba(216,92,44,0.28)] hover:bg-[#e3733a]"
                          >
                            {loading ? (
                              <Loader className="w-4 h-4 animate-spin" />
                            ) : editingMaterial ? (
                              <>
                                <Save className="w-4 h-4 mr-1" />
                                Save
                              </>
                            ) : (
                              <>
                                <Plus className="w-4 h-4 mr-1" />
                                Add
                              </>
                            )}
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setShowAddMaterial(false);
                              setEditingMaterial(null);
                              setNewMaterial({
                                name: "",
                                pricePerUnit: 0,
                                unit: "unit",
                                category: "",
                                description: "",
                                type: {},
                              });
                            }}
                          >
                            Cancel
                          </Button>
                        </div>
                      </>
                    )}

                    {materialInputMode === "json" && (
                      <>
                        <div className="space-y-2 mb-4">
                          <Label>Materials JSON Array</Label>
                          <Textarea
                            placeholder={`[\n  {\n    "material_name": "Custom Tile",\n    "price_per_unit": 2500,\n    "unit": "sq m",\n    "category": "Flooring",\n    "description": "Italian marble tile"\n  }\n]`}
                            value={materialJsonInput}
                            onChange={(e) =>
                              setMaterialJsonInput(e.target.value)
                            }
                            rows={8}
                            className="font-mono text-sm"
                          />
                          <p className="text-xs text-gray-500 dark:text-[#7f8a97]">
                            Required fields: material_name, price_per_unit.
                            Optional: unit, category, description
                            <br />
                            <span className="text-xs">
                              Valid units: unit, sq m, bag, kg, liter, meter,
                              pcs, set, day
                            </span>
                          </p>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            onClick={handleAddMaterialsFromJSON}
                            disabled={loading}
                            className="rounded-full bg-[#D85C2C] px-4 py-2 text-xs font-bold text-white shadow-[0_8px_20px_rgba(216,92,44,0.28)] hover:bg-[#e3733a]"
                          >
                            {loading ? (
                              <Loader className="w-4 h-4 animate-spin" />
                            ) : (
                              <>
                                <Plus className="w-4 h-4 mr-1" />
                                Add Materials
                              </>
                            )}
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setShowAddMaterial(false);
                              setMaterialJsonInput("[]");
                            }}
                          >
                            Cancel
                          </Button>
                        </div>
                      </>
                    )}
                  </div>
                )}

                {customMaterials && customMaterials.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                    {customMaterials.map((material) => (
                      <div
                        key={material.id}
                        className="border-blue-200 dark:border-blue-800 p-4 border rounded-lg bg-white dark:bg-gray-800"
                      >
                        <div className="flex justify-between items-start mb-3">
                          <div>
                            <h4 className="text-sm font-semibold tracking-tight text-gray-900 dark:text-white">
                              {material.material_name}
                            </h4>
                            {material.description && (
                              <p className="text-sm text-gray-500 dark:text-[#7f8a97]">
                                {material.description}
                              </p>
                            )}
                            {material.category && (
                              <Badge
                                variant="secondary"
                                className="text-xs mt-1"
                              >
                                {material.category}
                              </Badge>
                            )}
                          </div>
                          <div className="flex gap-1">
                            <Button
                              size="icon"
                              variant="outline"
                              onClick={() => setEditingMaterial(material.id)}
                            >
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button
                                size="icon"
                                variant="destructive"
                                onClick={() =>
                                  handleDeleteCustomMaterial(material.id)
                                }
                                disabled={loading}
                              >
                                <Trash className="w-4 h-4" />
                              </Button>
                            </div>
                          </div>
                          <div className="grid grid-cols-2 gap-2 text-sm">
                            <div>
                              <span className="text-gray-500 dark:text-[#7f8a97]">
                                Price:
                              </span>
                              <p className="">
                                KSh{" "}
                                {material.price_per_unit?.toLocaleString() || 0}
                              </p>
                            </div>
                            <div>
                              <span className="text-gray-500 dark:text-[#7f8a97]">
                                Unit:
                              </span>
                              <p className="">{material.unit}</p>
                            </div>
                          </div>
                        </div>
                      ))}
                  </div>
                ) : (
                  <div className="p-4 text-center text-gray-500 dark:text-[#7f8a97] rounded-lg bg-gray-50 dark:bg-[#0f141b]/20">
                    No custom materials added yet. Click "Add Material" to
                    create one.
                  </div>
                )}
              </div>
            </TabsContent>

            <TabsContent value="equipment" className="space-y-4 animate-fade-in">
              <div className="animate-slide-in">
              <div className="mb-4 flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                  <Wrench className="h-4 w-4" />
                </span>
                <div>
                  <h3 className="text-lg font-semibold tracking-tight text-gray-900 dark:text-white">Equipment Daily Rates</h3>
                  <p className="text-xs text-gray-500 dark:text-[#7f8a97]">
                    Default hire rates · save overrides per item
                  </p>
                </div>
              </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {equipmentTypes.map((equipment) => {
                    const userRate = equipmentRates.find(
                      (r) => r.equipment_type_id === equipment.id,
                    );
                    const currentRate = userRate
                      ? userRate.rate_per_unit
                      : equipment.rate_per_unit;
                    const usageQuantity = userRate
                      ? userRate.usage_quantity
                      : equipment.usage_quantity;
                    const usageUnit = userRate
                      ? userRate.usage_unit
                      : equipment.usage_unit;

                    // Get current temp values for this equipment
                    const tempRate = tempValues[
                      `equipment-rate-${equipment.id}`
                    ] as number | undefined;
                    const tempQuantity = tempValues[
                      `equipment-quantity-${equipment.id}`
                    ] as number | undefined;
                    const tempUnit = tempValues[
                      `equipment-unit-${equipment.id}`
                    ] as string | undefined;

                    const displayRate =
                      tempRate !== undefined ? tempRate : currentRate;
                    const displayQuantity =
                      tempQuantity !== undefined ? tempQuantity : usageQuantity;
                    const displayUnit =
                      tempUnit !== undefined ? tempUnit : usageUnit;

                    return (
                      <div key={equipment.id} className="card-hover p-4 border rounded-lg bg-white dark:bg-gray-800">
                        <div className="flex justify-between items-center mb-2">
                          <h4 className="text-sm font-semibold tracking-tight text-gray-900 dark:text-white">{equipment.name}</h4>
                          <Badge
                            className="rounded-r-full rounded-bl-full rounded-tl-none bg-gray-200/70 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-gray-600 dark:bg-white/10 dark:text-white/70"
                            variant="secondary"
                          >
                            KSh {displayRate?.toLocaleString()}/{displayUnit}
                          </Badge>
                          </div>
                          {equipment.description && (
                            <p className="text-sm text-gray-500 dark:text-[#7f8a97] mb-3">
                              {equipment.description}
                            </p>
                          )}
                          <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-2">
                              <Label htmlFor={`rate-${equipment.id}`}>
                                Rate (KSh)
                              </Label>
                              <Input
                                id={`rate-${equipment.id}`}
                                type="number"
                                min="0"
                                step="0.01"
                                value={
                                  tempRate !== undefined
                                    ? tempRate
                                    : currentRate || ""
                                }
                                onChange={(e) =>
                                  setTempValues({
                                    ...tempValues,
                                    [`equipment-rate-${equipment.id}`]:
                                      parseFloat(e.target.value) || 0,
                                  })
                                }
                                className="flex-1"
                              />
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor={`unit-${equipment.id}`}>
                                Unit
                              </Label>
                              <Select
                                value={tempUnit || usageUnit || "day"}
                                onValueChange={(value) =>
                                  setTempValues({
                                    ...tempValues,
                                    [`equipment-unit-${equipment.id}`]: value,
                                  })
                                }
                              >
                                <SelectTrigger id={`unit-${equipment.id}`}>
                                  <SelectValue placeholder="Select unit" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="hour">Hour</SelectItem>
                                  <SelectItem value="day">Day</SelectItem>
                                  <SelectItem value="week">Week</SelectItem>
                                  <SelectItem value="month">Month</SelectItem>
                                  <SelectItem value="unit">Unit</SelectItem>
                                  <SelectItem value="trip">Trip</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                            <div className="flex items-end space-y-2">
                              <Button
                                size="sm"
                                onClick={() => {
                                  const rateToSave =
                                    tempRate !== undefined
                                      ? tempRate
                                      : currentRate;
                                  const quantityToSave =
                                    tempQuantity !== undefined
                                      ? tempQuantity
                                      : usageQuantity;
                                  const unitToSave =
                                    tempUnit !== undefined
                                      ? tempUnit
                                      : usageUnit;

                                  handleSaveEquipment(
                                    equipment.id,
                                    rateToSave,
                                    quantityToSave,
                                    unitToSave,
                                  );
                                }}
                                disabled={loading}
                                className="w-full text-white"
                              >
                                {loading ? (
                                  <Loader className="w-4 h-4 animate-spin" />
                                ) : (
                                  <>
                                    <Save className="w-4 h-4 mr-1" />
                                    Save
                                  </>
                                )}
                              </Button>
                            </div>
                          </div>
                          {(tempRate !== undefined ||
                            tempQuantity !== undefined ||
                            tempUnit !== undefined) && (
                            <div className="mt-2 text-xs text-gray-500 dark:text-[#7f8a97]">
                              Unsaved changes
                            </div>
                          )}
                        </div>
                    );
                  })}
                </div>
              </div>

              {/* Custom Equipment Section */}
            <div className="animate-slide-in">
              <div className="mb-4 flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-green-100 text-green-700 dark:bg-green-500/15 dark:text-green-300">
                  <Wrench className="h-4 w-4" />
                </span>
                <div>
                  <h3 className="text-lg font-semibold tracking-tight text-gray-900 dark:text-white">My Custom Equipment</h3>
                  <p className="text-xs text-gray-500 dark:text-[#7f8a97]">
                    Your own plant & machinery rates
                  </p>
                </div>
                <Button
                  size="sm"
                  onClick={() => setShowAddEquipment(!showAddEquipment)}
                  className="ml-auto rounded-full bg-green-600 px-4 py-2 text-xs font-bold text-white shadow-[0_8px_20px_rgba(22,163,74,0.28)] hover:bg-green-700"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add Equipment
                </Button>
              </div>
                {showAddEquipment && (
                  <div className="mb-4 p-4 bg-green-50 dark:bg-green-900/20 rounded-lg border">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                      <div className="space-y-2">
                        <Label>Equipment Name *</Label>
                        <Input
                          placeholder="e.g., Excavator, Crane, Scaffolding"
                          value={newEquipment.name}
                          onChange={(e) =>
                            setNewEquipment({
                              ...newEquipment,
                              name: e.target.value,
                            })
                          }
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Description (Optional)</Label>
                        <Input
                          placeholder="Additional details"
                          value={newEquipment.description}
                          onChange={(e) =>
                            setNewEquipment({
                              ...newEquipment,
                              description: e.target.value,
                            })
                          }
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Price/Unit (KSh)</Label>
                        <Input
                          type="number"
                          placeholder="5000"
                          value={newEquipment.dailyRate}
                          onChange={(e) =>
                            setNewEquipment({
                              ...newEquipment,
                              dailyRate: parseFloat(e.target.value) || 0,
                            })
                          }
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Unit</Label>
                        <Select
                          value={newEquipment.unit}
                          onValueChange={(value) =>
                            setNewEquipment({
                              ...newEquipment,
                              unit: value,
                            })
                          }
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select unit" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="hour">Hour</SelectItem>
                            <SelectItem value="day">Day</SelectItem>
                            <SelectItem value="week">Week</SelectItem>
                            <SelectItem value="month">Month</SelectItem>
                            <SelectItem value="unit">Unit</SelectItem>
                            <SelectItem value="trip">Trip</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        onClick={handleAddCustomEquipment}
                        disabled={loading}
                        className="bg-green-600 hover:bg-green-700 text-white"
                      >
                        {loading ? (
                          <Loader className="w-4 h-4 animate-spin" />
                        ) : (
                          <>
                            <Plus className="w-4 h-4 mr-1" />
                            Add
                          </>
                        )}
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setShowAddEquipment(false);
                          setNewEquipment({
                            name: "",
                            dailyRate: 0,
                            hourlyRate: 0,
                            unit: "day",
                            description: "",
                          });
                        }}
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                )}

                {customEquipment && customEquipment.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                    {customEquipment.map((equipment) => {
                      const tempRate = tempValues[
                        `custom-equipment-rate-${equipment.id}`
                      ] as number | undefined;
                      const tempUnit = tempValues[
                        `custom-equipment-unit-${equipment.id}`
                      ] as string | undefined;

                      const displayRate =
                        tempRate !== undefined
                          ? tempRate
                          : equipment.daily_rate;
                      const displayUnit =
                        tempUnit !== undefined
                          ? tempUnit
                          : equipment.usage_unit || "day";

                      return (
                        <div
                          key={equipment.id}
                          className="border-green-200 dark:border-green-800 card-hover p-4 border rounded-lg bg-white dark:bg-gray-800"
                          >
                          <div className="flex justify-between items-center mb-2">
                            <h4 className="text-sm font-semibold tracking-tight text-gray-900 dark:text-white">
                              {equipment.equipment_name}
                            </h4>
                            <Badge
                              className="rounded-r-full rounded-bl-full rounded-tl-none bg-gray-200/70 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-gray-600 dark:bg-white/10 dark:text-white/70"
                              variant="secondary"
                            >
                              KSh {displayRate?.toLocaleString()}/
                              {displayUnit}
                            </Badge>
                          </div>
                          {equipment.description && (
                            <p className="text-sm text-gray-500 dark:text-[#7f8a97] mb-3">
                              {equipment.description}
                            </p>
                          )}
                            <div className="grid grid-cols-2 gap-3 mb-3">
                              <div className="space-y-2">
                                <Label htmlFor={`rate-${equipment.id}`}>
                                  Price/Unit (KSh)
                                </Label>
                                <Input
                                  id={`rate-${equipment.id}`}
                                  type="number"
                                  placeholder="5000"
                                  value={displayRate || 0}
                                  onChange={(e) =>
                                    setTempValues({
                                      ...tempValues,
                                      [`custom-equipment-rate-${equipment.id}`]:
                                        parseFloat(e.target.value) || 0,
                                    })
                                  }
                                />
                              </div>
                              <div className="space-y-2">
                                <Label htmlFor={`unit-${equipment.id}`}>
                                  Unit
                                </Label>
                                <Select
                                  value={
                                    tempUnit || equipment.usage_unit || "day"
                                  }
                                  onValueChange={(value) =>
                                    setTempValues({
                                      ...tempValues,
                                      [`custom-equipment-unit-${equipment.id}`]:
                                        value,
                                    })
                                  }
                                >
                                  <SelectTrigger id={`unit-${equipment.id}`}>
                                    <SelectValue placeholder="Select unit" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="hour">Hour</SelectItem>
                                    <SelectItem value="day">Day</SelectItem>
                                    <SelectItem value="week">Week</SelectItem>
                                    <SelectItem value="month">Month</SelectItem>
                                    <SelectItem value="unit">Unit</SelectItem>
                                    <SelectItem value="trip">Trip</SelectItem>
                                  </SelectContent>
                                </Select>
                              </div>
                            </div>
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                onClick={async () => {
                                  const rateToSave =
                                    tempRate !== undefined
                                      ? tempRate
                                      : equipment.daily_rate;
                                  const unitToSave =
                                    tempUnit !== undefined
                                      ? tempUnit
                                      : equipment.usage_unit || "day";

                                  setLoading(true);
                                  try {
                                    const { error } =
                                      await updateCustomEquipment(
                                        equipment.id,
                                        equipment.equipment_name,
                                        rateToSave,
                                        equipment.hourly_rate || 0,
                                        equipment.description,
                                        unitToSave,
                                      );
                                    if (error) throw new Error(error);
                                    toast({
                                      title: "Success",
                                      description:
                                        "Equipment updated successfully",
                                    });
                                    setTempValues((prev) => {
                                      const newValues = { ...prev };
                                      delete newValues[
                                        `custom-equipment-rate-${equipment.id}`
                                      ];
                                      delete newValues[
                                        `custom-equipment-unit-${equipment.id}`
                                      ];
                                      return newValues;
                                    });
                                  } catch (error) {
                                    toast({
                                      title: "Error",
                                      description:
                                        error instanceof Error
                                          ? error.message
                                          : "Failed to update",
                                      variant: "destructive",
                                    });
                                  } finally {
                                    setLoading(false);
                                  }
                                }}
                                disabled={loading}
                                className="flex-1 text-white"
                              >
                                {loading ? (
                                  <Loader className="w-4 h-4 animate-spin" />
                                ) : (
                                  <>
                                    <Save className="w-4 h-4 mr-1" />
                                    Save
                                  </>
                                )}
                              </Button>
                              <Button
                                size="icon"
                                variant="destructive"
                                onClick={() =>
                                  handleDeleteCustomEquipment(equipment.id)
                                }
                                disabled={loading}
                              >
                                <Trash className="w-4 h-4" />
                              </Button>
                            </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="p-4 text-center text-gray-500 dark:text-[#7f8a97] rounded-lg bg-gray-50 dark:bg-[#0f141b]/20">
                    No custom equipment added yet. Click "Add Equipment" to
                    create one.
                  </div>
                )}
              </div>
            </TabsContent>

          <TabsContent value="transport" className="space-y-4 animate-fade-in">
            <div className="animate-slide-in">
              <div className="mb-4 flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-100 text-cyan-700 dark:bg-cyan-500/15 dark:text-cyan-300">
                  <Truck className="h-4 w-4" />
                </span>
                <div>
                  <h3 className="text-lg font-semibold tracking-tight text-gray-900 dark:text-white">Transport Rates by Region</h3>
                  <p className="text-xs text-gray-500 dark:text-[#7f8a97]">
                    {profile?.location || "Not set"} · custom prices override defaults
                  </p>
                </div>
              </div>
              <div className="mb-4 rounded-xl border border-gray-200 dark:border-white/10 bg-gray-50 dark:bg-[#0f141b] p-3 sm:p-4">
                <p className="text-xs sm:text-sm text-gray-600 dark:text-white/75">
                  <strong className="font-semibold text-gray-900 dark:text-white">Your Region:</strong>{" "}
                  {profile?.location || "Not set"} — transport rates shown for
                  all regions. Custom prices will override defaults.
                </p>
              </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {transportRates.map((rate) => {
                    const costPerKm = rate ? rate.cost_per_km : 50;
                    const baseCost = rate ? rate.base_cost : 500;
                    return (
                      <div key={rate.region} className="card-hover p-4 border rounded-lg bg-white dark:bg-gray-800">
                        <div className="flex items-center justify-between mb-3">
                          <h4 className="text-sm font-semibold tracking-tight text-gray-900 dark:text-white">{rate.region}</h4>
                          {rate.region === profile?.location && (
                            <span className="px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded-full">
                              Your Region
                            </span>
                          )}
                        </div>
                        <div className="space-y-3">
                          <div>
                            <Label className="text-sm">
                              Cost per KM (KSh)
                            </Label>
                            <div className="flex items-center space-x-2">
                              <Input
                                type="number"
                                min="0"
                                placeholder={costPerKm.toLocaleString()}
                                onChange={(e) =>
                                  setTempValues({
                                    ...tempValues,
                                    [`transport-${rate.region}-km`]:
                                      parseFloat(e.target.value) || 0,
                                  })
                                }
                                className="flex-1"
                              />
                                <Button
                                  size="sm"
                                  onClick={() =>
                                    handleSave(
                                      undefined,
                                      "transport",
                                      `${rate.region}-km`,
                                      "name",
                                      tempValues[
                                        `transport-${rate.region}-km`
                                      ] || costPerKm,
                                      0,
                                    )
                                  }
                                  disabled={loading}
                                >
                                  <Save className="w-4 h-4 text-white" />
                                </Button>
                              </div>
                            </div>
                            <div>
                              <Label className="text-sm">Base Cost (KSh)</Label>
                              <div className="flex items-center space-x-2">
                                <Input
                                  type="number"
                                  min="0"
                                  placeholder={baseCost.toLocaleString()}
                                  onChange={(e) =>
                                    setTempValues({
                                      ...tempValues,
                                      [`transport-${rate.region}-base`]:
                                        parseFloat(e.target.value) || 0,
                                    })
                                  }
                                  className="flex-1"
                                />
                                <Button
                                  size="sm"
                                  onClick={() =>
                                    handleSave(
                                      undefined,
                                      "transport",
                                      `${rate.region}-base`,
                                      "name",
                                      tempValues[
                                        `transport-${rate.region}-base`
                                      ] || baseCost,
                                      0,
                                    )
                                  }
                                  disabled={loading}
                                >
                                  <Save className="w-4 h-4 text-white" />
                                </Button>
                              </div>
                            </div>
                          </div>
                        </div>
                    );
                  })}
                </div>
              </div>
            </TabsContent>

            <TabsContent value="services" className="space-y-4 animate-fade-in">
            <div className="animate-slide-in">
              <div className="mb-4 flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-purple-100 text-purple-700 dark:bg-purple-500/15 dark:text-purple-300">
                  <Plus className="h-4 w-4" />
                </span>
                <div>
                  <h3 className="text-lg font-semibold tracking-tight text-gray-900 dark:text-white">Additional Services</h3>
                  <p className="text-xs text-gray-500 dark:text-[#7f8a97]">
                    Labour & service rates · save overrides per item
                  </p>
                </div>
              </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {additionalServices.map((service) => {
                    const userRate = serviceRates.find(
                      (r) => r.service_id === service.id,
                    );
                    const currentPrice = userRate
                      ? userRate.price
                      : service.price;
                    return (
                      <div key={service.id} className="card-hover p-4 border rounded-lg bg-white dark:bg-gray-800">
                        <div className="flex justify-between items-center mb-2">
                          <h4 className="text-sm font-semibold tracking-tight text-gray-900 dark:text-white">{service.name}</h4>
                          <Badge
                            className="rounded-r-full rounded-bl-full rounded-tl-none bg-gray-200/70 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-gray-600 dark:bg-white/10 dark:text-white/70"
                            variant="secondary"
                          >
                            {service.category}
                          </Badge>
                        </div>
                        {service.description && (
                          <p className="text-sm text-gray-500 dark:text-[#7f8a97] mb-3">
                            {service.description}
                          </p>
                        )}
                        <div className="flex items-center space-x-2">
                          <Input
                            type="number"
                            min="0"
                            placeholder={currentPrice.toLocaleString()}
                            onChange={(e) =>
                              setTempValues({
                                ...tempValues,
                                [`service-${service.id}`]:
                                  parseFloat(e.target.value) || 0,
                              })
                            }
                            className="flex-1"
                          />
                          <Button
                            size="sm"
                            onClick={() =>
                              handleSave(
                                undefined,
                                "service",
                                service.id,
                                "name",
                                tempValues[`service-${service.id}`] ||
                                  currentPrice,
                                0,
                              )
                            }
                            disabled={loading}
                          >
                            <Save className="w-4 h-4 text-white" />
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </TabsContent>

            <TabsContent
            value="subcontractors"
            className="space-y-4 animate-fade-in"
          >
            <div className="animate-slide-in">
              <div className="mb-4 flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300">
                  <Users className="h-4 w-4" />
                </span>
                <div>
                  <h3 className="text-lg font-semibold tracking-tight text-gray-900 dark:text-white">Subcontractor Rates</h3>
                  <p className="text-xs text-gray-500 dark:text-[#7f8a97]">
                    Specialist rates · save overrides per item
                  </p>
                </div>
              </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {services.map((sub) => {
                    const userRate = serviceRates.find(
                      (r) => r.service_id === sub.id,
                    );
                    const currentPrice = userRate
                      ? userRate.price
                      : sub.price;
                    return (
                      <div key={sub.id} className="card-hover p-4 border rounded-lg bg-white dark:bg-gray-800">
                        <div className="flex justify-between items-center mb-2">
                          <h4 className="text-sm font-semibold tracking-tight text-gray-900 dark:text-white">{sub.name}</h4>
                          <Badge className="rounded-r-full rounded-bl-full rounded-tl-none bg-gray-200/70 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-gray-600 dark:bg-white/10 dark:text-white/70" variant="secondary">
                            KSh {Number(sub.price || 0).toLocaleString()}/
                            {sub.unit ?? "unit"}
                          </Badge>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Input
                            type="number"
                            min="0"
                            placeholder={sub.price.toLocaleString() || 0}
                            onChange={(e) =>
                              setTempValues({
                                ...tempValues,
                                [sub.id]: parseFloat(e.target.value) || 0,
                              })
                            }
                            className="flex-1"
                          />
                          <Button
                            size="sm"
                            onClick={() =>
                              handleSave(
                                undefined,
                                "subcontractor",
                                sub.id,
                                "name",
                                tempValues[sub.id] || sub.price,
                                0,
                              )
                            }
                            disabled={loading}
                          >
                            <Save className="w-4 h-4 text-white" />
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </TabsContent>
        </Tabs>
      </div>

      {/* AI Pricing Assistant */}
      <AnimatePresence>
        {showAIAssistant ? (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-6 right-6 z-50 w-80"
          >
            <Card className="shadow-2xl border-border/50">
              <div className="flex items-center justify-between p-3 border-b border-border bg-gradient-to-r from-blue-500/10 to-purple-500/10">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                    <Bot className="w-4 h-4 text-white" />
                  </div>
                  <span className="text-sm font-semibold">AI Pricing</span>
                  <Badge variant="outline" className="text-[10px] px-1.5 h-5 border-green-300 text-green-600">
                    <Sparkles className="w-3 h-3 mr-0.5" />Gemini
                  </Badge>
                </div>
                <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setShowAIAssistant(false)}>
                  <X className="w-4 h-4" />
                </Button>
              </div>
              <div className="p-3 space-y-3">
                <div>
                  <p className="text-xs text-gray-500 dark:text-[#7f8a97] mb-2">
                    Ask about current market prices for construction materials and services in Kenya.
                  </p>
                  <div className="flex gap-2">
                    <input
                      value={aiQuery}
                      onChange={(e) => setAiQuery(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && handleAIQuery()}
                      placeholder='e.g., "Price of 6x9 blocks Nairobi"'
                      className="flex-1 text-xs bg-muted/40 border border-border rounded-lg px-2.5 py-2 outline-none focus:border-primary transition-colors"
                    />
                    <Button size="sm" onClick={handleAIQuery} disabled={aiLoading} className="h-8 px-3">
                      {aiLoading ? <Loader className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                    </Button>
                  </div>
                </div>
                {aiSuggestion && (
                  <div className="bg-blue-50 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900 rounded-lg p-3">
                    <div className="flex items-center gap-1.5 mb-1.5">
                      <Sparkles className="w-3 h-3 text-blue-600" />
                      <p className="text-[10px] font-medium text-blue-600 uppercase tracking-wider">Market Intel</p>
                    </div>
                    <p className="text-xs leading-relaxed whitespace-pre-wrap">{aiSuggestion}</p>
                  </div>
                )}
                <div className="flex flex-wrap gap-1.5">
                  {["6x9 block price", "cement per bag", "reinforcement steel", "transport rates Nairobi"].map((q) => (
                    <button
                      key={q}
                      onClick={() => { setAiQuery(q); }}
                      className="text-[10px] px-2 py-1 rounded-full bg-muted/50 hover:bg-muted transition-colors border border-border/50"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            </Card>
          </motion.div>
        ) : (
          <motion.button
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0 }}
            onClick={() => setShowAIAssistant(true)}
            className="fixed bottom-6 right-6 z-50 w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 shadow-lg flex items-center justify-center hover:shadow-xl transition-shadow"
          >
            <Bot className="w-6 h-6 text-white" />
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
};
export default Variables;
