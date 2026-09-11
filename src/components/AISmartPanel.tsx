import React, { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles,
  Zap,
  Loader,
  CheckCircle2,
  X,
  ChevronRight,
  ChevronLeft,
  Bot,
  Lightbulb,
  Wand2,
  RefreshCw,
  BrainCircuit,
  BarChart3,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { geminiService } from "@/services/geminiService";

interface Suggestion {
  id: string;
  label: string;
  description: string;
  action: () => void;
}

interface AISmartPanelProps {
  currentStep: number;
  stepName: string;
  projectData?: any;
  suggestions?: Suggestion[];
  onAutoFill?: (step: number) => Promise<void>;
  autoFillLoading?: boolean;
  onAskAI?: (question: string) => void;
}

const stepIcons: Record<number, React.ReactNode> = {
  1: <Lightbulb className="w-4 h-4" />,
  2: <BrainCircuit className="w-4 h-4" />,
  3: <Wand2 className="w-4 h-4" />,
  4: <BarChart3 className="w-4 h-4" />,
  5: <BarChart3 className="w-4 h-4" />,
  6: <Sparkles className="w-4 h-4" />,
  7: <Zap className="w-4 h-4" />,
  8: <BrainCircuit className="w-4 h-4" />,
  9: <Wand2 className="w-4 h-4" />,
  10: <CheckCircle2 className="w-4 h-4" />,
};

const stepAutoFillPrompts: Record<number, string> = {
  1: "Suggest project details based on a typical residential construction project in Nairobi. Fill in sensible defaults for project type, contract type, and region.",
  2: "Suggest QS settings with standard Kenyan construction percentages: labor rate 30%, overhead 12%, profit margin 20%, contingency 10%.",
  3: "Generate preliminary cost items for this project: site establishment, transport, insurance, and general equipment.",
  4: "Analyze substructure requirements based on project type and suggest earthworks, concrete, foundation walling, and rebar quantities.",
  5: "Suggest superstructure requirements: masonry, doors/windows, plumbing, electrical, and roofing based on project size.",
  6: "Recommend finishes based on project type: flooring, walling, ceiling, and other finishes with standard Kenyan specifications.",
  7: "Suggest equipment, services, and subcontractors needed for this construction project.",
  8: "Generate comprehensive preliminaries and legal sections with proper itemization.",
  9: "Generate a complete Bill of Quantities with all measured items, rates, and amounts.",
  10: "Review the quote for completeness and suggest any missing items or adjustments.",
};

export function AISmartPanel({
  currentStep,
  stepName,
  projectData,
  suggestions = [],
  onAutoFill,
  autoFillLoading = false,
  onAskAI,
}: AISmartPanelProps) {
  const [isOpen, setIsOpen] = useState(true);
  const [aiAvailable, setAiAvailable] = useState(geminiService.isAvailable());
  const [aiMessage, setAiMessage] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(true);

  const handleAIAnalysis = useCallback(async () => {
    if (!aiAvailable || !projectData) return;
    setAiLoading(true);
    setAiMessage(null);
    try {
      const prompt = `You are an AI construction assistant. Given this project data for step "${stepName}" (step ${currentStep}), provide 2-3 brief suggestions or observations in plain English. Keep it concise.

Project context:
${JSON.stringify(projectData, null, 2).substring(0, 1500)}

Respond with a short paragraph of actionable advice for this step.`;
      const result = await geminiService.generateWithSystemPrompt(
        "You are a Kenyan construction quantity surveyor AI assistant. Be concise and practical.",
        prompt,
        { temperature: 0.3, maxTokens: 300 },
      );
      setAiMessage(result);
    } catch {
      setAiMessage("AI analysis unavailable for this step. Ensure your Gemini API key is configured.");
    } finally {
      setAiLoading(false);
    }
  }, [aiAvailable, projectData, currentStep, stepName]);

  return (
    <AnimatePresence>
      {isOpen ? (
        <motion.div
          initial={{ width: 0, opacity: 0 }}
          animate={{ width: 320, opacity: 1 }}
          exit={{ width: 0, opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="relative flex-shrink-0"
        >
          <Card className="h-full border-l border-border bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 overflow-hidden">
            <div className="flex items-center justify-between p-3 border-b border-border">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                  <Bot className="w-4 h-4 text-white" />
                </div>
                <span className="text-sm font-semibold">AI Assistant</span>
                {aiAvailable && (
                  <Badge variant="outline" className="text-[10px] px-1.5 py-0 h-5 border-green-300 text-green-600 dark:border-green-700 dark:text-green-400">
                    <Zap className="w-3 h-3 mr-0.5" />Gemini
                  </Badge>
                )}
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                onClick={() => setIsOpen(false)}
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>

            <ScrollArea className="h-[calc(100%-45px)]">
              <div className="p-3 space-y-3">
                {/* Step context */}
                <div className="bg-muted/40 rounded-lg p-3">
                  <p className="text-xs text-muted-foreground mb-1">Current Step</p>
                  <div className="flex items-center gap-2">
                    <span className="text-primary">{stepIcons[currentStep] || <Sparkles className="w-4 h-4" />}</span>
                    <p className="text-sm font-medium">{stepName}</p>
                  </div>
                </div>

                {/* Auto-fill button */}
                {onAutoFill && (
                  <div className="space-y-2">
                    <Button
                      onClick={() => onAutoFill(currentStep)}
                      disabled={autoFillLoading}
                      className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white shadow-md text-xs h-9"
                      size="sm"
                    >
                      {autoFillLoading ? (
                        <><Loader className="w-3.5 h-3.5 mr-2 animate-spin" /> AI Auto-Filling...</>
                      ) : (
                        <><Wand2 className="w-3.5 h-3.5 mr-2" /> Auto-Fill with AI</>
                      )}
                    </Button>
                  </div>
                )}

                {/* AI Analysis */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-medium text-muted-foreground">AI Insights</p>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6"
                      onClick={handleAIAnalysis}
                      disabled={aiLoading}
                    >
                      <RefreshCw className={`w-3 h-3 ${aiLoading ? "animate-spin" : ""}`} />
                    </Button>
                  </div>
                  {aiLoading ? (
                    <div className="bg-muted/30 rounded-lg p-3 flex items-center gap-2">
                      <Loader className="w-3.5 h-3.5 animate-spin text-primary" />
                      <p className="text-xs text-muted-foreground">Analyzing with Gemini...</p>
                    </div>
                  ) : aiMessage ? (
                    <div className="bg-blue-50 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900 rounded-lg p-3">
                      <p className="text-xs leading-relaxed">{aiMessage}</p>
                    </div>
                  ) : (
                    <div className="bg-muted/30 rounded-lg p-3">
                      <p className="text-xs text-muted-foreground">Click refresh to get AI-powered insights for this step using Gemini.</p>
                    </div>
                  )}
                </div>

                <Separator />

                {/* Suggestions */}
                {suggestions.length > 0 && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-medium text-muted-foreground">Quick Actions</p>
                    </div>
                    <div className="space-y-1.5">
                      {suggestions.map((s) => (
                        <button
                          key={s.id}
                          onClick={s.action}
                          className="w-full text-left p-2 rounded-lg bg-muted/30 hover:bg-muted/60 transition-colors border border-border/50"
                        >
                          <p className="text-xs font-medium">{s.label}</p>
                          <p className="text-[10px] text-muted-foreground mt-0.5">{s.description}</p>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* AI Chat input */}
                {onAskAI && (
                  <div className="space-y-2 pt-1">
                    <p className="text-xs font-medium text-muted-foreground">Ask AI</p>
                    <div className="flex gap-1.5">
                      <input
                        placeholder="Ask about this step..."
                        className="flex-1 text-xs bg-muted/40 border border-border rounded-lg px-2.5 py-1.5 outline-none focus:border-primary transition-colors"
                        onKeyDown={(e) => {
                          if (e.key === "Enter" && e.currentTarget.value.trim()) {
                            onAskAI(e.currentTarget.value);
                            e.currentTarget.value = "";
                          }
                        }}
                      />
                    </div>
                  </div>
                )}

                {/* Model status */}
                <div className="pt-2 border-t border-border mt-2">
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${aiAvailable ? "bg-green-500" : "bg-amber-500"}`} />
                    <p className="text-[10px] text-muted-foreground">
                      {aiAvailable
                        ? "Gemini API connected"
                        : "Gemini key not set"}
                    </p>
                  </div>
                  <p className="text-[10px] text-muted-foreground mt-0.5">
                    Model: gemini-2.5-flash-pro
                  </p>
                </div>
              </div>
            </ScrollArea>
          </Card>
        </motion.div>
      ) : (
        <motion.button
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          exit={{ scale: 0 }}
          onClick={() => setIsOpen(true)}
          className="flex-shrink-0 w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 shadow-lg flex items-center justify-center hover:shadow-xl transition-shadow mt-2"
        >
          <Bot className="w-4 h-4 text-white" />
        </motion.button>
      )}
    </AnimatePresence>
  );
}
