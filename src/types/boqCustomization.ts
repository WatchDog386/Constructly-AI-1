// BOQ document customization model shared by the View Quote studio.

export interface BOQThemePreset {
  id: string;
  name: string;
  primary: string;
  secondary: string;
  description: string;
}

export const BOQ_THEME_PRESETS: BOQThemePreset[] = [
  {
    id: "jtech-blue",
    name: "JTech Blue",
    primary: "#3B82F6",
    secondary: "#1E40AF",
    description: "Default professional blue",
  },
  {
    id: "emerald",
    name: "Emerald Pro",
    primary: "#059669",
    secondary: "#065F46",
    description: "QS green, great for print",
  },
  {
    id: "terracotta",
    name: "Terracotta",
    primary: "#D85C2C",
    secondary: "#9A3412",
    description: "Warm construction orange",
  },
  {
    id: "charcoal",
    name: "Charcoal Classic",
    primary: "#374151",
    secondary: "#111827",
    description: "Formal monochrome",
  },
  {
    id: "royal",
    name: "Royal Purple",
    primary: "#7C3AED",
    secondary: "#4C1D95",
    description: "Bold client-facing theme",
  },
  {
    id: "maroon",
    name: "Maroon QS",
    primary: "#991B1B",
    secondary: "#450A0A",
    description: "Traditional BOQ maroon",
  },
];

export type BOQHeaderStyle = "classic" | "modern" | "minimal";
export type BOQTableStyle = "bordered" | "striped" | "compact";
export type BOQFontSize = "small" | "medium" | "large";

export interface BOQSectionVisibility {
  coverPage: boolean;
  preliminaries: boolean;
  boqTables: boolean;
  materialSchedule: boolean;
  equipment: boolean;
  services: boolean;
  subcontractors: boolean;
  addons: boolean;
  costSummary: boolean;
  additionalCostDetails: boolean;
}

export interface BOQCustomPage {
  id: string;
  title: string;
  content: string;
}

export interface BOQBranding {
  companyName: string;
  companyTagline: string;
  logoUrl: string;
  consultant: string;
  contractor: string;
  footerText: string;
  showLogo: boolean;
  showFooter: boolean;
  showPageNumbers: boolean;
}

export interface BOQClientEdit {
  title: string;
  clientName: string;
  clientEmail: string;
  location: string;
  projectType: string;
  houseType: string;
  region: string;
  date: string;
  boqReference: string;
  drawingReference: string;
}

export interface BOQCustomization {
  themeId: string;
  primary: string;
  secondary: string;
  headerStyle: BOQHeaderStyle;
  tableStyle: BOQTableStyle;
  fontSize: BOQFontSize;
  isClientExport: boolean;
  sections: BOQSectionVisibility;
  branding: BOQBranding;
  customPages: BOQCustomPage[];
}

export const DEFAULT_BOQ_CUSTOMIZATION: BOQCustomization = {
  themeId: "jtech-blue",
  primary: "#3B82F6",
  secondary: "#1E40AF",
  headerStyle: "classic",
  tableStyle: "bordered",
  fontSize: "medium",
  isClientExport: false,
  sections: {
    coverPage: true,
    preliminaries: true,
    boqTables: true,
    materialSchedule: false,
    equipment: true,
    services: true,
    subcontractors: true,
    addons: true,
    costSummary: true,
    additionalCostDetails: true,
  },
  branding: {
    companyName: "",
    companyTagline: "",
    logoUrl: "",
    consultant: "",
    contractor: "",
    footerText: "",
    showLogo: true,
    showFooter: true,
    showPageNumbers: true,
  },
  customPages: [],
};

export const BOQ_FONT_SIZES: Record<BOQFontSize, { base: number; title: number }> = {
  small: { base: 9, title: 16 },
  medium: { base: 10, title: 18 },
  large: { base: 11, title: 20 },
};

export function applyThemePreset(
  prev: BOQCustomization,
  preset: BOQThemePreset,
): BOQCustomization {
  return {
    ...prev,
    themeId: preset.id,
    primary: preset.primary,
    secondary: preset.secondary,
  };
}
