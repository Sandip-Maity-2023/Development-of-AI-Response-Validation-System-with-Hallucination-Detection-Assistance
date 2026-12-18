# Response validator — AI Response Validation System with Hallucination Detection Assistance
<p align="center">
  <img src="https://drive.google.com/uc?export=view&id=1Nf-qqDHYs0h1moBiGZG0dJILc9WXPozk" alt="Response Validator" width="500">
</p>


> **Infosys Springboard 7.0 Project**  
> An enterprise-grade, multi-agent AI evaluation and hallucination auditing platform powered by **FastAPI**, **React (Vite)**, **RAG (ChromaDB + Sentence-Transformers)**, **Fine-Tuned DistilBERT**, **LangChain**, and **Google Gemini**.

---

## 1. Project Overview

Large Language Models (LLMs) frequently produce confident yet factually incorrect or ungrounded outputs ("hallucinations"). **Response validator** solves this by evaluating candidate AI responses against user prompts, optional gold-standard reference answers, and indexed grounding documents using five coordinated AI judges and an automated web-research assistant (**MultiAgent ResearchMind**).

### Key Capabilities
- **Multi-Agent Evaluation Pipeline**: Executes four specialized judges in parallel (`Relevance`, `Accuracy`, `Hallucination`, `Completeness`) followed by a `Verdict Aggregator` with automated safety vetos.
- **Fine-Tuned DistilBERT + NLI Hallucination Detection**: Classifies claims and computes hallucination risk percentages with claim-level explanations (`Supported`, `Contradicted`, `Ungrounded`).
- **RAG Knowledge Base & Retrieval Playground**: Parses `.pdf`, `.txt`, and `.md` reference corpora into overlapping chunks, generates 384-dimensional embeddings (`all-MiniLM-L6-v2`), indexes them in **ChromaDB** (with automatic in-memory fallback for serverless environments), and provides a live semantic query playground.
- **Batch CSV Evaluation**: Processes multi-row evaluation datasets concurrently with automatic column header normalization (`question`/`prompt`, `response`/`answer`, `reference`/`reference_answer`).
- **MultiAgent ResearchMind**: Orchestrates a 4-stage pipeline (`Search Agent` → `Reader Agent` → `Writer Chain` → `Critic Chain`) and allows 1-click cross-auditing of generated reports through the Hallucination Detector.
- **Analytics, History & Exports**: Interactive dashboard charts (`Recharts`), filterable audit history, and downloadable **PDF**, **JSON**, and **CSV** compliance reports.
- **Responsive UI & Optional JWT Auth**: Supports **Light/Dark Mode**, a responsive hamburger navigation drawer across desktop, tablet, and mobile viewports, and optional HS256 **JWT Authentication** (users can sign in or continue immediately in **Guest Mode**).

---

## 2. System Architecture

```text
+-----------------------------------------------------------------------------+
|                        React + Vite Frontend (frontend/)                    |
|  Dashboard | Evaluate | Results | History | Knowledge Base | Batch | Mind   |
+--------------------------------------+--------------------------------------+
                                       |  /api/*  (Vite Proxy / Vercel Rewrite)
                                       v
+-----------------------------------------------------------------------------+
|                        FastAPI Backend (backend/src/)                       |
|                                                                             |
|  1. RAG Retriever ──► Chunker ─► Embedder (MiniLM-L6-v2) ─► ChromaDB/Memory |
|                                                                             |
|  2. Parallel Multi-Agent Judges:                                            |
|     ├── Relevance Judge        (Weight: 20%)                                |
|     ├── Accuracy Judge         (Weight: 30%)                                |
|     ├── Hallucination Detector (DistilBERT + NLI / Risk Gate)               |
|     └── Completeness Judge     (Weight: 25%)                                |
|                                                                             |
|  3. Verdict Aggregator ──► Composite Score + Safety Veto (PASS/FAIL/IMPROVE)|
|                                                                             |
|  4. ResearchMind ──► Search (Tavily/DDG) ─► Reader ─► Writer ─► Critic      |
|                                                                             |
|  5. Storage & Export ──► SQLite / MySQL / MongoDB  |  ReportLab PDF & JSON  |
+-----------------------------------------------------------------------------+
```

---

## 3. Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, Vite 8, Recharts, Axios, Lucide React, CSS Variables (Light/Dark) |
| **Backend API** | Python 3.12, FastAPI, Uvicorn, Pydantic, ReportLab (PDF), PyPDF |
| **AI & Agents** | Google Gemini (`gemini-2.5-flash` / `gemini-1.5-pro`), OpenAI-compatible APIs, LangChain, Fine-Tuned DistilBERT (`transformers`, `torch`) |
| **RAG & Vector Store** | ChromaDB, Sentence-Transformers (`all-MiniLM-L6-v2`), Pure-Python In-Memory Cosine Fallback |
| **Database & Security** | SQLite (default), MySQL (`pymysql`), MongoDB (`pymongo`), HS256 JWT + PBKDF2-HMAC-SHA256 Auth |
| **Deployment** | Vercel Multi-Service (`vercel.json`), Docker & Docker Compose, Render (`render.yaml`) |

---

## 4. Repository Structure

