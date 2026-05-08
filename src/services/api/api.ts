// © 2025 Jeff. All rights reserved.
// Unauthorized copying, distribution, or modification of this file is strictly prohibited.

/**
 * Plan Parser API Service
 * Frontend bridge to backend plan parsing service
 * Handles communication with FastAPI backend at /api/plan/*
 */

import { ExtractedPlan } from "@/contexts/PlanContext";

interface ParsePlanRequest {
  file: File;
  bbsFile?: File;
}

interface ParsePlanResponse {
  success: boolean;
  data?: ExtractedPlan;
  error?: string;
}

class ApiService {
  private BACKEND_URL: string;

  constructor() {
    this.BACKEND_URL = this.getBackendUrl();
  }

  /**
   * Determine backend URL based on environment
   * Dev: localhost:8000
   * Prod: same origin as frontend
   */
  private getBackendUrl(): string {
    if (typeof window === "undefined") {
      return "http://localhost:8000";
    }

    const hostname = window.location.hostname;
    const isLocalhost =
      hostname === "localhost" ||
      hostname === "127.0.0.1" ||
      hostname.startsWith("192.168");

    if (isLocalhost) {
      // Development: assume backend on port 8000
      return "http://localhost:8000";
    }

    // Production: backend on same origin
    return `${window.location.protocol}//${window.location.host}`;
  }

  /**
   * Parse a construction plan file using backend API
   * Supports PDF, images (JPG, PNG)
   * Optionally accepts a Bar Bending Schedule (BBS) file for rebar extraction
   */
  async parsePlanFile(file: File, bbsFile?: File): Promise<ExtractedPlan> {
    try {
      const formData = new FormData();
      formData.append("file", file);

      if (bbsFile) {
        formData.append("bbs_file", bbsFile);
      }

      const response = await fetch(`${this.BACKEND_URL}/api/plan/upload`, {
        method: "POST",
        body: formData,
        credentials: "include", // Include cookies for cross-origin requests
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(
          errorData.detail || `HTTP ${response.status}: ${response.statusText}`,
        );
      }

      const data: ExtractedPlan = await response.json();
      return data;
    } catch (error) {
      console.error("Plan parsing error:", error);
      throw new Error(
        `Failed to parse plan: ${
          error instanceof Error ? error.message : "Unknown error"
        }`,
      );
    }
  }

  /**
   * Parse a plan from a URL (remote file)
   */
  async parsePlanFromUrl(url: string): Promise<ExtractedPlan> {
    try {
      const response = await fetch(`${this.BACKEND_URL}/api/plan/upload-url`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ url }),
        credentials: "include", // Include cookies for cross-origin requests
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(
          errorData.detail || `HTTP ${response.status}: ${response.statusText}`,
        );
      }

      const data: ExtractedPlan = await response.json();
      return data;
    } catch (error) {
      console.error("Plan URL parsing error:", error);
      throw new Error(
        `Failed to parse plan from URL: ${
          error instanceof Error ? error.message : "Unknown error"
        }`,
      );
    }
  }

  /**
   * Check if backend is healthy
   */
  async healthCheck(): Promise<boolean> {
    try {
      const response = await fetch(`${this.BACKEND_URL}/api/health`, {
        method: "GET",
        credentials: "include", // Include cookies for cross-origin requests
      });
      return response.ok;
    } catch {
      return false;
    }
  }

  /**
   * Calculate concrete quantities and costs
   */
  async calculateConcrete(request: {
    rows: any[];
    materials: any[];
    settings: any;
    quote?: any;
  }): Promise<{ results: any[]; totals: any }> {
    try {
      const response = await fetch(
        `${this.BACKEND_URL}/api/concrete/calculate`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(request),
          credentials: "include", // Include cookies for cross-origin requests
        },
      );

      if (!response.ok) {
        const errorData = await response.json();
        let errorMessage = `HTTP ${response.status}: ${response.statusText}`;

        if (errorData.detail) {
          if (Array.isArray(errorData.detail)) {
            // Pydantic validation errors
            errorMessage = errorData.detail
              .map((err: any) => `${err.loc?.join(".")}: ${err.msg}`)
              .join("; ");
          } else {
            errorMessage = errorData.detail;
          }
        }

        throw new Error(errorMessage);
      }

      const data: { results: any[]; totals: any } = await response.json();
      return data;
    } catch (error) {
      console.error("Concrete calculation error:", error);
      throw new Error(
        `Failed to calculate concrete: ${
          error instanceof Error ? error.message : "Unknown error"
        }`,
      );
    }
  }
}

export const apiService = new ApiService();
