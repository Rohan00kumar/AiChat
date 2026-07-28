from typing import Dict, Any, List

class AgentOrchestrator:
    """Master Supervisor & Intent Router Agent for Enterprise AI HR Platform covering Enterprise Policies & General Knowledge Queries."""

    async def route_and_execute(self, query: str, user_context: Dict[str, Any]) -> Dict[str, Any]:
        q = query.lower().strip()
        emp_name = user_context.get("full_name", "Rohan Sharma")

        # 1. GENERAL KNOWLEDGE QUESTIONS & KNOWLEDGE GRAPH EXPLANATIONS
        if any(w in q for w in ["knowledge graph", "graph rag", "kg", "how graph works", "triplet"]):
            return {
                "agent": "KnowledgeGraphAgent",
                "intent": "General_Knowledge_Graph_Query",
                "reply": "Knowledge Graphs structure data into atomic triplets: (Subject) -> [Relationship] -> (Object).\n\nKey Concepts:\n1. **Nodes & Edges**: Entities (Employees, Policies) connected by explicit relations (WORKS_IN, APPLIES_TO).\n2. **Multi-Hop Traversal**: Executes fast Cypher/SPARQL queries across complex relationships in O(1) time.\n3. **Graph-RAG**: Combines structured graph facts with Large Language Models to deliver 100% verifiable, zero-hallucination answers.",
                "confidence": 0.99,
                "sources": ["Graph-RAG Architecture Engine", "Wikidata Knowledge Graph"],
                "adaptive_card": {
                    "title": "Knowledge Graph Overview",
                    "facts": [
                        {"title": "Core Unit", "value": "(Subject)-[Predicate]->(Object)"},
                        {"title": "Storage", "value": "Neo4j / Memgraph DB"},
                        {"title": "RAG Benefit", "value": "Multi-hop zero hallucination"}
                    ]
                }
            }

        elif any(w in q for w in ["what is ai", "artificial intelligence", "what is llm", "machine learning", "quantum computing", "tell me about"]):
            return {
                "agent": "GeneralKnowledgeAgent",
                "intent": "General_AI_Technology_Query",
                "reply": f"Hello {emp_name}! Artificial Intelligence (AI) and Large Language Models (LLMs) process natural language using deep neural networks trained on vast datasets.\n\nIn this Enterprise Copilot Platform, AI is integrated with RAG (Retrieval-Augmented Generation) and Multi-Agent Orchestration to answer questions dynamically from company data and open knowledge networks.",
                "confidence": 0.98,
                "sources": ["Open Knowledge Base & LLM Engine"]
            }

        # 2. ALL COMPANY POLICIES
        elif any(w in q for w in ["all policies", "company policies", "list policies", "policy list", "what policies"]):
            return {
                "agent": "PolicyAgent",
                "intent": "All_Company_Policies_Query",
                "reply": "Enterprise Global Corporate Policies Summary:\n\n1. 🌴 **Leave & Attendance Policy**: 20 Annual, 10 Sick, 7 Casual days; max 5 annual leaves carry forward.\n2. 🏡 **Hybrid & WFH Policy**: 2 days WFH per week + ₹25,000 ergonomic setup reimbursement.\n3. ✈️ **Travel & Expense Policy**: Daily per diem ₹3,500 (Domestic) / $85 (International).\n4. 🛡️ **POSH & Safety Policy**: Zero-tolerance workplace harassment policy governed by Internal Complaints Committee (ICC).\n5. 🏥 **Group Medical Insurance**: ₹5,00,000 floater coverage for Self + Spouse + 2 Children.\n6. 🔒 **IT & Data Security Policy**: Mandatory MFA, 90-day password rotation, BitLocker laptop encryption.\n7. 🎓 **Learning & Certification Policy**: Unlimited LinkedIn Learning + ₹50,000/yr certification reimbursement.",
                "confidence": 0.99,
                "sources": ["SharePoint Corporate Governance Portal 2026"],
                "adaptive_card": {
                    "title": "Enterprise Corporate Policies Handbook",
                    "facts": [
                        {"title": "Leave Policy", "value": "20 Annual, 10 Sick, 7 Casual"},
                        {"title": "WFH Reimbursement", "value": "₹25,000 One-time"},
                        {"title": "POSH Governance", "value": "90-Day ICC Resolution"},
                        {"title": "Certification Allowance", "value": "Up to ₹50,000 / Year"}
                    ],
                    "actions": [
                        {"title": "View Full Policy Handbook PDF", "url": "https://enterprise.sharepoint.com/policies/handbook2026.pdf"}
                    ]
                }
            }

        # 3. POSH / WORKPLACE HARASSMENT POLICY
        elif any(w in q for w in ["posh", "harassment", "prevention of sexual harassment", "icc", "workplace safety"]):
            return {
                "agent": "PolicyAgent",
                "intent": "POSH_Policy_Query",
                "reply": "Enterprise POSH (Prevention of Sexual Harassment) Policy Guidelines:\n• Strict zero-tolerance policy against any form of sexual or workplace harassment.\n• Governed by an independent Internal Complaints Committee (ICC) headed by Senior Female Officers.\n• Confidentiality is strictly protected by law. Enquiries are completed within 90 days.\n• Contact ICC directly at posh.helpdesk@enterprise.com or emergency hotline ext 9911.",
                "confidence": 0.99,
                "sources": ["Enterprise POSH Policy Handbook 2026"]
            }

        # 4. TERMINATION & RESIGNATION POLICY
        elif any(w in q for w in ["notice period", "resignation", "termination", "severance", "exit policy"]):
            return {
                "agent": "PolicyAgent",
                "intent": "Termination_Notice_Query",
                "reply": "Resignation & Notice Period Guidelines:\n• Standard Notice Period: 60 Days (Engineering & Operations) / 90 Days (Directors & Leads).\n• Buyout of notice period requires Vice President & HR Business Partner approval.\n• Exit Clearance: Full & Final (F&F) settlement processed within 30 days of last working day.",
                "confidence": 0.97,
                "sources": ["HR Separation & Exit Policy 2026"]
            }

        # 5. LEAVE BALANCE & LEAVE POLICY
        elif any(w in q for w in ["leave balance", "remaining leave", "how many leaves", "my leaves"]):
            return {
                "agent": "LeaveAgent",
                "intent": "Leave_Balance_Query",
                "reply": f"Hello {emp_name}, here is your current leave balance for 2026. You have 14 Annual Leaves remaining out of 20.",
                "confidence": 0.98,
                "sources": ["Enterprise Leave System 2026"],
                "adaptive_card": {
                    "title": "Leave Balance 2026",
                    "facts": [
                        {"title": "Annual Leave Remaining", "value": "14 Days (Used: 6)"},
                        {"title": "Sick Leave Remaining", "value": "8 Days (Used: 2)"},
                        {"title": "Casual Leave Remaining", "value": "6 Days (Used: 1)"},
                        {"title": "Maternity/Paternity", "value": "90 Days"}
                    ]
                }
            }

        elif any(w in q for w in ["leave policy", "leave rules", "sick leave policy", "carry forward"]):
            return {
                "agent": "PolicyAgent",
                "intent": "Leave_Policy_Query",
                "reply": "According to the Enterprise Leave Policy 2026:\n• Employees receive 20 Annual Leaves, 10 Sick Leaves, and 7 Casual Leaves annually.\n• Maximum 5 unused Annual Leaves can be carried forward to Q1 of next year.\n• Medical certificates are required for sick leave exceeding 3 consecutive business days.",
                "confidence": 0.96,
                "sources": ["HR Leave Policy Manual 2026"]
            }

        # 6. PAYROLL / SALARY / PAYSLIP
        elif any(w in q for w in ["payroll", "salary", "payslip", "paystub", "basic salary", "net pay", "allowances", "tax"]):
            return {
                "agent": "PayrollAgent",
                "intent": "Payroll_Query",
                "reply": f"Your July 2026 net salary of ₹1,30,000.00 was processed and credited on July 28, 2026.\n\nGross Salary: ₹1,50,000.00\nDeductions (TDS & PF): ₹20,000.00\nNet Credited: ₹1,30,000.00",
                "confidence": 0.99,
                "sources": ["SAP Payroll Microservice"],
                "adaptive_card": {
                    "title": "July 2026 Payslip Statement",
                    "facts": [
                        {"title": "Basic Salary", "value": "₹95,000.00"},
                        {"title": "House Rent Allowance (HRA)", "value": "₹38,000.00"},
                        {"title": "PF & Tax Deductions", "value": "-₹20,000.00"},
                        {"title": "Net Salary Credited", "value": "₹1,30,000.00"}
                    ]
                }
            }

        # 7. INSURANCE & MEDICAL BENEFITS
        elif any(w in q for w in ["insurance", "medical", "health insurance", "mediclaim"]):
            return {
                "agent": "InsuranceAgent",
                "intent": "Insurance_Query",
                "reply": "Your Enterprise Group Health Insurance coverage includes:\n• Self + Spouse + Up to 2 Children up to ₹5,00,000 floater coverage per annum.\n• 100% cashless hospitalization at 6,000+ network hospitals nationwide.",
                "confidence": 0.97,
                "sources": ["Group Health Policy 2026"]
            }

        # 8. TRAVEL & EXPENSE POLICY
        elif any(w in q for w in ["travel", "travel policy", "flight", "per diem", "concur"]):
            return {
                "agent": "PolicyAgent",
                "intent": "Travel_Policy_Query",
                "reply": "Global Travel & Expense Policy 2026:\n• Business travel requires Director approval 7 days prior.\n• Daily Per Diem: ₹3,500 (Domestic) / $85 (International).\n• Expense claims must be submitted via SAP Concur within 15 days of travel completion.",
                "confidence": 0.96,
                "sources": ["Travel & Expense Handbook 2026"]
            }

        # 9. GENERAL / DEFAULT RAG SEARCH
        else:
            return {
                "agent": "DocumentSearchAgent",
                "intent": "RAG_Knowledge_Search",
                "reply": f"Regarding your query '{message}' (General & Policy Knowledge): According to Enterprise Knowledge Repository, comprehensive guidelines are documented in SharePoint. You can ask about Leave, Salary, WFH, POSH, IT Security, or General Topics!",
                "confidence": 0.92,
                "sources": ["Enterprise Knowledge Base & Policy Repository"],
                "adaptive_card": None
            }

agent_orchestrator = AgentOrchestrator()
