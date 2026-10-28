import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Bot, X, Send, SkipForward, ChevronDown, ChevronUp, Sparkles, Loader, CheckCircle2, MessageSquare, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { useAIAgentQuote, ChatMessage, AgentStatus } from "@/hooks/useAIAgentQuote";

const statusConfig: Record<AgentStatus, { label: string; icon: React.ReactNode; color: string }> = {
  idle: { label: "Idle", icon: <MessageSquare className="w-3 h-3" />, color: "text-gray-400" },
  thinking: { label: "Thinking...", icon: <Sparkles className="w-3 h-3 animate-pulse" />, color: "text-blue-500" },
  asking: { label: "Waiting for you", icon: <MessageSquare className="w-3 h-3" />, color: "text-green-500" },
  waiting: { label: "Processing...", icon: <Loader className="w-3 h-3 animate-spin" />, color: "text-yellow-500" },
  working: { label: "Working...", icon: <Zap className="w-3 h-3 animate-pulse" />, color: "text-purple-500" },
  complete: { label: "All done!", icon: <CheckCircle2 className="w-3 h-3" />, color: "text-green-500" },
  error: { label: "Something went wrong", icon: <X className="w-3 h-3" />, color: "text-red-500" },
};

const typingDots = [
  { transform: "translateY(0px)" },
  { transform: "translateY(-4px)" },
  { transform: "translateY(0px)" },
];

