import uuid
from datetime import datetime
from sqlalchemy import Column, String, Integer, Numeric, Boolean, Date, DateTime, ForeignKey, Text, JSON
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.orm import relationship
from app.core.database import Base

class Role(Base):
    __tablename__ = "roles"

    role_id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    role_name = Column(String(50), unique=True, nullable=False)
    description = Column(Text)
    created_at = Column(DateTime, default=datetime.utcnow)

    users = relationship("User", back_populates="role")

class User(Base):
    __tablename__ = "users"

    user_id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    entra_id = Column(String(100), unique=True, nullable=True)
    email = Column(String(255), unique=True, nullable=False)
    password_hash = Column(String(255), nullable=True)
    full_name = Column(String(150), nullable=False)
    role_id = Column(UUID(as_uuid=True), ForeignKey("roles.role_id"))
    is_active = Column(Boolean, default=True)
    is_mfa_enabled = Column(Boolean, default=True)
    last_login_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    role = relationship("Role", back_populates="users")
    employee = relationship("Employee", back_populates="user", uselist=False)

class Employee(Base):
    __tablename__ = "employees"

    employee_id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.user_id"), unique=True)
    employee_code = Column(String(20), unique=True, nullable=False)
    department = Column(String(100), nullable=False)
    designation = Column(String(100), nullable=False)
    location = Column(String(100), nullable=False)
    manager_id = Column(UUID(as_uuid=True), ForeignKey("employees.employee_id"), nullable=True)
    joining_date = Column(Date, nullable=False)
    contact_number = Column(String(20))
    emergency_contact = Column(String(20))

    user = relationship("User", back_populates="employee")
    leave_balances = relationship("LeaveBalance", back_populates="employee")
    leave_requests = relationship("LeaveRequest", back_populates="employee", foreign_keys="[LeaveRequest.employee_id]")
    payroll_records = relationship("PayrollRecord", back_populates="employee")
    tickets = relationship("HRTicket", back_populates="employee")

class LeaveBalance(Base):
    __tablename__ = "leave_balances"

    balance_id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    employee_id = Column(UUID(as_uuid=True), ForeignKey("employees.employee_id"), nullable=False)
    annual_leave_total = Column(Integer, default=20)
    annual_leave_used = Column(Integer, default=0)
    sick_leave_total = Column(Integer, default=10)
    sick_leave_used = Column(Integer, default=0)
    casual_leave_total = Column(Integer, default=7)
    casual_leave_used = Column(Integer, default=0)
    maternity_paternity_leave = Column(Integer, default=90)
    leave_year = Column(Integer, nullable=False)

    employee = relationship("Employee", back_populates="leave_balances")

class LeaveRequest(Base):
    __tablename__ = "leave_requests"

    request_id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    employee_id = Column(UUID(as_uuid=True), ForeignKey("employees.employee_id"), nullable=False)
    leave_type = Column(String(50), nullable=False)
    start_date = Column(Date, nullable=False)
    end_date = Column(Date, nullable=False)
    total_days = Column(Numeric(4, 1), nullable=False)
    reason = Column(Text, nullable=False)
    status = Column(String(30), default="Pending")
    approver_id = Column(UUID(as_uuid=True), ForeignKey("employees.employee_id"), nullable=True)
    approver_comments = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    employee = relationship("Employee", back_populates="leave_requests", foreign_keys=[employee_id])

class PayrollRecord(Base):
    __tablename__ = "payroll_records"

    payroll_id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    employee_id = Column(UUID(as_uuid=True), ForeignKey("employees.employee_id"), nullable=False)
    pay_period_month = Column(Integer, nullable=False)
    pay_period_year = Column(Integer, nullable=False)
    basic_salary = Column(Numeric(12, 2), nullable=False)
    hra = Column(Numeric(12, 2), default=0.0)
    allowances = Column(Numeric(12, 2), default=0.0)
    deductions = Column(Numeric(12, 2), default=0.0)
    tax_deducted = Column(Numeric(12, 2), default=0.0)
    net_pay = Column(Numeric(12, 2), nullable=False)
    payment_status = Column(String(30), default="Processed")
    payout_date = Column(Date, nullable=True)

    employee = relationship("Employee", back_populates="payroll_records")

class HRTicket(Base):
    __tablename__ = "hr_tickets"

    ticket_id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    ticket_number = Column(String(30), unique=True, nullable=False)
    employee_id = Column(UUID(as_uuid=True), ForeignKey("employees.employee_id"), nullable=False)
    category = Column(String(100), nullable=False)
    priority = Column(String(20), default="Medium")
    status = Column(String(30), default="Open")
    subject = Column(String(255), nullable=False)
    description = Column(Text, nullable=False)
    assigned_to = Column(UUID(as_uuid=True), ForeignKey("users.user_id"), nullable=True)
    resolution_summary = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    employee = relationship("Employee", back_populates="tickets")
