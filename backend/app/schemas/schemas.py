from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List
from datetime import date, datetime
from uuid import UUID

# User & Auth Schemas
class UserLogin(BaseModel):
    email: EmailStr
    password: str

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    expires_in: int
    user: "UserProfile"

class UserProfile(BaseModel):
    user_id: UUID
    email: EmailStr
    full_name: str
    role_name: str
    employee_code: Optional[str] = None
    department: Optional[str] = None

# Leave Schemas
class LeaveBalanceSchema(BaseModel):
    annual_leave_total: int
    annual_leave_used: int
    annual_leave_remaining: int
    sick_leave_total: int
    sick_leave_used: int
    sick_leave_remaining: int
    casual_leave_total: int
    casual_leave_used: int
    casual_leave_remaining: int

class LeaveApplyRequest(BaseModel):
    leave_type: str = Field(..., example="Annual")
    start_date: date
    end_date: date
    reason: str

class LeaveRequestResponse(BaseModel):
    request_id: UUID
    leave_type: str
    start_date: date
    end_date: date
    total_days: float
    status: str
    reason: str

# Payroll Schema
class PayrollSummaryResponse(BaseModel):
    pay_period_month: int
    pay_period_year: int
    basic_salary: float
    hra: float
    allowances: float
    deductions: float
    tax_deducted: float
    net_pay: float
    payment_status: str
    payout_date: Optional[date]

# Ticket Schemas
class TicketCreateRequest(BaseModel):
    category: str = Field(..., example="Payroll")
    priority: str = Field("Medium", example="Medium")
    subject: str
    description: str

class TicketResponse(BaseModel):
    ticket_id: UUID
    ticket_number: str
    category: str
    priority: str
    status: str
    subject: str
    created_at: datetime

# Chat & RAG Schemas
class ChatMessageRequest(BaseModel):
    session_id: Optional[str] = None
    message: str
    channel: str = "Web"
    agent_preference: Optional[str] = None

class ChatMessageResponse(BaseModel):
    session_id: str
    reply: str
    intent_detected: str
    agent_used: str
    confidence_score: float
    sources: List[dict] = []
    adaptive_card: Optional[dict] = None
