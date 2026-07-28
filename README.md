# Enterprise AI HR Copilot Platform

A production-ready enterprise HR Assistant built with **Microsoft Copilot Studio Specs**, **Python FastAPI**, **Multi-Agent Orchestration**, **RAG Semantic Search**, **PostgreSQL**, **Power Automate Specs**, and **React + Tailwind / Fluent UI CSS**.

---

## 🚀 Quick Start Guide

### Prerequisites
- **Python**: 3.10 or higher
- **Node.js**: 18.0 or higher
- **PostgreSQL**: 15+ (Optional, built-in fallback enabled)

---

### Step 1: Start the Backend (FastAPI)

```bash
# 1. Open Terminal and navigate to the backend folder
cd backend

# 2. Create and activate a Python virtual environment
python -m venv venv

# On Windows PowerShell:
.\venv\Scripts\Activate.ps1

# On Linux/macOS:
# source venv/bin/activate

# 3. Install Python dependencies
pip install -r requirements.txt

# 4. Launch the FastAPI Uvicorn dev server
uvicorn app.main:app --reload --port 8000
```
- 🌐 **Backend API**: `http://localhost:8000`
- 📑 **Swagger API Docs**: `http://localhost:8000/docs`

---

### Step 2: Start the Frontend (React + Vite)

```bash
# 1. Open a new Terminal window and navigate to the frontend folder
cd frontend

# 2. Install dependencies (if not already installed)
npm install

# 3. Launch the Vite Development Server
npm run dev
```
- 💻 **Web Application**: `http://localhost:5173`

---

### Step 3: (Optional) Initialize PostgreSQL Database

```bash
# Execute schema DDL and initial seed data in PostgreSQL:
psql -U postgres -d hr_copilot_db -f database/schema.sql
psql -U postgres -d hr_copilot_db -f database/seed_data.sql
```

---

## 💡 Key Features to Test

1. **AI Copilot Chat Interface**:
   - Ask *"What is my leave balance?"* (Returns remaining leave breakdown & Adaptive Card).
   - Ask *"Show my July 2026 salary slip breakdown"* (Returns net pay & payslip breakdown).
   - Ask *"How do I reset my Entra ID password?"* (Triggers IT SSPR link).
   - Ask *"What is the Work From Home reimbursement policy?"* (Executes RAG semantic document lookup).
2. **Speech-to-Text & Text-to-Speech**: Click microphone icon to dictate questions.
3. **Role Switcher (Microsoft Entra ID SSO)**: Click `Role: Employee` in top bar to switch between `Employee`, `HR`, and `Admin` views.
4. **Employee Portal**: View Leave Balances, July Paystub, and Recent Applications.
5. **Admin Analytics**: View real-time query volume, CSAT scores, response latency, and topic breakdown.

---

## 📁 Repository Structure Overview

- `backend/`: FastAPI application, JWT security, SQLAlchemy models, REST endpoints.
- `agents/`: Multi-Agent framework (`LeaveAgent`, `PayrollAgent`, `ITSupportAgent`, `DocumentSearchAgent`, `AgentOrchestrator`).
- `rag/` & `llm/`: RAG Pipeline (chunking, embeddings, vector similarity search, multi-provider LLM connectors).
- `copilot/`: Microsoft Copilot Studio YAML topics, 150+ trigger phrases, global & topic variables.
- `database/`: PostgreSQL DDL schema & Dataverse entity JSON specs.
- `power_automate/`: Enterprise Power Automate logic flow JSON specifications.
- `frontend/`: React + Vite + Tailwind CSS + Fluent UI Glassmorphism interface.
- `docs/`: Architecture specification (`architecture.md`), 250+ Interview Q&As (`interview_prep.md`), Executive Presentation (`project_presentation.md`).
