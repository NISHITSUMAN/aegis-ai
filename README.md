# Aegis AI — Multi-Agent Swarm Intelligence System

## Overview
Aegis AI is an advanced multi-agent intelligence system designed to simulate collaborative reasoning. Instead of relying on a single AI model, Aegis AI dynamically creates multiple specialized agents that analyze, critique, and refine solutions collectively to produce higher-quality outputs.

The system introduces structured reasoning, iterative improvement, and agent-based collaboration to solve complex problems more effectively than traditional single-agent AI systems.

---

## Features

- Multi-agent reasoning architecture  
- Dynamic agent generation based on user query  
- Role-based intelligent agents (Planner, Evaluator, Synthesizer, etc.)  
- Context-aware agent collaboration  
- Iterative refinement through agent discussions  
- Final decision synthesis for structured output  
- Orchestrator-controlled execution flow  
- Scalable and modular backend  

---

## Tech Stack

### AI / Intelligence Layer
- Groq API (LLaMA 3.3 70B Versatile)

### Backend
- Python  
- FastAPI  

### Frontend
- React.js  
- Tailwind CSS  

### Database
- Appwrite (optional)

---

## How It Works

1. User submits a query  
2. Planner generates tasks and specialized agents  
3. Orchestrator decides execution flow  
4. Agents collaborate using previous outputs as context  
5. System iterates through multiple reasoning steps  
6. Final Decision Synthesizer produces the final output  

---

## Installation

### 1. Clone Repository

```bash
git clone https://github.com/your-username/aegis-ai.git
cd aegis-ai
```

---

### 2. Backend Setup

```bash
cd backend
pip install -r requirements.txt
```

Go to `.env` file and enter your 3 API keys of Groq:

```
GROQ_KEYS=your_api_key_1,your_api_key_2
```

Run backend:

```bash
cd backend
uvicorn main:app --reload
```

---

### 3. Frontend Setup

```bash
npm install
npm run dev
```

---

## Usage

1. Open browser at `http://localhost:8080`  
2. Enter a query  
3. Agents will:
   - Plan  
   - Discuss  
   - Refine  
4. Final agent outputs structured result  

---

## Configuration

Modify in `main.py`:

- Max steps  
- Token limits  
- Context size  
- Orchestrator logic  
- Retry handling  

---

## Example Use Cases

- Study planning (JEE, exams)  
- Business strategy analysis  
- Debate systems  
- Decision making workflows  
- Multi-perspective reasoning  

---

## Future Improvements

- Persistent agent memory  
- Multi-user collaboration  
- Streaming responses  
- Multi-model fallback (Groq + OpenRouter)  
- UI analytics  

---

## License

MIT License

---

## Author

Hackathon project focused on collaborative AI intelligence systems.
