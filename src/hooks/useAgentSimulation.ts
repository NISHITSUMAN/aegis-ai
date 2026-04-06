import { useState, useCallback, useRef } from "react";
import { Message, ChatSession, DynamicAgent } from "@/lib/agents";
import { Brain, Zap, Search, Shield, Cpu } from "lucide-react";

let messageIdCounter = 0;
const nextId = () => `msg-${++messageIdCounter}`;
let chatIdCounter = 0;
const nextChatId = () => `chat-${++chatIdCounter}`;

function titleFromQuery(q: string) {
  return q.length > 40 ? q.slice(0, 37) + "…" : q;
}

export function useAgentSimulation() {
  const [chats, setChats] = useState<ChatSession[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [currentAgent, setCurrentAgent] = useState<DynamicAgent | null>(null);
  const [currentAgentLabel, setCurrentAgentLabel] = useState<string | null>(null);
  const [fastMode, setFastMode] = useState(false);
  const [insights, setInsights] = useState<any>(null);
  const [activeAgents, setActiveAgents] = useState<DynamicAgent[]>([]);
  const abortRef = useRef(false);

  const activeChat = chats.find((c) => c.id === activeChatId) ?? null;

  const pushMessage = useCallback((chatId: string, msg: Message) => {
    setChats((prev) =>
      prev.map((c) => (c.id === chatId ? { ...c, messages: [...c.messages, msg] } : c))
    );
  }, []);

  const delay = useCallback(
    (ms: number) =>
      fastMode ? Promise.resolve() : new Promise<void>((r) => setTimeout(r, ms)),
    [fastMode]
  );
const mapAgentsToUI = (agents: any[]) => {
  const icons = [Brain, Zap, Search, Shield, Cpu];

  return (agents || []).map((a, i) => ({
    name: a?.name || "Agent",
    role: a?.role || "",
    goal: a?.goal || "",
    id: (a?.name || "agent") + i,
    icon: icons[i % icons.length],
    colorClass: "text-primary",
    bgClass: "bg-primary/10",
    borderClass: "border-primary/30",
    thinkingLabel: `${a?.name || "Agent"} thinking...`
  }));
};
  const icons = [Brain, Zap, Search, Shield, Cpu];


  
  /* ─────────────────────────────── */
  /* 🔥 REAL BACKEND FLOW */
  /* ─────────────────────────────── */

  const runDynamicFlow = useCallback(
    async (chatId: string, query: string) => {
      abortRef.current = false;
      setIsProcessing(true);
      setInsights(null);

      try {
        /* ── STEP 1: CALL /api/plan ── */
        setCurrentAgentLabel("Planning agents...");
        setCurrentAgent(null);

        const planRes = await fetch("http://127.0.0.1:8000/api/plan", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ query })
        });

        const planData = await planRes.json();

        const agents = mapAgentsToUI(planData.agents || []);
        const tasks = planData.tasks || [];

        setActiveAgents(agents);

        /* ── SHOW PLANNER MESSAGE ── */

        pushMessage(chatId, {
          id: nextId(),
          role: "planner-summary",
          content:
            `**Task Decomposition:**\n\n` +
            tasks.map((t: string, i: number) => `${i + 1}. ${t}`).join("\n") +
            `\n\n**Agents Created:**\n` +
            agents.map((a: any) => `- 🤖 ${a.name}`).join("\n"),
          timestamp: new Date()
        });

        /* ── STEP 2: EXECUTION LOOP ── */

        let history: any[] = [];
        let done = false;

        while (!done && !abortRef.current) {
          setCurrentAgentLabel("Thinking...");

          const execRes = await fetch("http://127.0.0.1:8000/api/execute-step", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              query,
              agents,
              history
            })
          });

          const data = await execRes.json();

          if (data.done) {
            done = true;
            break;
          }

          const agentName = data.agent;
          const output = data.output;

          // find agent object
          const agentObj = agents.find((a: any) => a.name === agentName);

          setCurrentAgent(agentObj);

          await delay(500);

          pushMessage(chatId, {
            id: nextId(),
            role: "agent",
            agent: agentObj,
            content: output,
            timestamp: new Date(),
            isDecision: false
          });

          history.push({
            agent: agentName,
            output
          });
        }

        /* ── INSIGHTS ── */

        setInsights({
          agents: agents.length,
          iterations: history.length,
          confidence: 90
        });

      } catch (err) {
        console.error("❌ FRONTEND ERROR:", err);

        pushMessage(chatId, {
          id: nextId(),
          role: "system",
          content: "Something went wrong while processing.",
          timestamp: new Date()
        });
      }

      setCurrentAgent(null);
      setCurrentAgentLabel(null);
      setIsProcessing(false);
    },
    [pushMessage, delay]
  );

  const sendMessage = useCallback(
    async (text: string) => {
      if (isProcessing) return;

      let chatId = activeChatId;

      if (!chatId) {
        chatId = nextChatId();
        const newChat: ChatSession = {
          id: chatId,
          title: titleFromQuery(text),
          messages: [],
          createdAt: new Date()
        };
        setChats((prev) => [newChat, ...prev]);
        setActiveChatId(chatId);
      }

      pushMessage(chatId, {
        id: nextId(),
        role: "user",
        content: text,
        timestamp: new Date()
      });

      await runDynamicFlow(chatId, text);
    },
    [activeChatId, pushMessage, isProcessing, runDynamicFlow]
  );

  const newChat = useCallback(() => {
    if (isProcessing) return;
    setActiveChatId(null);
    setInsights(null);
    setCurrentAgent(null);
    setCurrentAgentLabel(null);
    setActiveAgents([]);
  }, [isProcessing]);

  return {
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
    activeAgents
  };
}