```text
├── backend/
│   ├── data/
│   │   ├── benchmarks/            # Sample benchmark CSVs (SQuAD, TruthfulQA)
│   │   └── uploads/               # Temporary file upload staging
│   ├── src/
│   │   ├── agents/                # base, relevance, accuracy, hallucination, completeness, verdict
│   │   ├── pipeline/              # single_eval, batch_eval, orchestrator
│   │   ├── rag/                   # chunker, embedder, vector_store
│   │   ├── research/              # MultiAgent ResearchMind (tools, agents, pipeline)
│   │   ├── storage/               # Multi-DB manager (SQLite / MySQL / MongoDB)
│   │   ├── utils/                 # PDF & JSON report exporter
│   │   ├── auth.py                # HS256 JWT & PBKDF2 password utilities
│   │   ├── config.py              # Environment, model, and serverless path config
│   │   └── main.py                # FastAPI application & endpoints
│   ├── tests/                     # Automated verification tests (run_tests.py)
│   ├── .env.example               # Environment variable template
│   ├── Dockerfile                 # Full-ML backend container definition
│   ├── main.py                    # ASGI entrypoint (`main:app`)
│   ├── requirements.txt           # Slim serverless requirements (Vercel < 500 MB)
│   └── requirements-full.txt      # Full local/Docker ML requirements (PyTorch + ChromaDB)
├── frontend/
│   ├── src/
│   │   ├── components/            # Dashboard, SingleEvaluator, EvaluationResults, History, KnowledgeBase,
│   │   │                          # BatchEvaluator, ResearchMind, AgentArchitecture, Analytics, AuthModal, etc.
│   │   ├── services/api.js        # Axios client with optional JWT Bearer interceptor
│   │   ├── App.jsx                # Root app shell, theme state & routing
│   │   └── index.css              # Responsive layout & Light/Dark mode variables
│   ├── Dockerfile                 # Multi-stage Vite + Nginx container
│   ├── nginx.conf                 # Reverse proxy for `/api/` + SPA fallback
│   ├── package.json
│   └── vite.config.js             # Local dev/preview proxy to FastAPI
├── docker-compose.yml             # Full-stack containerized setup
├── render.yaml                    # Render Blueprint configuration
└── vercel.json                    # Vercel multi-service configuration (`backend` + `frontend`)
```

---

## 5. Quick Start (Local Development)

### Prerequisites
- **Python 3.12+**
- **Node.js 20+** and **npm**

### 1. Backend Setup
```bash
cd backend
cp .env.example .env
# Add GEMINI_API_KEY / LLM_API_KEY / TAVILY_API_KEY in .env (optional; heuristic fallbacks work out-of-the-box)

# Full ML mode (includes PyTorch, DistilBERT, Sentence-Transformers, ChromaDB):
pip install -r requirements-full.txt

# Or lightweight API mode (fast install, < 200 MB):
# pip install -r requirements.txt

uvicorn main:app --reload --host 127.0.0.1 --port 8000
```
API docs will be available at `http://127.0.0.1:8000/docs`.

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173` in your browser (Vite proxies `/api/*` automatically to `http://127.0.0.1:8000`).

---

## 6. Verification & Testing

Run the backend verification suite (covers RAG chunking/embeddings, vector store search, parallel judges, single/batch pipelines, database persistence, and optional JWT auth):
```bash
python backend/tests/run_tests.py
```

Build the frontend production bundle:
```bash
npm --prefix frontend run build
```

---

## 7. API Endpoints Summary

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Service health, active judges, DB backend, and indexed chunk count |
| `POST` | `/api/evaluate` | Run single response multi-agent validation with RAG retrieval |
| `GET` | `/api/evaluation/{eval_id}` | Fetch detailed evaluation breakdown by ID |
| `GET` | `/api/evaluations/latest` | Fetch the most recent evaluation record |
| `GET` | `/api/history` | Filterable evaluation archive (`search`, `verdict`, `score_tier`, `hallucination_status`) |
| `GET` | `/api/evaluations/export/csv` | Export filtered evaluation history as CSV |
| `POST` | `/api/batch/upload` | Upload CSV dataset and run concurrent batch validation |
| `GET` | `/api/documents` | List indexed knowledge base documents and vector stats |
| `POST` | `/api/documents/upload` | Upload, chunk, and vectorize PDF/TXT/MD reference documents |
| `POST` | `/api/documents/query` | Semantic retrieval test playground query |
| `DELETE` | `/api/documents/{doc_id}` | Remove a document from the vector store |
| `GET` | `/api/dashboard/summary` | Aggregated KPI metrics, volume trend, and verdict distribution |
| `GET` | `/api/report/{report_id}/{format}` | Download evaluation report in `pdf` or `json` format |
| `GET` | `/api/research/models` | List supported Gemini models for ResearchMind |
| `POST` | `/api/research/run` | Execute 4-stage ResearchMind pipeline |
| `POST` | `/api/research/validate` | Cross-audit a ResearchMind report with the Hallucination Detector |
| `POST` | `/api/auth/register` | Optional user registration returning a Bearer JWT |
| `POST` | `/api/auth/login` | Optional user sign-in returning a Bearer JWT |
| `GET` | `/api/auth/me` | Verify current JWT session (returns `authenticated: false` in Guest Mode) |

---

## 8. Deployment Options

### Option A: Vercel Multi-Service Deployment
The root [vercel.json](vercel.json) defines two services:
- `backend` (`backend/main:app` on FastAPI using slim `backend/requirements.txt`)
- `frontend` (`frontend/` on Vite)

Set environment variables (`GEMINI_API_KEY`, `LLM_API_KEY`, `JWT_SECRET_KEY`, `MONGODB_URI`, etc.) in the Vercel Project Settings and deploy directly from `main`.

### Option B: Docker Compose (Full ML Stack)
```bash
docker compose up --build
```
- Frontend: `http://localhost:3000`
- Backend API: `http://localhost:8000`

---

## 9. Author & Program
- **Developer**: Sandip Maity
- **Program**: Infosys Springboard 7.0
- **Repository**: [Development-of-AI-Response-Validation-System-with-Hallucination-Detection-Assistance](https://github.com/Sandip-Maity-2023/Development-of-AI-Response-Validation-System-with-Hallucination-Detection-Assistance)




thank you