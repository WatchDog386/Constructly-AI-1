import { useState, useCallback, useRef, useEffect } from "react";
import { geminiService } from "@/services/geminiService";

export type AgentStatus = "idle" | "thinking" | "asking" | "waiting" | "working" | "complete" | "error";

export interface ChatMessage {
  role: "agent" | "user" | "system";
  content: string;
  timestamp: number;
}

export interface AIStepQuestion {
  id: string;
  stepIndex: number;
  question: string;
  field: string;
  hint?: string;
  options?: string[];
  validation?: (value: any) => boolean;
  skipIf?: (context: Record<string, any>) => boolean;
}

export interface AgentProgress {
  currentStep: number;
  totalSteps: number;
  currentQuestion: number;
  totalQuestions: number;
  percentComplete: number;
}

const QUESTION_TEMPLATES: AIStepQuestion[] = [
  {
    id: "project_name",
    stepIndex: 1,
    question: "What's the name of this project?",
    field: "title",
    hint: "e.g., 'Sunset Villa Construction'",
    validation: (v: string) => v.length > 0,
  },
  {
    id: "client_name",
    stepIndex: 1,
    question: "Who is the client for this project?",
    field: "client_name",
    hint: "Full name of the client",
    validation: (v: string) => v.length > 0,
  },
  {
    id: "client_email",
    stepIndex: 1,
    question: "What email should I send the quote to?",
    field: "client_email",
    hint: "client@example.com",
    validation: (v: string) => v.includes("@"),
  },
  {
    id: "contract_type",
    stepIndex: 1,
    question: "What type of contract is this?",
    field: "contract_type",
    hint: "Full contract includes materials & labor; labor only means client supplies materials",
    options: ["full_contract", "labor_only"],
  },
  {
    id: "project_type",
    stepIndex: 1,
    question: "What type of project is this?",
    field: "project_type",
    hint: "Residential, commercial, industrial, or institutional",
    options: ["residential", "commercial", "industrial", "institutional"],
  },
  {
    id: "region",
    stepIndex: 1,
    question: "Which region is this project located in?",
    field: "region",
    hint: "This affects material pricing and logistics costs",
    options: ["Nairobi", "Mombasa", "Kisumu", "Nakuru", "Eldoret", "Thika", "Machakos"],
  },
  {
    id: "site_distance",
    stepIndex: 1,
    question: "How far is the site from your base (in KM)?",
    field: "site_distance",
    hint: "This affects transport cost calculations",
  },
  {
    id: "labor_rate",
    stepIndex: 2,
    question: "What labor rate should I use? Enter as a percentage of material cost.",
    field: "qs_settings.labor_rate",
    hint: "Typically 25-40% of material cost",
  },
  {
    id: "overhead_rate",
    stepIndex: 2,
    question: "What overhead rate should I apply?",
    field: "qs_settings.overhead_rate",
    hint: "Typically 10-15% for site supervision and management",
  },
  {
    id: "profit_margin",
    stepIndex: 2,
    question: "What profit margin would you like?",
    field: "qs_settings.profit_margin",
    hint: "Typically 15-25% for construction projects",
  },
  {
    id: "site_clearance",
    stepIndex: 3,
    question: "Does the site need clearance? If yes, what's the area in m²?",
    field: "preliminaries.site_clearance",
    hint: "Enter 0 if not needed, otherwise the area in square meters",
  },
  {
    id: "foundation_type",
    stepIndex: 4,
    question: "What type of foundation does this project need?",
    field: "earthworks.foundation_type",
    options: ["strip_footing", "raft", "pile", "pad"],
  },
  {
    id: "floor_area",
    stepIndex: 4,
    question: "What is the total floor area in m²?",
    field: "geometry.floor_area",
    hint: "This drives concrete, steel, and finishing quantities",
    validation: (v: number) => v > 0,
  },
  {
    id: "num_floors",
    stepIndex: 5,
    question: "How many floors does the building have?",
    field: "geometry.num_floors",
    hint: "Including ground floor",
    validation: (v: number) => v > 0,
  },
  {
    id: "roof_type",
    stepIndex: 5,
    question: "What type of roof?",
    field: "roofing.roof_type",
    options: ["pitched_tiles", "pitched_sheets", "flat", "shed"],
  },
  {
    id: "wall_finish",
    stepIndex: 6,
    question: "What wall finish do you prefer?",
    field: "finishes.wall_finish",
    options: ["plaster_paint", "tiles", "stone_cladding", "exposed"],
  },
  {
    id: "floor_finish",
    stepIndex: 6,
    question: "What floor finish should I quote for?",
    field: "finishes.floor_finish",
    options: ["tiles", "granite", "vinyl", "polished_concrete", "timber"],
  },
  {
    id: "ceiling_type",
    stepIndex: 6,
    question: "What type of ceiling?",
    field: "finishes.ceiling_type",
    options: ["plasterboard", "pop", "timber", "exposed"],
  },
];

