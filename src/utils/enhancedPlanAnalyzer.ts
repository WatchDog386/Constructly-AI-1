import { geminiService } from "@/services/geminiService";
import { ExtractedPlan } from "@/contexts/PlanContext";

export class EnhancedPlanAnalyzer {
  private static instance: EnhancedPlanAnalyzer;

  static getInstance(): EnhancedPlanAnalyzer {
    if (!this.instance) this.instance = new EnhancedPlanAnalyzer();
    return this.instance;
  }

  private getSystemPrompt(): string {
    return `You are an expert structural quantity surveyor and construction estimator AI. Your role is to analyze construction plans with extreme precision and extract every measurable detail.

CORE PRINCIPLES:
1. Measure first, classify second - always extract exact dimensions before categorizing
2. Cross-reference all views (plan, section, elevation) to validate dimensions
3. Use architectural standards only when dimensions are truly missing
4. Every extracted element must have explicit numeric values
5. Maintain bidirectional consistency - concrete items must have matching reinforcement items`;

  }

  private getAnalysisPrompt(hasBBS: boolean): string {
    return `Analyze this construction drawing and extract ALL measurable data following the schema below.

CRITICAL MEASUREMENT RULES:
- All lengths in METERS (convert mm by ÷1000)
- All areas in SQUARE METERS
- All diameters/rebar sizes in MM
- External wall perimeter = sum of ALL outermost wall lengths
- Internal wall perimeter = sum of ALL partition walls
- Wall height = ground to slab/roof level
- Foundation height = trench bottom to top of slab
- Grount floor slab default = 0.15m if not visible
- Excavation depth default = 0.65m for bungalow if not stated

WALL EXTRACTION (exactly 2 sections):
- "external" section: perimeter walls with doors/windows
- "internal" section: partition walls with doors only
- Block type from thickness: 200mm = "Large Block", 150mm = "Standard Block", 100mm = "Small Block"
- Plaster defaults to "Both Sides" unless specified otherwise
- Door standard sizes: ["0.9 × 2.1 m", "1.0 × 2.1 m", "1.2 × 2.4 m"]
- Window standard sizes: ["1.2 × 1.2 m", "1.5 × 1.2 m", "2.0 × 1.5 m"]
- For each door include: frame (type, size), architrave, ironmongery (hinges, locks, handles, bolts, closers), transom if present
- For each window include: frame, glass type/thickness, glazing details

FOUNDATION (SINGLE continuous system):\n- Strip footing, raft, or pad foundation\n- Excavation depth, foundation height, wall thickness\n- Foundation walling (masonry above footing) separately for external/internal\n- Concrete AND reinforcement entries must BOTH exist

CONCRETE STRUCTURES:\n- element types: slab, beam, column, strip-footing, raft-foundation, ring-beam, staircase, septic-tank, etc.\n- Each needs: length, width, height, mix ratio, category (substructure/superstructure), number\n- Bungalow = only strip footing + ground floor slab

REINFORCEMENT:\n- Must match concrete elements 1:1\n- rebarCalculationMode: "${hasBBS ? "bbs" : "NORMAL_REBAR_MODE"}"\n- Use individual_bars or mesh\n- Rebar sizes: D6-D50\n- Bar schedule only when BBS is provided

MEP SYSTEMS:
Plumbing: systemTypes, pipe materials/diameters/lengths, fixtures with counts/quality
Electrical: systemTypes, cable types/sizes, outlets with ratings, lighting with wattage, distribution boards
ROOFING: type, material, pitch, timber sizes/spacing, covering details, accessories
FINISHES: flooring, ceiling, wall-finishes, joinery with materials and areas
EQUIPMENT: construction equipment with usage units and quantities

OUTPUT: Valid JSON only. No markdown. No explanation. No comments.`;
  }

  async analyzePlan(
    file: File,
    bbsFile?: File,
  ): Promise<ExtractedPlan> {
    if (geminiService.isAvailable()) {
      try {
        return await this.analyzePlanWithAI(file, bbsFile);
      } catch (error) {
        console.warn("AI plan analysis failed, details:", error);
        throw error;
      }
    }
    throw new Error("No AI service available for plan analysis");
  }

  private async analyzePlanWithAI(
    file: File,
    bbsFile?: File,
  ): Promise<ExtractedPlan> {
    const base64Data = await this.fileToBase64(file);
    const mimeType = this.getMimeType(file.name);

    let bbsContext = "";
    if (bbsFile) {
      const bbsBase64 = await this.fileToBase64(bbsFile);
      bbsContext = `\n\nA Bar Bending Schedule file is also attached (base64: ${bbsBase64.substring(0, 50)}...). Extract all bar bending details including bar types, lengths, quantities, and weights.`;
    }

    const userPrompt = `${this.getAnalysisPrompt(!!bbsFile)}${bbsContext}`;
    const response = await geminiService.analyzeImage(base64Data, mimeType, userPrompt, {
      temperature: 0.05,
      maxTokens: 16384,
    });

    return geminiService.extractJSON<ExtractedPlan>(response);
  }

  async analyzeWithContext(
    currentPlan: ExtractedPlan,
    additionalPrompt: string,
  ): Promise<Partial<ExtractedPlan>> {
    const context = JSON.stringify(currentPlan, null, 2);
    const response = await geminiService.generateWithSystemPrompt(
      this.getSystemPrompt(),
      `Current extracted plan data:\n${context}\n\nAdditional analysis required:\n${additionalPrompt}\n\nReturn ONLY the fields that need to be updated/added as valid JSON.`,
      { temperature: 0.05, maxTokens: 8192 },
    );
    return geminiService.extractJSON<Partial<ExtractedPlan>>(response);
  }

  private fileToBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result as string;
        resolve(result.split(",")[1]);
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  private getMimeType(filename: string): string {
    const ext = filename.toLowerCase().split(".").pop();
    const types: Record<string, string> = {
      pdf: "application/pdf",
      jpg: "image/jpeg",
      jpeg: "image/jpeg",
      png: "image/png",
      dwg: "image/vnd.dwg",
      dxf: "image/vnd.dxf",
    };
    return types[ext || ""] || "application/octet-stream";
  }
}

export const enhancedPlanAnalyzer = EnhancedPlanAnalyzer.getInstance();
