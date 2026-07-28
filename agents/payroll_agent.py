from typing import Dict, Any
from agents.base_agent import BaseAgent

class PayrollAgent(BaseAgent):
    """Specialized AI Agent handling Salary Payslips, Allowances, Tax Deductions, and Compensation in Indian Rupees (₹)."""

    def __init__(self):
        super().__init__("PayrollAgent", "Handles salary queries, payslips, and tax breakdown in INR.")

    async def process(self, user_query: str, user_context: Dict[str, Any]) -> Dict[str, Any]:
        emp_name = user_context.get("full_name", "Rohan Sharma")
        
        adaptive_card = {
            "$schema": "http://adaptivecards.io/schemas/adaptive-card.json",
            "type": "AdaptiveCard",
            "version": "1.4",
            "body": [
                {
                    "type": "TextBlock",
                    "text": f"July 2026 Salary Payslip Statement - {emp_name}",
                    "weight": "Bolder",
                    "size": "Medium",
                    "color": "Good"
                },
                {
                    "type": "FactSet",
                    "facts": [
                        {"title": "Basic Salary:", "value": "₹95,000.00"},
                        {"title": "House Rent Allowance (HRA):", "value": "₹38,000.00"},
                        {"title": "Special Allowance:", "value": "₹17,000.00"},
                        {"title": "PF & Tax Deductions:", "value": "-₹20,000.00"},
                        {"title": "Net Salary Credited:", "value": "₹1,30,000.00"}
                    ]
                }
            ],
            "actions": [
                {
                    "type": "Action.OpenUrl",
                    "title": "Download Form-16 & Payslip PDF",
                    "url": "https://enterprise.sharepoint.com/payroll/july2026_payslip.pdf"
                }
            ]
        }

        reply_text = f"Hello {emp_name}, your net salary of ₹1,30,000.00 for July 2026 was processed and credited to your account on July 28, 2026.\n\nGross Salary: ₹1,50,000.00\nDeductions (TDS & PF): ₹20,000.00\nNet Salary: ₹1,30,000.00"

        return {
            "agent": self.name,
            "intent": "Payroll_Query",
            "reply": reply_text,
            "confidence": 0.98,
            "adaptive_card": adaptive_card
        }
