// utils/preliminariesAIService.ts
import { geminiService } from "@/services/geminiService";

export interface PrelimSection {
  title: string;
  items: PrelimItem[];
}

export interface PrelimItem {
  itemNo: string;
  description: string;
  amount: number;
  isHeader?: boolean;
  source: "ai" | "user";
}

const prelimSystemPrompt = `You are a construction preliminaries estimator for Kenyan construction projects. Generate ONLY preliminary cost items.

GUIDELINES:
- Use professional construction terminology
- Follow Kenyan construction standards
- Base preliminaries ONLY on the data provided
- Include: transport costs, general equipment, services, site establishment
- Skip trade-specific equipment (e.g., "Mixer for concrete works")
- Exclude: labor costs, overheads, contingency, profit margins
- Return ONLY valid JSON with sections and items
- Each item needs: itemNo, description, amount, source: "ai"`;

const buildPrelimPrompt = (quoteData: any): string => {
  return `Generate preliminary cost sections based on this project data:

PROJECT DATA:
${JSON.stringify(quoteData, null, 2)}

Return JSON format:
{
  "sections": [
    {
      "title": "Section Name",
      "items": [
        {
          "itemNo": "P1",
          "description": "Item description",
          "amount": 50000,
          "source": "ai"
        }
      ]
    }
  ]
}`;
};

export const generatePreliminariesWithAI = async (
  quoteData: any,
): Promise<PrelimSection[]> => {
  if (geminiService.isAvailable()) {
    try {
      const result = await geminiService.generateStructuredJSON<{ sections: PrelimSection[] }>(
        prelimSystemPrompt,
        buildPrelimPrompt(quoteData),
        { temperature: 0.1, fast: true },
      );
      if (result?.sections?.length) return result.sections;
    } catch (error) {
      console.warn("AI preliminaries failed:", error);
    }
  }

  return [];
};
