// © 2025 Jeff. All rights reserved.
// Unauthorized copying, distribution, or modification of this file is strictly prohibited.

/**
 * Per-step validation for the Quote Builder.
 *
 * Each error points at the exact area that caused it via `sectionId`
 * (a DOM anchor id rendered in QuoteBuilder), an optional `tab`/`subTab`
 * to switch to, a human-readable section label and message.
 * `validateStep` semantics are preserved: a step is valid iff it has no errors.
 */

export interface StepValidationError {
  step: number;
  /** DOM anchor id of the offending area (must exist in QuoteBuilder). */
  sectionId: string;
  /** Short label of the area, e.g. "Earthworks". */
  sectionLabel: string;
  /** What is wrong / what to do. */
  message: string;
  /** Tab value to switch to before scrolling (for tabbed steps). */
  tab?: string;
  /** Nested tab value (finishes walling / others sub-tabs). */
  subTab?: string;
}

export interface StepValidationData {
  quoteData: any;
  finishes: { category?: string; location?: string }[];
  wardrobes: unknown[];
  plumbingSystems: unknown[];
  electricalSystems: unknown[];
  earthwork: unknown[];
  roofStructure: unknown[];
  preliminaries: { items?: unknown[] }[];
}

const hasLen = (v: unknown): boolean => Array.isArray(v) && v.length > 0;
const num = (v: unknown): number => {
  const n = typeof v === "number" ? v : parseFloat(String(v ?? ""));
  return Number.isFinite(n) ? n : 0;
};
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function wallDims(q: any) {
  const wd = q?.wallDimensions ?? {};
  return {
    extP: num(wd.externalWallPerimiter),
    intP: num(wd.internalWallPerimiter),
    extH: num(wd.externalWallHeight),
    intH: num(wd.internalWallHeight),
  };
}

function groundSlabArea(q: any): number {
  const rows = Array.isArray(q?.concrete_rows) ? q.concrete_rows : [];
  const slab = rows.find(
    (r: any) =>
      String(r?.element ?? "").toLowerCase() === "slab" &&
      String(r?.name ?? "").toLowerCase().includes("ground"),
  );
  return num(slab?.slabArea);
}

function finishesOf(finishes: StepValidationData["finishes"], category: string) {
  return finishes.filter((f) => f?.category === category);
}

