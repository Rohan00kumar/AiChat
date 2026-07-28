from typing import List, Dict

class TextSplitter:
    """Recursive Character and Semantic Text Splitter for RAG chunking."""

    def __init__(self, chunk_size: int = 500, chunk_overlap: int = 50):
        self.chunk_size = chunk_size
        self.chunk_overlap = chunk_overlap

    def split_text(self, text: str, source_metadata: Dict = None) -> List[Dict]:
        if not text:
            return []

        chunks = []
        start = 0
        text_length = len(text)
        chunk_idx = 0

        while start < text_length:
            end = min(start + self.chunk_size, text_length)
            chunk_str = text[start:end]
            
            chunk_metadata = {
                "chunk_index": chunk_idx,
                "start_char": start,
                "end_char": end
            }
            if source_metadata:
                chunk_metadata.update(source_metadata)

            chunks.append({
                "content": chunk_str,
                "metadata": chunk_metadata
            })
            
            chunk_idx += 1
            start += self.chunk_size - self.chunk_overlap

        return chunks
