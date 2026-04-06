from fastapi import FastAPI
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware
from groq import Groq
import os
from dotenv import load_dotenv
import json
import re
import asyncio
import random

from sympy import content


#SETUP

MAX_DYNAMIC_STEPS = random.randint(6, 10)
load_dotenv()

keys = os.getenv("GROQ_KEYS").split(",")

current_key_index = 0

def get_client():
    global current_key_index

    key = keys[current_key_index]
    current_key_index = (current_key_index + 1) % len(keys)

    return Groq(api_key=key)

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

#TYPES

class QueryRequest(BaseModel):
    query: str

class StepRequest(BaseModel):
    query: str
    agents: list
    history: list


#GROQ CALL


def call_groq(prompt: str, max_tokens=450):
    client = get_client()

    res = client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[
            {"role": "system", "content": "You are an advanced AI system."},
            {"role": "user", "content": prompt}
        ],
        temperature=0.7,
        max_tokens=max_tokens
    )

    content = res.choices[0].message.content
    return content if content else ""


#JSON EXTRACTOR


def extract_json(text: str):
    try:
        text = re.sub(r"```(json)?", "", text)
        match = re.search(r"\{.*\}", text, re.DOTALL)
        return json.loads(match.group(0)) if match else None
    except:
        return None


#PLANNER


async def plan_agents(query: str):
    prompt = f"""
Design a multi-agent system.

Rules:
- Max 5 agents
- Must include Final Decision Agent
- Domain specific names
- Return JSON

STRICT RULES:
- NO generic names like Analyzer, Solver
- MUST be domain-specific
- Return ONLY JSON. No explanation. No text outside JSON.

BAD EXAMPLES:
- Analyzer 
- Solver 

GOOD EXAMPLES:
- Debate Strategist
- Argument Analyzer
- Logical Critic
- Final Decision Synthesizer

Query:
{query}
"""

    try:
        text = await asyncio.to_thread(call_groq, prompt, 500)
        data = extract_json(text)

        if not data:
            raise Exception("Invalid JSON")

        return data

    except:
        return {
            "tasks": ["Analyze", "Solve", "Finalize"],
            "agents": [
                {"name": "Analyzer", "role": "Analyze", "goal": "Understand"},
                {"name": "Solver", "role": "Solve", "goal": "Answer"},
                {"name": "Final Decision Agent", "role": "Combine", "goal": "Finalize"}
            ]
        }

#AGENT


async def run_agent(agent, query, context, is_final=False):
    max_tokens = 2000 if is_final else 800

    if is_final:
        prompt = f"""
You are the FINAL DECISION SYNTHESIZER.

User Query:
{query}

All Agent Discussions:
{context}

YOUR TASK:
- Do NOT critique
- Do NOT add new ideas
- Do NOT repeat everything

You must:
1. Extract best insights
2. Resolve conflicts
3. Combine ideas logically
4. Present a clear structured answer

FORMAT:
- Clear sections
- Step-by-step if needed
- Final conclusion

Your output should feel like:
→ expert summary
→ polished final answer
→ complete solution
"""
    else:
        prompt = f"""
You are part of an ADVANCED MULTI-AGENT REASONING SYSTEM.

Agent Name: {agent['name']}
Role: {agent['role']}
Goal: {agent['goal']}

User Query:
{query}

Previous Agent Outputs:
{context if context else "None"}

YOUR JOB:
- DO NOT solve from scratch
- READ previous agents carefully
- Contribute meaningfully to the discussion

You must NATURALLY choose ONE approach:
- Support → strengthen a good idea
- Critique → point out flaws (only if needed)
- Improve → refine and expand ideas
- Synthesize → combine multiple insights

IMPORTANT BALANCE:
- Do NOT always criticize
- Do NOT always agree
- Be logical and realistic
- Only critique when necessary
- Only agree when justified

INTELLIGENCE RULES:
- Build on previous reasoning
- Challenge weak logic
- Add missing insights
- Improve clarity and depth
- Think before responding

DO NOT:
- Repeat what others said
- Agree blindly
- Restart from scratch
- Introduce yourself
- Mention your role
- Say "as an agent"

ONLY give your contribution.

COLLABORATION RULE:
You are part of a TEAM.
Your output MUST depend on previous agents.

THINK LIKE:
- A strategist
- A problem solver
- A critical thinker

If previous agents are weak → improve or challenge  
If strong → extend or refine  

FINAL AGENT ONLY:
- DO NOT critique
- DO NOT add new ideas
- ONLY combine and refine existing insights
- Resolve disagreements
- Present a structured final answer
- Give clear conclusion

Your response should feel:
→ intelligent  
→ balanced  
→ insightful  
→ evolving  

Keep response concise but meaningful.
"""

    try:
        text = await asyncio.to_thread(call_groq, prompt, max_tokens)

        
        if not text or len(text.strip()) < 5:
            print(f"⚠️ Empty output from {agent['name']} → retrying...")

            text = await asyncio.to_thread(call_groq, prompt, max_tokens)

        
        if not text or len(text.strip()) < 5:
            print(f"❌ Failed again for {agent['name']}")

            return f"⚠️ {agent['name']} could not generate a proper response, continuing..."

        return text.strip()

    except Exception as e:
        print(f"❌ AGENT ERROR ({agent['name']}):", e)

        return f"⚠️ {agent['name']} encountered an issue but system continued."

