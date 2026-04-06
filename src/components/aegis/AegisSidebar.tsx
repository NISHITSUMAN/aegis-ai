import { Plus, MessageSquare, PanelLeftClose, PanelLeft } from "lucide-react";
import { ChatSession } from "@/lib/agents";
import { cn } from "@/lib/utils";

interface AegisSidebarProps {
  chats: ChatSession[];
  activeChatId: string | null;
  onSelectChat: (id: string) => void;
  onNewChat: () => void;
  collapsed: boolean;
  onToggle: () => void;
}

export function AegisSidebar({ chats, activeChatId, onSelectChat, onNewChat, collapsed, onToggle }: AegisSidebarProps) {
  return (
    <div
      className={cn(
        "h-full flex flex-col bg-sidebar border-r border-sidebar-border transition-all duration-300 ease-in-out z-50",
        collapsed
          ? "w-0 overflow-hidden md:w-14"
          : "w-72 fixed md:relative inset-y-0 left-0"
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between p-3 border-b border-sidebar-border">
        {!collapsed && (
          <span className="text-sm font-semibold text-foreground tracking-wide">Aegis AI</span>
        )}
        <button onClick={onToggle} className="p-1.5 rounded-md hover:bg-sidebar-accent transition-colors text-muted-foreground">
          {collapsed ? <PanelLeft size={18} /> : <PanelLeftClose size={18} />}
        </button>
      </div>

      {!collapsed && (
        <>
          <div className="p-3">
            <button
              onClick={onNewChat}
              className="w-full flex items-center gap-2 px-3 py-2.5 rounded-lg border border-border/50 text-sm text-muted-foreground hover:text-foreground hover:bg-secondary/50 transition-all duration-200"
            >
              <Plus size={16} />
              New Chat
            </button>
          </div>

          <div className="flex-1 overflow-y-auto scrollbar-thin px-2 pb-4 space-y-0.5">
            {chats.map((chat) => (
              <button
                key={chat.id}
                onClick={() => onSelectChat(chat.id)}
                className={cn(
                  "w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm text-left transition-all duration-200 truncate",
                  chat.id === activeChatId
                    ? "bg-sidebar-accent text-foreground"
                    : "text-muted-foreground hover:bg-sidebar-accent/50 hover:text-foreground"
                )}
              >
                <MessageSquare size={14} className="shrink-0" />
                <span className="truncate">{chat.title}</span>
              </button>
            ))}
            {chats.length === 0 && (
              <p className="text-xs text-muted-foreground/50 text-center mt-8">No conversations yet</p>
            )}
          </div>
        </>
      )}
    </div>
  );
}
