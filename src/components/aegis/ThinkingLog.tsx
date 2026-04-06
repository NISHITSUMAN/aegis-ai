import { useState } from "react";
import { ChevronDown, ChevronUp, Terminal } from "lucide-react";
import { Message, DynamicAgent } from "@/lib/agents";
import { cn } from "@/lib/utils";

interface ThinkingLogProps {
  messages: Message[];
  agents: DynamicAgent[];
}

export function ThinkingLog({ messages, agents }: ThinkingLogProps) {
  const [open, setOpen] = useState(false);
  const agentMsgs = messages.filter((m) => m.role === "agent" || m.role === "planner-summary");
  if (agentMsgs.length === 0) return null;

  return (
    <div className="max-w-[90%] sm:max-w-[85%] animate-fade-in-up">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 text-xs text-muted-foreground hover:text-foreground transition-colors px-2 py-1"
      >
        <Terminal size={12} />
        <span>View reasoning</span>
        {open ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
      </button>

      {open && (
        <div className="mt-2 p-3 rounded-lg bg-muted/30 border border-border/30 font-mono text-xs space-y-1.5">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-accent">[Planner]</span>
            <span className="text-muted-foreground">Created {agents.length} agents</span>
            <span className="text-agent-optimizer ml-auto">✓</span>
          </div>
          {agents.map((agent) => {
            const Icon = agent.icon;
            return (
              <div key={agent.id} className="flex items-center gap-2">
                <span className={cn("font-semibold", agent.colorClass)}>[{agent.name}]</span>
                <span className="text-muted-foreground">{agent.thinkingLabel.replace("…", "")}</span>
                <span className="text-agent-optimizer ml-auto">✓</span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
