from typing import Dict, Any
from agents.base_agent import BaseAgent
from rag.rag_engine import rag_engine

class DocumentSearchAgent(BaseAgent):
    """Specialized AI Agent executing Hybrid RAG semantic search over SharePoint documents and Open Knowledge APIs."""

    def __init__(self):
        super().__init__("DocumentSearchAgent", "Performs RAG semantic search on HR handbook, policies, benefits, and general topics.")

    async def process(self, user_query: str, user_context: Dict[str, Any]) -> Dict[str, Any]:
        rag_res = await rag_engine.query(user_query)
        sources = rag_res.get("sources", [])

        # Build adaptive card for citations if sources are available
        adaptive_card = None
        if sources:
            facts = [{"title": f"Source {i+1}", "value": src} for i, src in enumerate(sources[:3])]
            adaptive_card = {
                "title": "Verified Knowledge Sources",
                "facts": facts
            }

        return {
            "agent": self.name,
            "intent": "RAG_Knowledge_Search",
            "reply": rag_res["answer"],
            "confidence": rag_res["confidence_score"],
            "sources": sources,
            "adaptive_card": adaptive_card
        }

doc_search_agent = DocumentSearchAgent()
