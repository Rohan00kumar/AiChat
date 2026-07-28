from typing import Dict, Any, List
from datetime import date

class HRDataService:
    """Mock/Async Service layer for HR Business Logic, Leave Management, and Payroll queries in INR."""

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
        return {
            "status": "Submitted",
            "request_id": "REQ-2026-9812",
            "employee_code": employee_code,
            "leave_type": leave_type,
            "total_days": days,
            "message": f"Leave request for {days} day(s) submitted successfully for Manager approval."
        }

    @staticmethod
    async def get_payroll_summary(employee_code: str, month: int, year: int) -> Dict[str, Any]:
        return {
            "employee_code": employee_code,
            "pay_period_month": month,
            "pay_period_year": year,
            "basic_salary": 95000.00,
            "hra": 38000.00,
            "allowances": 17000.00,
            "deductions": 20000.00,
            "tax_deducted": 15000.00,
            "net_pay": 130000.00,
            "currency": "INR",
            "payment_status": "Processed",
            "payout_date": f"{year}-0{month}-28" if month < 10 else f"{year}-{month}-28"
        }

    @staticmethod
    async def create_hr_ticket(employee_code: str, category: str, priority: str, subject: str, description: str) -> Dict[str, Any]:
        return {
            "ticket_number": "TKT-2026-0941",
            "employee_code": employee_code,
            "category": category,
            "priority": priority,
            "status": "Open",
            "subject": subject,
            "message": "HR Ticket created successfully. An HR representative will reach out within 24 hours."
        }
