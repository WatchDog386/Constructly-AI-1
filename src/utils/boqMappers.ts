// © 2025 Jeff. All rights reserved.
// Unauthorized copying, distribution, or modification of this file is strictly prohibited.

import { BOQSection, BOQItem } from "@/types/boq";
import { regionalPricing, RegionalPrice } from "./regionalPricingEngine";

const num = (v: unknown): number => {
  const n = typeof v === "number" ? v : parseFloat(String(v ?? ""));
  return Number.isFinite(n) ? n : 0;
};

const prettifyType = (t: unknown): string =>
  String(t || "item")
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());

export const generateProfessionalBOQ = (quoteData: any): BOQSection[] => {
  if (!quoteData || typeof quoteData !== "object") {
    return [];
  }

  // Use existing BOQ data if available
  if (hasValidBOQData(quoteData)) {
    return processExistingBOQData(quoteData.boq_data);
  }

  // Generate from available structured data
  const sections = generateFromAvailableData(quoteData);

  return sections.filter((section) => section.items.length > 1); // Must have more than just header
};

const hasValidBOQData = (data: any): boolean => {
  return Array.isArray(data.boq_data) && data.boq_data.length > 0;
};

const processExistingBOQData = (boqData: any[]): BOQSection[] => {
  return boqData.map((section, index) => ({
    ...section,
    title: section.title || `BILL NO. ${index + 1}`,
    items: section.items.map((item) => ({
      ...item,
      amount: item.isHeader ? 0 : item.quantity * item.rate,
    })),
  }));
};

const generateFromAvailableData = (data: any): BOQSection[] => {
  const sections: BOQSection[] = [];

  // Generate sections only when we have concrete data
  const preliminaries = generatePreliminariesSection(data);
  if (preliminaries.items.length > 1) sections.push(preliminaries);

  const substructure = generateSubstructureSection(data);
  if (substructure.items.length > 1) sections.push(substructure);

  const openings = generateOpeningsSection(data);
  if (openings.items.length > 1) sections.push(openings);

  const superstructure = generateSuperstructureSection(data);
  if (superstructure.items.length > 1) sections.push(superstructure);

  const finishes = generateFinishesSection(data);
  if (finishes.items.length > 1) sections.push(finishes);

  const services = generateServicesSection(data);
  if (services.items.length > 1) sections.push(services);

  const wardrobes = generateWardrobesSection(data);
  if (wardrobes.items.length > 1) sections.push(wardrobes);

  return sections;
};

// Section Generators
const generatePreliminariesSection = (data: any): BOQSection => {
  const items: BOQItem[] = [
    createHeaderItem("PRELIMINARIES AND GENERAL ITEMS", "preliminaries"),
  ];

  // Services
  if (Array.isArray(data.services)) {
    data.services.forEach((service: any) => {
      if (service.price > 0) {
        items.push(
          createBOQItem(
            service.name,
            "Sum",
            1,
            service.price,
            "preliminaries",
            "Service",
          ),
        );
      }
    });
  }

  // Equipment
  if (Array.isArray(data.equipment)) {
    data.equipment.forEach((equip: any) => {
      if (equip.total_cost > 0) {
        items.push(
          createBOQItem(
            `${equip.name} - ${equip.desc}`,
            equip.usage_unit,
            equip.usage_quantity,
            equip.rate_per_unit,
            "preliminaries",
            "Equipment",
          ),
        );
      }
    });
  }

  // Transport and other costs
  if (data.transport_costs > 0) {
    items.push(
      createBOQItem(
        "Transport of materials and personnel",
        "Sum",
        1,
        data.transport_costs,
        "preliminaries",
        "Transport",
      ),
    );
  }

  if (data.equipment_costs > 0) {
    items.push(
      createBOQItem(
        "Plant and equipment",
        "Sum",
        1,
        data.equipment_costs,
        "preliminaries",
        "Equipment",
      ),
    );
  }

  if (data.additional_services_cost > 0) {
    items.push(
      createBOQItem(
        "Additional services",
        "Sum",
        1,
        data.additional_services_cost,
        "preliminaries",
        "Services",
      ),
    );
  }

  if (data.permit_cost > 0) {
    items.push(
      createBOQItem(
        "Permits and approvals",
        "Sum",
        1,
        data.permit_cost,
        "preliminaries",
        "Permits",
      ),
    );
  }

  // Builder preliminaries (QS-reviewed list) take precedence; otherwise fall
  // back to the step-3 preliminary options draft.
  const builderItems: BOQItem[] = [];
  if (Array.isArray(data.preliminaries)) {
    data.preliminaries.forEach((section: any) => {
      (section.items || []).forEach((item: any) => {
        if (item.isHeader) return;
        const amount = num(item.amount ?? item.totalCost);
        if (amount > 0) {
          const qty = num(item.quantity) || 1;
          builderItems.push(
            createBOQItem(
              item.description || section.title || "Preliminary item",
              item.unit || "Sum",
              qty,
              amount / qty,
              "preliminaries",
              "Preliminaries",
            ),
          );
        }
      });
    });
  }
  if (builderItems.length > 0) {
    items.push(...builderItems);
  } else if (Array.isArray(data.preliminaryOptions)) {
    data.preliminaryOptions.forEach((opt: any) => {
      const amount = num(opt.totalCost ?? opt.price);
      if (amount > 0) {
        const qty = num(opt.quantity) || 1;
        items.push(
          createBOQItem(
            opt.name || "Preliminary item",
            opt.unit || "Sum",
            qty,
            amount / qty,
            "preliminaries",
            "Preliminaries",
          ),
        );
      }
    });
  }

  return {
    title: "BILL NO. 1: PRELIMINARIES AND GENERAL ITEMS",
    items,
  };
};

