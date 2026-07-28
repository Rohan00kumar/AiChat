from typing import Dict, List, Any
from rag.vector_store import vector_store
from rag.text_splitter import TextSplitter
from llm.providers import LLMProvider
from llm.prompts import RAG_GROUNDED_ANSWER_PROMPT

class RAGEngine:
    """Complete RAG Pipeline: Chunking -> Embedding -> Vector Store -> Hybrid Search -> Grounded LLM Generation."""

    def __init__(self):
        self.splitter = TextSplitter()
        self.llm = LLMProvider()
        self._seed_default_knowledge()

    def _seed_default_knowledge(self):
        """Populate initial HR policies into vector index."""
        policy_texts = [
            {
                "title": "Enterprise Annual Leave & Vacation Policy 2026",
                "content": "All full-time employees receive 20 days of annual leave per calendar year. Leave carries over up to a maximum of 5 unused days into the first quarter of the following year. Medical certificate is required for sick leaves exceeding 3 consecutive business days."
            },
            {
                "title": "Work From Home & Flexible Remote Policy",
                "content": "Employees may work remotely up to 2 days per week upon manager approval. Equipment reimbursement of up to $500 is provided for home ergonomic setups once every two years."
            },
            {
                "title": "Travel & Expense Reimbursement Policy 2026",
                "content": "Business travel requires pre-approval from Department Director 7 days prior. Daily per diem rate is $85 for domestic travel and $140 for international travel. Receipts must be submitted via Concur within 15 days of return."
            },
            {
                "title": "Health & Medical Benefits Policy",
                "content": "Comprehensive health insurance covers employee and up to 3 dependents under Enterprise Preferred Provider Plan. Dental and vision coverage are 100% employer-sponsored with a $15 co-pay per visit."
            }
        ]
        
        for doc in policy_texts:
            chunks = self.splitter.split_text(doc["content"], source_metadata={"title": doc["title"]})
            vector_store.add_documents(chunks)

    async def query(self, user_query: str) -> Dict[str, Any]:
        results = vector_store.similarity_search(user_query, top_k=2)
        
        if not results or results[0][1] < 0.15:
            context = "No specific policy document found matching query."
            sources = []
        else:
            context_blocks = [res[0]["content"] for res in results]
            context = "\n---\n".join(context_blocks)
            sources = [res[0]["metadata"].get("title", "HR Handbook") for res in results]

        system_prompt = "You are the Enterprise HR Knowledge Bot. Respond clearly using provided policy context."
        answer = await self.llm.generate_response(system_prompt, user_query, context)

        return {
            "answer": answer,
            "context_used": context,
            "sources": sources,
            "confidence_score": results[0][1] if results else 0.5
        }

rag_engine = RAGEngine()
