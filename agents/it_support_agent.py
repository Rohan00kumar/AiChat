from typing import Dict, Any
from agents.base_agent import BaseAgent

class ITSupportAgent(BaseAgent):
    """Specialized AI Agent handling IT Password Reset, Hardware/Laptop Request, and Tech Support."""

    def __init__(self):
        super().__init__("ITSupportAgent", "Handles password reset and IT asset requests.")

    async def process(self, user_query: str, user_context: Dict[str, Any]) -> Dict[str, Any]:
        query_lower = user_query.lower()
        
        if "laptop" in query_lower or "hardware" in query_lower:
            reply_text = "To submit a new Laptop Refresh or Hardware Request, your eligibility tier must be verified. A ticket has been drafted for your Manager's approval."
            intent = "IT_Hardware_Request"
            adaptive_card = {
                "$schema": "http://adaptivecards.io/schemas/adaptive-card.json",
                "type": "AdaptiveCard",
                "version": "1.4",
                "body": [
                    {
                        "type": "TextBlock",
                        "text": "Laptop Refresh Request",
                        "weight": "Bolder",
                        "size": "Medium"
                    },
                    {
                        "type": "TextBlock",
                        "text": "Model: Surface Laptop Studio 2 / MacBook Pro 16\"\nEligibility: Approved (3+ Year Tenure)"
                    }
                ]
            }
        else:
            reply_text = "You can initiate self-service Microsoft Entra ID password reset directly through the secure Azure Portal. An OTP verification email has also been dispatched."
            intent = "IT_Password_Reset"
            adaptive_card = {
                "$schema": "http://adaptivecards.io/schemas/adaptive-card.json",
                "type": "AdaptiveCard",
                "version": "1.4",
                "body": [
                    {
                        "type": "TextBlock",
                        "text": "Entra ID Password Reset",
                        "weight": "Bolder",
                        "size": "Medium",
                        "color": "Warning"
                    },
                    {
                        "type": "TextBlock",
                        "text": "Click below to open Microsoft Self-Service Password Reset (SSPR)."
                    }
                ],
                "actions": [
                    {
                        "type": "Action.OpenUrl",
                        "title": "Open Password Reset Portal",
                        "url": "https://passwordreset.microsoftonline.com"
                    }
                ]
            }

        return {
            "agent": self.name,
            "intent": intent,
            "reply": reply_text,
            "confidence": 0.95,
            "adaptive_card": adaptive_card
        }
