-- =============================================================================
-- Enterprise AI HR Copilot Platform - Seed Data
-- =============================================================================

-- Roles
INSERT INTO roles (role_id, role_name, description) VALUES
('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Admin', 'System Administrator with full management access'),
('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a22', 'HR', 'Human Resources Manager with employee and policy access'),
('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a33', 'Manager', 'Team Manager with approval capabilities'),
('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a44', 'Employee', 'Standard Employee access');

-- Users
INSERT INTO users (user_id, entra_id, email, password_hash, full_name, role_id) VALUES
('11111111-1111-1111-1111-111111111111', 'entra-rohan-001', 'rohan.sharma@enterprise.com', '$2b$12$eImiTXuWVxfM37uY4JANjO9N.h8hJ6Q0hC0tK9M1xX2u.01234567', 'Rohan Sharma', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a44'),
('22222222-2222-2222-2222-222222222222', 'entra-priya-002', 'priya.patel@enterprise.com', '$2b$12$eImiTXuWVxfM37uY4JANjO9N.h8hJ6Q0hC0tK9M1xX2u.01234567', 'Priya Patel', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a22'),
('33333333-3333-3333-3333-333333333333', 'entra-amit-003', 'amit.verma@enterprise.com', '$2b$12$eImiTXuWVxfM37uY4JANjO9N.h8hJ6Q0hC0tK9M1xX2u.01234567', 'Amit Verma', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a33'),
('44444444-4444-4444-4444-444444444444', 'entra-admin-004', 'admin.hr@enterprise.com', '$2b$12$eImiTXuWVxfM37uY4JANjO9N.h8hJ6Q0hC0tK9M1xX2u.01234567', 'Global HR Admin', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11');

-- Employees
INSERT INTO employees (employee_id, user_id, employee_code, department, designation, location, joining_date, contact_number) VALUES
('e1111111-1111-1111-1111-111111111111', '11111111-1111-1111-1111-111111111111', 'EMP-10024', 'Engineering', 'Senior Software Engineer', 'Seattle, WA', '2022-03-15', '+1-555-0192'),
('e2222222-2222-2222-2222-222222222222', '22222222-2222-2222-2222-222222222222', 'EMP-10010', 'Human Resources', 'HR Business Partner', 'Redmond, WA', '2020-01-10', '+1-555-0188'),
('e3333333-3333-3333-3333-333333333333', '33333333-3333-3333-3333-333333333333', 'EMP-10005', 'Engineering', 'Engineering Director', 'Seattle, WA', '2018-06-01', '+1-555-0177');

-- Leave Balances
INSERT INTO leave_balances (balance_id, employee_id, annual_leave_total, annual_leave_used, sick_leave_total, sick_leave_used, casual_leave_total, casual_leave_used, leave_year) VALUES
(uuid_generate_v4(), 'e1111111-1111-1111-1111-111111111111', 20, 6, 10, 2, 7, 1, 2026),
(uuid_generate_v4(), 'e2222222-2222-2222-2222-222222222222', 20, 4, 10, 1, 7, 2, 2026),
(uuid_generate_v4(), 'e3333333-3333-3333-3333-333333333333', 25, 10, 10, 0, 7, 3, 2026);

-- Leave Requests
INSERT INTO leave_requests (request_id, employee_id, leave_type, start_date, end_date, total_days, reason, status, approver_id) VALUES
(uuid_generate_v4(), 'e1111111-1111-1111-1111-111111111111', 'Annual', '2026-08-10', '2026-08-14', 5.0, 'Family summer vacation', 'Approved', 'e3333333-3333-3333-3333-333333333333'),
(uuid_generate_v4(), 'e1111111-1111-1111-1111-111111111111', 'Casual', '2026-09-01', '2026-09-01', 1.0, 'Personal work', 'Pending', 'e3333333-3333-3333-3333-333333333333');

-- Payroll Records
INSERT INTO payroll_records (payroll_id, employee_id, pay_period_month, pay_period_year, basic_salary, hra, allowances, deductions, tax_deducted, net_pay, payment_status, payout_date) VALUES
(uuid_generate_v4(), 'e1111111-1111-1111-1111-111111111111', 7, 2026, 9500.00, 2500.00, 1200.00, 400.00, 2200.00, 10600.00, 'Processed', '2026-07-28'),
(uuid_generate_v4(), 'e1111111-1111-1111-1111-111111111111', 6, 2026, 9500.00, 2500.00, 1200.00, 400.00, 2200.00, 10600.00, 'Processed', '2026-06-28');

-- HR Tickets
INSERT INTO hr_tickets (ticket_id, ticket_number, employee_id, category, priority, status, subject, description) VALUES
(uuid_generate_v4(), 'TKT-2026-0101', 'e1111111-1111-1111-1111-111111111111', 'Payroll', 'Medium', 'Open', 'Tax Deduction Query July Paystub', 'Requesting clarification on additional tax line item for July paystub.'),
(uuid_generate_v4(), 'TKT-2026-0089', 'e1111111-1111-1111-1111-111111111111', 'Password Reset', 'Low', 'Resolved', 'MFA Authenticator Reset Request', 'MFA device changed, requested QR code reset.');

-- Knowledge Sources
INSERT INTO knowledge_sources (source_id, title, source_type, source_url) VALUES
(uuid_generate_v4(), 'Enterprise HR Policy & Employee Handbook 2026', 'SharePoint', 'https://enterprise.sharepoint.com/sites/hr/policies/handbook2026.pdf'),
(uuid_generate_v4(), 'Global Travel & Expense Reimbursement Policy', 'PDF', 'https://enterprise.sharepoint.com/sites/finance/travel_policy.pdf'),
(uuid_generate_v4(), 'Medical & Health Insurance Benefits Summary', 'PDF', 'https://enterprise.sharepoint.com/sites/benefits/insurance_2026.pdf');
