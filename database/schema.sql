-- =============================================================================
-- Enterprise AI HR Copilot Platform - PostgreSQL DDL Schema
-- Environment: Production / Staging
-- Standards: ISO/IEC 27001, HIPAA, GDPR, Microsoft Security Baseline
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- -----------------------------------------------------------------------------
-- 1. ROLES & PERMISSIONS
-- -----------------------------------------------------------------------------
CREATE TABLE roles (
    role_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    role_name VARCHAR(50) UNIQUE NOT NULL,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE permissions (
    permission_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    permission_code VARCHAR(100) UNIQUE NOT NULL,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE role_permissions (
    role_id UUID REFERENCES roles(role_id) ON DELETE CASCADE,
    permission_id UUID REFERENCES permissions(permission_id) ON DELETE CASCADE,
    PRIMARY KEY (role_id, permission_id)
);

-- -----------------------------------------------------------------------------
-- 2. USERS & EMPLOYEES
-- -----------------------------------------------------------------------------
CREATE TABLE users (
    user_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    entra_id VARCHAR(100) UNIQUE,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255), -- Nullable for SSO users
    full_name VARCHAR(150) NOT NULL,
    role_id UUID REFERENCES roles(role_id),
    is_active BOOLEAN DEFAULT TRUE,
    is_mfa_enabled BOOLEAN DEFAULT TRUE,
    last_login_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE employees (
    employee_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID UNIQUE REFERENCES users(user_id) ON DELETE CASCADE,
    employee_code VARCHAR(20) UNIQUE NOT NULL, -- e.g., EMP-10024
    department VARCHAR(100) NOT NULL,
    designation VARCHAR(100) NOT NULL,
    location VARCHAR(100) NOT NULL,
    manager_id UUID REFERENCES employees(employee_id),
    joining_date DATE NOT NULL,
    contact_number VARCHAR(20),
    emergency_contact VARCHAR(20),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- -----------------------------------------------------------------------------
-- 3. LEAVE MANAGEMENT
-- -----------------------------------------------------------------------------
CREATE TABLE leave_balances (
    balance_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    employee_id UUID REFERENCES employees(employee_id) ON DELETE CASCADE,
    annual_leave_total INT DEFAULT 20,
    annual_leave_used INT DEFAULT 0,
    sick_leave_total INT DEFAULT 10,
    sick_leave_used INT DEFAULT 0,
    casual_leave_total INT DEFAULT 7,
    casual_leave_used INT DEFAULT 0,
    maternity_paternity_leave INT DEFAULT 90,
    leave_year INT NOT NULL DEFAULT EXTRACT(YEAR FROM CURRENT_DATE),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT unique_emp_year UNIQUE (employee_id, leave_year)
);

CREATE TABLE leave_requests (
    request_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    employee_id UUID REFERENCES employees(employee_id) ON DELETE CASCADE,
    leave_type VARCHAR(50) NOT NULL, -- Annual, Sick, Casual, Maternity, Paternity
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    total_days NUMERIC(4, 1) NOT NULL,
    reason TEXT NOT NULL,
    status VARCHAR(30) DEFAULT 'Pending', -- Pending, Approved, Rejected, Cancelled
    approver_id UUID REFERENCES employees(employee_id),
    approver_comments TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- -----------------------------------------------------------------------------
-- 4. PAYROLL & COMPENSATION
-- -----------------------------------------------------------------------------
CREATE TABLE payroll_records (
    payroll_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    employee_id UUID REFERENCES employees(employee_id) ON DELETE CASCADE,
    pay_period_month INT NOT NULL CHECK (pay_period_month BETWEEN 1 AND 12),
    pay_period_year INT NOT NULL,
    basic_salary NUMERIC(12, 2) NOT NULL,
    hra NUMERIC(12, 2) DEFAULT 0.00,
    allowances NUMERIC(12, 2) DEFAULT 0.00,
    deductions NUMERIC(12, 2) DEFAULT 0.00,
    tax_deducted NUMERIC(12, 2) DEFAULT 0.00,
    net_pay NUMERIC(12, 2) NOT NULL,
    payment_status VARCHAR(30) DEFAULT 'Processed', -- Processed, Pending, On Hold
    payout_date DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- -----------------------------------------------------------------------------
-- 5. HR TICKETS & ESCALATIONS
-- -----------------------------------------------------------------------------
CREATE TABLE hr_tickets (
    ticket_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    ticket_number VARCHAR(30) UNIQUE NOT NULL, -- e.g., TKT-2026-0894
    employee_id UUID REFERENCES employees(employee_id) ON DELETE CASCADE,
    category VARCHAR(100) NOT NULL, -- Leave, Payroll, Password Reset, Hardware, General
    priority VARCHAR(20) DEFAULT 'Medium', -- Low, Medium, High, Urgent
    status VARCHAR(30) DEFAULT 'Open', -- Open, In Progress, Resolved, Closed, Escalated
    subject VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    assigned_to UUID REFERENCES users(user_id),
    resolution_summary TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- -----------------------------------------------------------------------------
-- 6. KNOWLEDGE BASE & RAG METADATA
-- -----------------------------------------------------------------------------
CREATE TABLE knowledge_sources (
    source_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(255) NOT NULL,
    source_type VARCHAR(50) NOT NULL, -- SharePoint, PDF, Word, Web, FAQ
    source_url VARCHAR(500),
    file_path VARCHAR(500),
    file_hash VARCHAR(100),
    is_active BOOLEAN DEFAULT TRUE,
    chunk_count INT DEFAULT 0,
    last_synced_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE document_chunks (
    chunk_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    source_id UUID REFERENCES knowledge_sources(source_id) ON DELETE CASCADE,
    chunk_index INT NOT NULL,
    content TEXT NOT NULL,
    metadata JSONB DEFAULT '{}'::jsonb,
    vector_id VARCHAR(100), -- ID reference in FAISS/ChromaDB/Azure AI Search
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- -----------------------------------------------------------------------------
-- 7. CONVERSATION HISTORY & AUDIT LOGS
-- -----------------------------------------------------------------------------
CREATE TABLE conversation_sessions (
    session_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(user_id) ON DELETE CASCADE,
    channel VARCHAR(50) DEFAULT 'Web', -- Web, Teams, PowerApps, Mobile
    started_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    ended_at TIMESTAMP WITH TIME ZONE,
    is_active BOOLEAN DEFAULT TRUE
);

CREATE TABLE conversation_messages (
    message_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    session_id UUID REFERENCES conversation_sessions(session_id) ON DELETE CASCADE,
    sender_type VARCHAR(20) NOT NULL, -- User, Bot, Agent, System
    agent_name VARCHAR(50), -- HRAgent, PayrollAgent, etc.
    content TEXT NOT NULL,
    intent_detected VARCHAR(100),
    confidence_score NUMERIC(4, 3),
    rag_context_used JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE user_feedback (
    feedback_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    session_id UUID REFERENCES conversation_sessions(session_id) ON DELETE CASCADE,
    message_id UUID REFERENCES conversation_messages(message_id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(user_id),
    rating INT CHECK (rating BETWEEN 1 AND 5),
    feedback_text TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE audit_logs (
    log_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(user_id),
    action VARCHAR(100) NOT NULL,
    resource VARCHAR(100) NOT NULL,
    ip_address VARCHAR(45),
    user_agent TEXT,
    details JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- -----------------------------------------------------------------------------
-- 8. INDEXES FOR PERFORMANCE OPTIMIZATION
-- -----------------------------------------------------------------------------
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_entra_id ON users(entra_id);
CREATE INDEX idx_employees_code ON employees(employee_code);
CREATE INDEX idx_employees_dept ON employees(department);
CREATE INDEX idx_leave_requests_emp ON leave_requests(employee_id, status);
CREATE INDEX idx_payroll_emp_period ON payroll_records(employee_id, pay_period_year, pay_period_month);
CREATE INDEX idx_tickets_number ON hr_tickets(ticket_number);
CREATE INDEX idx_tickets_emp ON hr_tickets(employee_id, status);
CREATE INDEX idx_doc_chunks_source ON document_chunks(source_id);
CREATE INDEX idx_conv_messages_session ON conversation_messages(session_id);
CREATE INDEX idx_audit_user_action ON audit_logs(user_id, action);

-- =============================================================================
-- End of Schema
-- =============================================================================