const generateSubstructureSection = (data: any): BOQSection => {
  const items: BOQItem[] = [
    createHeaderItem("SUBSTRUCTURE WORKS", "substructure"),
  ];

  // Extract from concrete_rows
  if (Array.isArray(data.concrete_rows)) {
    const substructureConcrete = data.concrete_rows.filter(
      (row: any) =>
        row.category === "substructure" || row.element === "foundation",
    );

    substructureConcrete.forEach((row: any) => {
      const volume = calculateExactVolume(row);
      if (volume > 0) {
        const rate = getConcreteRateFromData(data, row);
        if (rate > 0) {
          items.push(
            createBOQItem(
              `Vibrated reinforced concrete to ${row.element}`,
              "m³",
              volume,
              rate,
              "substructure",
              row.element,
            ),
          );
        }
      }
    });
  }

  // Add foundation walling if available
  const foundationWalling = extractFoundationWalling(data);
  items.push(...foundationWalling);

  // Earthworks (state-flushed array preferred, quote copy as fallback)
  const ewList =
    Array.isArray(data.earthwork) && data.earthwork.length > 0
      ? data.earthwork
      : Array.isArray(data.earthwork_items)
        ? data.earthwork_items
        : [];
  ewList.forEach((w: any) => {
    const vol = num(w.volume);
    const cost = num(w.cost);
    if (vol > 0 && cost > 0) {
      items.push(
        createBOQItem(
          `${prettifyType(w.type)}${w.material ? ` (${w.material})` : ""}`,
          "m³",
          vol,
          cost / vol,
          "substructure",
          "Earthworks",
        ),
      );
    } else if (cost > 0) {
      items.push(
        createBOQItem(
          `${prettifyType(w.type)}${w.material ? ` (${w.material})` : ""}`,
          "Sum",
          1,
          cost,
          "substructure",
          "Earthworks",
        ),
      );
    }
  });

  return {
    title: "BILL NO. 2: SUBSTRUCTURE WORKS",
    items,
  };
};

