import { useState, KeyboardEvent } from "react";
import { Send, Zap } from "lucide-react";
import { cn } from "@/lib/utils";

interface InputAreaProps {
  onSend: (text: string) => void;
  disabled: boolean;
  fastMode: boolean;
  onToggleFastMode: () => void;
}

export function InputArea({ onSend, disabled, fastMode, onToggleFastMode }: InputAreaProps) {
  const [text, setText] = useState("");

  const handleSend = () => {
    const t = text.trim();
    if (!t || disabled) return;
    onSend(t);
    setText("");
  };

  const handleKey = (e: KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="border-t border-border/50 bg-background/80 backdrop-blur-xl p-4">
     
      

      <div className="flex items-end gap-2">
        <div className="flex-1 relative">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={handleKey}
            disabled={disabled}
            placeholder="Message Aegis AI…"
            rows={1}
            className="w-full resize-none rounded-xl border border-border/50 bg-secondary/30 px-4 py-3 pr-12 text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-1 focus:ring-primary/40 transition-all disabled:opacity-50"
          />
        </div>

       
        <button
          onClick={onToggleFastMode}
          className={cn(
            "p-2.5 rounded-xl border transition-all duration-200",
            fastMode
              ? "border-primary/50 bg-primary/10 text-primary"
              : "border-border/50 text-muted-foreground hover:text-foreground"
          )}
          title="Fast Mode"
        >
          <Zap size={18} />
        </button>

       
        <button
          onClick={handleSend}
          disabled={disabled || !text.trim()}
          className="p-2.5 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 transition-all duration-200 disabled:opacity-30 disabled:cursor-not-allowed"
        >
          <Send size={18} />
        </button>
      </div>
    </div>
  );
}
