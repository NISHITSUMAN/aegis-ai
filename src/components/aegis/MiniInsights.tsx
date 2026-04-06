import { Bot, RotateCw, BarChart3 } from "lucide-react";

interface MiniInsightsProps {
  agents: number;
  iterations: number;
  confidence: number;
}

export function MiniInsights({ agents, iterations, confidence }: MiniInsightsProps) {
  return (
    <div className="flex items-center gap-4 px-3 py-2 rounded-lg glass text-xs text-muted-foreground animate-fade-in-up max-w-fit">
      <div className="flex items-center gap-1.5">
        <Bot size={12} />
        <span>Agents: <span className="text-foreground font-medium">{agents}</span></span>
      </div>
      <div className="flex items-center gap-1.5">
        <RotateCw size={12} />
        <span>Iterations: <span className="text-foreground font-medium">{iterations}</span></span>
      </div>
      <div className="flex items-center gap-1.5">
        <BarChart3 size={12} />
        <span>Confidence: <span className="text-foreground font-medium">{confidence}%</span></span>
      </div>
    </div>
  );
}