const generateSuperstructureSection = (data: any): BOQSection => {
  const items: BOQItem[] = [
    createHeaderItem("SUPERSTRUCTURE WORKS", "superstructure"),
  ];

  // Concrete elements
  if (Array.isArray(data.concrete_rows)) {
    const superstructureConcrete = data.concrete_rows.filter(
      (row: any) => row.category === "superstructure",
    );

    superstructureConcrete.forEach((row: any) => {
      const volume = calculateExactVolume(row);
      if (volume > 0) {
        const rate = getConcreteRateFromData(data, row);
        if (rate > 0) {
          items.push(
            createBOQItem(
              `Vibrated reinforced concrete to ${row.element}`,
              "m³",
              volume,
              rate,
              "superstructure",
              row.element,
            ),
          );
        }
      }
    });
  }

  // Reinforcement
  if (Array.isArray(data.rebar_calculations)) {
    data.rebar_calculations.forEach((rebar: any) => {
      if (rebar.totalWeightKg > 0) {
        items.push(
          createBOQItem(
            `Reinforcement steel ${rebar.primaryBarSize || ""}`,
            "kg",
            rebar.totalWeightKg,
            rebar.rate || 180,
            "superstructure",
            "Reinforcement",
          ),
        );
      }
    });
  }

  // Masonry from wall structure
  const masonryItems = extractMasonryFromWalls(
    data.wallDimensions,
    data.wallSections,
    data.wallProperties,
    data,
  );
  items.push(...masonryItems);

  // Lintel beam - comes after walling, length equals total walling length
  const lintelItems = extractLintelFromMasonry(data.masonry_materials);
  items.push(...lintelItems);

  // BBS bar schedule weights (used when no rebar_calculations exist)
  if (Array.isArray(data.bar_schedule) && data.bar_schedule.length > 0) {
    const totalWeight = data.bar_schedule.reduce(
      (s: number, b: any) =>
        s +
        num(
          b.total_weight ??
            num(b.bar_length) * num(b.quantity) * num(b.weight_per_meter),
        ),
      0,
    );
    if (totalWeight > 0) {
      items.push(
        createBOQItem(
          "Reinforcement steel (bar schedule)",
          "kg",
          Math.round(totalWeight * 100) / 100,
          180,
          "superstructure",
          "Reinforcement",
        ),
      );
    }
  }

  // Roofing works (calculated breakdown)
  const rb = data.roofing_breakdown;
  const roofTotal = num(rb?.totalCostWithWastage ?? rb?.totalCost);
  if (roofTotal > 0) {
    items.push(
      createBOQItem(
        "Roofing works (structure, covering and accessories)",
        "Sum",
        1,
        roofTotal,
        "superstructure",
        "Roofing",
      ),
    );
  }

  return {
    title: "BILL NO. 3: SUPERSTRUCTURE WORKS",
    items,
  };
};

const generateFinishesSection = (data: any): BOQSection => {
  const items: BOQItem[] = [createHeaderItem("INTERNAL FINISHES", "finishes")];

  if (data.masonry_materials) {
    const masonry = data.masonry_materials;

    if (masonry.netPlasterArea > 0) {
      const plasterRate = masonry.netPlasterCost > 0
        ? masonry.netPlasterCost / masonry.netPlasterArea
        : getCachedRegionalRate("Wall Plaster", "m²", data.region) || 1200;
      items.push(
        createBOQItem(
          "Internal wall plaster",
          "m²",
          masonry.netPlasterArea,
          plasterRate,
          "finishes",
          "Plaster",
        ),
      );
    }
  }

  // Measured finishes (unit rates resolved from the Variables price book
  // by the calculators; unpriced items are skipped, never zero-filled).
  if (Array.isArray(data.finishes)) {
    data.finishes.forEach((f: any) => {
      const rate = num(f.price ?? f.metadata?.unitRate);
      const qty = num(f.quantity);
      if (qty > 0 && rate > 0) {
        items.push(
          createBOQItem(
            `${f.material}${f.location ? ` (${f.location})` : ""}`,
            f.unit || "m²",
            qty,
            rate,
            "finishes",
            "Finishes",
          ),
        );
      }
    });
  }

  // Painting works (multi-layer specifications total)
  const paintTotal = num(
    data.paintings_totals?.totalCostWithWastage ??
      data.paintings_totals?.totalCost,
  );
  if (paintTotal > 0) {
    items.push(
      createBOQItem(
        "Painting works (skimming and emulsion)",
        "Sum",
        1,
        paintTotal,
        "finishes",
        "Painting",
      ),
    );
  }

  return {
    title: "BILL NO. 4: INTERNAL FINISHES",
    items,
  };
};

const generateOpeningsSection = (data: any): BOQSection => {
  const items: BOQItem[] = [createHeaderItem("DOORS AND WINDOWS", "openings")];

  const openingItems = extractDoorsAndWindowsFromWalls(data.wallSections || []);
  items.push(...openingItems);

  return {
    title: "BILL NO. 5: DOORS AND WINDOWS",
    items,
  };
};

