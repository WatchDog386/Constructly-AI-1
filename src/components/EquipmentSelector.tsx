// © 2025 Jeff. All rights reserved.
// Unauthorized copying, distribution, or modification of this file is strictly prohibited.

import React, { useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Trash, Wrench } from "lucide-react";
import { motion } from "framer-motion";
import { v4 as uuidv4 } from "uuid";
import useEquipmentCalculator from "@/hooks/useEquipmentCalculator";

interface EquipmentSelectorProps {
  quoteData: any;
  setQuoteData: (updater: (prev: any) => any) => void;
  equipmentRates: any[];
  customEquipment: any[];
}

export const EquipmentSelector: React.FC<EquipmentSelectorProps> = ({
  quoteData,
  setQuoteData,
  equipmentRates,
  customEquipment,
}) => {
  const {
    equipment,
    addEquipment,
    removeEquipment,
    updateQuantity,
    updateUnit,
    updateRate,
    updateEquipmentQuantity,
    updateName,
    getEquipmentItem,
    isEquipmentSelected,
  } = useEquipmentCalculator(quoteData, setQuoteData);

  // Auto-seed standard site plant from measured volumes (QS practice:
  // excavator ≈ 40m³/day, mixer ≈ 7m³/day). Runs once on empty data;
  // unticking everything afterwards is respected.
  const seededStdPlant = useRef(false);
  useEffect(() => {
    if (seededStdPlant.current) return;
    if ((quoteData.equipment?.length ?? 0) > 0) return;
    const num = (v: unknown): number => {
      const n = typeof v === "number" ? v : parseFloat(String(v ?? ""));
      return Number.isFinite(n) ? n : 0;
    };
    const excavVol = (
      quoteData.earthwork_items ||
      quoteData.earthwork ||
      []
    ).reduce((s: number, w: any) => s + num(w.volume), 0);
    const concVol = (quoteData.concrete_rows || []).reduce(
      (s: number, r: any) =>
        s +
        (num(r.slabArea) > 0
          ? num(r.slabArea) * num(r.height)
          : num(r.length) * num(r.width) * num(r.height)) *
          (num(r.number) || 1),
      0,
    );
    if (!(excavVol > 0) && !(concVol > 0)) return;
    seededStdPlant.current = true;
    const picks: [string, number][] = [
      ...(excavVol > 0
        ? [
            ["ef8d17ca-581d-4703-b200-17395bbe1c51", Math.max(1, Math.ceil(excavVol / 40))],
            ["eb80f645-6450-4026-b007-064b5f15a72a", 2],
            ["598ca378-6eb3-451f-89ea-f45aa6ecece8", 1],
          ]
        : []),
      ...(concVol > 0
        ? [["3203526d-fa51-4878-911b-477b2b909db5", Math.max(1, Math.ceil(concVol / 7))]]
        : []),
      ["32c2ea0f-be58-47f0-bdcd-3027099eac4b", 3],
    ] as [string, number][];
    picks.forEach(([id, qty]) => {
      const rate = (equipmentRates || []).find((e: any) => e.id === id);
      if (!rate || isEquipmentSelected(id)) return;
      addEquipment(rate, false);
      updateQuantity(id, qty);
      updateUnit(id, "day");
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quoteData.equipment?.length, quoteData.earthwork_items, quoteData.concrete_rows, equipmentRates]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-6"
    >
      <div>
        <h3 className="text-lg font-semibold tracking-tight text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <Wrench className="w-5 h-5" />
          Select Required Equipment
        </h3>
        <div className="grid grid-cols-1 gap-4">
          {/* Standard Equipment */}
          {equipmentRates
            .sort((a, b) => a.name.localeCompare(b.name))
            .map((equipmentItem) => {
              const isChecked = isEquipmentSelected(equipmentItem.id);
              const selectedEquipment = getEquipmentItem(equipmentItem.id);

              return (
                <div key={equipmentItem.id}>
                  <div className="items-center justify-between">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="flex items-center space-x-2">
                        <Checkbox
                          checked={isChecked}
                          onCheckedChange={(checked) => {
                            if (checked) {
                              addEquipment(equipmentItem, false);
                            } else {
                              removeEquipment(equipmentItem.id);
                            }
                          }}
                        />
                        <div>
                          <h4 className="font-medium text-foreground">
                            {equipmentItem.name}
                          </h4>
                          {equipmentItem.description && (
                            <p className="text-sm text-gray-600 dark:text-gray-300">
                              {equipmentItem.description}
                            </p>
                          )}
                        </div>
                      </div>
                      {isChecked && selectedEquipment && (
                        <div className="space-y-3">
                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <Label
                                htmlFor={`quantity-${equipmentItem.id}`}
                                className="text-foreground"
                              >
                                Quantity
                              </Label>
                              <Input
                                id={`quantity-${equipmentItem.id}`}
                                type="number"
                                min="0"
                                step="0.1"
                                value={selectedEquipment.usage_quantity || 1}
                                onChange={(e) =>
                                  updateQuantity(
                                    equipmentItem.id,
                                    parseFloat(e.target.value) || 0,
                                  )
                                }
                              />
                            </div>
                            <div>
                              <Label
                                htmlFor={`unit-${equipmentItem.id}`}
                                className="text-foreground"
                              >
                                Unit
                              </Label>
                              <div id={`unit-${equipmentItem.id}`}>
                                <Select
                                  value={selectedEquipment.usage_unit || "day"}
                                  onValueChange={(value) =>
                                    updateUnit(equipmentItem.id, value)
                                  }
                                >
                                  <SelectTrigger className="h-10 w-full">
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
                          </div>
                          <div>
                            <Label
                              htmlFor={`rate-${equipmentItem.id}`}
                              className="text-foreground"
                            >
                              Rate per {selectedEquipment.usage_unit || "unit"}
                            </Label>
                            <Input
                              id={`rate-${equipmentItem.id}`}
                              type="number"
                              min="0"
                              step="0.01"
                              value={selectedEquipment.rate_per_unit || 0}
                              onChange={(e) =>
                                updateRate(
                                  equipmentItem.id,
                                  parseFloat(e.target.value) || 0,
                                )
                              }
                            />
                          </div>
                          <div>
                            <Label
                              htmlFor={`equipment-qty-${equipmentItem.id}`}
                              className="text-foreground"
                            >
                              Equipment Count
                            </Label>
                            <Input
                              id={`equipment-qty-${equipmentItem.id}`}
                              type="number"
                              min="1"
                              step="1"
                              value={selectedEquipment.equipment_quantity || 1}
                              onChange={(e) =>
                                updateEquipmentQuantity(
                                  equipmentItem.id,
                                  parseFloat(e.target.value) || 1,
                                )
                              }
                            />
                            <p className="text-xs text-gray-600 dark:text-gray-300 mt-1">
                              How many of this equipment are needed
                            </p>
                          </div>
                          <div>
                            <Label
                              htmlFor={`total-${equipmentItem.id}`}
                              className="text-foreground"
                            >
                              Total Cost
                            </Label>
                            <Input
                              id={`total-${equipmentItem.id}`}
                              type="text"
                              readOnly
                              value={`KES ${(
                                selectedEquipment.total_cost || 0
                              ).toLocaleString(undefined, {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2,
                              })}`}
                              className="bg-gray-100 dark:bg-gray-600 font-medium text-foreground"
                            />
                            <p className="text-xs text-gray-600 dark:text-gray-300 mt-1">
                              {selectedEquipment.usage_quantity || 0}{" "}
                              {selectedEquipment.usage_unit || "unit"} × KES
                              {(
                                selectedEquipment.rate_per_unit || 0
                              ).toLocaleString(undefined, {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2,
                              })}
                              /{selectedEquipment.usage_unit || "unit"}
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}

          {/* Custom Equipment from Database */}
          {customEquipment
            .sort((a, b) => a.equipment_name.localeCompare(b.equipment_name))
            .map((customEq) => {
              const isChecked = isEquipmentSelected(customEq.id);
              const selectedEquipment = getEquipmentItem(customEq.id);

              return (
                <div key={customEq.id}>
                  <div className="items-center justify-between">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="flex items-center space-x-2">
                        <Checkbox
                          checked={isChecked}
                          onCheckedChange={(checked) => {
                            if (checked) {
                              addEquipment(customEq, true);
                            } else {
                              removeEquipment(customEq.id);
                            }
                          }}
                        />
                        <div>
                          <h4 className="font-medium text-foreground">
                            {customEq.equipment_name}
                            <Badge className="ml-2 bg-primary/10 text-primary dark:bg-primary/30 dark:text-primary">
                              Custom
                            </Badge>
                          </h4>
                          {customEq.description && (
                            <p className="text-sm text-gray-600 dark:text-gray-300">
                              {customEq.description}
                            </p>
                          )}
                        </div>
                      </div>
                      {isChecked && selectedEquipment && (
                        <div className="space-y-3">
                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <Label
                                htmlFor={`quantity-${customEq.id}`}
                                className="text-foreground"
                              >
                                Quantity
                              </Label>
                              <Input
                                id={`quantity-${customEq.id}`}
                                type="number"
                                min="0"
                                step="0.1"
                                value={selectedEquipment.usage_quantity || 1}
                                onChange={(e) =>
                                  updateQuantity(
                                    customEq.id,
                                    parseFloat(e.target.value) || 0,
                                  )
                                }
                              />
                            </div>
                            <div>
                              <Label
                                htmlFor={`unit-${customEq.id}`}
                                className="text-foreground"
                              >
                                Unit
                              </Label>
                              <div id={`unit-${customEq.id}`}>
                                <Select
                                  value={selectedEquipment.usage_unit || "day"}
                                  onValueChange={(value) =>
                                    updateUnit(customEq.id, value)
                                  }
                                >
                                  <SelectTrigger className="h-10 w-full">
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
                          </div>
                          <div>
                            <Label
                              htmlFor={`rate-${customEq.id}`}
                              className="text-foreground"
                            >
                              Rate per {selectedEquipment.usage_unit || "unit"}
                            </Label>
                            <Input
                              id={`rate-${customEq.id}`}
                              type="number"
                              min="0"
                              step="0.01"
                              value={selectedEquipment.rate_per_unit || 0}
                              onChange={(e) =>
                                updateRate(
                                  customEq.id,
                                  parseFloat(e.target.value) || 0,
                                )
                              }
                            />
                          </div>
                          <div>
                            <Label
                              htmlFor={`equipment-qty-${customEq.id}`}
                              className="text-foreground"
                            >
                              Equipment Count
                            </Label>
                            <Input
                              id={`equipment-qty-${customEq.id}`}
                              type="number"
                              min="1"
                              step="1"
                              value={selectedEquipment.equipment_quantity || 1}
                              onChange={(e) =>
                                updateEquipmentQuantity(
                                  customEq.id,
                                  parseFloat(e.target.value) || 1,
                                )
                              }
                            />
                            <p className="text-xs text-gray-600 dark:text-gray-300 mt-1">
                              How many of this equipment are needed
                            </p>
                          </div>
                          <div>
                            <Label
                              htmlFor={`total-${customEq.id}`}
                              className="text-foreground"
                            >
                              Total Cost
                            </Label>
                            <Input
                              id={`total-${customEq.id}`}
                              type="text"
                              readOnly
                              value={`KES ${(
                                selectedEquipment.total_cost || 0
                              ).toLocaleString(undefined, {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2,
                              })}`}
                              className="bg-gray-100 dark:bg-gray-600 font-medium text-foreground"
                            />
                            <p className="text-xs text-gray-600 dark:text-gray-300 mt-1">
                              {selectedEquipment.usage_quantity || 0}{" "}
                              {selectedEquipment.usage_unit || "unit"} × KES
                              {(
                                selectedEquipment.rate_per_unit || 0
                              ).toLocaleString(undefined, {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2,
                              })}
                              /{selectedEquipment.usage_unit || "unit"}
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}

          {/* Orphaned Equipment (custom added items) */}
          {equipment
            .filter(
              (eq: any) =>
                !equipmentRates.some(
                  (e: any) => e.id === eq.equipment_type_id,
                ) &&
                !customEquipment.some(
                  (ce: any) => ce.id === eq.equipment_type_id,
                ),
            )
            .map((eq: any) => {
              const totalCost =
                (eq.usage_quantity || 0) *
                (eq.rate_per_unit || 0) *
                (eq.equipment_quantity || 1);
              return (
                <div key={eq.equipment_type_id}>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="grid grid-cols-1 sm:grid-cols-2 items-center justify-center sm:space-x-2">
                        <Label
                          htmlFor={`name-${eq.equipment_type_id}`}
                          className="whitespace-nowrap sm:mb-0 mb-1"
                        >
                          Equipment Name
                        </Label>
                        <Input
                          id={`name-${eq.equipment_type_id}`}
                          type="text"
                          value={eq.name}
                          onChange={(e) =>
                            updateName(eq.equipment_type_id, e.target.value)
                          }
                          placeholder="e.g., Specialized Crane"
                          className="flex-1"
                        />
                      </div>
                      <Button
                        variant="destructive"
                        size="icon"
                        className="justify-center"
                        onClick={() => removeEquipment(eq.equipment_type_id)}
                      >
                        <Trash className="w-4 h-4" />
                      </Button>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <Label
                          htmlFor={`custom-quantity-${eq.equipment_type_id}`}
                          className="text-foreground"
                        >
                          Quantity
                        </Label>
                        <Input
                          id={`custom-quantity-${eq.equipment_type_id}`}
                          type="number"
                          min="0"
                          step="0.1"
                          value={eq.usage_quantity || 1}
                          onChange={(e) =>
                            updateQuantity(
                              eq.equipment_type_id,
                              parseFloat(e.target.value) || 0,
                            )
                          }
                        />
                      </div>
                      <div>
                        <Label
                          htmlFor={`custom-unit-${eq.equipment_type_id}`}
                          className="text-foreground"
                        >
                          Unit
                        </Label>
                        <Select
                          value={eq?.usage_unit}
                          onValueChange={(value) =>
                            updateUnit(eq.equipment_type_id, value)
                          }
                        >
                          <SelectTrigger className="w-full">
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
                    <div>
                      <Label
                        htmlFor={`custom-rate-${eq.equipment_type_id}`}
                        className="text-foreground"
                      >
                        Rate per {eq.usage_unit || "unit"}
                      </Label>
                      <Input
                        id={`custom-rate-${eq.equipment_type_id}`}
                        type="number"
                        min="0"
                        step="0.01"
                        value={eq.rate_per_unit || 0}
                        onChange={(e) =>
                          updateRate(
                            eq.equipment_type_id,
                            parseFloat(e.target.value) || 0,
                          )
                        }
                      />
                    </div>
                    <div>
                      <Label
                        htmlFor={`custom-equipment-qty-${eq.equipment_type_id}`}
                        className="text-foreground"
                      >
                        Equipment Count
                      </Label>
                      <Input
                        id={`custom-equipment-qty-${eq.equipment_type_id}`}
                        type="number"
                        min="1"
                        step="1"
                        value={eq.equipment_quantity || 1}
                        onChange={(e) =>
                          updateEquipmentQuantity(
                            eq.equipment_type_id,
                            parseFloat(e.target.value) || 1,
                          )
                        }
                      />
                      <p className="text-xs text-gray-600 dark:text-gray-300 mt-1">
                        How many of this equipment are needed
                      </p>
                    </div>
                    <div>
                      <Label
                        htmlFor={`custom-total-${eq.equipment_type_id}`}
                        className="text-foreground"
                      >
                        Total Cost
                      </Label>
                      <Input
                        id={`custom-total-${eq.equipment_type_id}`}
                        type="text"
                        readOnly
                        value={`KES ${totalCost.toLocaleString(undefined, {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}`}
                        className="bg-gray-100 dark:bg-gray-600 font-medium text-foreground"
                      />
                      <p className="text-xs text-gray-600 dark:text-gray-300 mt-1">
                        {eq.usage_quantity || 0} {eq.usage_unit || "unit"} × KES
                        {(eq.rate_per_unit || 0).toLocaleString(undefined, {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                        /{eq.usage_unit || "unit"} ×{" "}
                        {eq.equipment_quantity || 1} equipment
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}

          {/* Add Custom Equipment Button */}
          <div className="flex flex-col items-center justify-center">
            <Button
              onClick={() => {
                const customId = uuidv4();
                setQuoteData((prev: any) => ({
                  ...prev,
                  equipment: [
                    ...prev.equipment,
                    {
                      equipment_type_id: customId,
                      name: "",
                      usage_quantity: 1,
                      usage_unit: "day",
                      rate_per_unit: 0,
                      equipment_quantity: 1,
                      total_cost: 0,
                    },
                  ],
                }));
              }}
              className="rounded-full  shadow-md hover:shadow-lg transition-all duration-300"
              style={{
                padding: "0.75rem 2rem",
              }}
            >
              + Add Custom Equipment
            </Button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default EquipmentSelector;
