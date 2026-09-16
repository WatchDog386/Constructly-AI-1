// © 2025 Jeff. All rights reserved.
// Unauthorized copying, distribution, or modification of this file is strictly prohibited.

import type { ExtractedPlan } from "@/contexts/PlanContext";

/**
 * Typical-project starter templates (QS standard figures for common Kenyan
 * residential types). Used ONLY when there is no plan extraction and no
 * user-entered geometry yet: the template flows through the normal
 * plan-apply pipeline, so every downstream auto-seed (concrete, finishes,
 * MEP, openings, equipment) reacts to it uniformly. Everything stays
 * editable — this is a measured starting point, not a locked assumption.
 */

interface TypicalRoom {
  name: string;
  lengthM: number;
  widthM: number;
  floor: string;
}

const BUNGALOW_ROOMS: TypicalRoom[] = [
  { name: "Living Room", lengthM: 5, widthM: 4, floor: "ground" },
  { name: "Dining Room", lengthM: 4, widthM: 3.5, floor: "ground" },
  { name: "Kitchen", lengthM: 3.5, widthM: 3, floor: "ground" },
  { name: "Bedroom 1", lengthM: 4, widthM: 3.5, floor: "ground" },
  { name: "Bedroom 2", lengthM: 3.5, widthM: 3, floor: "ground" },
  { name: "Bedroom 3", lengthM: 3, widthM: 3, floor: "ground" },
  { name: "Bathroom", lengthM: 2.5, widthM: 2, floor: "ground" },
  { name: "Toilet", lengthM: 1.5, widthM: 1.2, floor: "ground" },
  { name: "Corridor", lengthM: 4, widthM: 1.2, floor: "ground" },
];

// Typical 3-bed bungalow footprint 12m x 10m (120m²).
const BUNGALOW_DIMS = {
  externalWallPerimiter: 44,
  internalWallPerimiter: 32,
  externalWallHeight: 3.0,
  internalWallHeight: 2.7,
  length: 12,
  width: 10,
};

/**
 * Returns a plan-shaped starter for common house types, or null when the
 * type is too variable to assume (commercial/industrial/institutional).
 */
export function getTypicalStarter(houseType: string): ExtractedPlan | null {
  const ht = (houseType || "").toLowerCase();
  const isMansion = ht === "mansionette" || ht === "mansionate";
  if (ht !== "bungalow" && !isMansion) return null;

  const rooms: TypicalRoom[] = BUNGALOW_ROOMS.map((r) => ({ ...r }));
  if (isMansion) {
    BUNGALOW_ROOMS.forEach((r) =>
      rooms.push({ ...r, name: `${r.name} (Upstairs)`, floor: "first" }),
    );
  }

  const intP = isMansion ? 48 : BUNGALOW_DIMS.internalWallPerimiter;
  const roomCount = rooms.length;
  const canonHouseType = isMansion ? "mansionate" : "bungalow";

  return {
    projectInfo: {
      projectType: "residential",
      floors: isMansion ? 2 : 1,
      totalArea: BUNGALOW_DIMS.length * BUNGALOW_DIMS.width,
      description:
        "Typical starter figures — confirm every dimension before pricing",
      houseType: canonHouseType,
    },
    floors: isMansion ? 2 : 1,
    houseType: canonHouseType,
    totalArea: BUNGALOW_DIMS.length * BUNGALOW_DIMS.width,
    wallDimensions: {
      ...BUNGALOW_DIMS,
      internalWallPerimiter: intP,
    },
    wallProperties: {
      blockType: "Standard Block",
      thickness: 0.2,
      plaster: "Both Sides",
    },
    wallSections: [
      {
        type: "internal",
        blockType: "Standard Block",
        thickness: 0.15,
        plaster: "Both Sides",
        doors: [
          {
            sizeType: "standard",
            standardSize: "0.9 × 2.1 m",
            type: "Panel",
            count: roomCount,
          },
        ],
        windows: [],
      },
      {
        type: "external",
        blockType: "Standard Block",
        thickness: 0.2,
        plaster: "Both Sides",
        doors: [
          {
            sizeType: "standard",
            standardSize: "1.2 × 2.4 m",
            type: "Panel",
            count: 1,
          },
        ],
        windows: [
          {
            sizeType: "standard",
            standardSize: "1.5 × 1.2 m",
            type: "Clear",
            count: roomCount,
            glassType: "Clear",
            glassThickness: 3,
          },
        ],
      },
    ],
    rooms,
    foundationDetails: [
      {
        foundationType: "strip-footing",
        totalPerimeter: BUNGALOW_DIMS.externalWallPerimiter,
        masonryType: "Standard Block",
        wallThickness: "0.200",
        wallHeight: "1.0",
        length: String(BUNGALOW_DIMS.length),
        width: String(BUNGALOW_DIMS.width),
        height: "0.65",
        groundFloorElevation: 0.3,
      },
    ],
    concreteStructures: [
      {
        id: "typical-strip-footing",
        name: "Strip Footing",
        element: "strip-footing",
        length: "",
        width: "",
        height: "",
        mix: "1:2:4",
        category: "substructure",
        number: "1",
        verandahArea: 0,
      },
      {
        id: "typical-ground-slab",
        name: "Ground Floor Slab",
        element: "slab",
        length: String(BUNGALOW_DIMS.length),
        width: String(BUNGALOW_DIMS.width),
        height: "0.15",
        mix: "1:2:4",
        category: "substructure",
        number: "1",
        slabArea: String(BUNGALOW_DIMS.length * BUNGALOW_DIMS.width),
        verandahArea: 0,
      },
    ],
  } as unknown as ExtractedPlan;
}