const generateServicesSection = (data: any): BOQSection => {
  const items: BOQItem[] = [
    createHeaderItem("SERVICES INSTALLATIONS", "services"),
  ];

  if (data.mechanical_cost > 0) {
    items.push(
      createBOQItem(
        "Mechanical works and installations",
        "Sum",
        1,
        data.mechanical_cost,
        "services",
        "Mechanical",
      ),
    );
  }

  if (data.electrical_cost > 0) {
    items.push(
      createBOQItem(
        "Electrical fittings and installations",
        "Sum",
        1,
        data.electrical_cost,
        "services",
        "Electrical",
      ),
    );
  }

  // Measured MEP installations (calculator totals incl. wastage)
  const plumbingTotal = num(
    data.plumbing_calculations?.totalCostWithWastage ??
      data.plumbing_calculations?.totalCost,
  );
  if (plumbingTotal > 0) {
    items.push(
      createBOQItem(
        "Plumbing installations",
        "Sum",
        1,
        plumbingTotal,
        "services",
        "Plumbing",
      ),
    );
  }

  const electricalTotal = num(
    data.electrical_calculations?.totalCostWithWastage ??
      data.electrical_calculations?.totalCost,
  );
  if (electricalTotal > 0) {
    items.push(
      createBOQItem(
        "Electrical installations",
        "Sum",
        1,
        electricalTotal,
        "services",
        "Electrical",
      ),
    );
  }

  return {
    title: "BILL NO. 6: SERVICES INSTALLATIONS",
    items,
  };
};

const generateWardrobesSection = (data: any): BOQSection => {
  const items: BOQItem[] = [
    createHeaderItem("WARDROBES, JOINERY & FITTINGS", "wardrobes"),
  ];

  if (Array.isArray(data.wardrobes_cabinets)) {
    data.wardrobes_cabinets.forEach((w: any) => {
      const total = num(w.totalPrice);
      if (total > 0) {
        const qty = num(w.quantity) || 1;
        items.push(
          createBOQItem(
            `Wardrobe: ${w.name || "Wardrobe"}`,
            "No",
            qty,
            total / qty,
            "wardrobes",
            "Wardrobes",
          ),
        );
      }
    });
  }

  if (Array.isArray(data.kitchen_cabinets)) {
    data.kitchen_cabinets.forEach((c: any) => {
      const total = num(c.totalPrice);
      if (total > 0) {
        const qty = num(c.quantity) || 1;
        items.push(
          createBOQItem(
            `Kitchen cabinet: ${c.name || "Cabinet"}`,
            "No",
            qty,
            total / qty,
            "wardrobes",
            "Cabinets",
          ),
        );
      }
    });
  }

  if (Array.isArray(data.countertops)) {
    data.countertops.forEach((c: any) => {
      const total = num(c.totalCost);
      if (total > 0) {
        const area = num(c.area);
        items.push(
          createBOQItem(
            `Countertop: ${c.material || c.type || "countertop"}`,
            "m²",
            area > 0 ? area : 1,
            area > 0 ? total / area : total,
            "wardrobes",
            "Countertops",
          ),
        );
      }
    });
  }

  if (Array.isArray(data.doorWindowPaints)) {
    data.doorWindowPaints.forEach((p: any) => {
      const total = num(p.totalCost);
      if (total > 0) {
        const litres = Math.max(
          1,
          Math.ceil(num(p.area) / (num(p.coverage) || 11)),
        );
        items.push(
          createBOQItem(
            `Wood/metal paint (${p.category || ""}/${p.subtype || ""})`,
            "L",
            litres,
            total / litres,
            "wardrobes",
            "Paint",
          ),
        );
      }
    });
  }

  return {
    title: "BILL NO. 7: WARDROBES, JOINERY & FITTINGS",
    items,
  };
};

// Helper Functions
const calculateExactVolume = (row: any): number => {
  const width = parseFloat(row.width) || 0;
  const length = parseFloat(row.length) || 0;
  const height = parseFloat(row.height) || 0;
  const number = parseFloat(row.number) || 1;
  return width * length * height * number;
};

