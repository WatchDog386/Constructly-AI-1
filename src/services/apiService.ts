// © 2025 Jeff. All rights reserved.
// Unauthorized copying, distribution, or modification of this file is strictly prohibited.

/**
 * API Service for communicating with backend calculator endpoints
 * Provides type-safe methods for all calculator APIs
 */

interface QuoteCalculatePayload {
  include_wastage: boolean;
  location: string;
  region: string;
  distance_km: number;
  permit_cost: number;
  contract_type: string;
  boq_data: any[];
  boqData?: any[];
  equipment: any[];
  services: any[];
  subcontractors: any[];
  preliminaries: any[];
  percentages: any[];
  labor_percentages?: number;
  overhead_percentages?: number;
  profit_percentages?: number;
  contingency_percentages?: number;
  unknown_contingency_percentages?: number;
  qsSettings: any;
  transport_costs: number;
}

interface ConcreteCalculatePayload {
  rows: any[];
  materials: any[];
  settings: any;
  quote: any;
}

interface ElectricalCalculatePayload {
  electricalSystems: any[];
  materialPrices: any[];
  wastagePercentage: number;
  quoteSettings?: any;
}

interface RebarCalculatePayload {
  rows: any[];
  settings: any;
  region: string;
  rebarPrices: Record<string, number>;
  bindingWirePrice: number;
  meshPrices: Record<string, number>;
}

interface RoofingCalculatePayload {
  roofStructures: any[];
  materialPrices: any[];
}

interface PaintingCalculatePayload {
  specifications: any[];
  materialPrices?: Record<string, number>;
  wastagePercentage?: number;
}

interface InternalFinishesCalculatePayload {
  finishes: any[];
  materialPrices?: any[];
  quote?: any;
}

interface ExternalFinishesCalculatePayload {
  finishes: any[];
  materialPrices?: any[];
  quote?: any;
  externalWallArea?: number;
  wallPointingEnabled?: boolean;
}

interface MasonryCalculatePayload {
  wallDimensions: any;
  wallSections: any[];
  wallProperties: any;
  qsSettings: any;
  materialPrices?: any[];
  userMaterialPrices?: any[];
  regionalMultipliers?: any[];
  userRegion?: string;
}

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

class ApiService {
  private baseUrl: string;

  constructor(baseUrl?: string) {
    if (baseUrl) {
      this.baseUrl = baseUrl;
    } else {
      this.baseUrl = this.getBackendUrl();
    }
  }

  /**
   * Determine backend URL based on environment
   * Dev: localhost:8000
   * Prod: same origin as frontend
   */
  private getBackendUrl(): string {
    if (typeof window === "undefined") {
      return "http://localhost:8000/api";
    }

    const hostname = window.location.hostname;
    const isLocalhost =
      hostname === "localhost" ||
      hostname === "127.0.0.1" ||
      hostname.startsWith("192.168");

    if (isLocalhost) {
      // Development: assume backend on port 8000
      return "http://localhost:8000/api";
    }

    // Production: backend on same origin
    return `${window.location.protocol}//${window.location.host}/api`;
  }

  /**
   * Calculate complete quote with all cost components
   * Calls: POST /api/quote/calculate
   */
  async calculateQuote(payload: QuoteCalculatePayload): Promise<any> {
    try {
      const response = await fetch(`${this.baseUrl}/quote/calculate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(
          errorData.detail ||
            `Backend returned ${response.status}: ${response.statusText}`,
        );
      }

      return await response.json();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Quote calculation failed";
      console.error("❌ Quote API Error:", message);
      throw error;
    }
  }

  /**
   * Calculate concrete quantities and costs
   * Calls: POST /api/concrete/calculate
   */
  async calculateConcrete(payload: ConcreteCalculatePayload): Promise<any> {
    try {
      const response = await fetch(`${this.baseUrl}/concrete/calculate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(
          errorData.detail ||
            `Backend returned ${response.status}: ${response.statusText}`,
        );
      }

      return await response.json();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Concrete calculation failed";
      console.error("❌ Concrete API Error:", message);
      throw error;
    }
  }