export function AIAgentAssistant() {
  const agent = useAIAgentQuote();
  const [inputValue, setInputValue] = useState("");
  const [isExpanded, setIsExpanded] = useState(true);
  const [isMinimized, setIsMinimized] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [agent.messages, agent.status]);

  useEffect(() => {
    if (agent.status === "asking" && inputRef.current) {
      inputRef.current.focus();
    }
  }, [agent.status]);

  const handleSend = () => {
    const value = inputValue.trim();
    if (!value) return;
    setInputValue("");
    agent.handleUserAnswer(value);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") handleSend();
  };

  if (!agent.isActive) {
    return (
      <div className="fixed bottom-6 right-6 z-50">
        <motion.button
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={agent.startAgent}
          className="relative group"
        >
          <div className="w-14 h-14 rounded-full bg-gradient-to-br from-blue-600 to-purple-700 shadow-lg flex items-center justify-center hover:shadow-xl transition-shadow cursor-pointer">
            <Bot className="w-7 h-7 text-white" />
          </div>
          <span className="absolute -top-2 -right-2 w-5 h-5 bg-green-500 rounded-full border-2 border-white flex items-center justify-center">
            <span className="w-2 h-2 bg-white rounded-full animate-ping absolute" />
            <span className="w-2 h-2 bg-white rounded-full" />
          </span>
          <div className="absolute right-16 top-1/2 -translate-y-1/2 bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900 text-sm px-3 py-1.5 rounded-lg whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity shadow-md">
            AI Assistant
          </div>
        </motion.button>
      </div>
    );
  }

  return (
    <div className="fixed bottom-6 right-6 z-50 w-96">
      <AnimatePresence>
        {isMinimized ? (
          <motion.button
            key="minimized"
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
            onClick={() => setIsMinimized(false)}
            className="ml-auto flex items-center gap-2 bg-white dark:bg-gray-900 rounded-full px-4 py-2 shadow-lg border border-border hover:shadow-xl transition-shadow"
          >
            <Bot className="w-5 h-5 text-blue-600" />
            <span className="text-sm font-medium">{agent.progress.percentComplete}%</span>
            <ChevronUp className="w-4 h-4" />
          </motion.button>
        ) : (
          <motion.div
            key="expanded"
            initial={{ y: 20, opacity: 0, scale: 0.95 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 20, opacity: 0, scale: 0.95 }}
            className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl border border-border overflow-hidden"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-blue-600 to-purple-700 px-4 py-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
                  <Bot className="w-5 h-5 text-white" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-white font-semibold text-sm">AI Assistant</span>
                    <Badge variant="secondary" className={`text-[10px] px-1.5 py-0 h-4 ${statusConfig[agent.status].color} bg-white/20 text-white border-0`}>
                      {statusConfig[agent.status].icon}
                      <span className="ml-1">{statusConfig[agent.status].label}</span>
                    </Badge>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-full bg-white/20 rounded-full h-1.5 mt-0.5">
                      <div
                        className="bg-white h-1.5 rounded-full transition-all duration-500"
                        style={{ width: `${agent.progress.percentComplete}%` }}
                      />
                    </div>
                    <span className="text-[10px] text-white/80">{agent.progress.percentComplete}%</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setIsMinimized(true)}
                  className="p-1.5 hover:bg-white/20 rounded-lg transition-colors"
                >
                  <ChevronDown className="w-4 h-4 text-white" />
                </button>
                <button
                  onClick={agent.stopAgent}
                  className="p-1.5 hover:bg-white/20 rounded-lg transition-colors"
                >
                  <X className="w-4 h-4 text-white" />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div className="h-80 overflow-y-auto p-4 space-y-3" style={{ scrollBehavior: "smooth" }}>
              {agent.messages.map((msg, i) => (
                <MessageBubble key={i} message={msg} />
              ))}

              {agent.status === "thinking" && (
                <div className="flex items-start gap-2">
                  <div className="w-7 h-7 rounded-full bg-blue-100 dark:bg-blue-900/50 flex items-center justify-center flex-shrink-0">
                    <Bot className="w-4 h-4 text-blue-600" />
                  </div>
                  <div className="bg-blue-50 dark:bg-blue-900/20 rounded-2xl rounded-tl-sm px-4 py-3">
                    <div className="flex gap-1">
                      {typingDots.map((style, i) => (
                        <motion.div
                          key={i}
                          className="w-2 h-2 bg-blue-400 rounded-full"
                          animate={style}
                          transition={{ repeat: Infinity, duration: 0.6, delay: i * 0.15 }}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {agent.status === "working" && (
                <div className="flex items-center justify-center py-2">
                  <div className="flex items-center gap-2 text-sm text-purple-600 dark:text-purple-400">
                    <Loader className="w-4 h-4 animate-spin" />
                    <span>Processing your answer...</span>
                  </div>
                </div>
              )}

              {agent.status === "complete" && (
                <div className="flex items-center justify-center py-3">
                  <div className="flex items-center gap-2 text-sm text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/20 px-4 py-2 rounded-full">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>All information collected! Review and calculate your quote.</span>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Input area */}
            <div className="border-t border-border p-3">
              {agent.currentQuestion && agent.currentQuestion.options ? (
                <div className="space-y-2">
                  <div className="flex flex-wrap gap-1.5">
                    {agent.currentQuestion.options.map((opt) => (
                      <motion.button
                        key={opt}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => agent.handleUserAnswer(opt)}
                        className="px-3 py-1.5 text-xs font-medium rounded-full border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300 hover:bg-blue-50 dark:hover:bg-blue-900/30 transition-colors"
                      >
                        {opt.replace(/_/g, " ")}
                      </motion.button>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <Input
                      ref={inputRef}
                      value={inputValue}
                      onChange={(e) => setInputValue(e.target.value)}
                      onKeyDown={handleKeyDown}
                      placeholder={agent.currentQuestion.hint || "Type your answer..."}
                      className="flex-1 text-sm rounded-xl"
                    />
                    <Button
                      onClick={handleSend}
                      size="icon"
                      variant="ghost"
                      className="rounded-xl"
                    >
                      <Send className="w-4 h-4" />
                    </Button>
                    <Button
                      onClick={agent.skipQuestion}
                      size="icon"
                      variant="ghost"
                      className="rounded-xl text-gray-400"
                      title="Skip this question"
                    >
                      <SkipForward className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ) : agent.status === "complete" ? (
                <div className="flex justify-center">
                  <Button
                    onClick={agent.stopAgent}
                    variant="outline"
                    size="sm"
                    className="rounded-full text-xs"
                  >
                    Close Assistant
                  </Button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <Input
                    ref={inputRef}
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Type your answer..."
                    className="flex-1 text-sm rounded-xl"
                    disabled={agent.status === "thinking" || agent.status === "working"}
                  />
                  <Button
                    onClick={handleSend}
                    size="icon"
                    className="rounded-xl"
                    disabled={agent.status === "thinking" || agent.status === "working"}
                  >
                    <Send className="w-4 h-4" />
                  </Button>
                </div>
              )}
            </div>

            {/* Quick actions footer */}
            <div className="px-3 pb-2 flex items-center justify-between">
              <span className="text-[10px] text-gray-400">
                {agent.questionQueue.length} questions remaining
              </span>
              <span className="text-[10px] text-gray-400">
                Step {agent.progress.currentStep} of {agent.progress.totalSteps}
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function MessageBubble({ message }: { message: ChatMessage }) {
  if (message.role === "system") return null;

  const isAgent = message.role === "agent";

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex items-start gap-2 ${isAgent ? "" : "flex-row-reverse"}`}
    >
      <div
        className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 ${
          isAgent
            ? "bg-blue-100 dark:bg-blue-900/50"
            : "bg-green-100 dark:bg-green-900/50"
        }`}
      >
        {isAgent ? (
          <Bot className="w-4 h-4 text-blue-600" />
        ) : (
          <MessageSquare className="w-4 h-4 text-green-600" />
        )}
      </div>
      <div
        className={`max-w-[85%] px-4 py-2.5 text-sm leading-relaxed ${
          isAgent
            ? "bg-blue-50 dark:bg-blue-900/20 rounded-2xl rounded-tl-sm text-foreground"
            : "bg-green-50 dark:bg-green-900/20 rounded-2xl rounded-tr-sm text-foreground"
        }`}
      >
        {message.content}
      </div>
    </motion.div>
  );
}

export default AIAgentAssistant;