const getRegionalRate = async (
  materialName: string,
  unit: string,
  region?: string,
): Promise<number> => {
  try {
    const price = await regionalPricing.getPrice(
      `dynamic-${materialName.toLowerCase().replace(/\s+/g, "-")}`,
      materialName,
      unit,
      { region },
    );
    return price.effectivePrice;
  } catch {
    return 0;
  }
};

const rateCache = new Map<string, number>();

const getCachedRegionalRate = (
  materialName: string,
  unit: string,
  region?: string,
): number => {
  const key = `${materialName}|${unit}|${region || "Nairobi"}`;
  if (rateCache.has(key)) return rateCache.get(key)!;
  // Fire async lookup but immediately return 0 so callers use their || fallback
  getRegionalRate(materialName, unit, region).then((rate) => {
    if (rate > 0) rateCache.set(key, rate);
  });
  return 0;
};

const getConcreteRateFromData = (data: any, row: any): number => {
  if (Array.isArray(data.concrete_materials)) {
    const material = data.concrete_materials.find(
      (m: any) => m.rowId === row.id && m.rate > 0,
    );
    if (material) return material.rate;
  }

  const region = data.projectLocation || data.region || "Nairobi";

  const mixRates: { [key: string]: number } = {
    "1:2:4": getCachedRegionalRate("Ready Mix Concrete C25", "m³", region) || 13500,
    "1:3:6": getCachedRegionalRate("Ready Mix Concrete C15", "m³", region) || 12500,
    "1:1.5:3": getCachedRegionalRate("Ready Mix Concrete C30", "m³", region) || 14500,
  };

  return mixRates[row.mix] || 0;
};

const extractFoundationWalling = (data: any): BOQItem[] => {
  const items: BOQItem[] = [];
  const region = data.projectLocation || data.region || "Nairobi";
  const masonryRate =
    getCachedRegionalRate("Foundation Walling Labour", "m²", region) || 1200;

  if (Array.isArray(data.concrete_rows)) {
    data.concrete_rows.forEach((row: any) => {
      if (row.hasMasonryWall && row.masonryWallThickness) {
        const wallArea = calculateWallArea(row);
        if (wallArea > 0) {
          items.push(
            createBOQItem(
              `${row.masonryWallThickness * 1000}mm foundation walling`,
              "m²",
              wallArea,
              masonryRate,
              "substructure",
              "Foundation Walling",
            ),
          );
        }
      }
    });
  }

  return items;
};

const calculateWallArea = (row: any): number => {
  const length = parseFloat(row.length) || 0;
  const height = parseFloat(row.masonryWallHeight) || 1.0;
  return length * height;
};

const extractMasonryFromWalls = (
  dimensions: any,
  sections: any[],
  properties: any,
  data?: any,
): BOQItem[] => {
  const items: BOQItem[] = [];

  if (!dimensions || !properties) {
    return items;
  }

  const region = data?.projectLocation || data?.region || "Nairobi";
  const masonryRate =
    getCachedRegionalRate("Masonry Walling", "m²", region) || 1200;

  try {
    const externalWallArea =
      (dimensions.externalWallPerimiter || 0) *
      (dimensions.externalWallHeight || 0);
    const internalWallArea =
      (dimensions.internalWallPerimiter || 0) *
      (dimensions.internalWallHeight || 0);
    const totalWallArea = externalWallArea + internalWallArea;

    let openingArea = 0;
    if (sections && Array.isArray(sections)) {
      sections.forEach((section: any) => {
        if (section.doors) {
          section.doors.forEach((door: any) => {
            const doorWidth = door.width || 0.9;
            const doorHeight = door.height || 2.1;
            openingArea += doorWidth * doorHeight;
          });
        }
        if (section.windows) {
          section.windows.forEach((window: any) => {
            const windowWidth = window.width || 1.2;
            const windowHeight = window.height || 1.5;
            openingArea += windowWidth * windowHeight;
          });
        }
      });
    }

    const netWallArea = Math.max(0, totalWallArea - openingArea);

    if (netWallArea > 0) {
      items.push(
        createBOQItem(
          `${(properties.thickness || 0.2) * 1000}mm ${
            properties.blockType || "Standard Block"
          } walling (${properties.plaster || "Both Sides"})`,
          "m²",
          netWallArea,
          masonryRate,
          "superstructure",
          "Masonry",
        ),
      );
    }
  } catch (error) {
    console.error("Error extracting masonry from walls:", error);
  }

  return items;
};

