// © 2025 Jeff. All rights reserved.
// Unauthorized copying, distribution, or modification of this file is strictly prohibited.

import React, { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Trash2, Plus, Calculator, RefreshCw } from "lucide-react";

export interface EarthworkItem {
  id: string;
  type: string;
  length: string;
  width: string;
  depth: string;
  volume: string;
  material: string;
  cost?: number; // Total cost for this item
  // Area selection fields - choose between direct area input or length x width
  areaSelectionMode?: "LENGTH_WIDTH" | "DIRECT_AREA"; // "LENGTH_WIDTH" or "DIRECT_AREA"
  area?: string; // Direct area input (m²) when using DIRECT_AREA mode
  // Foundation type fields
  foundationType?: "strip_footing" | "raft_foundation" | "general"; // For foundation excavation - type of foundation
  wallLocation?: "external" | "internal"; // For strip footing - whether it's external or internal walls
}

interface EarthworksFormProps {
  earthworks: EarthworkItem[];
  setEarthworks: (
    earthworks: EarthworkItem[] | ((prev: EarthworkItem[]) => EarthworkItem[]),
  ) => void;
  excavationRates: any;
  setQuoteData?: (data: any) => void;
  setQuote?: (updater: (prev: any) => any) => void;
  quote?;
}

const EarthworksForm: React.FC<EarthworksFormProps> = ({
  earthworks,
  setEarthworks,
  excavationRates,
  setQuoteData,
  setQuote,
  quote,
}) => {
  // Get minimum depth based on excavation type
  const getMinimumDepth = (type: string): number => {
    if (type === "topsoil-removal") {
      return 0.15; // Topsoil removal minimum 0.15m
    }
    if (type === "oversite-excavation") {
      return 0.2; // Oversite excavation standard 200mm
    }
    if (
      type === "disposal" ||
      type === "backfill" ||
      type === "hardcore" ||
      type === "blinding"
    ) {
      return 0; // Measured-volume activities: never force a depth
    }
    // Foundation excavation and others minimum 0.65m
    return 0.65;
  };

  // Calculate volume based on dimensions or area
  const calculateVolume = (
    length: string,
    width: string,
    depth: string,
    area?: string,
    areaSelectionMode?: string,
    type?: string,
  ): string => {
    let d = parseFloat(depth) || 0;
    const minDepth = getMinimumDepth(type || "foundation-excavation");

    // Enforce minimum depth
    d = Math.max(d, minDepth);

    // If area mode is selected and area is provided, use it
    if (areaSelectionMode === "DIRECT_AREA" && area) {
      const a = parseFloat(area) || 0;
      return (a * d).toFixed(3);
    }

    // Otherwise use length × width × depth
    const l = parseFloat(length) || 0;
    const w = parseFloat(width) || 0;
    return (l * w * d).toFixed(3);
  };

  // Standard manual-excavation labour rate (KES/m³). Used ONLY when the
  // Variables price book has no earthwork/excavation rate, so volumes
  // never price at zero. Set the rate in Variables to override it.
  const FALLBACK_EARTHWORK_RATE_M3 = 350;

  // Get the earthwork rate price
  const getEarthworkRate = (): number => {
    const earthworkRate = excavationRates.find((m) => {
      const n = m.name?.toLowerCase() || "";
      return n.includes("earthwork") || n.includes("excavation");
    });
    const price =
      earthworkRate?.price ?? earthworkRate?.rate ?? 0;
    return price > 0 ? price : FALLBACK_EARTHWORK_RATE_M3;
  };

  const earthworkRateSource = (() => {
    const found = (excavationRates || []).some((m) => {
      const n = m?.name?.toLowerCase() || "";
      return n.includes("earthwork") || n.includes("excavation");
    });
    return found ? "Variables rate" : "standard rate";
  })();

  useEffect(() => {
    setQuoteData((prev: any) => ({
      ...prev,
      earthwork: earthworks,
    }));

    // Also save earthwork total cost to quote if setQuote is provided
    if (setQuote) {
      const totalCost = earthworks.reduce(
        (total, item) => total + calculatePrice(item),
        0,
      );
      setQuote((prev: any) => ({
        ...prev,
        earthwork_items: earthworks,
        earthwork_total: totalCost,
      }));
    }
  }, [earthworks]);

  // Keep stored costs in sync with volume × rate (covers plan-extracted
  // items and late-loading rates). Costs have no manual input. A ref tracks
  // the last applied rate so repeated renders/fetches with the same rate
  // never rewrite costs (no flicker); a genuine rate change reprices once.
  const appliedRateRef = useRef<number | null>(null);
  useEffect(() => {
    const rate = getEarthworkRate();
    if (!(rate > 0) || earthworks.length === 0) return;
    const missing = earthworks.some(
      (e) => (parseFloat(e.volume) || 0) > 0 && !(Number(e.cost) > 0),
    );
    const rateChanged =
      appliedRateRef.current === null || appliedRateRef.current !== rate;
    if (!missing && !rateChanged) return;
    appliedRateRef.current = rate;
    setEarthworks((prev: EarthworkItem[]) =>
      prev.map((e) => {
        const v = parseFloat(e.volume) || 0;
        if (!(v > 0)) return e;
        const c = v * rate;
        return Math.abs((Number(e.cost) || 0) - c) > 0.005 ? { ...e, cost: c } : e;
      }),
    );
  }, [earthworks, excavationRates]);

  // Auto-create foundation excavation items for strip footing on component mount or when house type changes
  useEffect(() => {
    // Only auto-create if earthworks is empty and we have quote data
    if (
      earthworks.length === 0 &&
      quote &&
      (quote.house_type.toLowerCase() === "bungalow" ||
        quote.concrete_rows?.some((f: any) => f.element === "strip-footing"))
    ) {
      // Get wall dimensions from quote
      const dims = quote.wallDimensions;
      if (dims && dims.externalWallPerimiter && dims.internalWallPerimiter) {
        // Map block type to dimensions
        const blockDimensionsMap: { [key: string]: string } = {
          "Large Block": "0.2x0.2x0.2",
          "Standard Block": "0.15x0.2x0.15",
          "Small Block": "0.1x0.2x0.1",
        };
        // Extract thickness from blockDimensions "LxHxT" format using blockType
        const getWallThickness = (wallType: string): number => {
          const wall = quote.wallSections?.find(
            (s: any) => s.type === wallType,
          );
          // Get block dimensions from blockType mapping
          const blockType = wall?.blockType || "Standard Block";
          const blockDimensions =
            blockDimensionsMap[blockType] || "0.15x0.2x0.15";
          const parts = blockDimensions
            .split("x")
            .map((p: string) => parseFloat(p.trim()));
          return parts.length >= 3 ? parts[2] : 0.1;
        };
        const internalWallThickness = getWallThickness("internal");
        const externalWallThickness = getWallThickness("external");
        const excavationDepth =
          parseFloat(quote?.foundationDetails?.[0]?.height || "0.65") || 0.65; // Use foundation details height

        // Create internal wall foundation excavation item
        const internalVolume = calculateVolume(
          dims.internalWallPerimiter.toString(),
          (internalWallThickness * 3).toString(),
          excavationDepth.toString(),
          undefined,
          "LENGTH_WIDTH",
          "foundation-excavation",
        );
        const internalItem: EarthworkItem = {
          id: `earthwork-internal-${Date.now()}`,
          type: "foundation-excavation",
          length: dims.internalWallPerimiter.toString(),
          width: (internalWallThickness * 3).toString(),
          depth: excavationDepth.toString(),
          volume: internalVolume,
          material: "soil",
          cost: parseFloat(internalVolume) * getEarthworkRate(),
          foundationType: "strip_footing",
          wallLocation: "internal",
        };

        // Create external wall foundation excavation item
        const externalVolume = calculateVolume(
          dims.externalWallPerimiter.toString(),
          (externalWallThickness * 3).toString(),
          excavationDepth.toString(),
          undefined,
          "LENGTH_WIDTH",
          "foundation-excavation",
        );
        const externalItem: EarthworkItem = {
          id: `earthwork-external-${Date.now() + 1}`,
          type: "foundation-excavation",
          length: dims.externalWallPerimiter.toString(),
          width: (externalWallThickness * 3).toString(),
          depth: excavationDepth.toString(),
          volume: externalVolume,
          material: "soil",
          cost: parseFloat(externalVolume) * getEarthworkRate(),
          foundationType: "strip_footing",
          wallLocation: "external",
        };

        // Get ground floor slab area from concrete rows
        const groundFloorSlab = quote.concrete_rows?.find(
          (f: any) =>
            f.element === "slab" && f.name?.toLowerCase().includes("ground"),
        );
        const slabArea = groundFloorSlab?.slabArea?.toString();
        ("0");

        // Create topsoil excavation item linked to ground floor slab at 200mm depth
        const topsoilVolume = calculateVolume(
          "0",
          "0",
          "0.2",
          slabArea,
          "DIRECT_AREA",
          "topsoil-removal",
        );
        const topsoilItem: EarthworkItem = {
          id: `earthwork-topsoil-${Date.now() + 2}`,
          type: "topsoil-removal",
          length: "0",
          width: "0",
          depth: "0.2",
          volume: topsoilVolume,
          material: "soil",
          cost: parseFloat(topsoilVolume) * getEarthworkRate(),
          area: slabArea,
          areaSelectionMode: "DIRECT_AREA",
          foundationType: "general",
        };

        // Standard QS takeoff companions (derived volumes, editable):
        // backfill = trenches − footing − below-ground walling,
        // disposal = trenches − backfill, hardcore 300mm under slab,
        // blinding 50mm under footings.
        const companions: EarthworkItem[] = [];
        const trenchVol =
          (parseFloat(internalVolume) || 0) +
          (parseFloat(externalVolume) || 0);
        const footingVol =
          (parseFloat(dims.externalWallPerimiter.toString()) || 0) *
            externalWallThickness *
            3 *
            0.2 +
          (parseFloat(dims.internalWallPerimiter.toString()) || 0) *
            internalWallThickness *
            3 *
            0.2;
        const belowGroundWallH = Math.max(0, excavationDepth - 0.2 - 0.15);
        const wallVol =
          (parseFloat(dims.externalWallPerimiter.toString()) || 0) *
            externalWallThickness *
            belowGroundWallH +
          (parseFloat(dims.internalWallPerimiter.toString()) || 0) *
            internalWallThickness *
            belowGroundWallH;
        const backfillVol = Math.max(0, trenchVol - footingVol - wallVol);
        const disposalVol = Math.max(0, trenchVol - backfillVol);
        const slabAreaNum = parseFloat(slabArea || "0") || 0;
        const footingArea =
          (parseFloat(dims.externalWallPerimiter.toString()) || 0) *
            externalWallThickness *
            3 +
          (parseFloat(dims.internalWallPerimiter.toString()) || 0) *
            internalWallThickness *
            3;
        const pushCompanion = (
          type: EarthworkItem["type"],
          areaNum: number,
          depth: string,
          material: string,
        ) => {
          if (!(areaNum > 0)) return;
          const vol = calculateVolume(
            "0",
            "0",
            depth,
            areaNum.toString(),
            "DIRECT_AREA",
            type,
          );
          companions.push({
            id: `earthwork-${type}-${Date.now()}-${companions.length}`,
            type,
            length: "0",
            width: "0",
            depth,
            volume: vol,
            material,
            cost: parseFloat(vol) * getEarthworkRate(),
            area: areaNum.toString(),
            areaSelectionMode: "DIRECT_AREA",
            foundationType: "general",
          });
        };
        pushCompanion("backfill", backfillVol, "1", "soil");
        pushCompanion("disposal", disposalVol, "1", "soil");
        pushCompanion("hardcore", slabAreaNum, "0.3", "hardcore");
        pushCompanion("blinding", footingArea, "0.05", "blinding");
        setEarthworks([
          internalItem,
          externalItem,
          topsoilItem,
          ...companions,
        ]);
      }
    }
  }, [quote?.house_type, quote?.concrete_rows, quote?.wallDimensions, quote]);

  // Update topsoil area when ground floor slab area changes, and update ground floor slab when topsoil area changes
  useEffect(() => {
    if (earthworks.length > 0 && quote) {
      const topsoilIdx = earthworks.findIndex(
        (e) => e.type === "topsoil-removal",
      );
      const groundFloorSlab = quote.concrete_rows?.find(
        (f: any) =>
          f.element === "slab" && f.name?.toLowerCase().includes("ground"),
      );
      const slabArea = groundFloorSlab?.slabArea?.toString();

      if (
        topsoilIdx >= 0 &&
        slabArea &&
        String(earthworks[topsoilIdx].area ?? "") !== String(slabArea)
      ) {
        // Update topsoil area if slab area changed
        const topsoilVolume = calculateVolume(
          "0",
          "0",
          "0.2",
          slabArea,
          "DIRECT_AREA",
          "topsoil-removal",
        );
        setEarthworks((prev: EarthworkItem[]) => {
          const updated = [...prev];
          updated[topsoilIdx] = {
            ...updated[topsoilIdx],
            area: slabArea,
            volume: topsoilVolume,
            cost: parseFloat(topsoilVolume) * getEarthworkRate(),
          };
          return updated;
        });
      }
    }
  }, [quote?.concrete_rows]);
  // Also sync topsoil area back to ground floor slab when topsoil is updated
  useEffect(() => {
    const topsoilItem = earthworks.find((e) => e.type === "topsoil-removal");
    const groundFloorSlab = quote?.concrete_rows?.find(
      (f: any) =>
        f.element === "slab" && f.name?.toLowerCase().includes("ground"),
    );

    if (
      topsoilItem &&
      groundFloorSlab &&
      topsoilItem.area &&
      String(topsoilItem.area) !==
        String(groundFloorSlab.slabArea?.toString() ?? "") &&
      setQuote
    ) {
      setQuote((prev: any) => ({
        ...prev,
        concrete_rows: prev.concrete_rows.map((row: any) =>
          row.id === groundFloorSlab.id
            ? { ...row, slabArea: topsoilItem.area }
            : row,
        ),
      }));
    }
  }, [earthworks.find((e) => e.type === "topsoil-removal")?.area]);

  // Calculate price for an earthwork item
  const calculatePrice = (item: EarthworkItem): number => {
    const rate = getEarthworkRate();
    const volume = parseFloat(item.volume) || 0;
    return volume * rate;
  };

  // Calculate total price for all earthworks
  const calculateTotalPrice = (): number => {
    return earthworks.reduce((total, item) => total + calculatePrice(item), 0);
  };

  // Sync depth for all items of the same type to the most recently updated depth
  const syncEarthworkDepth = (id: string) => {
    const sourceItem = earthworks.find((e) => e.id === id);
    if (!sourceItem) return;

    const itemsOfSameType = earthworks.filter(
      (e) => e.type === sourceItem.type,
    );
    const sourceDepth = sourceItem.depth;

    setEarthworks(
      earthworks.map((item) => {
        // Only sync items of the same type (excluding the source item itself)
        if (item.type === sourceItem.type) {
          const updatedItem = { ...item, depth: sourceDepth };

          // Recalculate volume with new depth
          updatedItem.volume = calculateVolume(
            item.length,
            item.width,
            sourceDepth,
            item.area,
            item.areaSelectionMode,
            item.type,
          );

          // Update cost when volume changes
          updatedItem.cost =
            parseFloat(updatedItem.volume) * getEarthworkRate();

          // If updating foundation excavation depth, sync it back to foundationDetails.height
          if (item.type === "foundation-excavation" && setQuote) {
            setQuote((prev: any) => ({
              ...prev,
              foundationDetails: prev.foundationDetails?.map(
                (foundation: any) => ({
                  ...foundation,
                  height: sourceDepth,
                }),
              ),
            }));
          }

          return updatedItem;
        }
        return item;
      }),
    );
  };

  // Update earthwork item
  const updateEarthwork = (
    id: string,
    field: keyof EarthworkItem,
    value: string,
  ) => {
    setEarthworks(
      earthworks.map((item) => {
        if (item.id === id) {
          const updatedItem = { ...item, [field]: value };

          // Recalculate volume if dimensions or type change
          if (
            field === "length" ||
            field === "width" ||
            field === "depth" ||
            field === "area" ||
            field === "areaSelectionMode" ||
            field === "type" ||
            field === "foundationType" ||
            field === "wallLocation"
          ) {
            updatedItem.volume = calculateVolume(
              field === "length" ? value : item.length,
              field === "width" ? value : item.width,
              field === "depth" ? value : item.depth,
              field === "area" ? value : item.area,
              field === "areaSelectionMode" ? value : item.areaSelectionMode,
              field === "type" ? value : item.type,
            );
            // Update cost when volume changes
            updatedItem.cost =
              parseFloat(updatedItem.volume) * getEarthworkRate();

            // If updating topsoil area, sync it back to ground floor slab in concrete
            if (item.type === "topsoil-removal" && field === "area") {
              const groundFloorSlab = quote?.concrete_rows?.find(
                (f: any) =>
                  f.element === "slab" &&
                  f.name?.toLowerCase().includes("ground"),
              );
              if (groundFloorSlab && setQuote) {
                setQuote((prev: any) => ({
                  ...prev,
                  concrete_rows: prev.concrete_rows.map((row: any) =>
                    row.id === groundFloorSlab.id
                      ? { ...row, slabArea: value }
                      : row,
                  ),
                }));
              }
            }

            // If updating foundation excavation depth, sync it back to foundationDetails.height
            if (item.type === "foundation-excavation" && field === "depth") {
              if (setQuote) {
                setQuote((prev: any) => ({
                  ...prev,
                  foundationDetails: prev.foundationDetails?.map(
                    (foundation: any) => ({
                      ...foundation,
                      height: value,
                    }),
                  ),
                }));
              }
            }
          }

          return updatedItem;
        }
        return item;
      }),
    );
  };

  // Add new earthwork item
  const addEarthwork = () => {
    const newEarthwork: EarthworkItem = {
      id: `earthwork-${Date.now()}`,
      type: "foundation-excavation",
      length: "",
      width: "",
      depth: "0.65",
      volume: "0",
      material: "soil",
      cost: 0,
      foundationType: "general",
      wallLocation: "external",
    };
    setEarthworks([...earthworks, newEarthwork]);
  };

  // Remove earthwork item
  const removeEarthwork = (id: string) => {
    setEarthworks(earthworks.filter((item) => item.id !== id));
  };

  // Earthwork types and materials
  const earthworkTypes = [
    { value: "site-clearance", label: "Site Clearance" },
    { value: "oversite-excavation", label: "Oversite Excavation (200mm)" },
    { value: "foundation-excavation", label: "Foundation Excavation" },
    { value: "trench-excavation", label: "Trench Excavation" },
    { value: "bulk-excavation", label: "Bulk Excavation" },
    { value: "topsoil-removal", label: "Topsoil Removal" },
    { value: "site-leveling", label: "Site Leveling" },
    { value: "backfilling", label: "Backfilling" },
    { value: "compaction", label: "Compaction" },
  ];

  const materials = [
    { value: "soil", label: "Soil" },
    { value: "clay", label: "Clay" },
    { value: "rock", label: "Rock" },
    { value: "sand", label: "Sand" },
    { value: "mixed", label: "Mixed Material" },
  ];

  const foundationTypes = [
    { value: "strip_footing", label: "Strip Footing" },
    { value: "raft_foundation", label: "Raft Foundation" },
    { value: "general", label: "General/Other" },
  ];

  const wallLocations = [
    { value: "external", label: "External Walls" },
    { value: "internal", label: "Internal Walls" },
  ];

  const earthworkRate = getEarthworkRate();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-6"
    >
      <div>
        <h3 className="text-lg font-semibold tracking-tight text-gray-900 dark:text-white">
          Earthworks Calculation
        </h3>
        <p className="mt-0.5 mb-4 text-xs text-gray-500 dark:text-[#7f8a97]">
          Configure excavation, backfilling and site preparation
        </p>
        <p className="text-xs text-gray-500 dark:text-[#7f8a97] -mt-2 mb-4">
          Rate: KES {earthworkRate.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}/m³
          ({earthworkRateSource} — set an Earthworks rate in Variables to override)
        </p>

        {/* Earthworks List */}
        <div className="space-y-4">
          {earthworks.map((earthwork, index) => (
            <div key={earthwork.id}>
              <div className="flex items-start justify-between mb-4">
                <h4 className="text-base font-semibold tracking-tight text-gray-900 dark:text-white">
                  Earthwork Item #{index + 1}
                </h4>
                <Button
                  variant="destructive"
                  size="icon"
                  onClick={() => removeEarthwork(earthwork.id)}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {/* Earthwork Type */}
                  <div className="space-y-2">
                    <Label htmlFor={`type-${earthwork.id}`}>
                      Earthwork Type
                    </Label>
                    <Select
                      value={earthwork.type}
                      onValueChange={(value) =>
                        updateEarthwork(earthwork.id, "type", value)
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                      <SelectContent>
                        {earthworkTypes.map((type) => (
                          <SelectItem key={type.value} value={type.value}>
                            {type.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Material Type */}
                  <div className="space-y-2">
                    <Label htmlFor={`material-${earthwork.id}`}>Material</Label>
                    <Select
                      value={earthwork.material}
                      onValueChange={(value) =>
                        updateEarthwork(earthwork.id, "material", value)
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select material" />
                      </SelectTrigger>
                      <SelectContent>
                        {materials.map((material) => (
                          <SelectItem
                            key={material.value}
                            value={material.value}
                          >
                            {material.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Foundation Type */}
                  <div className="space-y-2">
                    <Label htmlFor={`foundation-type-${earthwork.id}`}>
                      Foundation Type
                    </Label>
                    <Select
                      value={earthwork.foundationType || "general"}
                      onValueChange={(value) =>
                        updateEarthwork(earthwork.id, "foundationType", value)
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select foundation" />
                      </SelectTrigger>
                      <SelectContent>
                        {foundationTypes.map((type) => (
                          <SelectItem key={type.value} value={type.value}>
                            {type.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Wall Location - only show for strip footing */}
                  {earthwork.foundationType === "strip_footing" && (
                    <div className="space-y-2">
                      <Label htmlFor={`wall-location-${earthwork.id}`}>
                        Wall Location
                      </Label>
                      <Select
                        value={earthwork.wallLocation || "external"}
                        onValueChange={(value) =>
                          updateEarthwork(earthwork.id, "wallLocation", value)
                        }
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select location" />
                        </SelectTrigger>
                        <SelectContent>
                          {wallLocations.map((location) => (
                            <SelectItem
                              key={location.value}
                              value={location.value}
                            >
                              {location.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}

                  {/* Dimension Mode */}
                  <div className="space-y-2">
                    <Label htmlFor={`dimension-mode-${earthwork.id}`}>
                      Dimension Mode
                    </Label>
                    <Select
                      value={earthwork.areaSelectionMode || "LENGTH_WIDTH"}
                      onValueChange={(value) =>
                        updateEarthwork(
                          earthwork.id,
                          "areaSelectionMode",
                          value,
                        )
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select mode" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="LENGTH_WIDTH">
                          Length × Width
                        </SelectItem>
                        <SelectItem value="DIRECT_AREA">Direct Area</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Conditional Dimensions Based on Mode */}
                <div className="grid mt-3 grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {earthwork.areaSelectionMode === "DIRECT_AREA" ? (
                    <>
                      <div className="space-y-2">
                        <Label htmlFor={`area-${earthwork.id}`}>
                          Area (m²)
                        </Label>
                        <Input
                          id={`area-${earthwork.id}`}
                          type="number"
                          step="0.1"
                          min="0"
                          value={earthwork.area || ""}
                          onChange={(e) =>
                            updateEarthwork(
                              earthwork.id,
                              "area",
                              e.target.value,
                            )
                          }
                          placeholder="0.0"
                        />
                      </div>
                    </>
                  ) : (
                    <>
                      {/* Dimensions */}
                      <div className="space-y-2">
                        <Label htmlFor={`length-${earthwork.id}`}>
                          Length (m)
                        </Label>
                        <Input
                          id={`length-${earthwork.id}`}
                          type="number"
                          step="0.01"
                          min="0"
                          value={earthwork.length}
                          onChange={(e) =>
                            updateEarthwork(
                              earthwork.id,
                              "length",
                              e.target.value,
                            )
                          }
                          placeholder="0.0"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor={`width-${earthwork.id}`}>
                          Width (m)
                        </Label>
                        <Input
                          id={`width-${earthwork.id}`}
                          type="number"
                          step="0.01"
                          min="0"
                          value={earthwork.width}
                          onChange={(e) =>
                            updateEarthwork(
                              earthwork.id,
                              "width",
                              e.target.value,
                            )
                          }
                          placeholder="0.0"
                        />
                      </div>
                    </>
                  )}

                  <div className="space-y-2">
                    <Label htmlFor={`depth-${earthwork.id}`}>Depth (m)</Label>
                    <div className="flex gap-2">
                      <Input
                        id={`depth-${earthwork.id}`}
                        type="number"
                        step="0.01"
                        min="0"
                        value={earthwork.depth}
                        onChange={(e) =>
                          updateEarthwork(earthwork.id, "depth", e.target.value)
                        }
                        placeholder="0.0"
                        className="flex-1"
                      />
                      <Button
                        size="icon"
                        variant="outline"
                        onClick={() => syncEarthworkDepth(earthwork.id)}
                        title={`Sync depth with other ${earthwork.type} items`}
                        className="h-10 w-10"
                      >
                        <RefreshCw className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>

                  {/* Calculated Values */}
                  <div className="space-y-2">
                    <Label htmlFor={`volume-${earthwork.id}`}>
                      Volume (m³)
                    </Label>
                    <Input
                      id={`volume-${earthwork.id}`}
                      type="text"
                      value={earthwork.volume}
                      readOnly
                      className="bg-gray-100 dark:bg-gray-600 font-medium"
                    />
                  </div>
                </div>

                <div className="grid mt-3 grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Price Calculation */}
                  <div className="space-y-2">
                    <Label htmlFor={`price-${earthwork.id}`}>
                      Unit Price (KES/m³)
                    </Label>
                    <Input
                      id={`price-${earthwork.id}`}
                      type="text"
                      value={earthworkRate.toLocaleString(undefined, {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                      readOnly
                      className="bg-gray-100 dark:bg-gray-600"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor={`total-${earthwork.id}`}>
                      Total Cost (KES)
                    </Label>
                    <Input
                      id={`total-${earthwork.id}`}
                      type="text"
                      value={(earthwork.cost || 0).toLocaleString(undefined, {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                      readOnly
                      className="bg-gray-100 dark:bg-gray-600 font-medium text-green-600 dark:text-green-400"
                    />
                  </div>
                </div>

                {/* Calculation Breakdown */}
                <div className="mt-4">
                  <p className="text-sm">
                    Calculation: {earthwork.volume}m³ × KES{" "}
                    {earthworkRate.toLocaleString(undefined, {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                    /m³ = KES{" "}
                    {(earthwork.cost || 0).toLocaleString(undefined, {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </p>
</div>
              </div>
            ))}
          </div>

          <Button onClick={addEarthwork} className="mt-4" variant="outline">
          <Plus className="w-4 h-4 mr-2" />
          Add Earthwork Item
        </Button>

        {/* Total Summary */}
        {earthworks.length > 0 && (
          <div className="mt-6">
            <h3 className="text-lg font-semibold tracking-tight text-gray-900 dark:text-white">
              Total Earthworks Cost
            </h3>
            <p className="mt-0.5 mb-4 text-xs text-gray-500 dark:text-[#7f8a97]">
              Summary of excavation volumes and costs
            </p>
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-300">
                  {earthworks.length} item(s) • Total Volume:{" "}
                  {earthworks
                    .reduce(
                      (total, item) => total + parseFloat(item.volume),
                      0,
                    )
                    .toFixed(3)}
                  m³
                </p>
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                  KES{" "}
                  {earthworks
                    .reduce((total, item) => total + (item.cost || 0), 0)
                    .toLocaleString(undefined, {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default EarthworksForm;