export function getStepErrors(
  step: number,
  data: StepValidationData,
): StepValidationError[] {
  const { quoteData: q } = data;
  const err = (
    sectionId: string,
    sectionLabel: string,
    message: string,
    tab?: string,
    subTab?: string,
  ): StepValidationError => ({ step, sectionId, sectionLabel, message, tab, subTab });

  switch (step) {
    case 1: {
      const errors: StepValidationError[] = [];
      if (!String(q?.title ?? "").trim())
        errors.push(err("project-basics", "Project basics", "Enter a project name."));
      if (!String(q?.client_name ?? "").trim())
        errors.push(err("project-client", "Client details", "Enter the client name."));
      if (!String(q?.client_email ?? "").trim())
        errors.push(err("project-client", "Client details", "Enter the client email."));
      else if (!EMAIL_RE.test(String(q.client_email).trim()))
        errors.push(
          err("project-client", "Client details", "Enter a valid client email address."),
        );
      if (!String(q?.location ?? "").trim())
        errors.push(err("project-location", "Project location", "Enter the project location."));
      if (!q?.region)
        errors.push(err("project-location", "Project location", "Select the project region."));
      if (!q?.project_type)
        errors.push(err("project-contract", "Project & contract", "Select the project type."));
      if (!q?.contract_type)
        errors.push(err("project-contract", "Project & contract", "Select the contract type."));
      return errors;
    }
    case 2: {
      if (!q?.house_type)
        return [
          err("qs-house-type", "Project configuration", "Select the house type to continue."),
        ];
      return [];
    }
    case 3: {
      if (!hasLen(q?.preliminaryOptions))
        return [
          err(
            "prelim-options",
            "Preliminary options",
            "Select at least one applicable preliminary option.",
          ),
        ];
      return [];
    }
    case 4: {
      const errors: StepValidationError[] = [];
      if (!hasLen(data.earthwork))
        errors.push(
          err("sub-earthworks", "Earthworks", "Add at least one earthwork item.", "earthworks"),
        );
      if (!hasLen(q?.concrete_rows))
        errors.push(
          err(
            "sub-concrete",
            "Concrete",
            "Add a concrete element — tip: set wall dimensions in Masonry (Superstructures) to auto-generate the footing and slab.",
            "concrete",
          ),
        );
      if (!hasLen(q?.foundationWalls))
        errors.push(
          err(
            "sub-foundation",
            "Foundation walling",
            "Add at least one foundation wall (wall dimensions from Masonry fill in automatically).",
            "foundation-walling",
          ),
        );
      if (!hasLen(q?.rebar_rows) && !hasLen(q?.bar_schedule))
        errors.push(
          err(
            "sub-rebar",
            "Reinforcement",
            "Add at least one reinforcement row (or upload a bar schedule).",
            "rebar",
          ),
        );
      return errors;
    }
    case 5: {
      const errors: StepValidationError[] = [];
      if (!hasLen(q?.wallSections))
        errors.push(
          err(
            "sup-doors",
            "Doors & windows",
            "Add at least one wall section with doors/windows.",
            "doors-windows",
          ),
        );
      const dims = wallDims(q);
      if (!(dims.extP > 0 && dims.intP > 0 && dims.extH > 0 && dims.intH > 0))
        errors.push(
          err(
            "sup-masonry",
            "Masonry & wall dimensions",
            "Enter external/internal wall perimeters and heights.",
            "masonry",
          ),
        );
      if (!hasLen(data.plumbingSystems))
        errors.push(
          err("sup-plumbing", "Plumbing", "Add at least one plumbing system.", "plumbing"),
        );
      if (!hasLen(data.electricalSystems))
        errors.push(
          err(
            "sup-electrical",
            "Electrical",
            "Add at least one electrical system.",
            "electrical",
          ),
        );
      if (!hasLen(data.roofStructure) && !q?.roofing_breakdown)
        errors.push(
          err("sup-roofing", "Roofing", "Add at least one roof structure.", "roofing"),
        );
      return errors;
    }
    case 6: {
      const errors: StepValidationError[] = [];
      const dims = wallDims(q);
      if (finishesOf(data.finishes, "flooring").length === 0)
        errors.push(
          err(
            "fin-flooring",
            "Flooring",
            "Add at least one flooring finish (needs a ground slab in Concrete).",
            "flooring",
          ),
        );
      const internalFinishes = finishesOf(data.finishes, "internal-walling");
      const interiorPaint = (Array.isArray(q?.paintings_specifications)
        ? q.paintings_specifications
        : []
      ).some((p: any) => p?.location === "Interior Walls");
      if (internalFinishes.length === 0 && !interiorPaint && !(dims.intP > 0 && dims.intH > 0))
        errors.push(
          err(
            "fin-walling",
            "Internal walling",
            "Add internal painting or another wall finish (needs internal wall dimensions in Masonry).",
            "walling",
            "internalFinishes",
          ),
        );
      const externalFinishes = finishesOf(data.finishes, "external-walling");
      if (externalFinishes.length === 0 && !(dims.extP > 0 && dims.extH > 0))
        errors.push(
          err(
            "fin-walling",
            "External walling",
            "Add an external finish, or set external wall dimensions in Masonry (Superstructures) for keying/pointing.",
            "walling",
            "externalFinishes",
          ),
        );
      if (finishesOf(data.finishes, "ceiling").length === 0 && groundSlabArea(q) <= 0)
        errors.push(
          err(
            "fin-ceiling",
            "Ceiling",
            "Add at least one ceiling finish (needs a ground slab in Concrete).",
            "ceiling",
          ),
        );
      const joinery = finishesOf(data.finishes, "joinery");
      if (
        data.wardrobes.length === 0 &&
        !hasLen(q?.doorWindowPaints) &&
        joinery.length === 0
      )
        errors.push(
          err(
            "fin-others",
            "Wardrobes & other finishes",
            "Add wardrobes/cabinets, wood-metal paint, or a custom finish.",
            "others",
            "kitchen-wardrobes",
          ),
        );
      return errors;
    }
    case 7:
      // Extras (equipment / services / subcontractors) are optional.
      return [];
    case 8: {
      const hasItems = (Array.isArray(data.preliminaries) ? data.preliminaries : []).some(
        (s) => Array.isArray(s?.items) && s.items.length > 0,
      );
      if (!hasItems)
        return [
          err(
            "prelim-builder",
            "Preliminaries builder",
            "Add at least one preliminary item, or generate preliminaries with AI.",
          ),
        ];
      return [];
    }
    default:
      // Steps 9-10 are generated outputs (BOQ / review).
      return [];
  }
}