const extractLintelFromMasonry = (masonryMaterials: any): BOQItem[] => {
  const items: BOQItem[] = [];

  if (!masonryMaterials) {
    return items;
  }

  try {
    // Estimate lintel volume from wall data
    if (masonryMaterials.netLintelsCost > 0) {
      const lintelVolume = (masonryMaterials.netLintelsCost / 35000) || 0.5;
      items.push(
        createBOQItem(
          `Concrete lintel beam reinforced`,
          "m³",
          Math.round(lintelVolume * 100) / 100,
          35000,
          "superstructure",
          "Lintel Beam",
        ),
      );
    }

    // Add lintel reinforcement if available
    if (masonryMaterials.netLintelRebar > 0) {
      items.push(
        createBOQItem(
          `Reinforcement steel for lintels`,
          "kg",
          masonryMaterials.netLintelRebar,
          masonryMaterials.netLintelRebarCost /
            Math.max(masonryMaterials.netLintelRebar, 1),
          "superstructure",
          "Lintel Reinforcement",
        ),
      );
    }
  } catch (error) {
    console.error("Error extracting lintel from masonry:", error);
  }

  return items;
};

const DOOR_FALLBACK_PRICE = 12000;
const WINDOW_FALLBACK_PRICE = 8500;

const extractDoorsAndWindowsFromWalls = (sections: any[]): BOQItem[] => {
  const items: BOQItem[] = [];
  const doorsMap = new Map<string, { count: number; price: number }>();
  const windowsMap = new Map<string, { count: number; price: number }>();

  if (!sections || !Array.isArray(sections)) {
    return items;
  }

  sections.forEach((section: any) => {
    // Process doors
    if (section.doors && Array.isArray(section.doors)) {
      section.doors.forEach((door: any) => {
        if (door && typeof door === "object") {
          const doorSize =
            door.standardSize || `${door.width || 0.9}x${door.height || 2.1}`;
          const doorType = door.type || "Wooden";
          const key = `${doorType}_${doorSize}`;
          const count = door.count || 1;
          const price = door.price || DOOR_FALLBACK_PRICE;

          if (count > 0) {
            const existing = doorsMap.get(key);
            if (existing) {
              existing.count += count;
            } else {
              doorsMap.set(key, { count, price });
            }
          }
        }
      });
    }

    // Process windows
    if (section.windows && Array.isArray(section.windows)) {
      section.windows.forEach((window: any) => {
        if (window && typeof window === "object") {
          const windowSize =
            window.standardSize ||
            `${window.width || 1.2}x${window.height || 1.5}`;
          const glassType = window.glass || "Clear";
          const key = `${glassType}_${windowSize}`;
          const count = window.count || 1;
          const price = window.price || WINDOW_FALLBACK_PRICE;

          if (count > 0) {
            const existing = windowsMap.get(key);
            if (existing) {
              existing.count += count;
            } else {
              windowsMap.set(key, { count, price });
            }
          }
        }
      });
    }
  });

  // Add consolidated door items
  doorsMap.forEach((value, key) => {
    const [doorType, doorSize] = key.split("_");
    items.push(
      createBOQItem(
        `${doorType} Door (${doorSize})`,
        "No",
        value.count,
        value.price,
        "openings",
        "Doors",
      ),
    );
  });

  // Add consolidated window items
  windowsMap.forEach((value, key) => {
    const [glassType, windowSize] = key.split("_");
    items.push(
      createBOQItem(
        `${glassType} Glass Window (${windowSize})`,
        "No",
        value.count,
        value.price,
        "openings",
        "Windows",
      ),
    );
  });

  return items;
};

const createHeaderItem = (description: string, category: string): BOQItem => ({
  itemNo: "",
  description,
  unit: "",
  quantity: 0,
  rate: 0,
  amount: 0,
  category,
  element: "Header",
  isHeader: true,
});

const createBOQItem = (
  description: string,
  unit: string,
  quantity: number,
  rate: number,
  category: string,
  element: string,
  isHeader: boolean = false,
): BOQItem => ({
  itemNo: "",
  description,
  unit,
  quantity,
  rate,
  amount: isHeader ? 0 : quantity * rate,
  category,
  element,
  isHeader,
});
