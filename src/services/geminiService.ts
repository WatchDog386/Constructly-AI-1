import { getEnv } from "@/utils/envConfig";

// ──►  Free‑AI key (read from the same env var the rest of the code expects)
// ← FREE‑AI  the key you provided: fai_DMM7nZJiemnN8WZmoRTSBxKEab9QUZ3M
export interface MaterialScheduleItem {
  item_id: string | number;
  type: "item" | "subheader" | "note";
  description: string;
  quantity: number | null;
  unit: string | null;
  specification: string | null;
  unit_rate: number | null;
  total_cost: number | null;
  calculated: boolean;
}
export interface MaterialScheduleSection {
  section_id: string | number;
  name: string;
  items: MaterialScheduleItem[];
}
export interface ProjectInfo {
  title: string;
  document_type: string;
  prepared_by: string | null;
  currency: string;
}
export interface MaterialScheduleSummary {
  sub_total: number;
  contingency_percentage: number | null;
  contingency_amount: number | null;
  grand_total: number;
}
export interface GeminiMaterialResponse {
  project: ProjectInfo;
  sections: MaterialScheduleSection[];
  summary: MaterialScheduleSummary;
}

/* -----------------------------------------------------------------
 *  Free‑AI service class
 *  - endpoint : https://www.freeai.com/api/v1/chat/completions
 *  - auth     : Bearer <key>   (key comes from VITE_GEMINI_API_KEY)
 *  - payload  : OpenAI‑style chat completions
 * ----------------------------------------------------------------- */
class FreeAIService {
  private geminiKey: string | null = null;

  constructor() {
    // ← FREE‑AI  read the existing env var the rest of the app uses
    this.geminiKey = getEnv("VITE_GEMINI_API_KEY") || null;
  }

  isAvailable(): boolean {
    return !!this.geminiKey;
  }

