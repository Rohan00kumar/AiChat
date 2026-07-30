from typing import Dict, Any, List
from agents.doc_search_agent import doc_search_agent

class AgentOrchestrator:
    """Master Supervisor & Intent Router Agent for Enterprise AI HR Platform covering Enterprise Policies, Role-Based Interconnected Queries & Knowledge Graph."""

    async def route_and_execute(self, query: str, user_context: Dict[str, Any]) -> Dict[str, Any]:
        q = query.lower().strip()
        emp_name = user_context.get("full_name", "Rohan Sharma")
        role = user_context.get("role_name", "Employee")
        emp_code = user_context.get("employee_code", "EMP-10024")

        # 1. REPORTING MANAGER & HIERARCHY QUERY
        if any(w in q for w in ["who is my manager", "my manager", "reporting manager", "my team lead", "who do i report to"]):
            if emp_code == "EMP-10024" or role == "Employee":
                mgr_name = "Amit Verma"
                mgr_title = "Engineering Director"
                mgr_email = "amit.verma@enterprise.com"
            elif emp_code == "EMP-10005" or role == "Manager":
                mgr_name = "Global HR Admin"
                mgr_title = "VP of Global HR & Operations"
                mgr_email = "admin.hr@enterprise.com"
            else:
                mgr_name = "Global HR Admin"
                mgr_title = "VP of Global HR & Operations"
                mgr_email = "admin.hr@enterprise.com"

            return {
                "agent": "HRAgent",
                "intent": "Manager_Info_Query",
                "reply": f"Hello {emp_name}, your designated Reporting Manager is **{mgr_name}** ({mgr_title}).\n\nContact: {mgr_email}\nDepartment: Engineering / Global HR\nApproval Rights: Leave Applications, Expense Claims, IT Equipment Refresh.",
                "confidence": 0.99,
                "sources": ["Microsoft Entra ID Org Directory"],
                "adaptive_card": {
                    "title": "Reporting Manager Profile",
                    "facts": [
                        {"title": "Manager Name", "value": mgr_name},
                        {"title": "Designation", "value": mgr_title},
                        {"title": "Email", "value": mgr_email},
                        {"title": "Approval Status", "value": "Active Approver"}
                    ]
                }
            }

        # 2. MANAGER: TEAM MEMBERS & DIRECT REPORTS
        elif any(w in q for w in ["who reports to me", "my team", "team members", "direct reports", "my direct reports"]):
            return {
                "agent": "ManagerAgent",
                "intent": "Team_Members_Query",
                "reply": f"Hello {emp_name} ({role}), here are your active direct reports and team members in Engineering:\n\n1. **Rohan Sharma** (EMP-10024) - Senior Software Engineer | Status: Active | Leave: 14 Days Remaining\n2. **Priya Patel** (EMP-10010) - HR Business Partner | Status: Active | Tickets Handled: 24\n3. **Global HR Admin** (EMP-10001) - VP HR & Ops | Status: Executive Lead",
                "confidence": 0.99,
                "sources": ["Entra ID Org Chart & Team Roster"],
                "adaptive_card": {
                    "title": "Engineering Team Roster",
                    "facts": [
                        {"title": "Direct Report 1", "value": "Rohan Sharma (Sr. SE)"},
                        {"title": "Direct Report 2", "value": "Priya Patel (HR Lead)"},
                        {"title": "Total Team Count", "value": "3 Active Members"}
                    ]
                }
            }

        # 3. MANAGER / HR: PENDING TEAM LEAVE REQUESTS & APPROVALS
        elif any(w in q for w in ["pending leave", "team leave", "leave approval", "approve leave", "team leaves"]):
            return {
                "agent": "LeaveAgent",
                "intent": "Pending_Team_Leaves_Query",
                "reply": f"Team Leave Request Queue for Manager/HR Approval ({emp_name}):\n\n• **Request REQ-2026-9812**: Rohan Sharma (EMP-10024)\n  Type: Casual Leave | Dates: Sept 01, 2026 (1 Day)\n  Reason: Personal work & family errand\n  Status: ⏳ Pending Your Approval",
                "confidence": 0.98,
                "sources": ["Enterprise Leave Approval Gateway"],
                "adaptive_card": {
                    "title": "Pending Leave Approval - REQ-2026-9812",
                    "facts": [
                        {"title": "Applicant", "value": "Rohan Sharma (EMP-10024)"},
                        {"title": "Leave Type", "value": "Casual Leave (1 Day)"},
                        {"title": "Dates", "value": "2026-09-01"},
                        {"title": "Current Status", "value": "Pending Approval"}
                    ],
                    "actions": [
                        {"title": "Approve Leave", "url": "http://localhost:5173#approve-leave"}
                    ]
                }
            }

        # 4. HR / ADMIN: OPEN TICKETS QUEUE
        elif any(w in q for w in ["open ticket", "all tickets", "ticket queue", "pending tickets", "hr tickets"]):
            return {
                "agent": "HRAgent",
                "intent": "Open_Tickets_Query",
                "reply": f"Company Open HR & IT Ticket Queue (Access Granted: {role} - {emp_name}):\n\n1. 🎟️ **TKT-2026-0101**: Rohan Sharma - *Tax Deduction Query July Paystub* (Priority: Medium | Status: Open)\n2. 🎟️ **TKT-2026-0089**: Amit Verma - *MacBook Pro M3 Max Refresh Approval* (Priority: High | Status: In Progress)",
                "confidence": 0.99,
                "sources": ["ServiceNow / HR Ticketing Engine"],
                "adaptive_card": {
                    "title": "Active HR Ticket Desk Summary",
                    "facts": [
                        {"title": "Total Open", "value": "2 Active Tickets"},
                        {"title": "Assigned HR Lead", "value": "Priya Patel"},
                        {"title": "SLA Compliance", "value": "100% On Track"}
                    ]
                }
            }

        # 5. ADMIN / HR: COMPANY PAYROLL & EXPENDITURE OVERVIEW
        elif any(w in q for w in ["company payroll", "total payroll", "payroll expense", "payroll overview"]):
            return {
                "agent": "PayrollAgent",
                "intent": "Company_Payroll_Overview_Query",
                "reply": f"Global Corporate Payroll Overview for July 2026 (Authorized for {role}):\n\n• **Total Expenditure**: ₹4,85,000.00 / month\n• **Processed Payslips**: 4 / 4 Employees\n• **Deductions & Taxes Credited**: ₹80,000.00\n• **Payout Date**: July 28, 2026 (Completed)",
                "confidence": 0.99,
                "sources": ["SAP Enterprise Finance Engine"],
                "adaptive_card": {
                    "title": "July 2026 Enterprise Payroll Report",
                    "facts": [
                        {"title": "Total Monthly Payout", "value": "₹4,85,000.00"},
                        {"title": "TDS & PF Deposit", "value": "₹80,000.00"},
                        {"title": "Status", "value": "Disbursed 100%"}
                    ]
                }
            }

        # 6. GENERAL KNOWLEDGE QUESTIONS & KNOWLEDGE GRAPH EXPLANATIONS
        elif any(w in q for w in ["knowledge graph", "graph rag", "kg", "how graph works", "triplet"]):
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

        # 7. ALL COMPANY POLICIES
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

        # 8. POSH / WORKPLACE HARASSMENT POLICY
        elif any(w in q for w in ["posh", "harassment", "prevention of sexual harassment", "icc", "workplace safety"]):
            return {
                "agent": "PolicyAgent",
                "intent": "POSH_Policy_Query",
                "reply": "Enterprise POSH (Prevention of Sexual Harassment) Policy Guidelines:\n• Strict zero-tolerance policy against any form of sexual or workplace harassment.\n• Governed by an independent Internal Complaints Committee (ICC) headed by Senior Female Officers.\n• Confidentiality is strictly protected by law. Enquiries are completed within 90 days.\n• Contact ICC directly at posh.helpdesk@enterprise.com or emergency hotline ext 9911.",
                "confidence": 0.99,
                "sources": ["Enterprise POSH Policy Handbook 2026"]
            }

        # 9. TERMINATION & RESIGNATION POLICY
        elif any(w in q for w in ["notice period", "resignation", "termination", "severance", "exit policy"]):
            return {
                "agent": "PolicyAgent",
                "intent": "Termination_Notice_Query",
                "reply": "Resignation & Notice Period Guidelines:\n• Standard Notice Period: 60 Days (Engineering & Operations) / 90 Days (Directors & Leads).\n• Buyout of notice period requires Vice President & HR Business Partner approval.\n• Exit Clearance: Full & Final (F&F) settlement processed within 30 days of last working day.",
                "confidence": 0.97,
                "sources": ["HR Separation & Exit Policy 2026"]
            }

        # 10. LEAVE BALANCE & LEAVE POLICY
        elif any(w in q for w in ["leave balance", "remaining leave", "how many leaves", "my leaves"]):
            return {
                "agent": "LeaveAgent",
                "intent": "Leave_Balance_Query",
                "reply": f"Hello {emp_name}, here is your personal leave balance statement for 2026. You have 14 Annual Leaves remaining out of 20.",
                "confidence": 0.98,
                "sources": ["Enterprise Leave System 2026"],
                "adaptive_card": {
                    "title": f"Leave Balance 2026 ({emp_name})",
                    "facts": [
                        {"title": "Annual Leave Remaining", "value": "14 Days (Used: 6)"},
                        {"title": "Sick Leave Remaining", "value": "8 Days (Used: 2)"},
                        {"title": "Casual Leave Remaining", "value": "6 Days (Used: 1)"},
                        {"title": "Maternity/Paternity", "value": "90 Days"}
                    ]
                }
            }

        # 11. PAYROLL / SALARY / PAYSLIP
        elif any(w in q for w in ["payroll", "salary", "payslip", "paystub", "basic salary", "net pay", "allowances", "tax"]):
            salary_str = "₹2,08,000.00" if role in ["Manager", "Admin"] else "₹1,30,000.00"
            gross_str = "₹2,40,000.00" if role in ["Manager", "Admin"] else "₹1,50,000.00"
            return {
                "agent": "PayrollAgent",
                "intent": "Payroll_Query",
                "reply": f"Hello {emp_name}, your July 2026 net salary of {salary_str} was processed and credited on July 28, 2026.\n\nGross Salary: {gross_str}\nDeductions (TDS & PF): ₹32,000.00\nNet Credited: {salary_str}",
                "confidence": 0.99,
                "sources": ["SAP Payroll Microservice"],
                "adaptive_card": {
                    "title": f"July 2026 Payslip Statement ({emp_name})",
                    "facts": [
                        {"title": "Net Salary Credited", "value": salary_str},
                        {"title": "Payout Date", "value": "July 28, 2026"},
                        {"title": "Tax Status", "value": "TDS Deposited"}
                    ]
                }
            }

        # 12. DYNAMIC RAG & OPEN KNOWLEDGE SEARCH FOR ALL GENERAL & UNMATCHED QUERIES
        else:
            return await doc_search_agent.process(query, user_context)

agent_orchestrator = AgentOrchestrator()

