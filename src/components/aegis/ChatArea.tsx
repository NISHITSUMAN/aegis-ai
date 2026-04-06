import { useRef, useEffect } from "react";
import { Message, DynamicAgent } from "@/lib/agents";
import { MessageBubble } from "./MessageBubble";
import { TypingIndicator } from "./TypingIndicator";
import { ThinkingLog } from "./ThinkingLog";
import { MiniInsights } from "./MiniInsights";
import { InputArea } from "./InputArea";
import { Shield } from "lucide-react";

interface ChatAreaProps {
  messages: Message[];
  currentAgent: DynamicAgent | null;
  currentAgentLabel: string | null;
  isProcessing: boolean;
  onSend: (text: string) => void;
  fastMode: boolean;
  onToggleFastMode: () => void;
  insights: { agents: number; iterations: number; confidence: number } | null;
  activeAgents: DynamicAgent[];
}

export function ChatArea({
  messages,
  currentAgent,
  currentAgentLabel,
  isProcessing,
  onSend,
  fastMode,
  onToggleFastMode,
  insights,
  activeAgents
}: ChatAreaProps) {
  const bottomRef = useRef<HTMLDivElement>(null);


  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, currentAgent]);

  const isEmpty = messages.length === 0 && !isProcessing;

  return (
    <div className="flex-1 flex flex-col min-w-0">

     
      <div className="h-12 sm:h-14 flex items-center justify-between px-3 sm:px-6 border-b border-border/30">
        <div className="flex items-center gap-2">
          <Shield size={18} className="text-primary" />
          <span className="text-sm font-semibold text-foreground">Aegis AI</span>
          <span className="text-xs text-muted-foreground hidden sm:inline">
            Multi-Agent Swarm Intelligence
          </span>
        </div>

        {isProcessing && (
          <div className="flex items-center gap-2 text-xs text-primary">
            <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
            <span className="hidden sm:inline">Agents active</span>
          </div>
        )}
      </div>

    
      {activeAgents.length > 0 && isProcessing && (
        <div className="flex items-center gap-2 px-3 sm:px-6 py-2 border-b border-border/20 overflow-x-auto">
          <span className="text-[10px] text-muted-foreground shrink-0">AGENTS:</span>

          {activeAgents.map((a, index) => {
            const Icon = a.icon;
            const isActive = currentAgent?.id === a.id;

            return (
              <div
                key={`${a.id}-${index}`}
                className={`flex items-center gap-1 px-2 py-1 rounded-full text-[10px] border transition-all duration-300 shrink-0
                ${
                  isActive
                    ? "border-primary/40 bg-primary/10 text-primary shadow-sm"
                    : "border-border/20 text-muted-foreground/50"
                }`}
              >
                
                <Icon size={10} className="opacity-80" />
                <span className="hidden sm:inline">{a.name}</span>
              </div>
            );
          })}
        </div>
      )}

     
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-3xl mx-auto px-3 sm:px-4 py-4 sm:py-6 space-y-4">

          {isEmpty && (
            <div className="flex flex-col items-center justify-center h-[60vh] text-center px-4">
              <div className="w-16 h-16 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center mb-4">
                <Shield size={28} className="text-primary" />
              </div>

              <h2 className="text-lg font-semibold text-foreground mb-2">
                Aegis AI
              </h2>

              <p className="text-sm text-muted-foreground max-w-md mb-1">
                Dynamic Multi-Agent Intelligence System
              </p>

              <p className="text-xs text-muted-foreground/60 max-w-sm">
                Agents are dynamically created based on your query and collaborate in real-time.
              </p>
            </div>
          )}

          
          {messages.map((msg) => (
            <MessageBubble
              key={msg.id}
              message={msg}
              isActive={msg.agent?.id === currentAgent?.id}
            />
          ))}

          
          {isProcessing && (
            <TypingIndicator agent={currentAgent} label={currentAgentLabel} />
          )}

          
          {!isProcessing && insights && (
            <div className="space-y-3 pt-2 animate-fade-in">
              <ThinkingLog messages={messages} agents={activeAgents} />
              <MiniInsights
                agents={insights.agents}
                iterations={insights.iterations}
                confidence={insights.confidence}
              />
            </div>
          )}

          <div ref={bottomRef} />
        </div>
      </div>

    
      <InputArea
        onSend={onSend}
        disabled={isProcessing}
        fastMode={fastMode}
        onToggleFastMode={onToggleFastMode}
      />
    </div>
  );
}