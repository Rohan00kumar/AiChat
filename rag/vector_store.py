import math
import re
from typing import List, Dict, Tuple
from rag.embeddings import embedding_generator

class VectorStore:
    """In-memory Hybrid Vector & Keyword Store with Cosine Similarity Search for RAG context retrieval."""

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

        # Acronym expansion for domain-specific terms
        acronym_map = {
            "wfh": "work from home remote ergonomic",
            "posh": "prevention sexual harassment icc",
            "eap": "mental health counseling lyra",
            "mfa": "multi factor authentication security entra",
            "okr": "objectives key results appraisal rating performance"
        }
        
        expanded_query = query.lower()
        for key, val in acronym_map.items():
            if key in expanded_query:
                expanded_query += f" {val}"

        query_vector = embedding_generator.get_embedding(expanded_query)
        query_words = set(re.findall(r'\w+', expanded_query.lower()))
        
        # Stop words to ignore in keyword matching
        stop_words = {"what", "is", "the", "for", "and", "a", "an", "in", "to", "how", "does", "my", "of", "can", "i"}
        keywords = query_words - stop_words

        scored_docs = []

        for doc in self.documents:
            vec_score = self._cosine_similarity(query_vector, doc["vector"])
            
            # Hybrid Keyword score
            doc_words = set(re.findall(r'\w+', doc["content"].lower()))
            if keywords:
                overlap = len(keywords.intersection(doc_words)) / len(keywords)
            else:
                overlap = 0.0
                
            # Combined hybrid score (70% Vector + 30% Keyword overlap)
            final_score = (vec_score * 0.7) + (overlap * 0.3)
            scored_docs.append((doc, final_score))

        scored_docs.sort(key=lambda x: x[1], reverse=True)
        return scored_docs[:top_k]

    def _cosine_similarity(self, vec1: List[float], vec2: List[float]) -> float:
        dot_product = sum(a * b for a, b in zip(vec1, vec2))
        mag1 = math.sqrt(sum(a * a for a in vec1)) or 1.0
        mag2 = math.sqrt(sum(b * b for b in vec2)) or 1.0
        return dot_product / (mag1 * mag2)

vector_store = VectorStore()
