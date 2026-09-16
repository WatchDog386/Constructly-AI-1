// © 2025 Jeff. All rights reserved.
// Unauthorized copying, distribution, or modification of this file is strictly prohibited.

import { AlertCircle, MapPin } from "lucide-react";
import type { StepValidationError } from "@/utils/quoteStepValidation";

interface StepErrorSummaryProps {
  errors: StepValidationError[];
  onSelect: (error: StepValidationError) => void;
}

/**
 * Lists validation errors for the current step. Each item names the exact
 * area that caused it; clicking jumps to (and highlights) that area.
 */
export default function StepErrorSummary({ errors, onSelect }: StepErrorSummaryProps) {
  if (errors.length === 0) return null;
  return (
    <div
      id="step-error-summary"
      className="mb-6 p-4 bg-destructive/10 rounded-lg border border-destructive/20 flex gap-3 scroll-mt-6"
    >
      <AlertCircle className="h-5 w-5 text-destructive flex-shrink-0 mt-0.5" />
      <div className="text-sm flex-1">
        <p className="font-medium text-destructive mb-2">
          {errors.length === 1
            ? "Please fix 1 issue before continuing:"
            : `Please fix ${errors.length} issues before continuing:`}
        </p>
        <ul className="space-y-1">
          {errors.map((error) => (
            <li key={`${error.sectionId}-${error.message}`}>
              <button
                type="button"
                onClick={() => onSelect(error)}
                className="group flex items-center gap-1.5 text-left text-destructive hover:underline"
              >
                <MapPin className="h-3.5 w-3.5 flex-shrink-0 opacity-70 group-hover:opacity-100" />
                <span>
                  <span className="font-medium">{error.sectionLabel}:</span> {error.message}{" "}
                  <span className="opacity-70">(go to area)</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
