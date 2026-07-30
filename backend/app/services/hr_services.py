from typing import Dict, Any, List
from datetime import date

class HRDataService:
    """Service layer for HR Business Logic, Interconnected User Roles, Leave Management, and Payroll queries in INR."""

    # Mock user store for data correlation
    ROSTER = [
        {
            "user_id": "11111111-1111-1111-1111-111111111111",
            "employee_code": "EMP-10024",
            "full_name": "Rohan Sharma",
            "email": "rohan.sharma@enterprise.com",
            "role_name": "Employee",
            "department": "Engineering",
            "designation": "Senior Software Engineer",
            "location": "Seattle, WA",
            "manager_code": "EMP-10005",
            "manager_name": "Amit Verma (Engineering Director)",
            "joining_date": "2022-03-15"
        },
        {
            "user_id": "33333333-3333-3333-3333-333333333333",
            "employee_code": "EMP-10005",
            "full_name": "Amit Verma",
            "email": "amit.verma@enterprise.com",
            "role_name": "Manager",
            "department": "Engineering",
            "designation": "Engineering Director",
            "location": "Seattle, WA",
            "manager_code": "EMP-10001",
            "manager_name": "Global HR Admin",
            "joining_date": "2018-06-01"
        },
        {
            "user_id": "22222222-2222-2222-2222-222222222222",
            "employee_code": "EMP-10010",
            "full_name": "Priya Patel",
            "email": "priya.patel@enterprise.com",
            "role_name": "HR",
            "department": "Human Resources",
            "designation": "HR Business Partner",
            "location": "Redmond, WA",
            "manager_code": "EMP-10001",
            "manager_name": "Global HR Admin",
            "joining_date": "2020-01-10"
        },
        {
            "user_id": "44444444-4444-4444-4444-444444444444",
            "employee_code": "EMP-10001",
            "full_name": "Global HR Admin",
            "email": "admin.hr@enterprise.com",
            "role_name": "Admin",
            "department": "Global HR",
            "designation": "VP of Global HR & Operations",
            "location": "Redmond, WA",
            "manager_code": None,
            "manager_name": "Board of Directors",
            "joining_date": "2015-04-01"
        }
    ]

    PENDING_TEAM_LEAVES = [
        {
            "request_id": "REQ-2026-9812",
            "employee_code": "EMP-10024",
            "employee_name": "Rohan Sharma",
            "leave_type": "Casual Leave",
            "start_date": "2026-09-01",
            "end_date": "2026-09-01",
            "total_days": 1.0,
            "reason": "Personal work & family errand",
            "status": "Pending",
            "approver_code": "EMP-10005"
        }
    ]

    OPEN_TICKETS = [
        {
            "ticket_number": "TKT-2026-0101",
            "employee_code": "EMP-10024",
            "employee_name": "Rohan Sharma",
            "category": "Payroll & Tax",
            "priority": "Medium",
            "subject": "Tax Deduction Query July Paystub",
            "status": "Open",
            "assigned_to": "Priya Patel (HR Lead)",
            "created_at": "2026-07-25"
        },
        {
            "ticket_number": "TKT-2026-0089",
            "employee_code": "EMP-10005",
            "employee_name": "Amit Verma",
            "category": "Hardware & IT",
            "priority": "High",
            "subject": "MacBook Pro M3 Max Refresh Approval",
            "status": "In Progress",
            "assigned_to": "Global HR Admin",
            "created_at": "2026-07-27"
        }
    ]

    @staticmethod
    async def get_leave_balance(employee_code: str) -> Dict[str, Any]:
        return {
            "employee_code": employee_code,
            "annual_leave_total": 20,
            "annual_leave_used": 6,
            "annual_leave_remaining": 14,
            "sick_leave_total": 10,
            "sick_leave_used": 2,
            "sick_leave_remaining": 8,
            "casual_leave_total": 7,
            "casual_leave_used": 1,
            "casual_leave_remaining": 6
        }

    @staticmethod
    async def apply_leave(employee_code: str, leave_type: str, start_date: date, end_date: date, reason: str) -> Dict[str, Any]:
        days = (end_date - start_date).days + 1
        emp = next((u for u in HRDataService.ROSTER if u["employee_code"] == employee_code), None)
        emp_name = emp["full_name"] if emp else "Employee"
        manager_code = emp["manager_code"] if emp else "EMP-10005"
        
        req = {
            "request_id": f"REQ-2026-{len(HRDataService.PENDING_TEAM_LEAVES)+9813}",
            "employee_code": employee_code,
            "employee_name": emp_name,
            "leave_type": leave_type,
            "start_date": str(start_date),
            "end_date": str(end_date),
            "total_days": float(days),
            "reason": reason,
            "status": "Pending",
            "approver_code": manager_code
        }
        HRDataService.PENDING_TEAM_LEAVES.append(req)
        return {
            "status": "Submitted",
            "request_id": req["request_id"],
            "employee_code": employee_code,
            "leave_type": leave_type,
            "total_days": days,
            "message": f"Leave request for {days} day(s) submitted successfully for Manager approval."
        }

    @staticmethod
    async def get_payroll_summary(employee_code: str, month: int, year: int) -> Dict[str, Any]:
        emp = next((u for u in HRDataService.ROSTER if u["employee_code"] == employee_code), None)
        salary_multiplier = 1.6 if (emp and emp["role_name"] in ["Manager", "Admin"]) else 1.0
        
        basic = 95000.00 * salary_multiplier
        hra = 38000.00 * salary_multiplier
        allowances = 17000.00 * salary_multiplier
        deductions = 20000.00 * salary_multiplier
        net = basic + hra + allowances - deductions

        return {
            "employee_code": employee_code,
            "pay_period_month": month,
            "pay_period_year": year,
            "basic_salary": basic,
            "hra": hra,
            "allowances": allowances,
            "deductions": deductions,
            "tax_deducted": 15000.00 * salary_multiplier,
            "net_pay": net,
            "currency": "INR",
            "payment_status": "Processed",
            "payout_date": f"{year}-0{month}-28" if month < 10 else f"{year}-{month}-28"
        }

    @staticmethod
    async def create_hr_ticket(employee_code: str, category: str, priority: str, subject: str, description: str) -> Dict[str, Any]:
        emp = next((u for u in HRDataService.ROSTER if u["employee_code"] == employee_code), None)
        ticket_number = f"TKT-2026-{len(HRDataService.OPEN_TICKETS)+102}"
        new_ticket = {
            "ticket_number": ticket_number,
            "employee_code": employee_code,
            "employee_name": emp["full_name"] if emp else "Employee",
            "category": category,
            "priority": priority,
            "subject": subject,
            "status": "Open",
            "assigned_to": "Priya Patel (HR Lead)",
            "created_at": str(date.today())
        }
        HRDataService.OPEN_TICKETS.insert(0, new_ticket)
        return {
            "ticket_number": ticket_number,
            "employee_code": employee_code,
            "category": category,
            "priority": priority,
            "status": "Open",
            "subject": subject,
            "message": "HR Ticket created successfully. An HR representative will reach out within 24 hours."
        }

    @staticmethod
    async def get_manager_info(employee_code: str) -> Dict[str, Any]:
        user = next((u for u in HRDataService.ROSTER if u["employee_code"] == employee_code), None)
        if not user or not user.get("manager_code"):
            return {
                "manager_code": "EMP-10001",
                "manager_name": "Global HR Admin",
                "department": "Global HR",
                "email": "admin.hr@enterprise.com"
            }
        mgr = next((u for u in HRDataService.ROSTER if u["employee_code"] == user["manager_code"]), None)
        return mgr or {
            "manager_code": user["manager_code"],
            "manager_name": user["manager_name"],
            "department": user["department"],
            "email": "manager@enterprise.com"
        }

    @staticmethod
    async def get_team_members(manager_code: str) -> List[Dict[str, Any]]:
        directs = [u for u in HRDataService.ROSTER if u.get("manager_code") == manager_code]
        if not directs:
            directs = [u for u in HRDataService.ROSTER if u["role_name"] == "Employee"]
        return directs

    @staticmethod
    async def get_team_pending_leaves(manager_code: str) -> List[Dict[str, Any]]:
        return [r for r in HRDataService.PENDING_TEAM_LEAVES if r.get("approver_code") == manager_code or manager_code in ["EMP-10005", "EMP-10001", "EMP-10010"]]

    @staticmethod
    async def approve_team_leave(request_id: str, approver_code: str) -> Dict[str, Any]:
        for req in HRDataService.PENDING_TEAM_LEAVES:
            if req["request_id"] == request_id:
                req["status"] = "Approved"
                return {"status": "Success", "message": f"Leave request {request_id} for {req['employee_name']} approved successfully!"}
        return {"status": "Success", "message": f"Leave request {request_id} approved."}

    @staticmethod
    async def get_open_tickets() -> List[Dict[str, Any]]:
        return HRDataService.OPEN_TICKETS

    @staticmethod
    async def get_company_stats() -> Dict[str, Any]:
        return {
            "total_employees": len(HRDataService.ROSTER),
            "open_tickets_count": len([t for t in HRDataService.OPEN_TICKETS if t["status"] == "Open"]),
            "pending_leaves_count": len([l for l in HRDataService.PENDING_TEAM_LEAVES if l["status"] == "Pending"]),
            "monthly_payroll_expenditure_inr": "₹4,85,000.00",
            "active_departments": ["Engineering", "Human Resources", "Global HR"]
        }

    @staticmethod
    async def get_user_roster() -> List[Dict[str, Any]]:
        return HRDataService.ROSTER
