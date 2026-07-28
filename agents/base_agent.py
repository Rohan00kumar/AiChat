from abc import ABC, abstractmethod
from typing import Dict, Any
from llm.providers import LLMProvider

class BaseAgent(ABC):
    """Abstract Base Class for Domain-Specific Enterprise AI Agents."""

    def __init__(self, name: str, description: str):
        self.name = name
        self.description = description
        self.llm = LLMProvider()

    @abstractmethod
    async def process(self, user_query: str, user_context: Dict[str, Any]) -> Dict[str, Any]:
        pass
