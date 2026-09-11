// © 2025 Jeff. All rights reserved.
// Unauthorized copying, distribution, or modification of this file is strictly prohibited.

import React, { useState, useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";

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
import { useToast } from "@/hooks/use-toast";
import {
  UploadCloud,
  FileText,
  CheckCircle,
  CheckCircle2,
  Trash2,
  Loader,
  AlertCircle,
  AlertTriangle,
  Eye,
  X,
  BarChart3,
  Ruler,
  DoorOpen,
  Plus,
  RefreshCw,
  HardDriveDownload,
} from "lucide-react";
import { ExtractedPlan, usePlan } from "@/contexts/PlanContext";
import { usePlanUpload } from "@/hooks/usePlanUpload";
import { useBBSUpload } from "@/hooks/useBBSUpload";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { motion, AnimatePresence } from "framer-motion";
import { Dimensions, Door, Window } from "@/hooks/useMasonryCalculatorNew";
import { planParserService } from "@/services/planParserService";

// ========== Types & Constants ==========
const doorTypes = [
  "Steel",
  "Solid flush",
  "Semi-solid flush",
  "Panel",
  "T&G",
  "Aluminium",
];
const windowGlassTypes = ["Clear", "Tinted", "Frosted"];
const frameTypes = ["Wood", "Steel", "Aluminum"];
const standardDoorSizes = ["0.9 × 2.1 m", "1.0 × 2.1 m", "1.2 × 2.4 m"];
const standardWindowSizes = ["1.2 × 1.2 m", "1.5 × 1.2 m", "2.0 × 1.5 m"];

// Helper functions (unchanged)
const getBlockTypeFromThickness = (thickness?: number): string => {
  if (!thickness) return "Standard Block";
  if (thickness >= 0.19 && thickness <= 0.21) return "Large Block";
  if (thickness >= 0.14 && thickness <= 0.16) return "Standard Block";
  if (thickness >= 0.09 && thickness <= 0.11) return "Small Block";
  return "Standard Block";
};

const getThicknessFromBlockType = (blockType: string): number => {
  switch (blockType) {
    case "Large Block":
      return 0.2; // 200mm in meters
    case "Small Block":
      return 0.1; // 100mm in meters
    case "Standard Block":
    default:
      return 0.15; // 150mm in meters
  }
};

// ========== Preview Modal Component ==========
const PreviewModal = ({
  fileUrl,
  fileType,
}: {
  fileUrl: string;
  fileType: string;
}) => {
  const isPDF =
    fileType === "application/pdf" || fileUrl.toLowerCase().endsWith(".pdf");
  const isImage =
    fileType.startsWith("image/") ||
    fileUrl.toLowerCase().match(/\.(jpg|jpeg|png|webp|gif|bmp)$/);
  return (
    <div className="p-4 max-h-[80vh] w-full overflow-auto">
      {isPDF ? (
        <iframe
          src={fileUrl}
          className="w-full h-[70vh] rounded-lg border"
          title="PDF Preview"
        />
      ) : isImage ? (
        <img
          src={fileUrl}
          alt="Plan preview"
          className="max-w-full max-h-[70vh] mx-auto rounded-lg shadow-lg object-contain"
        />
      ) : (
        <div className="text-center py-8">
          <FileText className="w-16 h-16 mx-auto text-slate-400 mb-4" />
          <p className="text-slate-600 dark:text-slate-300">
            Preview not available for this file type
          </p>
        </div>
      )}
    </div>
  );
};

// ========== Editable Door/Window Component ==========
interface EditableDoorWindowProps {
  type: "door" | "window";
  item: Door | Window;
  onUpdate: (field: string, value: any) => void;
  onRemove: () => void;
  standardSizes: string[];
  types: string[];
  frameTypes: string[];
}

function EditableDoorWindow({
  type,
  item,
  onUpdate,
  onRemove,
  standardSizes,
  types,
  frameTypes,
}: EditableDoorWindowProps) {
  return (
    <div className="p-3 border rounded-3xl bg-white dark:bg-slate-800/50 space-y-3">
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
        <Select
          value={item.sizeType}
          onValueChange={(value) => onUpdate("sizeType", value)}
        >
          <SelectTrigger className="h-9 text-xs">
            <SelectValue placeholder="Size Type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="standard">Standard</SelectItem>
            <SelectItem value="custom">Custom</SelectItem>
          </SelectContent>
        </Select>
        {item.sizeType === "standard" ? (
          <Select
            value={item.standardSize}
            onValueChange={(value) => onUpdate("standardSize", value)}
          >
            <SelectTrigger className="h-9 text-xs">
              <SelectValue placeholder="Select Size" />
            </SelectTrigger>
            <SelectContent>
              {standardSizes.map((size) => (
                <SelectItem key={size} value={size}>
                  {size}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        ) : (
          <>
            <Input
              placeholder="Height (m)"
              type="number"
              step="0.01"
              className="h-9 text-xs"
              value={item.custom.height}
              onChange={(e) =>
                onUpdate("custom", { ...item.custom, height: e.target.value })
              }
            />
            <Input
              placeholder="Width (m)"
              type="number"
              step="0.01"
              className="h-9 text-xs"
              value={item.custom.width}
              onChange={(e) =>
                onUpdate("custom", { ...item.custom, width: e.target.value })
              }
            />
          </>
        )}
        <Select
          value={item.type}
          onValueChange={(value) => onUpdate("type", value)}
        >
          <SelectTrigger className="h-9 text-xs">
            <SelectValue
              placeholder={type === "door" ? "Door Type" : "Glass Type"}
            />
          </SelectTrigger>
          <SelectContent>
            {types.map((t) => (
              <SelectItem key={t} value={t}>
                {t}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Input
          placeholder="Qty"
          type="number"
          min="1"
          className="h-9 text-xs"
          value={item.count}
          onChange={(e) => onUpdate("count", parseInt(e.target.value) || 1)}
        />
        {item.sizeType !== "standard" && (
          <Input
            placeholder="Price (Ksh)"
            type="number"
            min="0"
            className="h-9 text-xs"
            value={item.custom.price || ""}
            onChange={(e) =>
              onUpdate("price", parseFloat(e.target.value) || undefined)
            }
          />
        )}
        <Button
          size="sm"
          variant="destructive"
          onClick={onRemove}
          className="h-9"
        >
          <Trash2 className="w-3 h-3" />
        </Button>
      </div>
    </div>
  );
}

// ========== Reusable File Upload Zone ==========
interface FileUploadZoneProps {
  id: string;
  title: string;
  description: string;
  acceptedFormats: string;
  icon: React.ReactNode;
  onFileSelect: (file: File) => void;
  dragActive: boolean;
  setDragActive: (active: boolean) => void;
  dropZoneRef: React.RefObject<HTMLDivElement>;
  className?: string;
}

const FileUploadZone: React.FC<FileUploadZoneProps> = ({
  id,
  title,
  description,
  acceptedFormats,
  icon,
  onFileSelect,
  dragActive,
  setDragActive,
  dropZoneRef,
  className = "",
}) => {
  const handleDragEnter = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(true);
  };
  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.currentTarget === dropZoneRef.current) setDragActive(false);
  };
  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };
  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files?.length) onFileSelect(e.dataTransfer.files[0]);
  };

  return (
    <div
      ref={dropZoneRef}
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      className={`border-2 border-dashed rounded-xl p-12 text-center transition-all bg-gray-50/50 dark:bg-[#0f141b]/50 ${dragActive ? "border-[#D85C2C] bg-[#D85C2C]/5" : "border-gray-200 dark:border-white/10 hover:border-[#D85C2C]/50"} ${className}`}
    >
      <Input
        type="file"
        accept={acceptedFormats}
        onChange={(e) => e.target.files?.[0] && onFileSelect(e.target.files[0])}
        className="hidden"
        id={id}
      />
      <Label htmlFor={id} className="cursor-pointer">
        <div className={`w-14 h-14 mx-auto mb-4 rounded-xl flex items-center justify-center transition-colors ${dragActive ? "animate-bounce" : ""} ${dragActive ? "bg-[#D85C2C]/10" : "bg-gray-100 dark:bg-[#1a2028]"}`}>
          {icon}
        </div>
        <p className="text-base font-semibold text-gray-900 dark:text-white mb-1">
          {dragActive ? `Drop your ${title} here` : `Upload ${title}`}
        </p>
        <p className="text-sm text-gray-500 dark:text-[#7f8a97] mb-5">
          {description}
        </p>
        <span className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#D85C2C] text-white text-sm font-medium hover:bg-[#e3733a] transition-colors">
          <UploadCloud className="w-4 h-4" />
          Select {title} File
        </span>
      </Label>
    </div>
  );
};

// ========== Progress Steps Component ==========
const AnalysisProgress = ({ currentStep }: { currentStep: string }) => {
  const steps = [
    { label: "Uploading", icon: UploadCloud },
    { label: "Analyzing", icon: BarChart3 },
    { label: "Complete", icon: CheckCircle },
  ];
  const stepIndex = currentStep === "uploading" ? 0 : currentStep === "analyzing" ? 1 : 2;
  return (
    <div className="mb-8 bg-gray-50/50 dark:bg-[#0f141b]/50 rounded-xl p-5">
      <div className="flex items-center gap-3 mb-4">
        {steps.map((step, idx) => {
          const isDone = idx < stepIndex;
          const isActive = idx === stepIndex;
          const IconComponent = step.icon;
          return (
            <div key={idx} className="flex items-center gap-3 flex-1 last:flex-none">
              <div className={`flex items-center gap-2 ${idx > 0 ? "" : ""}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${
                  isDone ? "bg-green-500 text-white" :
                  isActive ? "bg-[#D85C2C] text-white" :
                  "bg-gray-100 dark:bg-[#1a2028] text-gray-400 dark:text-[#6b7a8a]"
                }`}>
                  {isDone ? (
                    <CheckCircle className="w-4 h-4" />
                  ) : (
                    <IconComponent className="w-4 h-4" />
                  )}
                </div>
                <span className={`text-xs font-medium ${
                  isDone ? "text-green-500" :
                  isActive ? "text-[#D85C2C]" :
                  "text-gray-400 dark:text-[#6b7a8a]"
                }`}>
                  {step.label}
                </span>
              </div>
              {idx < steps.length - 1 && (
                <div className={`flex-1 h-px ${idx < stepIndex ? "bg-green-500" : "bg-gray-200 dark:bg-[#2a303a]"}`} />
              )}
            </div>
          );
        })}
      </div>
      <p className="text-sm text-gray-500 dark:text-[#7f8a97] text-center">
        {currentStep === "uploading" && "Uploading your construction plan..."}
        {currentStep === "analyzing" && "Analyzing dimensions and structural details..."}
        {currentStep === "complete" && "Analysis complete"}
      </p>
    </div>
  );
};

// ========== Error Display Component ==========
const ErrorDisplay = ({
  error,
  retryCount,
  maxRetries,
  onRemove,
  onRetry,
}: {
  error: { message: string; type: string; retryable: boolean };
  retryCount: number;
  maxRetries: number;
  onRemove: () => void;
  onRetry: () => void;
}) => {
  const getErrorIcon = () => {
    switch (error.type) {
      case "network":
        return <AlertCircle className="w-6 h-6" />;
      case "analysis":
        return <AlertTriangle className="w-6 h-6" />;
      default:
        return <AlertCircle className="w-6 h-6" />;
    }
  };
  const getErrorColor = () => {
    switch (error.type) {
      case "network":
        return "text-orange-500 dark:text-orange-200";
      case "analysis":
      case "save":
        return "text-red-500 dark:text-red-200";
      default:
        return "text-red-500 dark:text-red-200";
    }
  };
  return (
    <div className="mb-8 bg-gray-50/50 dark:bg-[#0f141b]/50 rounded-xl p-6 border border-red-200 dark:border-red-900/30">
      <div className="flex items-start gap-4 mb-4">
        <div
          className={`p-3 rounded-xl bg-red-100 dark:bg-red-900/50 ${getErrorColor()}`}
        >
          {getErrorIcon()}
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-lg font-bold text-red-800 dark:text-red-200">
            {error.type === "network"
              ? "Connection Error"
              : error.type === "analysis"
                ? "Analysis Failed"
                : "Save Error"}
          </h3>
          <p className="text-red-600 dark:text-red-300">{error.message}</p>
          {retryCount > 0 && (
            <p className="text-sm text-red-500 dark:text-red-400 mt-1">
              Attempt {retryCount} of {maxRetries}
            </p>
          )}
        </div>
      </div>
      <div className="flex gap-4 mt-6">
        <motion.div
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="flex-1"
        >
          <Button
            variant="outline"
            onClick={onRemove}
            className="w-full border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 hover:text-white hover:bg-red-700"
          >
            <Trash2 className="w-4 h-4 mr-2" /> Remove File
          </Button>
        </motion.div>
        {error.retryable && (
          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="flex-1"
          >
            <Button
              onClick={onRetry}
              className="w-full bg-red-600 hover:bg-red-700 text-white"
              disabled={retryCount >= maxRetries}
            >
              <RefreshCw className="w-4 h-4 mr-2" />
              {retryCount >= maxRetries ? "Max Retries Reached" : "Try Again"}
            </Button>
          </motion.div>
        )}
      </div>
      {retryCount >= maxRetries && (
        <div className="mt-4 p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg border border-yellow-200 dark:border-yellow-800">
          <p className="text-yellow-800 dark:text-yellow-200 text-sm">
              💡 <strong>Tip:</strong> Try uploading a clearer image or a
              different file format. Make sure your plan has clear room labels
              and dimensions.
            </p>
          </div>
        )}
    </div>
  );
};

// ========== Wall Dimensions Editor ==========
const WallDimensionsEditor = ({
  plan,
  onChange,
}: {
  plan: ExtractedPlan;
  onChange: (updates: Partial<ExtractedPlan>) => void;
}) => {
  if (!plan.wallDimensions) return null;
  return (
    <div className="mb-8 bg-gray-50/50 dark:bg-[#0f141b]/50 rounded-xl p-5">
      <div className="flex items-center gap-2 mb-4">
        <BarChart3 className="w-5 h-5 text-[#D85C2C]" />
        <h3 className="text-base font-semibold text-gray-900 dark:text-white">Wall Structure</h3>
      </div>
        <div>
          <h4 className="text-foreground mb-4 flex items-center">
            <Ruler className="w-4 h-4 mr-2 text-muted-foreground" /> Wall
            Dimensions
          </h4>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              {
                label: "External Wall Perimeter (m)",
                field: "externalWallPerimiter",
              },
              {
                label: "External Wall Height (m)",
                field: "externalWallHeight",
              },
              {
                label: "Internal Wall Perimeter (m)",
                field: "internalWallPerimiter",
              },
              {
                label: "Internal Wall Height (m)",
                field: "internalWallHeight",
              },
            ].map((item) => (
              <div
                key={item.field}
                className="p-4 bg-card rounded-3xl border border-border"
              >
                <Label className="text-sm text-muted-foreground block mb-2">
                  {item.label}
                </Label>
                <Input
                  type="number"
                  step="0.1"
                  min="0"
                  value={
                    plan.wallDimensions?.[item.field as keyof Dimensions] || 0
                  }
                  onChange={(e) =>
                    onChange({
                      wallDimensions: {
                        ...plan.wallDimensions!,
                        [item.field]: parseFloat(e.target.value) || 0,
                      },
                    })
                  }
                  className="bg-muted/50"
                />
              </div>
            ))}
          </div>
        </div>
    </div>
  );
};

