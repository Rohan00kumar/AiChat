from typing import Dict, List, Any
from rag.vector_store import vector_store
from rag.text_splitter import TextSplitter
from rag.open_knowledge import open_knowledge_service
from llm.providers import LLMProvider
from llm.prompts import RAG_GROUNDED_ANSWER_PROMPT

class RAGEngine:
    """Complete RAG Pipeline: Chunking -> Hybrid Embedding Search -> Open Knowledge API -> Grounded LLM Generation."""

    def __init__(self):
        self.splitter = TextSplitter(chunk_size=400, chunk_overlap=40)
        self.llm = LLMProvider()
        self._seed_comprehensive_knowledge()

    def _seed_comprehensive_knowledge(self):
        """Populate extensive enterprise policies, IT guidelines, and technology handbooks into vector index."""
        policy_texts = [
            {
                "title": "Enterprise Annual Leave & Attendance Policy 2026",
                "content": "All full-time employees receive 20 days of annual leave, 10 sick leaves, and 7 casual leaves per calendar year. Leave carries over up to a maximum of 5 unused annual leaves into Q1 of the following year. Medical certificate is mandatory for sick leaves exceeding 3 consecutive business days."
            },
            {
                "title": "Work From Home & Flexible Remote Work Policy",
                "content": "Employees may work remotely up to 2 days per week with manager approval. One-time equipment reimbursement of up to ₹25,000 / $300 is provided for home ergonomic setups (monitors, chairs, standing desks) every two years."
            },
            {
                "title": "Travel & Expense Reimbursement Policy 2026",
                "content": "Business travel requires pre-approval from Department Director 7 days prior. Daily per diem rate is ₹3,500 ($45) for domestic travel and $85 for international travel. Receipts must be submitted via SAP Concur within 15 days of return."
            },
            {
                "title": "Group Health Insurance & Medical Coverage Policy",
                "content": "Comprehensive health insurance covers employee and up to 3 dependents (Spouse + 2 Children) under Enterprise Floater Plan up to ₹5,00,000 per annum. Dental and vision coverage are 100% employer-sponsored with cashless hospitalization across 6,000+ network hospitals."
            },
            {
                "title": "POSH & Prevention of Sexual Harassment Policy",
                "content": "Enterprise maintains a strict zero-tolerance policy against any workplace harassment or discrimination. Governed by an Internal Complaints Committee (ICC) headed by Senior Officers. Enquiries are completed confidentially within 90 days. Contact: posh.helpdesk@enterprise.com."
            },
            {
                "title": "IT & Information Security Policy 2026",
                "content": "All corporate laptops must run BitLocker disk encryption and CrowdStrike EDR. Multi-Factor Authentication (MFA) via Microsoft Authenticator is required for all Entra ID logins. Password rotation is mandated every 90 days. Report phishing to security@enterprise.com."
            },
            {
                "title": "Notice Period & Resignation Exit Policy",
                "content": "Standard notice period is 60 days for ICs/Engineers and 90 days for Managers and Directors. Notice period buyout requires VP approval. Full & Final (F&F) settlement and PF transfer clearance are processed within 30 days of the last working day."
            },
            {
                "title": "Performance Appraisal & Promotion Policy",
                "content": "Performance reviews are conducted bi-annually in June and December based on OKR (Objectives and Key Results) achievements. Rating scale: 1 (Unsatisfactory) to 5 (Outstanding). Promotions require consecutive 4+ ratings over 2 review cycles."
            },
            {
                "title": "Learning & Certification Reimbursement Policy",
                "content": "Employees receive unlimited access to LinkedIn Learning and Udemy for Business. Annual certification allowance of up to ₹50,000 / $600 covers AWS, Azure, GCP, PMP, and CISSP exams upon manager endorsement. 5 days paid study leave per year."
            },
            {
                "title": "Employee Assistance Program & Mental Health Policy",
                "content": "Enterprise provides 24/7 confidential psychological counseling and mental health support via 1-to-1 video/phone calls through the Lyra Health EAP portal. 3 free sessions per year per employee and immediate family members."
            },
            {
                "title": "Parental & Maternity/Paternity Leave Policy",
                "content": "Maternity leave provides 26 weeks (182 days) fully paid leave for female employees. Paternity leave provides 4 weeks (28 days) fully paid leave for male/adoptive parents, applicable within 6 months of child birth or adoption."
            },
            {
                "title": "Code of Conduct & Gift Acceptance Policy",
                "content": "Employees must maintain high ethical standards and avoid conflicts of interest. Acceptance of gifts from vendors or clients exceeding $50 / ₹4,000 value is strictly prohibited unless declared to the Compliance Officer."
            },
            {
                "title": "Enterprise AI, RAG & Graph-RAG Architecture Overview",
                "content": "The Enterprise AI Platform utilizes a hybrid multi-agent supervisor architecture. It combines Vector RAG (semantic embeddings with similarity search) and Graph-RAG (structured Neo4j entity-relation triplets) with Open Knowledge APIs to deliver 100% grounded answers."
            }
        ]

        for doc in policy_texts:
            full_text = f"Policy Document: {doc['title']}\n{doc['content']}"
            chunks = self.splitter.split_text(full_text, source_metadata={"title": doc["title"]})
            vector_store.add_documents(chunks)

    async def query(self, user_query: str) -> Dict[str, Any]:
        results = vector_store.similarity_search(user_query, top_k=2)
        top_score = results[0][1] if results else 0.0

        sources = []
        context_blocks = []

        # High/Moderate confidence match in local Enterprise Knowledge Base
        if results and top_score >= 0.25:
            for res in results:
                context_blocks.append(res[0]["content"])
                src = res[0]["metadata"].get("title", "Enterprise HR Manual")
                if src not in sources:
                    sources.append(src)
            context = "\n---\n".join(context_blocks)
            confidence = min(0.99, max(0.75, top_score))
        else:
            # Fallback to Open Knowledge API (Wikipedia / General Facts)
            open_data = open_knowledge_service.fetch_general_knowledge(user_query)
            if open_data:
                context = f"Topic: {open_data['title']}\nSummary: {open_data['content']}\nReference URL: {open_data['url']}"
                sources = [open_data["source_name"]]
                confidence = 0.90
            else:
                context = "No specific enterprise policy or external reference document matches this exact query."
                sources = ["Enterprise HR & IT Knowledge Base"]
                confidence = 0.50

        system_prompt = (
            "You are the Enterprise AI Copilot. Respond in clear, professional Markdown format. "
            "If context is provided, synthesize it accurately with bullet points and clear facts."
        )
        answer = await self.llm.generate_response(system_prompt, user_query, context)

        return {
            "answer": answer,
            "context_used": context,
            "sources": sources,
            "confidence_score": confidence
        }

rag_engine = RAGEngine()