  /**
   * Calculate electrical systems and costs
   * Calls: POST /api/electrical/calculate
   */
  async calculateElectrical(payload: ElectricalCalculatePayload): Promise<any> {
    try {
      const response = await fetch(`${this.baseUrl}/electrical/calculate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(
          errorData.detail ||
            `Backend returned ${response.status}: ${response.statusText}`,
        );
      }

      return await response.json();
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Electrical calculation failed";
      console.error("❌ Electrical API Error:", message);
      throw error;
    }
  }

  /**
   * Calculate rebar quantities, weights, and costs
   * Calls: POST /api/rebar/calculate
   */
  async calculateRebar(payload: RebarCalculatePayload): Promise<any> {
    try {
      const response = await fetch(`${this.baseUrl}/rebar/calculate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(
          errorData.detail ||
            `Backend returned ${response.status}: ${response.statusText}`,
        );
      }

      return await response.json();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Rebar calculation failed";
      console.error("❌ Rebar API Error:", message);
      throw error;
    }
  }

  /**
   * Calculate roofing materials, quantities, and costs
   * Calls: POST /api/roofing/calculate
   */
  async calculateRoofing(payload: RoofingCalculatePayload): Promise<any> {
    try {
      const response = await fetch(`${this.baseUrl}/roofing/calculate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(
          errorData.detail ||
            `Backend returned ${response.status}: ${response.statusText}`,
        );
      }

      const data = await response.json();
      return data;
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Roofing calculation failed";
      console.error("❌ Roofing API Error:", message);
      throw error;
    }
  }

  /**
   * Calculate painting materials, quantities, and costs
   * Calls: POST /api/painting/calculate
   */
  async calculatePainting(payload: PaintingCalculatePayload): Promise<any> {
    try {
      const response = await fetch(`${this.baseUrl}/painting/calculate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(
          errorData.detail ||
            `Backend returned ${response.status}: ${response.statusText}`,
        );
      }

      return await response.json();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Painting calculation failed";
      console.error("❌ Painting API Error:", message);
      throw error;
    }
  }

  /**
   * Calculate internal finishes materials, quantities, and costs
   * Calls: POST /api/finishes/internal/calculate
   */
  async calculateInternalFinishes(
    payload: InternalFinishesCalculatePayload,
  ): Promise<any> {
    try {
      const response = await fetch(
        `${this.baseUrl}/finishes/internal/calculate`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        },
      );

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(
          errorData.detail ||
            `Backend returned ${response.status}: ${response.statusText}`,
        );
      }

      return await response.json();
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Internal finishes calculation failed";
      console.error("❌ Internal Finishes API Error:", message);
      throw error;
    }
  }

  /**
   * Calculate external finishes materials, quantities, and costs
   * Calls: POST /api/finishes/external/calculate
   */
  async calculateExternalFinishes(
    payload: ExternalFinishesCalculatePayload,
  ): Promise<any> {
    try {
      const response = await fetch(
        `${this.baseUrl}/finishes/external/calculate`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        },
      );

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(
          errorData.detail ||
            `Backend returned ${response.status}: ${response.statusText}`,
        );
      }

      return await response.json();
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "External finishes calculation failed";
      console.error("❌ External Finishes API Error:", message);
      throw error;
    }
  }

  /**
   * Calculate masonry materials, quantities, and costs
   * Calls: POST /api/masonry/calculate
   */
  async calculateMasonry(payload: MasonryCalculatePayload): Promise<any> {
    try {
      const response = await fetch(`${this.baseUrl}/masonry/calculate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));

        // Pydantic validation errors come as an array in the detail field
        let errorMessage = `Backend returned ${response.status}`;
        if (errorData.detail) {
          if (Array.isArray(errorData.detail)) {
            // Pydantic validation errors
            errorMessage = errorData.detail
              .map((err: any) => `${err.loc.join(".")}: ${err.msg}`)
              .join("; ");
          } else if (typeof errorData.detail === "string") {
            errorMessage = errorData.detail;
          }
        }

        console.error("❌ Masonry API Error Details:", errorData);
        throw new Error(errorMessage);
      }

      return await response.json();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Masonry calculation failed";
      console.error("❌ Masonry API Error:", message);
      throw error;
    }
  }

  /**
   * Health check endpoint
   * Calls: GET /api/health
   */
  async healthCheck(): Promise<{ status: string }> {
    try {
      const response = await fetch(`${this.baseUrl}/health`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error(`Backend health check failed: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Health check failed";
      console.error("❌ Health Check Error:", message);
      throw error;
    }
  }
}

export const apiService = new ApiService();
export type {
  QuoteCalculatePayload,
  ConcreteCalculatePayload,
  ElectricalCalculatePayload,
  RebarCalculatePayload,
  RoofingCalculatePayload,
  PaintingCalculatePayload,
  InternalFinishesCalculatePayload,
  ExternalFinishesCalculatePayload,
  MasonryCalculatePayload,
};