  /* --------------------------------------------------------------
   *  Free‑AI API call
   *  POST https://www.freeai.com/api/v1/chat/completions
   *  Headers: Authorization: Bearer <key>, Content-Type: application/json
   *  Body     : { model?: string, messages: [{role,user,content}], temperature?, max_tokens? }
   * -------------------------------------------------------------- */
  private async callFreeAIAPI(
    // Gemini used to receive an array of “contents” – we turn that into OpenAI messages
    contents: any[],
    options?: {
      temperature?: number;
      maxTokens?: number;
      fast?: boolean;
      // optional model name – you can override if the service needs one
      model?: string;
    },
  ): Promise<string> {
    const key = this.geminiKey;
    if (!key) {
      throw new Error(
        "FreeAI API key not set. Add VITE_GEMINI_API_KEY=fai_DMM7nZJiemnN8WZmoRTSBxKEab9QUZ3M to your .env file.",
      );
    }

    // ---- turn the Gemini‑style `contents` into OpenAI messages ----------
    const messages = contents.map((c: any) => {
      // concatenate all text parts of the content object
      const text =
        c.parts?.filter((p: any) => p && p.text).map((p: any) => p.text).join(" ") ||
        "";
      return { role: c.role || "user", content: text };
    });

    const body = {
      // you can specify a model if the service requires it; otherwise it will use the default
      model: options?.model || "default",
      messages,
      temperature: options?.temperature ?? 0.7,
      max_tokens: options?.maxTokens ?? 8192,
    };

    const url = "https://www.freeai.com/api/v1/chat/completions"; // ← FREE‑AI endpoint

    const res = await fetch(url, {
      method: "POST",
      headers: {
        // ← FREE‑AI  bearer token
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(
        `FreeAI API error (${res.status}): ${errText}`,
      );
    }

    const data = await res.json();

    // OpenAI‑style response: data.choices[0].message.content
    const text =
      data?.choices?.[0]?.message?.content || data?.text || "";

    return text;
  }

  // -----------------------------------------------------------------
  // The following methods keep the *same public API* that the rest of
  // the codebase expects (analyzeImage, generateText, generateWithSystemPrompt,
  // generateStructuredJSON, generateStructuredJSONArray, analyzeMaterials).
  // Internally they now call `callFreeAIAPI` instead of the old Gemini endpoint.
  // -----------------------------------------------------------------

  async analyzeImage(
    base64Image: string,
    mimeType: string,
    prompt: string,
    options?: {
      temperature?: number;
      maxTokens?: number;
      timeout?: number;
      fast?: boolean,
    },
  ): Promise<string> {
    const contents = [
      {
        role: "user",
        parts: [
          { inlineData: { mimeType, data: base64Image } },
          { text: prompt },
        ],
      },
    ];
    return this.callFreeAIAPI(contents, options);
  }

  async generateText(
    prompt: string,
    options?: {
      temperature?: number;
      maxTokens?: number;
      timeout?: number,
    },
  ): Promise<string> {
    const contents = [
      {
        role: "user",
        parts: [{ text: prompt }],
      },
    ];
    return this.callFreeAIAPI(contents, options);
  }

  async generateWithSystemPrompt(
    systemPrompt: string,
    userPrompt: string,
    options?: {
      temperature?: number;
      maxTokens?: number;
      timeout?: number,
    },
  ): Promise<string> {
    const contents = [
      {
        role: "user",
        parts: [{ text: `${systemPrompt}\n\n${userPrompt}` }],
      },
    ];
    return this.callFreeAIAPI(contents, options);
  }

  async generateStructuredJSON<T>(
    systemPrompt: string,
    userPrompt: string,
    options?: {
      temperature?: number;
      model?: string;
      timeout?: number;
      fast?: boolean,
    },
  ): Promise<T> {
    const contents = [
      {
        role: "user",
        parts: [
          {
            text: `${systemPrompt}\n\n${userPrompt}\n\nReturn ONLY valid JSON.`,
          },
        ],
      },
    ];
    const text = await this.callFreeAIAPI(contents, options);
    return this.extractJSON<T>(text);
  }

  async generateStructuredJSONArray<T>(
    systemPrompt: string,
    userPrompt: string,
    options?: {
      temperature?: number;
      model?: string;
      timeout?: number;
      fast?: boolean,
    },
  ): Promise<T[]> {
    const contents = [
      {
        role: "user",
        parts: [
          {
            text: `${systemPrompt}\n\n${userPrompt}\n\nReturn ONLY a valid JSON array.`,
          },
        ],
      },
    ];
    const text = await this.callFreeAIAPI(contents, options);
    const cleaned = text
      .replace(/```json\s*/gi, "")
      .replace(/```\s*/g, "")
      .trim();
    const jsonMatch = cleaned.match(/\{[\s\S]*\}/) || cleaned.match(/\[[\s\S]*\]/);
    if (!jsonMatch) throw new Error("No JSON found in response text");
    return JSON.parse(jsonMatch[0]) as T[];
  }

  extractJSON<T>(text: string): T {
    const cleaned = text
      .replace(/```json\s*/gi, "")
      .replace(/```\s*/g, "")
      .trim();
    const jsonMatch = cleaned.match(/\{[\s\S]*\}/) || cleaned.match(/\[[\s\S]*\]/);
    if (!jsonMatch) throw new Error("No JSON found in response text");
    return JSON.parse(jsonMatch[0]) as T;
  }

  /* -----------------------------------------------------------------
   *  analyseMaterials – this is the function that was giving the
   *  “Plan parsing error” you saw in the console.  It now talks to
   *  Free‑AI instead of Gemini.
   * ----------------------------------------------------------------- */
  async analyzeMaterials(quoteData: any): Promise<GeminiMaterialResponse> {
    if (!this.isAvailable()) {
      throw new Error(
        "FreeAI API key not set. Add VITE_GEMINI_API_KEY=fai_DMM7nZJiemnN8WZmoRTSBxKEab9QUZ3M to your .env file.",
      );
    }

    const prompt = this.createAnalysisPrompt(quoteData);

    const systemPrompt = `You are a deterministic construction materials schedule generator.
Return ONLY valid JSON matching the expected schema. No markdown. No explanation.
- type field must be: "item", "subheader", or "note"
- For subheaders and notes, all numeric fields must be null
- For items with type="item": verify total_cost === quantity * unit_rate
- sum of all total_costs must equal sub_total`;

    return await this.generateStructuredJSON<GeminiMaterialResponse>(
      systemPrompt,
      prompt,
      { temperature: 0.05 },
    );
  }

  private createAnalysisPrompt(quoteData: any): string {
    return `
SYSTEM ROLE
You are a deterministic construction materials schedule generator.
Your output is a hierarchical 8-column material schedule table.
You do not explain.
You do not speculate.
You do not improvise.

Your output is machine-validated.

══════════════════════════════════════════
MATERIAL SCHEDULE STRUCTURE
═════════════════════════════════════════

Create a professional 8-column material schedule table:

COLUMNS:
1. Item No (sequential numbering)
2. Description (detailed material description)
3. Specification (material spec, grade, size, etc.)
4. Unit (of measurement: m, m2, m3, kg, no., etc.)
5. Quantity (numerical amount)
6. Unit Rate (cost per unit)
7. Total Cost (quantity × unit_rate)
8. Remarks (notes, calculated flag)

ORGANIZATION:
- Group related materials into logical sections
- Create section headers for major categories
- Include subheaders for material groupings
- Include any project notes
- Do not include combined items eg concrete, then also include its components, only include the components in the schedule
- Do not include concrete, motar, plaster, or any other combined items, always prefere the breakdown of materials

═════════════════════════════════════════
DATA PROCESSING RULES
══════════════════════════════════════════

PHASE 1 — EXTRACTION
- Extract ALL materials from provided quote data
- Do NOT fabricate materials
- Do NOT include labour, subcontractors, preliminaries, services
- Use EXACT descriptions, units, quantities, and rates from data
- Use gross values when available, otherwise net values

PHASE 2 — DEDUPLICATION
- If two materials have EXACT same description → MERGE
- Sum quantities mathematically
- Keep rate unchanged
- Verify: amount = quantity × rate (NO rounding)

PHASE 3 — ORGANIZATION
- Group materials by construction element:
  * Foundation works
  * Structural concrete
  * Masonry/Walls
  * Roofing
  * Finishes & Coatings
  * Plumbing
  * Electrical
  * Other
- Create clear section hierarchy
- Add professional section headers

PHASE 4 — COST RECONCILIATION (ZERO TOLERANCE)
1. For EVERY item:
   total_cost === quantity × unit_rate (NO rounding)

2. sum(all total_costs) MUST equal summary.sub_total
   TO THE LAST DECIMAL PLACE

3. Calculate contingency if applicable:
   contingency_amount = sub_total × contingency_percentage

4. grand_total = sub_total + contingency_amount

═════════════════════════════════════════
STRICT OUTPUT SCHEMA (NON-NEGOTIABLE)
══════════════════════════════════════════

Return ONLY valid JSON matching this structure EXACTLY.

NO extra fields. NO missing fields. NO markdown. NO comments.
The first character MUST be '{' and last character MUST be '}'

{
  "project": {
    "title": "string",
    "document_type": "string",
    "prepared_by": "string | null",
    "currency": "string"
  },

  "sections": [
    {
      "section_id": "string | number",
      "name": "string",
      "items": [
        {
          "item_id": "string | number",
          "type": "item | subheader | note",
          "description": "string",
          "quantity": "number | null",
          "unit": "string | null",
          "specification": "string | null",
          "unit_rate": "number | null",
          "total_cost": "number | null",
          "calculated": "boolean"
        }
      ]
    }
  ],

  "summary": {
    "sub_total": "number",
    "contingency_percentage": "number | null",
    "contingency_amount": "number | null",
    "grand_total": "number"
  }
}


NOTE: 
- type field must be: "item" (material), "subheader" (section header), or "note" (remarks)
- For subheaders and notes, quantity, unit, specification, unit_rate, total_cost must be null
- For items, all cost fields must have values
- calculated flag indicates if total_cost is computed (not manual entry)

══════════════════════════════════════════
FINAL VALIDATION (MANDATORY)
══════════════════════════════════════════

Before returning, verify:
- ALL items have correct type ∈ {item, subheader, note}
- For type "item": all quantity, unit, unit_rate, total_cost are non‑null numbers
- For type "subheader" or "note": all are null
- EVERY item with type="item": total_cost === quantity × unit_rate
- sum(items where type="item".total_cost) === summary.sub_total
- contingency_amount === sub_total × (contingency_percentage / 100)
- grand_total === sub_total + contingency_amount
- NO duplicate descriptions (exact match)
- ALL sections have valid section_id and items array

If ANY check fails → recompute until ALL pass.

══════════════════════════════════════════
PROJECT DATA (AUTHORITATIVE SOURCE)
══════════════════════════════════════════

${JSON.stringify(quoteData, null, 2)}

`;
  }
}

export const geminiService = new FreeAIService(); // keep the import name unchanged