import { DynamicAgent } from "@/lib/agents";
import { cn } from "@/lib/utils";

interface TypingIndicatorProps {
  agent: DynamicAgent | null;
  label: string | null;
}

export function TypingIndicator({ agent, label }: TypingIndicatorProps) {
  if (!label) return null;

  if (!agent) {
    return (
      <div className="flex justify-center animate-fade-in-up">
        <div className="px-4 py-1.5 rounded-full text-xs text-muted-foreground font-mono flex items-center gap-2 border border-border/20 bg-muted/20">
          <span>{label === "system" ? "Processing" : label}</span>

         
          <span className="flex gap-1 ml-1">
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                className="w-1.5 h-1.5 rounded-full bg-muted-foreground/70 animate-bounce"
                style={{ animationDelay: `${i * 0.2}s` }}
              />
            ))}
          </span>
        </div>
      </div>
    );
  }

  const Icon = agent.icon;

  return (
    <div className="flex gap-2 sm:gap-3 animate-fade-in-up">


      <div
        className={cn(
          "w-7 h-7 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center shrink-0 border transition-all duration-300",
          agent.bgClass,
          agent.borderClass
        )}
      >
        <Icon size={14} className={cn(agent.colorClass, "sm:w-4 sm:h-4 opacity-90")} />
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        <span className={cn("text-xs font-semibold", agent.colorClass)}>
          {agent.name}
        </span>

        <span className="text-xs text-muted-foreground">
          {agent.thinkingLabel}
        </span>

      
        <span className="flex gap-1 ml-1">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className={cn(
                "w-1.5 h-1.5 rounded-full opacity-80",
                agent.colorClass.replace("text-", "bg-")
              )}
              style={{
                animation: `typing-dot 1.2s ease-in-out ${i * 0.2}s infinite`
              }}
            />
          ))}
        </span>
      </div>
    </div>
  );
}