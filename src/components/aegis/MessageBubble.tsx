import { type Message as MsgType, type DynamicAgent } from "@/lib/agents";
import { cn } from "@/lib/utils";
import ReactMarkdown from "react-markdown";
import { Brain } from "lucide-react";
import { memo } from "react";

interface MessageBubbleProps {
  message: MsgType;
  isActive?: boolean;
}


const AgentIcon = memo(({ agent }: { agent: DynamicAgent }) => {
  const Icon = agent.icon;
  return <Icon size={14} className={cn(agent.colorClass, "sm:w-4 sm:h-4 opacity-90")} />;
});

export function MessageBubble({ message, isActive }: MessageBubbleProps) {

 
  if (message.role === "system") {
    return (
      <div className="flex justify-center animate-fade-in-up">
        <div className="px-4 py-1.5 rounded-full text-xs text-muted-foreground font-mono bg-muted/20 border border-border/20">
          {message.content}
        </div>
      </div>
    );
  }


  if (message.role === "user") {
    return (
      <div className="flex justify-end animate-fade-in-up">
        <div className="max-w-[85%] sm:max-w-[70%] px-4 py-3 rounded-2xl rounded-br-md bg-primary text-primary-foreground text-sm">
          {message.content}
        </div>
      </div>
    );
  }

 
  if (message.role === "planner-summary") {
    return (
      <div className="animate-fade-in-up max-w-[90%] sm:max-w-[85%]">
        <div className="flex gap-3">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-1 border border-accent/30 bg-accent/10">
            <Brain size={16} className="text-accent" />
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1.5">
              <span className="text-xs font-semibold text-accent">Agent Planner</span>
              <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-accent/10 text-accent border border-accent/20">
                orchestrator
              </span>
            </div>

            <div className="px-4 py-3 rounded-2xl rounded-tl-md border border-accent/20 text-sm prose prose-invert prose-sm max-w-none bg-card/30">
              <ReactMarkdown>{message.content}</ReactMarkdown>
            </div>
          </div>
        </div>
      </div>
    );
  }


  const agent = message.agent;
  if (!agent) return null;

  const isDecision = message.isDecision;

  return (
    <div
      className={cn(
        "flex flex-col gap-1.5 animate-fade-in-up transition-all duration-300",
        isDecision ? "max-w-[95%] sm:max-w-[90%]" : "max-w-[90%] sm:max-w-[85%]",
        !isActive && isActive !== undefined && "opacity-50"
      )}
    >
      
      {message.crossTalk && (
        <div className="flex items-center gap-1.5 ml-10 sm:ml-11">
          <span className="text-xs font-mono text-muted-foreground/70 italic">
            {message.crossTalk}
          </span>
        </div>
      )}

      <div className="flex gap-2 sm:gap-3">

        
        <div
          className={cn(
            "w-7 h-7 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center shrink-0 mt-1 border transition-all duration-300",
            agent.bgClass,
            agent.borderClass,
            isActive && "scale-105 border-primary/40 bg-primary/10"
          )}
        >
          <AgentIcon agent={agent} />
        </div>

        
        <div className="flex-1 min-w-0">

          
          <div className="flex items-center gap-2 mb-1">
            <span className={cn("text-xs font-semibold", agent.colorClass)}>
              {agent.name}
            </span>
          </div>

         
          <div
            className={cn(
              "px-3 sm:px-4 py-2.5 sm:py-3 rounded-2xl rounded-tl-md border text-sm prose prose-invert prose-sm max-w-none transition-all duration-300",
              isDecision
                ? "bg-card/60 border-primary/30 shadow-[0_0_25px_hsl(var(--primary)/0.15)]"
                : "bg-card/30 border-border/20"
            )}
          >
            <ReactMarkdown>{message.content}</ReactMarkdown>
          </div>
        </div>
      </div>
    </div>
  );
}