// ========== Confirmation Fields ==========
const ConfirmationFields = ({
  plan,
  onUpdate,
}: {
  plan: ExtractedPlan;
  onUpdate: (updates: any) => void;
}) => {
  return (
    <div className="mb-8 bg-gray-50/50 dark:bg-[#0f141b]/50 rounded-xl p-5">
      <div className="flex items-center gap-2 mb-5">
        <CheckCircle className="w-5 h-5 text-[#D85C2C]" />
        <h3 className="text-base font-semibold text-gray-900 dark:text-white">Confirm Extracted Project Details</h3>
      </div>
      <div className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label className="text-sm mb-2 block">House Type</Label>
            <Select
              value={plan.projectInfo?.houseType || "bungalow"}
              onValueChange={(value) => onUpdate({ houseType: value })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select house type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="bungalow">Bungalow</SelectItem>
                <SelectItem value="mansionate">Mansionate</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="text-sm mb-2 block">Foundation Type</Label>
            <Select
              value={plan.foundationDetails?.[0]?.foundationType || ""}
              onValueChange={(value) => onUpdate({ foundationType: value })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select foundation type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="strip-footing">Strip Foundation</SelectItem>
                <SelectItem value="raft-foundation">Raft Foundation</SelectItem>
                <SelectItem value="pad-foundation">Pad Foundation</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="text-sm mb-2 block">
              External Wall Block Type
            </Label>
            <Select
              value={getBlockTypeFromThickness(
                plan.wallSections?.find((s) => s.type === "external")
                  ?.thickness,
              )}
              onValueChange={(value) => {
                const thickness = getThicknessFromBlockType(value);
                onUpdate({
                  wallSections: plan.wallSections?.map((s) =>
                    s.type === "external"
                      ? { ...s, blockType: value, thickness }
                      : s,
                  ),
                });
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select block type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Large Block">
                  Large Block (200mm/9x9)
                </SelectItem>
                <SelectItem value="Standard Block">
                  Standard Block (150mm/6x9)
                </SelectItem>
                <SelectItem value="Small Block">
                  Small Block (100mm/4x9)
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="text-sm mb-2 block">
              Internal Wall Block Type
            </Label>
            <Select
              value={getBlockTypeFromThickness(
                plan.wallSections?.find((s) => s.type === "internal")
                  ?.thickness,
              )}
              onValueChange={(value) => {
                const thickness = getThicknessFromBlockType(value);
                onUpdate({
                  wallSections: plan.wallSections?.map((s) =>
                    s.type === "internal"
                      ? { ...s, blockType: value, thickness }
                      : s,
                  ),
                });
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select block type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Large Block">
                  Large Block (200mm/9x9)
                </SelectItem>
                <SelectItem value="Standard Block">
                  Standard Block (150mm/6x9)
                </SelectItem>
                <SelectItem value="Small Block">
                  Small Block (100mm/4x9)
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="text-sm mb-2 block">Build Area (m²)</Label>
            <Input
              type="number"
              step="0.1"
              value={plan.projectInfo?.totalArea || ""}
              onChange={(e) => onUpdate({ buildArea: e.target.value })}
              placeholder="e.g., 100"
            />
          </div>
          <div>
            <Label className="text-sm mb-2 block">
              Ground Floor Elevation (m)
            </Label>
            <Input
              type="number"
              step="0.001"
              value={plan.foundationDetails?.[0]?.groundFloorElevation || ""}
              onChange={(e) =>
                onUpdate({ groundFloorElevation: e.target.value })
              }
              placeholder="e.g., 150"
            />
          </div>
        </div>
        <div className="p-4 bg-muted/30 rounded-lg">
          <p className="text-sm text-gray-500 dark:text-[#7f8a97]">
            <span className="font-medium">Note:</span> These values have been
            extracted from your plan. Please verify and correct them if needed
            before proceeding.
          </p>
        </div>
      </div>
    </div>
  );
};
// ========== Doors & Windows Section ==========
const DoorWindowSection = ({
  plan,
  onChange,
}: {
  plan: ExtractedPlan;
  onChange: (updatedPlan: ExtractedPlan) => void;
}) => {
  if (!plan.wallSections) return null;
  return (
    <div className="mb-6 bg-gray-50/50 dark:bg-[#0f141b]/50 rounded-xl p-5">
      <div className="flex items-center gap-2 mb-4">
        <DoorOpen className="w-5 h-5 text-[#D85C2C]" />
        <h3 className="text-base font-semibold text-gray-900 dark:text-white">Doors & Windows by Wall Type</h3>
      </div>
      <div className="space-y-4">
        {plan.wallSections.map((section, sectionIdx) => (
          <div
            key={sectionIdx}
            className="p-4 rounded-lg border border-gray-200 dark:border-white/10 bg-white dark:bg-[#1a2028]/50"
          >
            <h5 className="mb-3 capitalize flex items-center text-sm font-medium text-gray-900 dark:text-white">
              <DoorOpen className="w-4 h-4 mr-2 text-[#D85C2C]" />{" "}
              {section.type} Walls
            </h5>
            {/* Doors */}
            <div className="mb-4">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm font-medium text-foreground flex items-center">
                  <DoorOpen className="w-3 h-3 mr-1 text-muted-foreground" />{" "}
                  Doors ({section.doors?.length || 0})
                </p>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    /* ... same ... */
                  }}
                >
                  <Plus className="w-3 h-3 mr-1" /> Add Door
                </Button>
              </div>
              {section.doors && section.doors.length > 0 ? (
                <div className="space-y-2">
                  {section.doors.map((door, doorIdx) => (
                    <EditableDoorWindow
                      key={doorIdx}
                      type="door"
                      item={door}
                      onUpdate={(field, value) => {
                        /* ... same ... */
                      }}
                      onRemove={() => {
                        /* ... same ... */
                      }}
                      standardSizes={standardDoorSizes}
                      types={doorTypes}
                      frameTypes={frameTypes}
                    />
                  ))}
                </div>
              ) : (
                <p className="text-xs text-muted-foreground italic">
                  No doors added
                </p>
              )}
            </div>
            {/* Windows */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm font-medium text-foreground flex items-center">
                  <DoorOpen className="w-3 h-3 mr-1 text-muted-foreground" />{" "}
                  Windows ({section.windows?.length || 0})
                </p>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    /* ... same ... */
                  }}
                >
                  <Plus className="w-3 h-3 mr-1" /> Add Window
                </Button>
              </div>
              {section.windows && section.windows.length > 0 ? (
                <div className="space-y-2">
                  {section.windows.map((window, windowIdx) => (
                    <EditableDoorWindow
                      key={windowIdx}
                      type="window"
                      item={window}
                      onUpdate={(field, value) => {
                        /* ... same ... */
                      }}
                      onRemove={() => {
                        /* ... same ... */
                      }}
                      standardSizes={standardWindowSizes}
                      types={windowGlassTypes}
                      frameTypes={frameTypes}
                    />
                  ))}
                </div>
              ) : (
                <p className="text-xs text-muted-foreground italic">
                  No windows added
                </p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// ========== BBS Table ==========
const BBSTable = ({ plan }: { plan: ExtractedPlan }) => {
  if (!plan.bar_schedule || plan.bar_schedule.length === 0) return null;
  return (
    <div className="mb-8 bg-gray-50/50 dark:bg-[#0f141b]/50 rounded-xl p-5">
      <div className="flex items-center gap-2 mb-1">
        <BarChart3 className="w-5 h-5 text-[#D85C2C]" />
        <h3 className="text-base font-semibold text-gray-900 dark:text-white">Bar Bending Schedule (BBS)</h3>
      </div>
      <p className="text-xs text-gray-500 dark:text-[#7f8a97] mb-4">
        Rebar Calculation Method:{" "}
        <span className="font-medium text-gray-700 dark:text-gray-300">
          {plan.rebar_calculation_method || "NORMAL_REBAR_MODE"}
        </span>
      </p>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200 dark:border-white/10">
              <th className="text-left p-2 text-gray-500 dark:text-[#7f8a97] font-medium">Bar Type</th>
              <th className="text-left p-2 text-gray-500 dark:text-[#7f8a97] font-medium">Length (m)</th>
              <th className="text-left p-2 text-gray-500 dark:text-[#7f8a97] font-medium">Quantity</th>
              <th className="text-left p-2 text-gray-500 dark:text-[#7f8a97] font-medium">Weight/m (kg)</th>
              <th className="text-left p-2 text-gray-500 dark:text-[#7f8a97] font-medium">Total Weight (kg)</th>
            </tr>
          </thead>
          <tbody>
            {plan.bar_schedule.map((bar, idx) => (
              <tr
                key={idx}
                className="border-b border-gray-200 dark:border-white/10 hover:bg-gray-100 dark:hover:bg-[#1a2028]/50"
              >
                <td className="p-2 text-gray-900 dark:text-white">{bar.bar_type}</td>
                <td className="p-2 text-gray-500 dark:text-[#7f8a97]">{bar.bar_length.toFixed(2)}</td>
                <td className="p-2 text-gray-500 dark:text-[#7f8a97]">{bar.quantity}</td>
                <td className="p-2 text-gray-500 dark:text-[#7f8a97]">{bar.weight_per_meter?.toFixed(2) || "-"}</td>
                <td className="p-2 text-gray-500 dark:text-[#7f8a97]">{bar.total_weight?.toFixed(2) || "-"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// ========== Main UploadPlan Component ==========
const UploadPlan = () => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [bbsFile, setBbsFile] = useState<File | null>(null);
  const [bbsFileUrl, setBBSFileUrl] = useState<string | null>(null);
  const [fileUrl, setFileUrl] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [currentStep, setCurrentStep] = useState<
    "idle" | "uploading" | "analyzing" | "complete" | "error"
  >("idle");
  const [editablePlan, setEditablePlan] = useState<ExtractedPlan | null>(null);
  const [error, setError] = useState<{
    message: string;
    type: "upload" | "analysis" | "save" | "network";
    retryable: boolean;
  } | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const [planDragActive, setPlanDragActive] = useState(false);
  const [bbsDragActive, setBBSDragActive] = useState(false);
  const planDropZoneRef = useRef<HTMLDivElement>(null);
  const bbsDropZoneRef = useRef<HTMLDivElement>(null);

  const navigate = useNavigate();
  const { user } = useAuth();
  const location = useLocation();
  const { quoteData } = location.state || {};
  const { uploadPlan, deletePlan, fileUrlExists } = usePlanUpload();
  const {
    uploadBBS,
    deleteBBS,
    fileUrlExists: bbsFileUrlExists,
  } = useBBSUpload();
  const { toast } = useToast();
  const { setExtractedPlan } = usePlan();
  const MAX_RETRIES = 3;

  if (!quoteData) {
    navigate("/quotes/new");
    return null;
  }

  useEffect(() => {
    if (quoteData?.plan_file_url) {
      setFileUrl(quoteData.plan_file_url);
      setPreviewUrl(quoteData.plan_file_url);
      toast({
        title: "Plan File Loaded",
        description:
          "Existing plan file found. You can re-scan or upload a new one.",
      });
    }
    if (quoteData?.bbs_file_url) {
      setBBSFileUrl(quoteData.bbs_file_url);
      toast({
        title: "BBS File Loaded",
        description: "Existing BBS file found.",
      });
    }
  }, [quoteData]);

  const downloadFile = async (publicUrl: string, fileName: string) => {
    try {
      const response = await fetch(publicUrl);
      if (!response.ok) throw new Error("Download failed");
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error("Error downloading file:", error);
    }
  };

  const handleRemoveFile = async () => {
    if (fileUrl && quoteData?.id) {
      await deletePlan(fileUrl);
      await supabase
        .from("quotes")
        .update({ plan_file_url: null })
        .eq("id", quoteData.id);
      setFileUrl(null);
      setPreviewUrl(null);
      toast({
        title: "Plan removed",
        description: "The plan has been deleted from storage.",
      });
    }
    setSelectedFile(null);
    setCurrentStep("idle");
    setEditablePlan(null);
    setError(null);
    setRetryCount(0);
  };

  const handleRemoveBBSFile = async () => {
    if (bbsFileUrl && quoteData?.id) {
      await deleteBBS(bbsFileUrl);
      await supabase
        .from("quotes")
        .update({ bbs_file_url: null })
        .eq("id", quoteData.id);
      setBBSFileUrl(null);
      setBbsFile(null);
      toast({
        title: "BBS removed",
        description: "The BBS file has been deleted from storage.",
      });
    }
  };

  const uploadAndSaveBBS = async (file: File): Promise<string> => {
    if (
      quoteData?.bbs_file_url &&
      (await bbsFileUrlExists(quoteData.bbs_file_url))
    ) {
      toast({
        title: "BBS File Reused",
        description: "Using existing BBS file from storage",
      });
      return quoteData.bbs_file_url;
    }
    const fileUrl = await uploadBBS(file);
    if (!fileUrl) throw new Error("Failed to upload BBS file");
    const { error } = await supabase
      .from("quotes")
      .update({ bbs_file_url: fileUrl })
      .eq("id", quoteData.id);
    if (error) throw new Error(`Failed to save BBS file URL: ${error.message}`);
    return fileUrl;
  };

  const handleRetry = async () => {
    if (selectedFile) {
      setError(null);
      setRetryCount((prev) => prev + 1);
      startAnalysis(selectedFile);
    } else if (fileUrl) {
      setError(null);
      setRetryCount((prev) => prev + 1);
      setCurrentStep("analyzing");
      try {
        const response = await fetch(fileUrl);
        if (!response.ok) throw new Error("Failed to fetch file");
        const blob = await response.blob();
        const fileName = fileUrl.split("/").pop() || "existing-plan";
        const file = new File([blob], fileName, { type: blob.type });
        setPreviewUrl(URL.createObjectURL(file));
        setSelectedFile(file);
        const bbsFileToUse =
          bbsFile || (bbsFileUrl ? await getBBSFileFromUrl() : undefined);
        const data = await analyzePlan(file, bbsFileToUse);
        setEditablePlan({
          ...data,
          file_url: fileUrl,
          file_name: file.name,
          uploaded_at: new Date().toISOString(),
        });
        setCurrentStep("complete");
        setRetryCount(0);
      } catch (err) {
        console.error("Retry analysis error:", err);
        setError({
          message: "Failed to re-analyze existing file",
          type: "analysis",
          retryable: retryCount < MAX_RETRIES,
        });
        setCurrentStep("error");
      }
    }
  };

  const analyzePlan = async (
    file: File,
    bbs?: File,
  ): Promise<ExtractedPlan> => {
    const parsedData = await planParserService.parsePlanFile(file, bbs);
    let calculatedBuildArea = parsedData.projectInfo?.totalArea || 0;
    if (parsedData.wallDimensions?.length && parsedData.wallDimensions?.width) {
      calculatedBuildArea =
        parsedData.wallDimensions.length * parsedData.wallDimensions.width;
    }
    return {
      ...parsedData,
      file_name: file.name,
      uploaded_at: new Date().toISOString(),
      projectInfo: {
        ...parsedData.projectInfo,
        totalArea: calculatedBuildArea,
      },
    };
  };

  const uploadAndSave = async (file: File): Promise<string> => {
    if (
      quoteData?.plan_file_url &&
      (await fileUrlExists(quoteData.plan_file_url))
    ) {
      toast({
        title: "Plan File Reused",
        description: "Using existing plan file from storage",
      });
      return quoteData.plan_file_url;
    }
    const fileUrl = await uploadPlan(file);
    if (!fileUrl) throw new Error("Failed to upload plan file");
    const { error } = await supabase
      .from("quotes")
      .update({ plan_file_url: fileUrl })
      .eq("id", quoteData.id);
    if (error) throw new Error(`Failed to save file URL: ${error.message}`);
    return fileUrl;
  };

  const handleUseExistingFile = async () => {
    if (!fileUrl) return;
    try {
      setCurrentStep("uploading");
      toast({
        title: "Loading Plan",
        description: "Retrieving existing plan file...",
      });
      const response = await fetch(fileUrl);
      if (!response.ok) throw new Error("Failed to fetch file");
      const filename = fileUrl.split("/").pop() || `plan-${Date.now()}.pdf`;
      const blob = await response.blob();
      const file = new File([blob], filename, {
        type: blob.type || "application/octet-stream",
      });
      setSelectedFile(file);
      setPreviewUrl(fileUrl);
      setError(null);
      setCurrentStep("analyzing");
      const bbsFileToUse =
        bbsFile || (bbsFileUrl ? await getBBSFileFromUrl() : undefined);
      const data = await analyzePlan(file, bbsFileToUse);
      setEditablePlan({
        ...data,
        file_url: fileUrl,
        file_name: file.name,
        uploaded_at: new Date().toISOString(),
      });
      setCurrentStep("complete");
      setRetryCount(0);
      toast({
        title: "Plan Loaded",
        description: "Existing plan file loaded successfully",
      });
    } catch (err) {
      console.error("Error loading file:", err);
      toast({
        title: "Error",
        description: "Failed to load existing plan file",
        variant: "destructive",
      });
      setCurrentStep("error");
    }
  };

  const handleFileChange = (file: File) => {
    const fileExt = file.name.split(".").pop()?.toLowerCase();
    const validExtensions = ["jpg", "jpeg", "png", "pdf", "webp"];
    const validTypes = [
      "image/jpeg",
      "image/png",
      "application/pdf",
      "image/webp",
    ];
    if (
      !validTypes.includes(file.type) &&
      !validExtensions.includes(fileExt || "")
    ) {
      setError({
        message: "Please upload a supported file format (JPEG, PNG, PDF, WEBP)",
        type: "upload",
        retryable: true,
      });
      return;
    }
    if (file.size > 20 * 1024 * 1024) {
      setError({
        message: "File size must be less than 20MB",
        type: "upload",
        retryable: true,
      });
      return;
    }
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setError(null);
    setCurrentStep("idle");
    toast({ title: "Plan File Selected", description: file.name });
  };

  const handleBBSFileChange = (file: File) => {
    const fileExt = file.name.split(".").pop()?.toLowerCase();
    const validExtensions = [
      "pdf",
      "jpg",
      "jpeg",
      "png",
      "webp",
      "xlsx",
      "csv",
    ];
    const validTypes = [
      "image/jpeg",
      "image/png",
      "application/pdf",
      "image/webp",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "text/csv",
    ];
    if (
      !validTypes.includes(file.type) &&
      !validExtensions.includes(fileExt || "")
    ) {
      toast({
        title: "Invalid BBS Format",
        description: "BBS must be PDF, image, or spreadsheet format",
        variant: "destructive",
      });
      return;
    }
    if (file.size > 20 * 1024 * 1024) {
      toast({
        title: "File Too Large",
        description: "BBS file must be less than 20MB",
        variant: "destructive",
      });
      return;
    }
    setBbsFile(file);
    toast({ title: "BBS Added", description: file.name });
  };

  const getBBSFileFromUrl = async (): Promise<File | null> => {
    if (!bbsFileUrl) return null;
    try {
      const response = await fetch(bbsFileUrl);
      if (!response.ok) throw new Error("Failed to fetch BBS file");
      const filename = bbsFileUrl.split("/").pop() || `bbs-${Date.now()}.pdf`;
      const blob = await response.blob();
      return new File([blob], filename, {
        type: blob.type || "application/octet-stream",
      });
    } catch {
      return null;
    }
  };

  const startAnalysis = async (file: File) => {
    setCurrentStep("analyzing");
    try {
      const bbsFileToUse =
        bbsFile || (bbsFileUrl ? await getBBSFileFromUrl() : undefined);
      const data = await analyzePlan(file, bbsFileToUse);
      setEditablePlan({
        ...data,
        file_url: fileUrl,
        file_name: file.name,
        uploaded_at: new Date().toISOString(),
      });
      setCurrentStep("complete");
      setRetryCount(0);
      toast({
        title: "Analysis Complete",
        description: "Plan extracted successfully",
      });
    } catch (err: any) {
      console.error("Analysis error:", err);
      let errorType: "analysis" | "network" = "analysis";
      let errorMessage = "Failed to analyze plan. Please try again.";
      if (
        err.message.includes("Failed to fetch") ||
        err.message.includes("Network")
      ) {
        errorType = "network";
        errorMessage =
          "Network error. Please check your connection and try again.";
      } else if (err.message.includes("Invalid response format")) {
        errorMessage =
          "The analysis service returned an unexpected format. Please try again.";
      } else if (err.message.includes("Server reported issue")) {
        errorMessage = "Automatic detection failed. Please try again";
      }
      setError({
        message: errorMessage,
        type: errorType,
        retryable: retryCount < MAX_RETRIES,
      });
      setCurrentStep("error");
      toast({
        title: "Analysis Failed",
        description: errorMessage,
        variant: "destructive",
      });
    }
  };

  const handleConfirmationFieldsUpdate = (updates: any) => {
    if (!editablePlan) return;
    const houseType =
      updates.houseType || editablePlan.projectInfo?.houseType || "bungalow";
    const getDefaultFoundationType = (ht: string) =>
      ht === "bungalow" ? "strip-footing" : "raft-foundation";
    const updatedPlan: ExtractedPlan = {
      ...editablePlan,
      projectInfo: {
        ...editablePlan.projectInfo,
        houseType,
        totalArea: updates.buildArea
          ? parseFloat(updates.buildArea)
          : editablePlan.projectInfo?.totalArea || 0,
      },
      foundationDetails: [
        {
          ...(editablePlan.foundationDetails?.[0] || {}),
          foundationType:
            updates.foundationType?.toString() ||
            getDefaultFoundationType(houseType),
          groundFloorElevation: updates.groundFloorElevation
            ? parseFloat(updates.groundFloorElevation)
            : editablePlan.foundationDetails?.[0]?.groundFloorElevation || 0,
        },
      ],
      wallSections: updates.wallSections || editablePlan.wallSections,
    };
    setEditablePlan(updatedPlan);
  };

  const handleDone = async () => {
    if (!selectedFile || !quoteData?.id || !editablePlan) return;
    try {
      setCurrentStep("uploading");
      toast({ title: "Uploading plan and BBS", description: "Please wait" });
      const fileUrl = await uploadAndSave(selectedFile);
      setFileUrl(fileUrl);
      let uploadedBBSUrl = bbsFileUrl;
      if (bbsFile) {
        uploadedBBSUrl = await uploadAndSaveBBS(bbsFile);
        setBBSFileUrl(uploadedBBSUrl);
      }
      const finalPlan: ExtractedPlan = {
        ...editablePlan,
        file_url: fileUrl,
        bbs_file_url: uploadedBBSUrl || undefined,
        uploaded_at: new Date().toISOString(),
        file_name: selectedFile.name,
      };
      setExtractedPlan(finalPlan);
      setCurrentStep("complete");
      toast({ title: "Plan Saved" });
      navigate("/quotes/new", { state: { quote: quoteData, step: 2 } });
    } catch (error) {
      console.error("Error saving plan:", error);
      setError({
        message: "Failed to save plan. Please try again.",
        type: "save",
        retryable: true,
      });
      setCurrentStep("error");
      toast({
        title: "Error",
        description: "Could not save plan.",
        variant: "destructive",
      });
    }
  };

  if (!user) navigate("/auth");

  return (
    <div className="min-h-screen animate-fade-in scrollbar-hide bg-white dark:bg-[#08090b]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-10"
        >
          <div className="flex items-center gap-3 mb-2">
            <div className="w-9 h-9 rounded-lg bg-[#D85C2C]/10 flex items-center justify-center">
              <UploadCloud className="w-5 h-5 text-[#D85C2C]" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Upload & Analyze Plan</h1>
              <p className="text-sm text-gray-500 dark:text-[#7f8a97]">
                AI-powered extraction of rooms, dimensions, doors, and windows
              </p>
            </div>
          </div>
        </motion.div>

        {/* Progress or Error */}
        {currentStep !== "idle" && currentStep !== "error" && (
          <AnalysisProgress currentStep={currentStep} />
        )}
        {currentStep === "error" && error && (
          <ErrorDisplay
            error={error}
            retryCount={retryCount}
            maxRetries={MAX_RETRIES}
            onRemove={handleRemoveFile}
            onRetry={handleRetry}
          />
        )}

        <div className="grid grid-cols-1 gap-8">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="lg:col-span-2 space-y-8"
          >
            <div className="space-y-8 p-8">
              {/* When analysis complete, show results and editing UI */}
              {(editablePlan && currentStep === "complete") ||
              ((fileUrl || selectedFile) &&
                (currentStep === "analyzing" ||
                  currentStep === "uploading")) ? (
                <div className="space-y-6 scrollbar-hide">
                  {/* Analyzing/Uploading state */}
                  {(currentStep === "analyzing" ||
                    currentStep === "uploading") && (
                    <div className="text-center py-16">
                      {currentStep === "uploading" ? (
                        <div>
                          <Loader className="w-8 h-8 mx-auto animate-spin text-green-500 mb-4" />
                          <p className="text-gray-500 dark:text-[#7f8a97]">Uploading...</p>
                        </div>
                      ) : (
                        <motion.div
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ duration: 0.5 }}
                          className="space-y-6"
                        >
                          <motion.div
                            animate={{ y: [0, 30, 0], rotate: [0, 5, -5, 0] }}
                            transition={{ duration: 6, repeat: Infinity }}
                            className="flex justify-center"
                          >
                            <div className="relative w-20 h-20 rounded-full bg-gradient-to-br from-[#D85C2C] to-orange-400 flex items-center justify-center shadow-lg">
                              <BarChart3 className="w-10 h-10 text-white animate-pulse" />
                              <motion.div
                                className="absolute inset-0 rounded-full border-2 border-[#D85C2C]"
                                animate={{ scale: [1, 1.2, 1] }}
                                transition={{ duration: 2, repeat: Infinity }}
                                style={{ opacity: 0.5 }}
                              />
                              <motion.div
                                className="absolute inset-0 rounded-full border-2 border-orange-400"
                                animate={{ scale: [1.2, 1, 1.2] }}
                                transition={{
                                  duration: 2,
                                  repeat: Infinity,
                                  delay: 0.5,
                                }}
                                style={{ opacity: 0.3 }}
                              />
                            </div>
                          </motion.div>
                          <div className="space-y-3">
                            <p className="text-lg text-gray-900 dark:text-white">
                              Analyzing your plan...
                            </p>
                            <p className="text-sm text-gray-500 dark:text-[#7f8a97]">
                              AI is analyzing dimensions and structural details
                            </p>
                          </div>
                          <div className="flex justify-center gap-2 pt-2">
                            {[0, 1, 2].map((i) => (
                              <motion.div
                                key={i}
                                className="w-2.5 h-2.5 bg-[#D85C2C] rounded-full"
                                animate={{ scale: [1, 1.2, 1] }}
                                transition={{
                                  duration: 1,
                                  repeat: Infinity,
                                  delay: i * 0.2,
                                }}
                              />
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </div>
                  )}

                  {/* Preview thumbnail */}
                  {previewUrl && (
                    <div
                      onClick={() => setShowPreviewModal(true)}
                      className="cursor-pointer bg-gray-50/50 dark:bg-[#0f141b]/50 rounded-xl p-5 mb-8"
                    >
                      <div className="flex items-center gap-2 mb-3">
                        <Eye className="w-5 h-5 text-[#D85C2C]" />
                        <h3 className="text-base font-semibold text-gray-900 dark:text-white">Plan Preview</h3>
                      </div>
                      <div className="w-full h-[700px] rounded-lg overflow-hidden cursor-pointer hover:shadow-lg transition-shadow">
                        <div className="h-full flex flex-col items-center justify-center">
                          <PreviewModal
                            fileUrl={previewUrl}
                            fileType={selectedFile?.type || "image/jpeg"}
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Results editing */}
                  {currentStep === "complete" && editablePlan && (
                    <div className="scrollbar-hide">
                      <div className="flex items-center gap-2 mb-6">
                        <FileText className="w-5 h-5 text-[#D85C2C]" />
                        <h3 className="text-base font-semibold text-gray-900 dark:text-white">Edit Extracted Plan</h3>
                      </div>

                      <WallDimensionsEditor
                        plan={editablePlan}
                        onChange={(updates) =>
                          setEditablePlan((prev) =>
                            prev ? { ...prev, ...updates } : prev,
                          )
                        }
                      />
                      <ConfirmationFields
                        plan={editablePlan}
                        onUpdate={handleConfirmationFieldsUpdate}
                      />
                      <BBSTable plan={editablePlan} />
                      <DoorWindowSection
                        plan={editablePlan}
                        onChange={setEditablePlan}
                      />

                      <div className="space-y-6 mt-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div>
                            <Label>Floors</Label>
                            <Input
                              type="number"
                              min="1"
                              value={editablePlan.floors}
                              onChange={(e) =>
                                setEditablePlan((prev) =>
                                  prev
                                    ? {
                                        ...prev,
                                        floors: parseInt(e.target.value) || 1,
                                      }
                                    : prev,
                                )
                              }
                              className="mt-1"
                            />
                          </div>
                          <div>
                            <Label>File Name</Label>
                            <Input
                              value={editablePlan.file_name || ""}
                              onChange={(e) =>
                                setEditablePlan((prev) =>
                                  prev
                                    ? { ...prev, file_name: e.target.value }
                                    : prev,
                                )
                              }
                              className="mt-1"
                            />
                          </div>
                        </div>

                        {fileUrl ? (
                          <div className="space-y-6">
                            <div className="flex items-center gap-3 p-4 bg-gray-50/50 dark:bg-[#0f141b]/50 rounded-xl">
                              <FileText className="w-8 h-8 text-green-500 shrink-0" />
                              <p className="text-sm truncate flex-1 text-gray-900 dark:text-white">
                                {fileUrl.split("/").pop()}
                              </p>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={handleRemoveFile}
                                className="text-gray-400 hover:text-red-500 shrink-0"
                              >
                                <Trash2 className="w-5 h-5" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() =>
                                  downloadFile(
                                    fileUrl,
                                    fileUrl.split("/").pop() || "Uploaded Plan",
                                  )
                                }
                                className="text-gray-400 hover:text-green-500 shrink-0"
                              >
                                <HardDriveDownload className="w-5 h-5" />
                              </Button>
                            </div>
                          </div>
                        ) : null}

                        <div className="pt-6 border-t border-gray-200 dark:border-white/10">
                          <Button
                            onClick={handleDone}
                            className="w-full font-bold py-4 h-auto text-lg bg-[#D85C2C] hover:bg-[#e3733a] text-white shadow-[0_10px_24px_rgba(216,92,44,0.28)] rounded-xl"
                          >
                            <CheckCircle className="w-6 h-6 mr-3" />
                            Done — Continue to QS Settings
                          </Button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                /* Initial upload UI (no file or not analyzed) */
                <div className="space-y-6">
                  {/* Plan upload zone */}
                  <FileUploadZone
                    id="planUpload"
                    title="Plan"
                    description="Supported formats: JPEG, PNG, PDF, WEBP (Max 20MB)"
                    acceptedFormats=".jpg,.jpeg,.png,.pdf,.webp"
                    icon={<UploadCloud className="w-16 h-16" />}
                    onFileSelect={handleFileChange}
                    dragActive={planDragActive}
                    className={
                      fileUrl
                        ? "bg-blue-50/60 dark:bg-blue-900/30 border-blue-300 dark:border-blue-600"
                        : "border-purple-300 dark:border-purple-600 bg-purple-50/30 dark:bg-purple-950/20"
                    }
                    setDragActive={setPlanDragActive}
                    dropZoneRef={planDropZoneRef}
                  />
                  {selectedFile && (
                    <div className="p-4 bg-gray-50/50 dark:bg-[#0f141b]/50 rounded-xl border border-green-200 dark:border-green-900/30 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <CheckCircle2 className="w-6 h-6 text-green-500" />
                        <div>
                          <p className="text-sm font-medium text-gray-900 dark:text-white">
                            {selectedFile.name}
                          </p>
                          <p className="text-xs text-gray-500 dark:text-[#7f8a97]">
                            Plan file ready for analysis
                          </p>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setSelectedFile(null)}
                        className="text-gray-400 hover:text-red-500"
                      >
                        <X className="w-5 h-5" />
                      </Button>
                    </div>
                  )}

                  {/* BBS upload zone */}
                  <div>
                    {bbsFileUrl && (
                      <div className="mb-6 p-4 bg-gray-50/50 dark:bg-[#0f141b]/50 rounded-xl border border-amber-200 dark:border-amber-900/30 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <CheckCircle2 className="w-6 h-6 text-amber-500" />
                          <div>
                            <p className="text-sm font-medium text-gray-900 dark:text-white">
                              {bbsFileUrl.split("/").pop()}
                            </p>
                            <p className="text-xs text-gray-500 dark:text-[#7f8a97]">
                              Existing BBS file ready
                            </p>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() =>
                              downloadFile(
                                bbsFileUrl,
                                bbsFileUrl.split("/").pop() || "BBS File",
                              )
                            }
                            className="text-amber-500 hover:text-amber-600"
                          >
                            <HardDriveDownload className="w-5 h-5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={handleRemoveBBSFile}
                            className="text-gray-400 hover:text-red-500"
                          >
                            <Trash2 className="w-5 h-5" />
                          </Button>
                        </div>
                      </div>
                    )}
                    <FileUploadZone
                      id="bbsUpload"
                      title="BBS"
                      description="Supported formats: PDF, Images, Spreadsheet (Max 20MB)"
                      acceptedFormats=".pdf,.jpg,.jpeg,.png,.webp,.xlsx,.csv"
                      icon={<BarChart3 className="w-16 h-16 text-amber-400" />}
                      onFileSelect={handleBBSFileChange}
                      dragActive={bbsDragActive}
                      setDragActive={setBBSDragActive}
                      dropZoneRef={bbsDropZoneRef}
                      className={
                        bbsFileUrl
                          ? "border-amber-300 dark:border-amber-600 bg-amber-50/30 dark:bg-amber-950/20"
                          : "bg-blue-50/60 dark:bg-blue-950/20 border-blue-300 dark:border-blue-600"
                      }
                    />
                    {bbsFile && (
                      <div className="mt-4 p-4 bg-gray-50/50 dark:bg-[#0f141b]/50 rounded-xl border border-amber-200 dark:border-amber-900/30 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <CheckCircle2 className="w-6 h-6 text-amber-500" />
                          <div>
                            <p className="text-sm font-medium text-gray-900 dark:text-white">
                              {bbsFile.name}
                            </p>
                            <p className="text-xs text-gray-500 dark:text-[#7f8a97]">
                              New BBS file ready to upload
                            </p>
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setBbsFile(null)}
                          className="text-gray-400 hover:text-red-500"
                        >
                          <X className="w-5 h-5" />
                        </Button>
                      </div>
                    )}
                  </div>

                  {/* Start Analysis Button */}
                  {selectedFile && (
                    <Button
                      onClick={() => startAnalysis(selectedFile)}
                      disabled={currentStep === "analyzing"}
                      className="w-full font-bold py-5 h-auto bg-[#D85C2C] hover:bg-[#e3733a] text-white text-base shadow-[0_8px_20px_rgba(216,92,44,0.25)] rounded-xl transition-all"
                    >
                      {currentStep === "analyzing" ? (
                        <>
                          <Loader className="w-5 h-5 mr-2 animate-spin" /> Analyzing Plan...
                        </>
                      ) : (
                        "Start Analysis"
                      )}
                    </Button>
                  )}

                  {/* Use existing file button */}
                  {fileUrl && previewUrl && (
                    <div className="mt-6 pt-6 border-t border-gray-200 dark:border-white/10">
                      <p className="text-sm text-gray-500 dark:text-[#7f8a97] mb-4">
                        Or use your existing plan file
                      </p>
                      <Button
                        onClick={handleUseExistingFile}
                        className="w-full bg-green-600 hover:bg-green-700 text-white font-medium h-12 rounded-xl"
                      >
                        <Eye className="w-5 h-5 mr-2" /> Use Existing Plan File
                      </Button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </div>

      {/* Preview Modal */}
      <AnimatePresence>
        {showPreviewModal && previewUrl && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setShowPreviewModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white dark:bg-gray-800 rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
                <h3 className="text-lg">Plan Preview</h3>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setShowPreviewModal(false)}
                >
                  <X className="w-5 h-5" />
                </Button>
              </div>
              <PreviewModal
                fileUrl={previewUrl}
                fileType={selectedFile?.type || "image/jpeg"}
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default UploadPlan;
