from typing import Dict, Any
from agents.base_agent import BaseAgent

class LeaveAgent(BaseAgent):
    """Specialized AI Agent handling Leave Balances, Vacation Requests, and Leave Policies."""

    def __init__(self):
        super().__init__("LeaveAgent", "Handles vacation balances, sick leaves, and leave application flows.")

    async def process(self, user_query: str, user_context: Dict[str, Any]) -> Dict[str, Any]:
        emp_name = user_context.get("full_name", "Employee")
        
        # Adaptive Card payload for Leave Balance display
        adaptive_card = {
            "$schema": "http://adaptivecards.io/schemas/adaptive-card.json",
            "type": "AdaptiveCard",
            "version": "1.4",
            "body": [
                {
                    "type": "TextBlock",
                    "text": f"Leave Balance Summary for {emp_name}",
                    "weight": "Bolder",
                    "size": "Medium",
                    "color": "Accent"
                },
                {
                    "type": "FactSet",
                    "facts": [
                        {"title": "Annual Leave Remaining:", "value": "14 Days (Used: 6)"},
                        {"title": "Sick Leave Remaining:", "value": "8 Days (Used: 2)"},
                        {"title": "Casual Leave Remaining:", "value": "6 Days (Used: 1)"},
                        {"title": "Maternity/Paternity:", "value": "90 Days"}
                    ]
                }
            ],
            "actions": [
                {
                    "type": "Action.Submit",
                    "title": "Apply Annual Leave",
                    "data": {"action": "apply_leave", "type": "Annual"}
                }
            ]
        }

        reply_text = f"Hello {emp_name}, here is your current leave balance statement for 2026. You have 14 Annual Leaves remaining."

        return {
            "agent": self.name,
            "intent": "Leave_Balance_Query",
            "reply": reply_text,
            "confidence": 0.98,
            "adaptive_card": adaptive_card
        }
