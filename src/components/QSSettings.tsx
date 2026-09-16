// © 2025 Jeff. All rights reserved.
// Unauthorized copying, distribution, or modification of this file is strictly prohibited.

import { useCallback, useEffect, useState } from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { RebarSize } from "@/hooks/useRebarCalculator";
import { Building, DollarSign } from "lucide-react";
import { MasonryQSSettings } from "@/hooks/useMasonryCalculatorNew";

interface MasonrySettingsProps {
  quoteData;
  setQuoteData;
  updatePercentageField;
  houseTypeError?: boolean;
}

// Define the financial modes interface
interface FinancialModes {
  labour: "percentage" | "fixed";
  overhead: "percentage" | "fixed";
  profit: "percentage" | "fixed";
  contingency: "percentage" | "fixed";
  permit_cost: "percentage" | "fixed";
  unknowns_contingency: "percentage" | "fixed";
}

export default function QSSettings({
  quoteData,
  setQuoteData,
  updatePercentageField,
  houseTypeError = false,
}: MasonrySettingsProps) {
  const qsSettings = quoteData.qsSettings;

  // Initialize financial modes from quoteData or use defaults
  const [financialModes, setFinancialModes] = useState<FinancialModes>(
    () =>
      quoteData.qsSettings?.financialModes || {
        labour: "percentage",
        overhead: "percentage",
        profit: "percentage",
        contingency: "percentage",
        permit_cost: "percentage",
        unknowns_contingency: "percentage",
      },
  );

  const [localSettings, setLocalSettings] = useState<MasonryQSSettings>(() => {
    const base: MasonryQSSettings = {
    wastageConcrete: 5,
    wastageReinforcement: 4,
    wastageMasonry: 3,
    wastageRoofing: 7,
    wastageFinishes: 8,
    wastageFinishesFlooring: 10,
    wastageFinishesWalls: 8,
    wastageFinishesCeiling: 10,
    wastageFinishesOthers: 8,
    wastageElectricals: 2,
    wastagePlumbing: 3,
    wastageWater: 5,
    clientProvidesWater: true,
    cementWaterRatio: "0.5",
    sandMoistureContentPercent: 4,
    otherSiteWaterAllowanceLM3: 5,
    aggregateMoistureContentPercent: 4,
    aggregateAbsorptionPercent: 1.5,
    curingWaterRateLM2PerDay: 5,
    curingDays: 3,
    mortarJointThicknessM: 0.01,
    mortarRatio: "1:4",
    plaster_ratio: "1:4",
    includesRingBeams: true,
    includesLintels: true,
    includesReinforcement: true,
    includesDPC: true,
    includesScaffolding: true,
    includesMovementJoints: true,
    includesWasteRemoval: true,
    lintelDepth: 0.15,
    lintelWidth: 0.2,
    ringBeamDepth: 0.2,
    ringBeamWidth: 0.15,
    reinforcementSpacing: 3,
    verticalReinforcementSpacing: 1.2,
    DPCWidth: 0.225,
    movementJointSpacing: 6,
    scaffoldingDailyRate: 150,
    wasteRemovalRate: 800,
    concreteMixRatio: "1:2:4",
    concreteWaterCementRatio: 0.5,
    lintelRebarSize: "D12",
    verticalRebarSize: "D12",
    ringBeamMainBarsCount: 8,
    ringBeamStirrupSize: "D8" as RebarSize,
    ringBeamStirrupSpacing: 200,
    bedJointRebarSize: "D8",
    // Include financial fixed values
    labour_fixed: quoteData.qsSettings?.labour_fixed || 0,
    overhead_fixed: quoteData.qsSettings?.overhead_fixed || 0,
    profit_fixed: quoteData.qsSettings?.profit_fixed || 0,
    contingency_fixed: quoteData.qsSettings?.contingency_fixed || 0,
    permit_cost_fixed: quoteData.qsSettings?.permit_cost_fixed || 0,
    unknowns_contingency_fixed:
      quoteData.qsSettings?.unknowns_contingency_fixed || 0,
    // Include financial modes
    financialModes: quoteData.qsSettings?.financialModes || {
      labour: "percentage",
      overhead: "percentage",
      profit: "percentage",
      contingency: "percentage",
      permit_cost: "percentage",
      unknowns_contingency: "percentage",
    },
    ...quoteData.qsSettings, // Spread existing settings to override defaults
    };
    // Overlay plan-extracted ring beam data (stashed when the plan arrived
    // before QS defaults existed). Runs once at mount; later user edits win.
    const stashedRing = (quoteData as any)?.ring_beams?.[0];
    if (stashedRing) {
      const numOr = (v: unknown, fallback: number): number => {
        const n = typeof v === "number" ? v : parseFloat(String(v ?? ""));
        return Number.isFinite(n) ? n : fallback;
      };
      return {
        ...base,
        includesRingBeams: true,
        ringBeamWidth: numOr(stashedRing.width, base.ringBeamWidth ?? 0.15),
        ringBeamDepth: numOr(stashedRing.depth, base.ringBeamDepth ?? 0.2),
        ringBeamRebarSize:
          (stashedRing.mainBarSize as RebarSize) ||
          base.ringBeamRebarSize ||
          ("D12" as RebarSize),
        ringBeamMainBarsCount:
          parseInt(String(stashedRing.mainBarsCount)) ||
          base.ringBeamMainBarsCount ||
          8,
        ringBeamStirrupSize:
          (stashedRing.stirrupSize as RebarSize) ||
          base.ringBeamStirrupSize ||
          ("D8" as RebarSize),
        ringBeamStirrupSpacing:
          parseInt(String(stashedRing.stirrupSpacing)) ||
          base.ringBeamStirrupSpacing ||
          200,
      };
    }
    return base;
  });

  const onSettingsChange = useCallback((newSettings: MasonryQSSettings) => {
    setQuoteData((prev) => ({
      ...prev,
      qsSettings: newSettings,
    }));
  }, []);

  // Initialize qsSettings in quoteData on mount if not already set
  useEffect(() => {
    if (
      !quoteData.qsSettings ||
      Object.keys(quoteData.qsSettings).length === 0
    ) {
      onSettingsChange(localSettings);
    } else if (!quoteData.qsSettings.financialModes) {
      // Backfill missing modes on old/stale settings (structural default,
      // not a value — can never override user intent).
      onSettingsChange({
        ...localSettings,
        ...quoteData.qsSettings,
        financialModes: {
          labour: "percentage",
          overhead: "percentage",
          profit: "percentage",
          contingency: "percentage",
          permit_cost: "percentage",
          unknowns_contingency: "percentage",
        },
      });
    }
    // Standard margin starter (QS norms: labor 25% of materials, overhead
    // 5%, profit 10%, contingency 10%, unknowns 5%). Applies once, only
    // when no percentages exist yet — every value stays editable.
    const pcts = (quoteData as any)?.percentages;
    if (!Array.isArray(pcts) || pcts.length === 0) {
      const std: [string, number][] = [
        ["labour", 25],
        ["overhead", 5],
        ["profit", 10],
        ["contingency", 10],
        ["unknowns_contingency", 5],
        ["permit_cost", 0],
      ];
      std.forEach(([field, value]) =>
        updatePercentageField(field as any, value),
      );
    }
  }, []); // Only run on mount

  const handleChange = (key: keyof MasonryQSSettings, value: any) => {
    const updated = { ...localSettings, [key]: value };
    setLocalSettings(updated);
    onSettingsChange(updated);
  };

  const handleNumericChange = (key: keyof MasonryQSSettings, value: string) => {
    const numValue = parseFloat(value);
    handleChange(key, isNaN(numValue) ? 0 : numValue);
  };

  const handleReset = () => {
    const defaultSettings: MasonryQSSettings = {
      wastageConcrete: 5,
      wastageReinforcement: 4,
      wastageMasonry: 3,
      wastageWater: 5,
      wastageRoofing: 7,
      wastageFinishes: 8,
      wastageFinishesFlooring: 10,
      wastageFinishesWalls: 8,
      wastageFinishesCeiling: 10,
      wastageFinishesOthers: 8,
      wastageElectricals: 2,
      wastagePlumbing: 3,
      clientProvidesWater: true,
      cementWaterRatio: "0.5",
      sandMoistureContentPercent: 4,
      otherSiteWaterAllowanceLM3: 5,
      aggregateMoistureContentPercent: 4,
      aggregateAbsorptionPercent: 1.5,
      curingWaterRateLM2PerDay: 5,
      curingDays: 3,
      mortarJointThicknessM: 0.01,
      mortarRatio: "1:4",
      plaster_ratio: "1:4",
      includesRingBeams: true,

      includesLintels: true,
      includesReinforcement: true,
      includesDPC: true,
      includesScaffolding: true,
      includesMovementJoints: true,
      includesWasteRemoval: true,
      lintelDepth: 0.15,
      lintelWidth: 0.2,
      reinforcementSpacing: 3,
      verticalReinforcementSpacing: 1.2,
      DPCWidth: 0.225,
      movementJointSpacing: 6,
      scaffoldingDailyRate: 150,
      wasteRemovalRate: 800,
      concreteMixRatio: "1:2:4",
      concreteWaterCementRatio: 0.5,
      lintelRebarSize: "D12",
      verticalRebarSize: "D12",
      bedJointRebarSize: "D8",
      labour_fixed: 0,
      overhead_fixed: 0,
      profit_fixed: 0,
      contingency_fixed: 0,
      permit_cost_fixed: 0,
      unknowns_contingency_fixed: 0,
      financialModes: {
        labour: "percentage",
        overhead: "percentage",
        profit: "percentage",
        contingency: "percentage",
        permit_cost: "percentage",
        unknowns_contingency: "percentage",
      },
    };
    setLocalSettings(defaultSettings);
    setFinancialModes(defaultSettings.financialModes);
    onSettingsChange(defaultSettings);
  };

  const houseTypes = [
    { value: "bungalow", label: "Bungalow" },
    { value: "maisonette", label: "Maisonette" },
  ];

  const handleValueChange = (field: keyof FinancialModes, value: string) => {
    const numericValue = parseFloat(value) || 0;

    if (financialModes[field] === "percentage") {
      if (field === "permit_cost") {
        // Update permit_cost in main quote data
        setQuoteData((prev) => ({
          ...prev,
          permit_cost: numericValue,
        }));
      } else {
        // Update percentage fields
        updatePercentageField(field, numericValue);
      }
    } else {
      // Fixed mode - update in qsSettings
      const fixedField = `${field}_fixed` as keyof MasonryQSSettings;
      const updatedSettings = {
        ...localSettings,
        [fixedField]: numericValue,
      };
      setLocalSettings(updatedSettings);
      onSettingsChange(updatedSettings);
    }
  };

  const handleModeChange = (
    field: keyof FinancialModes,
    newMode: "percentage" | "fixed",
  ) => {
    const updatedModes = {
      ...financialModes,
      [field]: newMode,
    };

    setFinancialModes(updatedModes);

    // Update modes in settings
    const updatedSettings = {
      ...localSettings,
      financialModes: updatedModes,
    };
    setLocalSettings(updatedSettings);
    onSettingsChange(updatedSettings);
  };

  const getValue = (field: keyof FinancialModes) => {
    if (financialModes[field] === "percentage") {
      return field === "permit_cost"
        ? quoteData.permit_cost || ""
        : quoteData?.percentages[0]?.[field] || "";
    } else {
      const fixedField = `${field}_fixed` as keyof MasonryQSSettings;
      return localSettings[fixedField] || "";
    }
  };

  const renderInput = (field: keyof FinancialModes, label: string) => (
    <div>
      <div className="flex justify-between items-center mb-1">
        <Label className="text-xs text-gray-600 dark:text-gray-300">
          {label} {financialModes[field] === "percentage" ? "%" : "(KSh)"}
        </Label>
        <Select
          value={financialModes[field]}
          onValueChange={(value: "percentage" | "fixed") =>
            handleModeChange(field, value)
          }
        >
          <SelectTrigger className="w-[80px] h-7 text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="percentage">%</SelectItem>
            <SelectItem value="fixed">KSh</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Input
        type="number"
        min="0"
        placeholder={financialModes[field] === "percentage" ? "10" : "50000"}
        value={getValue(field)}
        onChange={(e) => handleValueChange(field, e.target.value)}
        className="text-sm"
      />
    </div>
  );

  return (
    <div className="space-y-6 overflow-y-auto p-1">
      <div className="flex items-center justify-between">
        <div className="space-x-2">
          <Button variant="outline" onClick={handleReset}>
            Reset to Defaults
          </Button>
        </div>
      </div>
      <div>
        <h3 className="text-lg font-semibold tracking-tight text-gray-900 dark:text-white">
          Project Configuration
        </h3>
        <p className="mt-0.5 mb-4 text-xs text-gray-500 dark:text-[#7f8a97]">
          Select the house type - required before continuing to the next step
        </p>
        <div className="max-w-xs">
          <Label
            htmlFor="house-type"
            className={houseTypeError ? "text-destructive" : ""}
          >
            House Type *
          </Label>
          <Select
            value={quoteData.house_type || ""}
            onValueChange={(value) =>
              setQuoteData((prev) => ({ ...prev, house_type: value }))
            }
          >
            <SelectTrigger
              id="house-type"
              className={
                houseTypeError ? "border-destructive ring-1 ring-destructive" : ""
              }
            >
              <SelectValue placeholder="Select house type" />
            </SelectTrigger>
            <SelectContent>
              {houseTypes.map((h) => (
                <SelectItem key={h.value} value={h.value}>
                  {h.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {houseTypeError && (
            <p className="text-xs text-destructive mt-1">
              Select the house type to continue.
            </p>
          )}
        </div>
      </div>
      <div className="grid grid-cols-1">
        <div>
          <h3 className="flex items-center gap-2 text-lg font-semibold tracking-tight text-gray-900 dark:text-white">
            <DollarSign className="w-5 h-5" />
            Financial Settings
          </h3>
          <div className="mt-4 space-y-4">
            <div className="grid grid-cols-2 gap-3">
              {renderInput("labour", "Labor")}
              {renderInput("overhead", "Overhead")}
              {renderInput("profit", "Profit")}
              {renderInput("contingency", "Contingency")}
              {renderInput("unknowns_contingency", "Unknown Unknowns Reserve")}
              {renderInput("permit_cost", "Permit Cost")}
            </div>
          </div>
        </div>
      </div>

      {/* Water Settings */}
      <div>
        <h3 className="text-lg font-semibold tracking-tight text-gray-900 dark:text-white">Water Settings</h3>
        <p className="mt-0.5 mb-4 text-xs text-gray-500 dark:text-[#7f8a97]">
          Configure water calculations and ratios
        </p>
        <div>
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <Checkbox
                id="client-provides-water"
                checked={localSettings.clientProvidesWater}
                onCheckedChange={(checked) =>
                  handleChange("clientProvidesWater", checked === true)
                }
              />
              <Label htmlFor="client-provides-water">
                Client provides water
              </Label>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <Label htmlFor="wastage-water-percent">Wastage Water (%)</Label>
                <Input
                  id="water-wastage-percent"
                  type="number"
                  value={localSettings.wastageWater}
                  onChange={(e) => handleChange("wastageWater", e.target.value)}
                  placeholder="e.g., 0.5"
                />
              </div>
              <div>
                <Label htmlFor="cement-water-ratio">
                  Mortar Water-Cement Ratio
                </Label>
                <Input
                  id="cement-water-ratio"
                  type="text"
                  value={localSettings.cementWaterRatio}
                  onChange={(e) =>
                    handleChange("cementWaterRatio", e.target.value)
                  }
                  placeholder="e.g., 0.5"
                />
              </div>
              <div>
                <Label htmlFor="sand-moisture">Sand Moisture Content (%)</Label>
                <Input
                  id="sand-moisture"
                  type="number"
                  step="0.5"
                  min="0"
                  max="10"
                  value={localSettings.sandMoistureContentPercent}
                  onChange={(e) =>
                    handleNumericChange(
                      "sandMoistureContentPercent",
                      e.target.value,
                    )
                  }
                />
              </div>
              <div>
                <Label htmlFor="other-water">Other Site Water (L/m³)</Label>
                <Input
                  id="other-water"
                  type="number"
                  step="1"
                  min="0"
                  value={localSettings.otherSiteWaterAllowanceLM3}
                  onChange={(e) =>
                    handleNumericChange(
                      "otherSiteWaterAllowanceLM3",
                      e.target.value,
                    )
                  }
                />
              </div>
              <div>
                <Label htmlFor="curing-water">Curing Water (L/m²/day)</Label>
                <Input
                  id="curing-water"
                  type="number"
                  step="1"
                  min="0"
                  value={localSettings.curingWaterRateLM2PerDay}
                  onChange={(e) =>
                    handleNumericChange(
                      "curingWaterRateLM2PerDay",
                      e.target.value,
                    )
                  }
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label htmlFor="aggregate-moisture">
                  Aggregate Moisture (%)
                </Label>
                <Input
                  id="aggregate-moisture"
                  type="number"
                  step="0.5"
                  min="0"
                  max="10"
                  value={localSettings.aggregateMoistureContentPercent}
                  onChange={(e) =>
                    handleNumericChange(
                      "aggregateMoistureContentPercent",
                      e.target.value,
                    )
                  }
                />
              </div>
              <div>
                <Label htmlFor="aggregate-absorption">
                  Aggregate Absorption (%)
                </Label>
                <Input
                  id="aggregate-absorption"
                  type="number"
                  step="0.1"
                  min="0"
                  max="5"
                  value={localSettings.aggregateAbsorptionPercent}
                  onChange={(e) =>
                    handleNumericChange(
                      "aggregateAbsorptionPercent",
                      e.target.value,
                    )
                  }
                />
              </div>
              <div>
                <Label htmlFor="curing-days">Curing Days</Label>
                <Input
                  id="curing-days"
                  type="number"
                  step="1"
                  min="0"
                  max="14"
                  value={localSettings.curingDays}
                  onChange={(e) =>
                    handleNumericChange("curingDays", e.target.value)
                  }
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Wastage Settings */}
      <div>
        <h3 className="text-lg font-semibold tracking-tight text-gray-900 dark:text-white">Wastage Allowances</h3>
        <p className="mt-0.5 mb-4 text-xs text-gray-500 dark:text-[#7f8a97]">
          Configure wastage percentages for different material categories
        </p>
        <div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <Label htmlFor="wastage-concrete">Wastage Concrete (%)</Label>
              <Input
                id="wastage-concrete"
                type="number"
                step="1"
                min="1"
                max="50"
                value={localSettings.wastageConcrete}
                onChange={(e) =>
                  handleChange("wastageConcrete", e.target.value)
                }
                placeholder="5"
              />
            </div>
            <div>
              <Label htmlFor="wastage-reinforcement">
                Wastage Reinforcement (%)
              </Label>
              <Input
                id="wastage-reinforcement"
                type="number"
                step="1"
                min="1"
                max="50"
                value={localSettings.wastageReinforcement}
                onChange={(e) =>
                  handleChange("wastageReinforcement", e.target.value)
                }
                placeholder="4"
              />
            </div>
            <div>
              <Label htmlFor="wastage-masonry">Wastage Masonry (%)</Label>
              <Input
                id="wastage-masonry"
                type="number"
                step="1"
                min="1"
                max="50"
                value={localSettings.wastageMasonry}
                onChange={(e) => handleChange("wastageMasonry", e.target.value)}
                placeholder="3"
              />
            </div>
            <div>
              <Label htmlFor="wastage-roofing">Wastage Roofing (%)</Label>
              <Input
                id="wastage-roofing"
                type="number"
                step="1"
                min="1"
                max="50"
                value={localSettings.wastageRoofing}
                onChange={(e) => handleChange("wastageRoofing", e.target.value)}
                placeholder="7"
              />
            </div>
            <div>
              <Label htmlFor="wastage-finishes">Wastage Finishes (%)</Label>
              <Input
                id="wastage-finishes"
                type="number"
                step="1"
                min="1"
                max="50"
                value={localSettings.wastageFinishes}
                onChange={(e) =>
                  handleChange("wastageFinishes", e.target.value)
                }
                placeholder="8"
              />
            </div>
            <div>
              <Label htmlFor="wastage-finishes-flooring">
                Wastage Finishes - Flooring (%)
              </Label>
              <Input
                id="wastage-finishes-flooring"
                type="number"
                step="1"
                min="1"
                max="50"
                value={localSettings.wastageFinishesFlooring}
                onChange={(e) =>
                  handleChange("wastageFinishesFlooring", e.target.value)
                }
                placeholder="10"
              />
            </div>
            <div>
              <Label htmlFor="wastage-finishes-walls">
                Wastage Finishes - Walls (%)
              </Label>
              <Input
                id="wastage-finishes-walls"
                type="number"
                step="1"
                min="1"
                max="50"
                value={localSettings.wastageFinishesWalls}
                onChange={(e) =>
                  handleChange("wastageFinishesWalls", e.target.value)
                }
                placeholder="8"
              />
            </div>
            <div>
              <Label htmlFor="wastage-finishes-ceiling">
                Wastage Finishes - Ceiling (%)
              </Label>
              <Input
                id="wastage-finishes-ceiling"
                type="number"
                step="1"
                min="1"
                max="50"
                value={localSettings.wastageFinishesCeiling}
                onChange={(e) =>
                  handleChange("wastageFinishesCeiling", e.target.value)
                }
                placeholder="10"
              />
            </div>
            <div>
              <Label htmlFor="wastage-finishes-others">
                Wastage Finishes - Others (%)
              </Label>
              <Input
                id="wastage-finishes-others"
                type="number"
                step="1"
                min="1"
                max="50"
                value={localSettings.wastageFinishesOthers}
                onChange={(e) =>
                  handleChange("wastageFinishesOthers", e.target.value)
                }
                placeholder="8"
              />
            </div>
            <div>
              <Label htmlFor="wastage-electricals">
                Wastage Electricals (%)
              </Label>
              <Input
                id="wastage-electricals"
                type="number"
                step="1"
                min="1"
                max="50"
                value={localSettings.wastageElectricals}
                onChange={(e) =>
                  handleChange("wastageElectricals", e.target.value)
                }
                placeholder="2"
              />
            </div>
            <div>
              <Label htmlFor="wastage-plumbing">Wastage Plumbing (%)</Label>
              <Input
                id="wastage-plumbing"
                type="number"
                step="1"
                min="1"
                max="50"
                value={localSettings.wastagePlumbing}
                onChange={(e) =>
                  handleChange("wastagePlumbing", e.target.value)
                }
                placeholder="3"
              />
            </div>
            <div>
              <Label htmlFor="wastage-water">Wastage Water (%)</Label>
              <Input
                id="wastage-water"
                type="number"
                step="1"
                min="1"
                max="50"
                value={localSettings.wastageWater}
                onChange={(e) => handleChange("wastageWater", e.target.value)}
                placeholder="5"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Professional QS Elements */}
      <div>
        <h3 className="text-lg font-semibold tracking-tight text-gray-900 dark:text-white">Professional QS Elements</h3>
        <p className="mt-0.5 mb-4 text-xs text-gray-500 dark:text-[#7f8a97]">
          Toggle which professional elements to include in calculations
        </p>
        <div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="flex items-center space-x-2">
              <Checkbox
                id="includes-reinforcement"
                checked={localSettings.includesReinforcement}
                onCheckedChange={(checked) =>
                  handleChange("includesReinforcement", checked === true)
                }
              />
              <Label htmlFor="includes-reinforcement">
                Include Reinforcement
              </Label>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox
                id="includes-scaffolding"
                checked={localSettings.includesScaffolding}
                onCheckedChange={(checked) =>
                  handleChange("includesScaffolding", checked === true)
                }
              />
              <Label htmlFor="includes-scaffolding">Include Scaffolding</Label>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox
                id="includes-movement-joints"
                checked={localSettings.includesMovementJoints}
                onCheckedChange={(checked) =>
                  handleChange("includesMovementJoints", checked === true)
                }
              />
              <Label htmlFor="includes-movement-joints">
                Include Movement Joints
              </Label>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox
                id="includes-waste-removal"
                checked={localSettings.includesWasteRemoval}
                onCheckedChange={(checked) =>
                  handleChange("includesWasteRemoval", checked === true)
                }
              />
              <Label htmlFor="includes-waste-removal">
                Include Waste Removal
              </Label>
            </div>
          </div>
        </div>
      </div>

      {/* Concrete & Reinforcement Settings */}
      <div>
        <h3 className="text-lg font-semibold tracking-tight text-gray-900 dark:text-white">Concrete & Reinforcement Settings</h3>
        <p className="mt-0.5 mb-4 text-xs text-gray-500 dark:text-[#7f8a97]">
          Configure concrete mix and reinforcement details
        </p>
        <div>
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label htmlFor="concrete-mix-ratio">
                  Concrete Mix Ratio (C:S:B)
                </Label>
                <Input
                  id="concrete-mix-ratio"
                  type="text"
                  value={localSettings.concreteMixRatio}
                  onChange={(e) =>
                    handleChange("concreteMixRatio", e.target.value)
                  }
                  placeholder="e.g., 1:2:4"
                />
              </div>
              <div>
                <Label htmlFor="concrete-water-cement-ratio">
                  Concrete Water-Cement Ratio
                </Label>
                <Input
                  id="concrete-water-cement-ratio"
                  type="number"
                  step="0.05"
                  min="0.4"
                  max="0.6"
                  value={localSettings.concreteWaterCementRatio}
                  onChange={(e) =>
                    handleNumericChange(
                      "concreteWaterCementRatio",
                      e.target.value,
                    )
                  }
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label htmlFor="vertical-rebar-size">Vertical Rebar Size</Label>
                <Select
                  value={localSettings.verticalRebarSize}
                  onValueChange={(value: RebarSize) =>
                    handleChange("verticalRebarSize", value)
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="D8">D8 (8mm)</SelectItem>
                    <SelectItem value="D10">D10 (10mm)</SelectItem>
                    <SelectItem value="D12">D12 (12mm)</SelectItem>
                    <SelectItem value="D16">D16 (16mm)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="bedjoint-rebar-size">
                  Bed Joint Rebar Size
                </Label>
                <Select
                  value={localSettings.bedJointRebarSize}
                  onValueChange={(value: RebarSize) =>
                    handleChange("bedJointRebarSize", value)
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="D8">D8 (8mm)</SelectItem>
                    <SelectItem value="D10">D10 (10mm)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Masonry Settings */}
      <div>
        <h3 className="text-lg font-semibold tracking-tight text-gray-900 dark:text-white">Masonry Settings</h3>
        <p className="mt-0.5 mb-4 text-xs text-gray-500 dark:text-[#7f8a97]">
          Configure mortar ratios and masonry details
        </p>
        <div>
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="mortar-ratio">Mortar Ratio (Cement:Sand)</Label>
                <Select
                  value={localSettings.mortarRatio || "1:4"}
                  onValueChange={(value) => handleChange("mortarRatio", value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1:3">1:3</SelectItem>
                    <SelectItem value="1:4">1:4</SelectItem>
                    <SelectItem value="1:5">1:5 </SelectItem>
                    <SelectItem value="1:6">1:6</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="plaster-ratio">
                  Plaster Ratio (Cement:Sand)
                </Label>
                <Select
                  value={localSettings.plaster_ratio || "1:4"}
                  onValueChange={(value) =>
                    handleChange("plaster_ratio", value)
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1:3">1:3</SelectItem>
                    <SelectItem value="1:4">1:4</SelectItem>
                    <SelectItem value="1:5">1:5 </SelectItem>
                    <SelectItem value="1:6">1:6</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="mortar-joint-thickness">
                  Mortar Joint Thickness (m)
                </Label>
                <Input
                  id="mortar-joint-thickness"
                  type="number"
                  step="0.001"
                  min="0.005"
                  max="0.02"
                  value={localSettings.mortarJointThicknessM}
                  onChange={(e) =>
                    handleNumericChange("mortarJointThicknessM", e.target.value)
                  }
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Dimensions & Spacing */}
      <div>
        <h3 className="text-lg font-semibold tracking-tight text-gray-900 dark:text-white">Dimensions & Spacing</h3>
        <p className="mt-0.5 mb-4 text-xs text-gray-500 dark:text-[#7f8a97]">
          Configure structural dimensions and spacing
        </p>
        <div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <Label htmlFor="reinforcement-spacing">
                Bed Joint Spacing (courses)
              </Label>
              <Input
                id="reinforcement-spacing"
                type="number"
                step="1"
                min="1"
                max="6"
                value={localSettings.reinforcementSpacing}
                onChange={(e) =>
                  handleNumericChange("reinforcementSpacing", e.target.value)
                }
              />
            </div>
            <div>
              <Label htmlFor="dpc-width">DPC Width (m)</Label>
              <Input
                id="dpc-width"
                type="number"
                step="0.01"
                min="0.1"
                max="0.5"
                value={localSettings.DPCWidth}
                onChange={(e) =>
                  handleNumericChange("DPCWidth", e.target.value)
                }
              />
            </div>
            <div>
              <Label htmlFor="movement-joint-spacing">
                Movement Joint Spacing (m)
              </Label>
              <Input
                id="movement-joint-spacing"
                type="number"
                step="0.1"
                min="3"
                max="12"
                value={localSettings.movementJointSpacing}
                onChange={(e) =>
                  handleNumericChange("movementJointSpacing", e.target.value)
                }
              />
            </div>
            <div>
              <Label htmlFor="mortar-joint-thickness">
                Mortar Joint Thickness (m)
              </Label>
              <Input
                id="mortar-joint-thickness"
                type="number"
                step="0.001"
                min="0.005"
                max="0.02"
                value={localSettings.mortarJointThicknessM}
                onChange={(e) =>
                  handleNumericChange("mortarJointThicknessM", e.target.value)
                }
              />
            </div>
          </div>
        </div>
      </div>

      {/* Rates & Costs */}
      <div>
        <h3 className="text-lg font-semibold tracking-tight text-gray-900 dark:text-white">Rates & Costs</h3>
        <p className="mt-0.5 mb-4 text-xs text-gray-500 dark:text-[#7f8a97]">
          Configure daily rates and removal costs
        </p>
        <div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="scaffolding-rate">
                Scaffolding Rate (Ksh/day)
              </Label>
              <Input
                id="scaffolding-rate"
                type="number"
                step="10"
                min="0"
                value={localSettings.scaffoldingDailyRate}
                onChange={(e) =>
                  handleNumericChange("scaffoldingDailyRate", e.target.value)
                }
              />
            </div>
            <div>
              <Label htmlFor="waste-removal-rate">
                Waste Removal Rate (Ksh/m³)
              </Label>
              <Input
                id="waste-removal-rate"
                type="number"
                step="50"
                min="0"
                value={localSettings.wasteRemovalRate}
                onChange={(e) =>
                  handleNumericChange("wasteRemovalRate", e.target.value)
                }
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
