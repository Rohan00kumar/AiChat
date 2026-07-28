from typing import Dict, Any
from agents.base_agent import BaseAgent
from rag.rag_engine import rag_engine

class DocumentSearchAgent(BaseAgent):
    """Specialized AI Agent executing RAG semantic search over SharePoint & HR documents."""

    def __init__(self):
        super().__init__("DocumentSearchAgent", "Performs RAG semantic search on HR handbook, policies, and benefits.")

    async def process(self, user_query: str, user_context: Dict[str, Any]) -> Dict[str, Any]:
        rag_res = await rag_engine.query(user_query)

        return {
            "agent": self.name,
            "intent": "RAG_Knowledge_Search",
            "reply": rag_res["answer"],
            "confidence": rag_res["confidence_score"],
            "sources": rag_res["sources"],
            "adaptive_card": None
        }
