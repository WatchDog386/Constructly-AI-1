// © 2025 Jeff. All rights reserved.
// Unauthorized copying, distribution, or modification of this file is strictly prohibited.

import React from "react";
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
import { Zap, Trash } from "lucide-react";
import { motion } from "framer-motion";
import useSubcontractorsCalculator from "@/hooks/useSubcontractorsCalculator";

interface SubcontractorsSelectorProps {
  quoteData: any;
  setQuoteData: (updater: (prev: any) => any) => void;
  subContractors: any[];
}

export const SubcontractorsSelector: React.FC<SubcontractorsSelectorProps> = ({
  quoteData,
  setQuoteData,
  subContractors,
}) => {
  const {
    updatePaymentPlan,
    updateCost,
    updateDays,
    updateSubcontractorName,
    removeSubcontractor,
    getSubcontractor,
    isSubcontractorSelected,
  } = useSubcontractorsCalculator({
    quoteData,
    setQuoteData,
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-6"
    >
      <div>
        <h3 className="text-lg font-semibold tracking-tight text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <Zap className="w-5 h-5" />
          Subcontractor Charges
        </h3>
        <div className="grid md:grid-cols-2 gap-4">
          {subContractors
            .sort((a, b) => a.name.localeCompare(b.name))
            .map((service) => {
              const isChecked = isSubcontractorSelected(service.id);
              const selectedSubcontractor = getSubcontractor(service.id);

              return (
                <div key={service.id}>
                  <div className="grid grid-cols-2">
                    <div className="flex items-center space-x-3">
                      <Checkbox
                        checked={isChecked}
                        onCheckedChange={(checked) => {
                          if (checked) {
                            setQuoteData((prev: any) => ({
                              ...prev,
                              subcontractors: [
                                ...prev.subcontractors,
                                {
                                  ...service,
                                  subcontractor_payment_plan: "full",
                                  total: service.price,
                                },
                              ],
                            }));
                          } else {
                            removeSubcontractor(service.id);
                          }
                        }}
                      />
                      <h4 className="font-medium text-foreground">
                        {service.name}
                      </h4>
                    </div>
                    <div className="text-right">
                      <Badge className="text-black" variant="secondary">
                        KSh {service.price.toLocaleString()}/{service.unit}
                      </Badge>
                    </div>
                  </div>
                  {isChecked && selectedSubcontractor && (
                    <div className="mt-3 animate-fade-in space-y-3">
                      <div>
                        <Label className="text-foreground">
                          Payment Plan *
                        </Label>
                        <Select
                          value={
                            selectedSubcontractor.subcontractor_payment_plan ||
                            "full"
                          }
                          onValueChange={(value: "daily" | "full") =>
                            updatePaymentPlan(service.id, value)
                          }
                        >
                          <SelectTrigger className="">
                            <SelectValue placeholder="Select Payment Plan" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="full">Full Amount</SelectItem>
                            <SelectItem value="daily">
                              Daily Payments
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label
                          htmlFor={`contractorCost-${service.id}`}
                          className="text-foreground"
                        >
                          Contractor Cost
                        </Label>
                        <Input
                          id={`contractorCost-${service.id}`}
                          type="number"
                          min="0"
                          value={
                            selectedSubcontractor.subcontractor_payment_plan ===
                            "full"
                              ? selectedSubcontractor.total || service.price
                              : selectedSubcontractor.price || service.price
                          }
                          placeholder={
                            selectedSubcontractor.subcontractor_payment_plan ===
                            "full"
                              ? "Total cost"
                              : "Daily rate"
                          }
                          onChange={(e) =>
                            updateCost(
                              service.id,
                              parseFloat(e.target.value) || 0,
                            )
                          }
                          className=""
                        />
                      </div>
                      {selectedSubcontractor.subcontractor_payment_plan ===
                        "daily" && (
                        <div>
                          <Label
                            htmlFor={`days-${service.id}`}
                            className="text-foreground"
                          >
                            Number of Days
                          </Label>
                          <Input
                            id={`days-${service.id}`}
                            type="number"
                            min="1"
                            value={selectedSubcontractor.days || ""}
                            placeholder="e.g., 5"
                            onChange={(e) =>
                              updateDays(
                                service.id,
                                parseInt(e.target.value) || 0,
                              )
                            }
                            className=""
                          />
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}

          {/* Custom Subcontractors */}
          {quoteData.subcontractors
            .filter(
              (s: any) => !subContractors.some((srv: any) => srv.id === s.id),
            )
            .map((sub: any) => (
              <div key={sub.id}>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <Input
                      type="text"
                      value={sub.name}
                      placeholder="Subcontractor name"
                      onChange={(e) =>
                        updateSubcontractorName(sub.id, e.target.value)
                      }
                      className=""
                    />
                  </div>
                  <div className="space-y-2">
                    <Select
                      value={sub.subcontractor_payment_plan || "full"}
                      onValueChange={(value: "daily" | "full") =>
                        updatePaymentPlan(sub.id, value)
                      }
                    >
                      <SelectTrigger className="">
                        <SelectValue placeholder="Payment Plan" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="full">Full Amount</SelectItem>
                        <SelectItem value="daily">Daily Payments</SelectItem>
                      </SelectContent>
                    </Select>
                    <Input
                      type="number"
                      min="0"
                      placeholder={
                        sub.subcontractor_payment_plan === "full"
                          ? "Total cost"
                          : "Daily rate"
                      }
                      value={
                        sub.subcontractor_payment_plan === "full"
                          ? sub.total || ""
                          : sub.price || ""
                      }
                      onChange={(e) =>
                        updateCost(sub.id, parseFloat(e.target.value) || 0)
                      }
                      className=""
                    />
                    {sub.subcontractor_payment_plan === "daily" && (
                      <Input
                        type="number"
                        min="1"
                        placeholder="Days"
                        value={sub.days || ""}
                        onChange={(e) =>
                          updateDays(sub.id, parseInt(e.target.value) || 0)
                        }
                        className=""
                      />
                    )}
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => removeSubcontractor(sub.id)}
                    >
                      Remove
                    </Button>
                  </div>
                </div>
              </div>
            ))}

          <div className="flex items-center justify-center">
            <Button
              onClick={() => {
                const newId = `custom-${Date.now()}`;
                setQuoteData((prev: any) => ({
                  ...prev,
                  subcontractors: [
                    ...prev.subcontractors,
                    {
                      id: newId,
                      name: "",
                      unit: "day",
                      price: 0,
                      total: 0,
                      days: 1,
                      subcontractor_payment_plan: "daily",
                    },
                  ],
                }));
              }}
              className="rounded-full  shadow-md hover:shadow-lg transition-all duration-300"
              style={{
                padding: "0.75rem 2rem",
              }}
            >
              + Add Custom Subcontractor
            </Button>
          </div>

          {quoteData.subcontractors.length > 0 && (
            <div className="mt-4 p-4 bg-muted rounded-lg">
              <div className="flex justify-between items-center text-sm">
                <span className="font-medium">
                  {quoteData.subcontractors.length} subcontractor(s)
                </span>
                <span className="text-lg font-bold text-green-600 dark:text-green-400">
                  KES{" "}
                  {quoteData.subcontractors
                    .reduce(
                      (sum: number, sub: any) =>
                        sum +
                        (sub.subcontractor_payment_plan === "daily"
                          ? (sub.price || 0) * (sub.days || 0)
                          : sub.total || 0),
                      0,
                    )
                    .toLocaleString(undefined, {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default SubcontractorsSelector;
