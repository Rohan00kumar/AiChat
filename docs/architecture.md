# Enterprise AI HR Copilot Platform - Architectural Specification

## System Architecture Diagram

```mermaid
graph TD
    Client[React Modern Copilot UI / MS Teams] -->|HTTPS / WSS| APIGateway[FastAPI API Gateway]
    
    subgraph Security & Identity
        Entra[Microsoft Entra ID / OAuth 2.0]
        RBAC[Role-Based Access Control]
    end
    
    APIGateway --> Security & Identity
    APIGateway --> Supervisor[Agent Orchestrator Supervisor]
    
    subgraph Multi-Agent AI Framework
        Supervisor -->|Route Query| HRAgent[HR General Agent]
        Supervisor -->|Route Query| LeaveAgent[Leave Management Agent]
        Supervisor -->|Route Query| PayrollAgent[Payroll & Compensation Agent]
        Supervisor -->|Route Query| ITAgent[IT Support Agent]
        Supervisor -->|Route Query| RAGAgent[Document RAG Agent]
    end
    
    subgraph Knowledge & Vector Engine
        RAGAgent --> VectorStore[(FAISS / ChromaDB / Azure AI Search)]
        VectorStore --> Embeddings[OpenAI text-embedding-3]
        Embeddings --> Chunking[Semantic Text Splitter]
        Chunking --> DocLoader[SharePoint / PDF Loader]
    end
    
    subgraph Microservices & Data Layer
        LeaveAgent --> DataService[HR Data Service]
        PayrollAgent --> DataService
        ITAgent --> DataService
        DataService --> Postgres[(PostgreSQL 15)]
        DataService --> Dataverse[(Microsoft Dataverse)]
    end
    
    subgraph Automation & External Channels
        DataService -->|Trigger| PowerAutomate[Power Automate Flows]
        PowerAutomate -->|Approval| ManagerTeams[Manager MS Teams]
    end
```

---

## Conversation Flow Sequence Diagram

```mermaid
sequenceDiagram
    autonumber
    actor Employee as Employee / User
    participant UI as React Fluent Copilot UI
    participant Gateway as FastAPI Router
    participant Orchestrator as Agent Orchestrator
    participant Agent as LeaveAgent
    participant Service as HR Data Service
    participant DB as PostgreSQL Database
    participant PowerAutomate as Power Automate Flow

    Employee->>UI: Types "What is my leave balance?"
    UI->>Gateway: POST /api/v1/chat/message { message, session_id }
    Gateway->>Orchestrator: route_and_execute(query, user_context)
    Orchestrator->>Agent: LeaveAgent.process(query, user_context)
    Agent->>Service: get_leave_balance("EMP-10024")
    Service->>DB: SELECT * FROM leave_balances WHERE employee_id = 'EMP-10024'
    DB-->>Service: Return Balance (14 Days Remaining)
    Service-->>Agent: Return Leave Data
    Agent-->>Orchestrator: Formats Response & Adaptive Card JSON
    Orchestrator-->>Gateway: Return ChatMessageResponse
    Gateway-->>UI: 200 OK + Adaptive Card Payload
    UI-->>Employee: Displays Reply & Adaptive Card
```

---

## Database ER Diagram Summary

1. `users` (user_id PK, email, password_hash, role_id FK)
2. `employees` (employee_id PK, user_id FK, employee_code, department, designation)
3. `leave_balances` (balance_id PK, employee_id FK, annual_leave_total, annual_leave_used)
4. `leave_requests` (request_id PK, employee_id FK, leave_type, start_date, end_date, status)
5. `payroll_records` (payroll_id PK, employee_id FK, basic_salary, net_pay, payout_date)
6. `hr_tickets` (ticket_id PK, ticket_number, employee_id FK, category, priority, status)
7. `knowledge_sources` (source_id PK, title, source_type, source_url)
8. `document_chunks` (chunk_id PK, source_id FK, content, vector_id)
