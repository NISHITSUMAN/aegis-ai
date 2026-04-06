import { Brain, Search, Target, Sparkles, Scale, Lightbulb, TrendingUp, Users, Eye, Cpu, AlertTriangle, Zap, CheckCircle, type LucideIcon } from "lucide-react";

/* ── TYPES ── */
/* ── SHARED TYPES (REQUIRED BY FRONTEND) ── */

export interface Message {
  id: string;
  role: "user" | "agent" | "system" | "planner-summary";
  content: string;
  timestamp: Date;
  agent?: DynamicAgent;
  isDecision?: boolean;
  crossTalk?: string;
}

export interface ChatSession {
  id: string;
  title: string;
  messages: Message[];
  createdAt: Date;
}

export interface DynamicAgent {
  id: string;
  name: string;
  icon: LucideIcon;
  colorClass: string;
  bgClass: string;
  borderClass: string;
  thinkingLabel: string;
}

export interface PlannerResponse {
  tasks: string[];
  agents: {
    name: string;
    role: string;
    goal: string;
  }[];
}

/* ── ICON POOL ── */

const ICONS: LucideIcon[] = [
  Brain, Search, Target, Sparkles, Scale, Lightbulb,
  TrendingUp, Users, Eye, Cpu, AlertTriangle, Zap, CheckCircle
];

function pickIcon(i: number) {
  return ICONS[i % ICONS.length];
}

/* ── AGENT BUILDER ── */

function createAgent(name: string, index: number): DynamicAgent {
  const colors = [
    {
      color: "text-purple-400",
      bg: "bg-purple-500/10",
      border: "border-purple-500/20"
    },
    {
      color: "text-blue-400",
      bg: "bg-blue-500/10",
      border: "border-blue-500/20"
    },
    {
      color: "text-red-400",
      bg: "bg-red-500/10",
      border: "border-red-500/20"
    },
    {
      color: "text-green-400",
      bg: "bg-green-500/10",
      border: "border-green-500/20"
    },
    {
      color: "text-yellow-400",
      bg: "bg-yellow-500/10",
      border: "border-yellow-500/20"
    }
  ];

  const c = colors[index % colors.length];

  return {
    id: name.toLowerCase().replace(/\s+/g, "-"),
    name,
    icon: pickIcon(index),
    colorClass: c.color,
    bgClass: c.bg,
    borderClass: c.border,
    thinkingLabel: `${name} is working...`
  };
}

/* ── 🔥 LLM PLANNER CALL ── */

export async function fetchAgentPlan(query: string): Promise<PlannerResponse> {
  try {
    const res = await fetch("/api/plan", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ query })
    });

    const data = await res.json();

    if (!data?.agents || !data?.tasks) {
      throw new Error("Invalid response");
    }

    return data;

  } catch (err) {
    console.warn("⚠️ Falling back to mock planner:", err);

    return fallbackPlanner(query);
  }
}

/* ── 🧠 FALLBACK (IMPORTANT FOR DEMO) ── */

function fallbackPlanner(query: string): PlannerResponse {
  const q = query.toLowerCase();

  if (q.includes("jee") || q.includes("study")) {
    return {
      tasks: [
        "Analyze syllabus",
        "Create subject strategy",
        "Identify weak areas",
        "Optimize schedule",
        "Finalize plan"
      ],
      agents: [
        { name: "Academic Planner", role: "Structures syllabus", goal: "Build roadmap" },
        { name: "Subject Strategist", role: "Plans subjects", goal: "Optimize study" },
        { name: "Critic", role: "Finds gaps", goal: "Improve plan" },
        { name: "Optimizer", role: "Refines output", goal: "Maximize efficiency" },
        { name: "Decision Engine", role: "Finalizes", goal: "Deliver final plan" }
      ]
    };
  }

  if (q.includes("debate") || q.includes("ai")) {
    return {
      tasks: [
        "Build pro arguments",
        "Build counter arguments",
        "Analyze both sides",
        "Form conclusion"
      ],
      agents: [
        { name: "Pro AI Agent", role: "Supports AI", goal: "Argue benefits" },
        { name: "Anti AI Agent", role: "Opposes AI", goal: "Highlight risks" },
        { name: "Neutral Analyst", role: "Balances", goal: "Compare both" },
        { name: "Decision Engine", role: "Concludes", goal: "Final answer" }
      ]
    };
  }

  return {
    tasks: [
      "Research topic",
      "Structure response",
      "Review gaps",
      "Improve output",
      "Finalize answer"
    ],
    agents: [
      { name: "Researcher", role: "Finds info", goal: "Gather data" },
      { name: "Strategist", role: "Structures", goal: "Organize answer" },
      { name: "Critic", role: "Finds issues", goal: "Improve quality" },
      { name: "Optimizer", role: "Enhances", goal: "Refine output" },
      { name: "Decision Engine", role: "Finalizes", goal: "Deliver result" }
    ]
  };
}

/* ── 🎯 MAIN FUNCTION (USED BY FRONTEND) ── */

export async function generateDynamicAgents(query: string) {
  const plan = await fetchAgentPlan(query);

  const agents: DynamicAgent[] = plan.agents.map((a, i) =>
    createAgent(a.name, i)
  );

  return {
    tasks: plan.tasks,
    agents
  };
}