export function useAIAgentQuote() {
  const [isActive, setIsActive] = useState(false);
  const [status, setStatus] = useState<AgentStatus>("idle");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState<AIStepQuestion | null>(null);
  const [questionQueue, setQuestionQueue] = useState<AIStepQuestion[]>([]);
  const [answeredSteps, setAnsweredSteps] = useState<Set<string>>(new Set());
  const [progress, setProgress] = useState<AgentProgress>({
    currentStep: 1,
    totalSteps: 10,
    currentQuestion: 0,
    totalQuestions: QUESTION_TEMPLATES.length,
    percentComplete: 0,
  });
  const [context, setContext] = useState<Record<string, any>>({});

  const queueRef = useRef<AIStepQuestion[]>([]);
  const contextRef = useRef<Record<string, any>>({});

  const addMessage = useCallback((role: ChatMessage["role"], content: string) => {
    setMessages((prev) => [...prev, { role, content, timestamp: Date.now() }]);
  }, []);

  const updateProgress = useCallback(() => {
    setProgress((prev) => {
      const answered = answeredSteps.size;
      const total = QUESTION_TEMPLATES.length;
      return {
        ...prev,
        currentQuestion: answered,
        totalQuestions: total,
        percentComplete: Math.round((answered / total) * 100),
      };
    });
  }, [answeredSteps]);

  const startAgent = useCallback(() => {
    setIsActive(true);
    setStatus("thinking");
    setMessages([{
      role: "agent",
      content: "Hi! I'm your AI construction assistant. I'll help you build a comprehensive quote step by step. Let's start with the project details.",
      timestamp: Date.now(),
    }]);
    setQuestionQueue([...QUESTION_TEMPLATES]);
    queueRef.current = [...QUESTION_TEMPLATES];
    setAnsweredSteps(new Set());
    setContext({});

    setTimeout(() => {
      askNextQuestion();
    }, 1500);
  }, []);

  const askNextQuestion = useCallback(() => {
    const queue = queueRef.current;
    if (queue.length === 0) {
      setStatus("complete");
      setCurrentQuestion(null);
      addMessage("agent", "I've gathered all the information needed. You can now review the quote or click 'Calculate' to generate it!");
      return;
    }

    const next = queue[0];
    const ctx = contextRef.current;

    if (next.skipIf && next.skipIf(ctx)) {
      queueRef.current = queue.slice(1);
      setQuestionQueue(queueRef.current);
      askNextQuestion();
      return;
    }

    if (next.stepIndex > progress.currentStep) {
      setProgress((prev) => ({ ...prev, currentStep: next.stepIndex }));
    }

    setCurrentQuestion(next);
    setStatus("asking");
    setQuestionQueue(queue);
    addMessage("agent", next.question);
  }, [progress.currentStep, addMessage]);

  const handleUserAnswer = useCallback(async (answer: any) => {
    if (!currentQuestion) return;

    if (currentQuestion.validation && !currentQuestion.validation(answer)) {
      addMessage("agent", `Hmm, that doesn't look right. ${currentQuestion.hint || "Please try again."}`);
      return;
    }

    const newAnswered = new Set(answeredSteps);
    newAnswered.add(currentQuestion.id);
    setAnsweredSteps(newAnswered);

    const newContext = { ...contextRef.current, [currentQuestion.field]: answer };
    contextRef.current = newContext;
    setContext(newContext);

    setStatus("working");
    addMessage("user", typeof answer === "string" ? answer : JSON.stringify(answer));
    setCurrentQuestion(null);

    const queue = queueRef.current;
    queueRef.current = queue.slice(1);
    setQuestionQueue(queueRef.current);

    updateProgress();

    setTimeout(() => {
      askNextQuestion();
    }, 800);
  }, [currentQuestion, answeredSteps, addMessage, updateProgress]);

  const stopAgent = useCallback(() => {
    setIsActive(false);
    setStatus("idle");
    setMessages([]);
    setCurrentQuestion(null);
    setQuestionQueue([]);
    queueRef.current = [];
    contextRef.current = {};
  }, []);

  const skipQuestion = useCallback(() => {
    if (!currentQuestion) return;
    const newAnswered = new Set(answeredSteps);
    newAnswered.add(currentQuestion.id);
    setAnsweredSteps(newAnswered);

    addMessage("user", "(skipped)");

    const queue = queueRef.current;
    queueRef.current = queue.slice(1);
    setQuestionQueue(queueRef.current);
    setCurrentQuestion(null);

    updateProgress();

    setTimeout(() => {
      askNextQuestion();
    }, 500);
  }, [currentQuestion, answeredSteps, addMessage, updateProgress]);

  const generateSummary = useCallback(async () => {
    const ctx = contextRef.current ?? {};
    const entries = Object.entries(ctx).filter(([, v]) => v !== undefined && v !== "");

    if (entries.length === 0) return "No information collected yet.";

    const summaryLines = entries.map(([key, val]) => `- **${key.replace(/_/g, " ")}**: ${val}`);

    if (geminiService.isAvailable()) {
      try {
        const smartSummary = await geminiService.generateWithSystemPrompt(
          "You are a construction project assistant. Summarize the following project details concisely.",
          `Project context:\n${Object.entries(ctx).map(([k, v]) => `${k}: ${v}`).join("\n")}\n\nWrite a brief 2-3 sentence project summary.`,
          { temperature: 0.3 },
        );
        return `## Project Summary\n${smartSummary}\n\n### Details\n${summaryLines.join("\n")}`;
      } catch {
        return `## Project Summary\n\n${summaryLines.join("\n")}`;
      }
    }

    return `## Project Summary\n\n${summaryLines.join("\n")}`;
  }, []);

  const getAutoFillData = useCallback((): Record<string, any> => {
    return { ...contextRef.current };
  }, []);

  return {
    isActive,
    status,
    messages,
    currentQuestion,
    questionQueue,
    progress,
    context,
    startAgent,
    stopAgent,
    handleUserAnswer,
    skipQuestion,
    generateSummary,
    getAutoFillData,
    addMessage,
  };
}
