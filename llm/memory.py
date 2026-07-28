from typing import List, Dict
from collections import defaultdict

class ConversationMemoryManager:
    """In-memory sliding window conversation memory manager per session."""

    def __init__(self, max_history: int = 10):
        self.max_history = max_history
        self._sessions: Dict[str, List[Dict[str, str]]] = defaultdict(list)

    def add_message(self, session_id: str, role: str, content: str):
        self._sessions[session_id].append({"role": role, "content": content})
        if len(self._sessions[session_id]) > self.max_history * 2:
            self._sessions[session_id] = self._sessions[session_id][-self.max_history * 2:]

    def get_history(self, session_id: str) -> List[Dict[str, str]]:
        return self._sessions.get(session_id, [])

    def clear(self, session_id: str):
        if session_id in self._sessions:
            del self._sessions[session_id]

memory_manager = ConversationMemoryManager()