#ORCHESTRATOR


async def orchestrator(query, agents, history):
    prompt = f"""
You are a HIGH-LEVEL AI ORCHESTRATOR managing a team of expert agents.

Your job is NOT to follow sequence.

You must:
- Analyze conversation deeply
- Decide BEST agent based on NEED
- Agents can REPEAT if needed
- You can SKIP agents
- You are NOT allowed to stop before 10 steps.
Stopping early is strictly forbidden.
-Each agent should refine or improve previous outputs. Do NOT assume one agent is sufficient.

Agents:
{[a['name'] for a in agents]}

Conversation:
{chr(10).join([f"{h['agent']}: {h['output']}" for h in history])}

CRITICAL RULES:
- DO NOT follow orders
- Choose agent based on reasoning need
- Avoid unnecessary steps
- Ensure FINAL DECISION AGENT speaks LAST
- Do NOT stop too early
- All created agents must contribute
- Encourage multi-agent collaboration
- You are NOT allowed to select Final Decision Agent before at least 10 steps.

If conversation is nearing completion, prioritize selecting Final Decision Agent.
Return JSON:
{{
  "next_agent": "exact agent name OR null",
  "stop": true/false,
  "reason": "why this agent was chosen"
}}
"""

    try:
        text = await asyncio.to_thread(call_groq, prompt, 300)
        data = extract_json(text)
        return data if data else {"stop": True}
    except:
        return {"stop": True}



#API 1


@app.post("/api/plan")
async def plan(req: QueryRequest):
    data = await plan_agents(req.query)
    return data

#API 2


@app.post("/api/execute-step")
async def execute(req: StepRequest):
    await asyncio.sleep(random.uniform(0.8, 1.8))

    query = req.query
    agents = req.agents
    history = req.history

    step = len(history)

    MIN_AGENT_STEPS = 6
    MAX_AGENT_STEPS = random.randint(6, 10)
    HARD_LIMIT = 20

    if step >= HARD_LIMIT:
        return {"done": True}

  
    context = "\n".join([f"{h['agent']}: {h['output']}" for h in history])

    
    if step >= MAX_AGENT_STEPS:
        if not any("Final" in h["agent"] for h in history):
            final_agent = next(a for a in agents if "Final" in a["name"])
            current = final_agent
            is_final = True
            decision = {"stop": True}
        else:
            return {"done": True}

    else:
        
        decision = await orchestrator(query, agents, history)

        print("🧠 Orchestrator:", decision)

       
        if step < MIN_AGENT_STEPS:
            decision["stop"] = False

        
        if decision.get("stop") and step >= MIN_AGENT_STEPS:
            if not any("Final" in h["agent"] for h in history):
                final_agent = next(a for a in agents if "Final" in a["name"])
                current = final_agent
                is_final = True
                decision = {"stop": True}
            else:
                return {"done": True}

        else:
            name = decision.get("next_agent")

            if not name:
                current = agents[step % len(agents)]
            else:
                matched = [a for a in agents if a["name"].lower() == name.lower()]
                current = matched[0] if matched else agents[step % len(agents)]

            is_final = "Final" in current["name"]

    print(f"⚙️ Running agent: {current['name']}")

    output = await run_agent(current, query, context, is_final)

    return {
        "agent": current["name"],
        "output": output,
        "done": False
    }