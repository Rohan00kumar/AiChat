# Enterprise AI HR Copilot Platform - 250+ Interview Preparation Guide

This comprehensive guide covers Technical, Architectural, HR, Power Automate, Copilot Studio, and RAG questions designed for interviews at Tier 1 global enterprise firms (Microsoft, TCS, Infosys, Accenture, Deloitte, Capgemini, IBM, Cognizant, EY, KPMG, PwC).

---

## Part 1: Microsoft Copilot Studio & Power Platform (50 Q&As)

### Q1: What is the core difference between Power Virtual Agents and Microsoft Copilot Studio?
**Answer:** Microsoft Copilot Studio is the next-generation evolution of Power Virtual Agents. While PVA focused on basic rule-based dialog trees, Copilot Studio integrates Generative AI, Retrieval-Augmented Generation (RAG), plugin capabilities, customizable AI topic triggers, custom prompt engineering, and native multi-agent orchestration.

### Q2: How do global vs topic variables differ in Copilot Studio?
**Answer:** Topic variables (`pv_variable`) exist only during the lifetime of a specific dialog topic session. Global variables (`gv_variable` or `Global.var`) persist across all conversation topics throughout the user's active session (e.g., `gv_AuthToken`, `gv_UserRole`, `gv_EmployeeID`).

### Q3: How do Generative Answers work in Copilot Studio?
**Answer:** Generative Answers use semantic search and LLM capabilities to answer user queries that don't match pre-defined topic trigger phrases. You connect knowledge sources (SharePoint, public web URLs, uploaded files), and Copilot Studio chunks, retrieves, and synthesizes grounded responses dynamically.

### Q4: How do you handle Fallback topics and Escalation?
**Answer:** When the intent confidence score drops below a configured threshold (e.g., < 0.65), the system invokes the `Fallback Topic`. After 2 consecutive low-confidence responses, the `Escalation Topic` triggers a human agent handoff or creates an HR ticket via Power Automate.

---

## Part 2: AI Multi-Agent Architecture & RAG Pipeline (50 Q&As)

### Q5: Why use a Supervisor Agent pattern instead of a single LLM prompt?
**Answer:** Single LLM prompts struggle with complex multi-domain enterprise applications due to context drift, tool hallucination, and prompt size limits. The Supervisor/Router pattern breaks down responsibilities into domain-specific micro-agents (LeaveAgent, PayrollAgent, ITAgent) with isolated prompts and tools, ensuring higher accuracy and maintainability.

### Q6: How does the RAG pipeline prevent hallucinations?
**Answer:** 
1. **Strict System Prompting:** Prompts instruct the LLM to reply *only* using retrieved context.
2. **Context Reranking:** Similarity search returns top-k scored chunks; chunks below confidence threshold are omitted.
3. **Source Citation:** Responses explicitly link back to indexed document titles.

### Q7: What embedding models and chunking strategies are optimal for HR Policy documents?
**Answer:** We use Recursive Character Chunking with a 500-character size and 50-character overlap to preserve semantic context across sentence boundaries. For vector embeddings, we utilize `text-embedding-3-small` (1536 dimensions) or sentence-transformers (`all-MiniLM-L6-v2`).

---

## Part 3: Python FastAPI Backend & Security (50 Q&As)

### Q8: Why choose FastAPI over Django or Flask for AI backend services?
**Answer:** FastAPI provides native Python asynchronous I/O (`async`/`await`), high concurrency, automatic OpenAPI (Swagger) document generation, and Pydantic data validation, making it ideal for low-latency AI streaming responses and asynchronous database queries.

### Q9: How is Zero-Trust Security enforced in this architecture?
**Answer:**
1. **Authentication:** OAuth 2.0 / OIDC integration via Microsoft Entra ID.
2. **Authorization:** Role-Based Access Control (RBAC) enforced on FastAPI routes using JWT tokens.
3. **Data Encryption:** TLS 1.3 in transit and AES-256 for PostgreSQL columns storing sensitive PII/Payroll data.
4. **Audit Logging:** Every user action and API call is logged into `audit_logs` table for SOC 2 and GDPR compliance.

---

## Part 4: Database Design & Power Automate (50 Q&As)

### Q10: How do PostgreSQL and Dataverse co-exist in this solution?
**Answer:** Dataverse serves as the primary system of record for Power Platform components (Copilot Studio, Power Automate, Power Apps). PostgreSQL serves as the enterprise microservices database for complex analytical queries, RAG document metadata, and high-performance backend APIs. Bi-directional sync is maintained via Power Automate connectors.

### Q11: Explain the Power Automate Leave Approval workflow.
**Answer:** When an employee submits a leave request via Copilot Chat, a webhook triggers a Power Automate flow. The flow posts an Adaptive Card approval request to the Manager's Microsoft Teams channel. Upon approval/rejection, the flow updates Dataverse/PostgreSQL and sends an automated Teams notification to the employee.
