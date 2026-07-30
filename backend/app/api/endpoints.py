import sys
from pathlib import Path

# Add project root directory to sys.path
PROJECT_ROOT = Path(__file__).resolve().parent.parent.parent.parent
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

from fastapi import APIRouter, Depends, HTTPException, status, Header
from typing import Optional
from app.schemas.schemas import (
    UserLogin, TokenResponse, UserProfile,
    LeaveBalanceSchema, LeaveApplyRequest, LeaveRequestResponse,
    PayrollSummaryResponse, TicketCreateRequest, TicketResponse,
    ChatMessageRequest, ChatMessageResponse
)
from app.core.security import create_access_token, decode_access_token
from app.services.hr_services import HRDataService
from agents.agent_orchestrator import agent_orchestrator
import uuid

router = APIRouter()

# Mock user database for authentication endpoints
MOCK_USERS = {
    "rohan.sharma@enterprise.com": {
        "user_id": "11111111-1111-1111-1111-111111111111",
        "email": "rohan.sharma@enterprise.com",
        "full_name": "Rohan Sharma",
        "role_name": "Employee",
        "employee_code": "EMP-10024",
        "department": "Engineering"
    },
    "amit.verma@enterprise.com": {
        "user_id": "33333333-3333-3333-3333-333333333333",
        "email": "amit.verma@enterprise.com",
        "full_name": "Amit Verma",
        "role_name": "Manager",
        "employee_code": "EMP-10005",
        "department": "Engineering"
    },
    "priya.patel@enterprise.com": {
        "user_id": "22222222-2222-2222-2222-222222222222",
        "email": "priya.patel@enterprise.com",
        "full_name": "Priya Patel",
        "role_name": "HR",
        "employee_code": "EMP-10010",
        "department": "Human Resources"
    },
    "admin.hr@enterprise.com": {
        "user_id": "44444444-4444-4444-4444-444444444444",
        "email": "admin.hr@enterprise.com",
        "full_name": "Global HR Admin",
        "role_name": "Admin",
        "employee_code": "EMP-10001",
        "department": "Global HR"
    }
}

@router.post("/auth/login", response_model=TokenResponse)
async def login(credentials: UserLogin):
    user_data = MOCK_USERS.get(credentials.email)
    if not user_data:
        user_data = {
            "user_id": str(uuid.uuid4()),
            "email": credentials.email,
            "full_name": credentials.email.split("@")[0].replace(".", " ").title(),
            "role_name": "Employee",
            "employee_code": "EMP-10024",
            "department": "Engineering"
        }
    
    token = create_access_token(subject=user_data["user_id"], role=user_data["role_name"])
    return TokenResponse(
        access_token=token,
        token_type="bearer",
        expires_in=28800,
        user=UserProfile(**user_data)
    )

@router.post("/chat/message", response_model=ChatMessageResponse)
async def chat_message(request: ChatMessageRequest, authorization: Optional[str] = Header(None)):
    session_id = request.session_id or str(uuid.uuid4())
    
    user_context = {
        "full_name": "Rohan Sharma",
        "role_name": "Employee",
        "employee_code": "EMP-10024",
        "department": "Engineering"
    }
    
    if authorization and authorization.startswith("Bearer "):
        payload = decode_access_token(authorization.split(" ")[1])
        if payload:
            user_context["role_name"] = payload.get("role", "Employee")

    res = await agent_orchestrator.route_and_execute(request.message, user_context)

    return ChatMessageResponse(
        session_id=session_id,
        reply=res["reply"],
        intent_detected=res.get("intent", "General_Query"),
        agent_used=res.get("agent", "HRAgent"),
        confidence_score=res.get("confidence", 0.95),
        sources=res.get("sources", []),
        adaptive_card=res.get("adaptive_card")
    )

@router.get("/hr/leave-balance", response_model=LeaveBalanceSchema)
async def get_leave_balance(employee_code: str = "EMP-10024"):
    data = await HRDataService.get_leave_balance(employee_code)
    return LeaveBalanceSchema(**data)

@router.post("/hr/apply-leave")
async def apply_leave(request: LeaveApplyRequest, employee_code: str = "EMP-10024"):
    res = await HRDataService.apply_leave(employee_code, request.leave_type, request.start_date, request.end_date, request.reason)
    return res

@router.get("/hr/payroll-summary", response_model=PayrollSummaryResponse)
async def get_payroll_summary(employee_code: str = "EMP-10024", month: int = 7, year: int = 2026):
    data = await HRDataService.get_payroll_summary(employee_code, month, year)
    return PayrollSummaryResponse(**data)

@router.post("/hr/create-ticket")
async def create_ticket(request: TicketCreateRequest, employee_code: str = "EMP-10024"):
    res = await HRDataService.create_hr_ticket(employee_code, request.category, request.priority, request.subject, request.description)
    return res

@router.get("/hr/manager-info")
async def get_manager_info(employee_code: str = "EMP-10024"):
    return await HRDataService.get_manager_info(employee_code)

@router.get("/hr/team-members")
async def get_team_members(manager_code: str = "EMP-10005"):
    return await HRDataService.get_team_members(manager_code)

@router.get("/hr/team-leaves")
async def get_team_pending_leaves(manager_code: str = "EMP-10005"):
    return await HRDataService.get_team_pending_leaves(manager_code)

@router.post("/hr/approve-leave")
async def approve_leave(request_id: str, approver_code: str = "EMP-10005"):
    return await HRDataService.approve_team_leave(request_id, approver_code)

@router.get("/hr/open-tickets")
async def get_open_tickets():
    return await HRDataService.get_open_tickets()

@router.get("/admin/company-summary")
async def get_company_summary():
    return await HRDataService.get_company_stats()

@router.get("/admin/user-roster")
async def get_user_roster():
    return await HRDataService.get_user_roster()

@router.get("/admin/analytics")
async def get_admin_analytics():
    return {
        "conversation_count_24h": 1420,
        "success_rate_percentage": 96.8,
        "fallback_rate_percentage": 3.2,
        "avg_response_time_ms": 340,
        "csat_score": 4.8,
        "top_topics": [
            {"topic": "Leave Balance", "count": 512},
            {"topic": "Payroll & Payslip", "count": 340},
            {"topic": "IT Password Reset", "count": 210},
            {"topic": "Insurance & Benefits", "count": 180},
            {"topic": "Travel Policy", "count": 120}
        ]
    }
