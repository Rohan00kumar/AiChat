import os
import math
from typing import List

class EmbeddingGenerator:
    """Vector Embeddings Generator supporting OpenAI text-embedding-3-small and local deterministic fallback vectors."""

    def __init__(self, dimension: int = 384):
        self.dimension = dimension

    def get_embedding(self, text: str) -> List[float]:
        # Try OpenAI API if key available
        if os.getenv("OPENAI_API_KEY"):
            try:
                from openai import OpenAI
                client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))
                res = client.embeddings.create(input=[text], model="text-embedding-3-small")
                return res.data[0].embedding
            except Exception:
                pass

        # Deterministic lightweight pseudo-embedding vector for offline / testing environments
        words = text.lower().split()
        vector = [0.0] * self.dimension
        for i, word in enumerate(words):
            hash_val = hash(word)
            vector[hash_val % self.dimension] += 1.0 / (i + 1)
        
        # Normalize
        norm = math.sqrt(sum(x * x for x in vector)) or 1.0
        return [x / norm for x in vector]

embedding_generator = EmbeddingGenerator()
