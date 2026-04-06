import { useState } from "react";
import { AegisSidebar } from "@/components/aegis/AegisSidebar";
import { ChatArea } from "@/components/aegis/ChatArea";
import { useAgentSimulation } from "@/hooks/useAgentSimulation";
import { PanelLeft } from "lucide-react";

const Index = () => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(true);
  const {
    chats,
    activeChat,
    activeChatId,
    setActiveChatId,
    sendMessage,
    newChat,
    isProcessing,
    currentAgent,
    currentAgentLabel,
    fastMode,
    setFastMode,
    insights,
    activeAgents,
  } = useAgentSimulation();

  return (
    <div className="flex h-dvh w-full bg-background overflow-hidden">
      <AegisSidebar
        chats={chats}
        activeChatId={activeChatId}
        onSelectChat={(id) => { setActiveChatId(id); setSidebarCollapsed(true); }}
        onNewChat={() => { newChat(); setSidebarCollapsed(true); }}
        collapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
      />

      {/* Mobile overlay */}
      {!sidebarCollapsed && (
        <div className="md:hidden fixed inset-0 bg-background/60 backdrop-blur-sm z-40" onClick={() => setSidebarCollapsed(true)} />
      )}

      {/* Mobile toggle */}
      {sidebarCollapsed && (
        <button
          onClick={() => setSidebarCollapsed(false)}
          className="md:hidden fixed top-3 left-3 z-50 p-2 rounded-lg glass text-muted-foreground"
        >
          <PanelLeft size={18} />
        </button>
      )}

      <ChatArea
        messages={activeChat?.messages ?? []}
        currentAgent={currentAgent}
        currentAgentLabel={currentAgentLabel}
        isProcessing={isProcessing}
        onSend={sendMessage}
        fastMode={fastMode}
        onToggleFastMode={() => setFastMode(!fastMode)}
        insights={insights}
        activeAgents={activeAgents}
      />
    </div>
  );
};

export default Index;
