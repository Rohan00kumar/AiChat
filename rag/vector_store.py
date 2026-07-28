from typing import List, Dict, Tuple
from rag.embeddings import embedding_generator

class VectorStore:
    """In-memory Vector Store with Cosine Similarity Search for RAG context retrieval."""

    def __init__(self):
        self.documents: List[Dict] = []

    def add_documents(self, chunks: List[Dict]):
        for chunk in chunks:
            vector = embedding_generator.get_embedding(chunk["content"])
            self.documents.append({
                "content": chunk["content"],
                "metadata": chunk.get("metadata", {}),
                "vector": vector
            })

    def similarity_search(self, query: str, top_k: int = 3) -> List[Tuple[Dict, float]]:
        if not self.documents:
            return []

        query_vector = embedding_generator.get_embedding(query)
        scored_docs = []

        for doc in self.documents:
            score = self._cosine_similarity(query_vector, doc["vector"])
            scored_docs.append((doc, score))

        scored_docs.sort(key=lambda x: x[1], reverse=True)
        return scored_docs[:top_k]

    def _cosine_similarity(self, vec1: List[float], vec2: List[float]) -> float:
        dot_product = sum(a * b for a, b in zip(vec1, vec2))
        mag1 = math.sqrt(sum(a * a for a in vec1)) or 1.0
        mag2 = math.sqrt(sum(b * b for b in vec2)) or 1.0
        return dot_product / (mag1 * mag2)

import math
vector_store = VectorStore()
