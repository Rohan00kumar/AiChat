import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  fetchLeaveBalance, applyLeaveRequest, createTicketRequest, 
  fetchManagerInfo, fetchTeamMembers, fetchPendingTeamLeaves, approveTeamLeave, fetchOpenTickets, downloadDocument 
} from '../services/api';
import { 
  Calendar, IndianRupee, Clock, ShieldCheck, CheckCircle2, AlertCircle, 
  FileText, Download, Briefcase, ChevronRight, X, PlusCircle, Check, Users, UserCheck, Inbox 
} from 'lucide-react';

const EmployeeDashboard = ({ setActiveTab }) => {
  const { user } = useAuth();
  
  // Workspace Active Section Tab
  const [workspaceSection, setWorkspaceSection] = useState('personal');

  // Manager & Team State
  const [managerInfo, setManagerInfo] = useState(null);
  const [teamMembers, setTeamMembers] = useState([]);
  const [pendingLeaves, setPendingLeaves] = useState([]);
  const [openTicketsQueue, setOpenTicketsQueue] = useState([]);

  // State for leave balance
  const [leaveBalance, setLeaveBalance] = useState({
    annual: 14,
    annualTotal: 20,
    sick: 8,
    sickTotal: 10,
    casual: 6,
    casualTotal: 7,
    maternity: 90
  });

  // State for modals
  const [isLeaveModalOpen, setIsLeaveModalOpen] = useState(false);
  const [isTicketModalOpen, setIsTicketModalOpen] = useState(false);
  const [notification, setNotification] = useState(null);

  // Form states
  const [leaveType, setLeaveType] = useState('Annual Leave');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [leaveReason, setLeaveReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Ticket Form states
  const [ticketSubject, setTicketSubject] = useState('');
  const [ticketCategory, setTicketCategory] = useState('Payroll & Tax');
  const [ticketPriority, setTicketPriority] = useState('Medium');
  const [ticketDesc, setTicketDesc] = useState('');

  // Tickets state
  const [tickets, setTickets] = useState([
    {
      id: 'TKT-2026-0101',
      category: 'Payroll & Tax',
      subject: 'Form-16 Tax Clarification for July Paystub',
      status: 'In Progress',
      assignedTo: 'Priya Patel (HR Lead)',
      createdAt: '2026-07-25'
    }
  ]);

  useEffect(() => {
    const loadAllWorkspaceData = async () => {
      // 1. Personal Leave Balance
      const balanceData = await fetchLeaveBalance(user?.employee_code || 'EMP-10024');
      if (balanceData) {
        setLeaveBalance({
          annual: (balanceData.annual_leave_total || 20) - (balanceData.annual_leave_used || 6),
          annualTotal: balanceData.annual_leave_total || 20,
          sick: (balanceData.sick_leave_total || 10) - (balanceData.sick_leave_used || 2),
          sickTotal: balanceData.sick_leave_total || 10,
          casual: (balanceData.casual_leave_total || 7) - (balanceData.casual_leave_used || 1),
          casualTotal: balanceData.casual_leave_total || 7,
          maternity: balanceData.maternity_paternity_leave || 90
        });
      }

      // 2. Reporting Manager Info
      const mgr = await fetchManagerInfo(user?.employee_code || 'EMP-10024');
      setManagerInfo(mgr);

      // 3. Team Members & Direct Reports
      const team = await fetchTeamMembers(user?.employee_code || 'EMP-10005');
      setTeamMembers(team);

      // 4. Pending Team Leaves
      const teamLeaves = await fetchPendingTeamLeaves(user?.employee_code || 'EMP-10005');
      setPendingLeaves(teamLeaves);

      // 5. Open HR Tickets Queue
      const openTkts = await fetchOpenTickets();
      setOpenTicketsQueue(openTkts);
    };

    loadAllWorkspaceData();
  }, [user]);

  const showNotification = (msg, type = 'success') => {
    setNotification({ msg, type });
    setTimeout(() => setNotification(null), 4000);
  };

  const handleApproveLeave = async (reqId) => {
    const res = await approveTeamLeave(reqId, user?.employee_code || 'EMP-10005');
    setPendingLeaves(prev => prev.map(item => item.request_id === reqId ? { ...item, status: 'Approved' } : item));
    showNotification(res.message || `Leave request ${reqId} approved!`);
  };

  const handleApplyLeave = async (e) => {
    e.preventDefault();
    if (!startDate || !endDate) {
      showNotification('Please select valid start and end dates.', 'error');
      return;
    }

    setIsSubmitting(true);
    const result = await applyLeaveRequest({
      leave_type: leaveType,
      start_date: startDate,
      end_date: endDate,
      reason: leaveReason
    }, user?.employee_code || 'EMP-10024');

    setIsSubmitting(false);
    setIsLeaveModalOpen(false);

    if (leaveType === 'Annual Leave') {
      setLeaveBalance(prev => ({ ...prev, annual: Math.max(0, prev.annual - 1) }));
    } else if (leaveType === 'Sick Leave') {
      setLeaveBalance(prev => ({ ...prev, sick: Math.max(0, prev.sick - 1) }));
    } else {
      setLeaveBalance(prev => ({ ...prev, casual: Math.max(0, prev.casual - 1) }));
    }

    const newReq = {
      request_id: result.request_id || ('REQ-2026-' + Math.floor(1000 + Math.random() * 9000)),
      employee_code: user?.employee_code || 'EMP-10024',
      employee_name: user?.full_name || 'Rohan Sharma',
      leave_type: leaveType,
      start_date: startDate,
      end_date: endDate,
      total_days: 1.0,
      reason: leaveReason || 'Personal work',
      status: 'Pending'
    };
    setPendingLeaves(prev => [newReq, ...prev]);

    showNotification(result.message || 'Leave request submitted successfully for Manager approval!');
    setStartDate('');
    setEndDate('');
    setLeaveReason('');
  };

  const handleCreateTicket = async (e) => {
    e.preventDefault();
    if (!ticketSubject || !ticketDesc) {
      showNotification('Please provide a subject and description for the ticket.', 'error');
      return;
    }

    setIsSubmitting(true);
    const res = await createTicketRequest({
      category: ticketCategory,
      priority: ticketPriority,
      subject: ticketSubject,
      description: ticketDesc
    }, user?.employee_code || 'EMP-10024');

    setIsSubmitting(false);
    setIsTicketModalOpen(false);

    const newTicket = {
      id: res.ticket_number || ('TKT-2026-' + Math.floor(1000 + Math.random() * 9000)),
      ticket_number: res.ticket_number || ('TKT-2026-' + Math.floor(1000 + Math.random() * 9000)),
      employee_code: user?.employee_code || 'EMP-10024',
      employee_name: user?.full_name || 'Rohan Sharma',
      category: ticketCategory,
      priority: ticketPriority,
      subject: ticketSubject,
      status: 'Open',
      assignedTo: 'Priya Patel (HR Lead)',
      assigned_to: 'Priya Patel (HR Lead)',
      createdAt: new Date().toISOString().split('T')[0]
    };

    setTickets(prev => [newTicket, ...prev]);
    setOpenTicketsQueue(prev => [newTicket, ...prev]);
    showNotification(`HR Ticket ${newTicket.ticket_number} created successfully!`);
    setTicketSubject('');
    setTicketDesc('');
  };

  const handleDownloadPayslip = (month) => {
    const filename = downloadDocument('Payslip', month, user);
    showNotification(`Downloaded ${filename} successfully!`);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 pb-20 md:pb-8 relative">
      
      {/* Toast Notification */}
      {notification && (
        <div className={`fixed top-20 right-4 z-50 p-4 rounded-2xl shadow-2xl flex items-center gap-3 border transition-all ${
          notification.type === 'error' 
            ? 'bg-rose-900/90 text-white border-rose-700' 
            : 'bg-emerald-900/90 text-white border-emerald-700'
        }`}>
          {notification.type === 'error' ? <AlertCircle className="w-5 h-5 text-rose-300" /> : <CheckCircle2 className="w-5 h-5 text-emerald-300" />}
          <span className="text-xs font-semibold">{notification.msg}</span>
        </div>
      )}

      {/* Hero Welcome Banner */}
      <div className="glass-panel p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-lg bg-gradient-to-r from-blue-600/10 via-indigo-600/5 to-emerald-500/10 relative overflow-hidden">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 relative z-10">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400 text-xs font-bold border border-blue-500/20">
                {user?.department || 'Engineering'} Division
              </span>
              <span className="px-3 py-1 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 text-xs font-bold border border-amber-500/20 flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" /> Role: {user?.role_name || 'Employee'}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-2">
              Namaste, {user?.full_name || 'Rohan Sharma'}
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              ID: <span className="font-semibold text-slate-700 dark:text-slate-200">{user?.employee_code || 'EMP-10024'}</span> • Reporting Manager: <span className="font-semibold text-blue-600 dark:text-blue-400">{managerInfo?.manager_name || 'Amit Verma'}</span>
            </p>
          </div>
          
          <div className="flex flex-wrap gap-2 w-full sm:w-auto">
            <button 
              onClick={() => setIsLeaveModalOpen(true)}
              className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-md transition-all flex items-center justify-center gap-2 active:scale-95"
            >
              <Calendar className="w-4 h-4" />
              <span>Apply Annual Leave</span>
              <ChevronRight className="w-4 h-4" />
            </button>
            {setActiveTab && (
              <button 
                onClick={() => setActiveTab('copilot')}
                className="px-4 py-2.5 rounded-xl bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-bold transition-all flex items-center justify-center gap-2"
              >
                <span>Ask Copilot</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Workspace Navigation Sub-Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-2">
        <button
          onClick={() => setWorkspaceSection('personal')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
            workspaceSection === 'personal'
              ? 'bg-blue-600 text-white shadow-md'
              : 'bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:text-slate-900'
          }`}
        >
          <UserCheck className="w-4 h-4" />
          <span>My Personal Hub</span>
        </button>

        <button
          onClick={() => setWorkspaceSection('team')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
            workspaceSection === 'team'
              ? 'bg-blue-600 text-white shadow-md'
              : 'bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:text-slate-900'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Team & Leave Approvals</span>
          {pendingLeaves.filter(l => l.status === 'Pending').length > 0 && (
            <span className="px-1.5 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-black">
              {pendingLeaves.filter(l => l.status === 'Pending').length}
            </span>
          )}
        </button>

        <button
          onClick={() => setWorkspaceSection('tickets')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
            workspaceSection === 'tickets'
              ? 'bg-blue-600 text-white shadow-md'
              : 'bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:text-slate-900'
          }`}
        >
          <Inbox className="w-4 h-4" />
          <span>HR & Ticket Desk Queue</span>
        </button>
      </div>

      {/* SECTION 1: PERSONAL HUB */}
      {workspaceSection === 'personal' && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Leave Balance Card */}
            <div className="glass-panel p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-md">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Leave Balance (2026)</span>
                <div className="p-2.5 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                  <Calendar className="w-5 h-5" />
                </div>
              </div>
              <div className="text-3xl font-extrabold text-slate-900 dark:text-white">
                {leaveBalance.annual} <span className="text-xs text-slate-500 font-semibold">/ {leaveBalance.annualTotal} Days</span>
              </div>
              <div className="w-full bg-slate-200 dark:bg-slate-800 h-2.5 rounded-full mt-3 overflow-hidden">
                <div 
                  className="bg-gradient-to-r from-emerald-500 to-teal-400 h-full rounded-full transition-all duration-500" 
                  style={{ width: `${Math.min(100, (leaveBalance.annual / leaveBalance.annualTotal) * 100)}%` }}
                ></div>
              </div>
              <div className="mt-3 grid grid-cols-3 gap-2 text-center pt-2 border-t border-slate-100 dark:border-slate-800">
                <div>
                  <span className="text-[10px] text-slate-400 block">Annual</span>
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200">{leaveBalance.annual} Left</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block">Sick</span>
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200">{leaveBalance.sick} Left</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block">Casual</span>
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200">{leaveBalance.casual} Left</span>
                </div>
              </div>
            </div>

            {/* July Paystub Summary (INR ₹) */}
            <div className="glass-panel p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-md">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">July 2026 Salary Payout</span>
                <div className="p-2.5 rounded-2xl bg-blue-500/10 text-blue-600 dark:text-blue-400">
                  <IndianRupee className="w-5 h-5" />
                </div>
              </div>
              <div className="text-3xl font-extrabold text-slate-900 dark:text-white">
                {user?.role_name === 'Manager' || user?.role_name === 'Admin' ? '₹2,08,000.00' : '₹1,30,000.00'}
              </div>
              <div className="flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400 font-bold mt-2">
                <CheckCircle2 className="w-4 h-4" />
                <span>Credited on July 28, 2026</span>
              </div>
              <div className="mt-3 pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 space-y-1">
                <div className="flex justify-between">
                  <span>Basic Salary:</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">{user?.role_name === 'Manager' || user?.role_name === 'Admin' ? '₹1,52,000' : '₹95,000'}</span>
                </div>
                <div className="flex justify-between">
                  <span>HRA & Allowances:</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">{user?.role_name === 'Manager' || user?.role_name === 'Admin' ? '₹88,000' : '₹55,000'}</span>
                </div>
                <div className="flex justify-between text-rose-500">
                  <span>PF & TDS Deductions:</span>
                  <span className="font-semibold">{user?.role_name === 'Manager' || user?.role_name === 'Admin' ? '-₹32,000' : '-₹20,000'}</span>
                </div>
              </div>
            </div>

            {/* Reporting Manager Card */}
            <div className="glass-panel p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-md flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">My Reporting Manager</span>
                  <div className="p-2 rounded-xl bg-blue-500/10 text-blue-600">
                    <UserCheck className="w-5 h-5" />
                  </div>
                </div>
                <h4 className="font-extrabold text-lg text-slate-900 dark:text-white">
                  {managerInfo?.manager_name || 'Amit Verma'}
                </h4>
                <p className="text-xs text-blue-600 dark:text-blue-400 font-semibold mt-0.5">
                  {managerInfo?.designation || 'Engineering Director'}
                </p>
                <div className="mt-4 p-3 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 text-xs space-y-1">
                  <p className="text-slate-500">Email: <span className="font-semibold text-slate-800 dark:text-slate-200">{managerInfo?.email || 'amit.verma@enterprise.com'}</span></p>
                  <p className="text-slate-500">Department: <span className="font-semibold text-slate-800 dark:text-slate-200">{managerInfo?.department || 'Engineering'}</span></p>
                </div>
              </div>
            </div>

          </div>
        </>
      )}

      {/* SECTION 2: TEAM WORKSPACE & LEAVE APPROVALS */}
      {workspaceSection === 'team' && (
        <div className="space-y-6">
          {/* Pending Leave Approvals Table */}
          <div className="glass-panel p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-md">
            <h3 className="font-bold text-slate-900 dark:text-white text-base mb-4 flex items-center gap-2">
              <Clock className="w-5 h-5 text-amber-500" />
              Pending Team Leave Approvals
            </h3>
            <div className="space-y-3">
              {pendingLeaves.map((req, idx) => (
                <div key={idx} className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-slate-900 dark:text-white">{req.employee_name} ({req.employee_code})</span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/10 text-amber-600 border border-amber-500/20">
                        {req.leave_type} ({req.total_days} Day)
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">Reason: "{req.reason}"</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">Dates: {req.start_date} to {req.end_date}</p>
                  </div>
                  {req.status === 'Pending' ? (
                    <button
                      onClick={() => handleApproveLeave(req.request_id)}
                      className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md transition-all flex items-center gap-1.5"
                    >
                      <Check className="w-4 h-4" />
                      <span>Approve Request</span>
                    </button>
                  ) : (
                    <span className="px-3 py-1 rounded-xl bg-emerald-500/10 text-emerald-600 text-xs font-bold border border-emerald-500/20 flex items-center gap-1">
                      <CheckCircle2 className="w-4 h-4" /> Approved
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Team Roster List */}
          <div className="glass-panel p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-md">
            <h3 className="font-bold text-slate-900 dark:text-white text-base mb-4 flex items-center gap-2">
              <Users className="w-5 h-5 text-blue-500" />
              Direct Reports & Engineering Team Roster
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {teamMembers.map((member, idx) => (
                <div key={idx} className="p-4 rounded-2xl bg-white/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
                  <div>
                    <span className="font-bold text-sm text-slate-900 dark:text-white">{member.full_name}</span>
                    <p className="text-xs text-blue-600 dark:text-blue-400 font-semibold">{member.designation}</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">{member.email} • {member.employee_code}</p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-blue-500/10 text-blue-600 border border-blue-500/20">
                    Active
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SECTION 3: HR & TICKET QUEUE */}
      {workspaceSection === 'tickets' && (
        <div className="glass-panel p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-md">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-bold text-slate-900 dark:text-white text-base flex items-center gap-2">
              <Inbox className="w-5 h-5 text-amber-500" />
              Company Open HR & IT Ticket Desk Queue
            </h3>
            <button 
              onClick={() => setIsTicketModalOpen(true)}
              className="px-3.5 py-1.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-600 dark:text-amber-400 text-xs font-bold flex items-center gap-1.5 transition-all"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Raise Ticket</span>
            </button>
          </div>

          <div className="space-y-3">
            {openTicketsQueue.map((ticket, idx) => (
              <div key={idx} className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-slate-900 dark:text-white">{ticket.ticket_number}</span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-500/10 text-blue-600 border border-blue-500/20">
                      {ticket.category}
                    </span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/10 text-amber-600 border border-amber-500/20">
                      Priority: {ticket.priority}
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 mt-1">{ticket.subject}</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">Raised by: {ticket.employee_name} ({ticket.employee_code}) • Assigned to: {ticket.assigned_to}</p>
                </div>
                <span className="px-3 py-1 rounded-xl bg-emerald-500/10 text-emerald-600 text-xs font-bold border border-emerald-500/20">
                  {ticket.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Payslip & Form-16 Quick Actions */}
      <div className="glass-panel p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-md">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-4">
          <h3 className="font-bold text-slate-900 dark:text-white text-base flex items-center gap-2">
            <FileText className="w-5 h-5 text-blue-500" />
            Salary Statements & Form-16 Documents
          </h3>
          <button 
            onClick={() => handleDownloadPayslip('All 2026 Paystubs (Q1-Q3)')}
            className="px-3.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5 transition-all"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download All 2026 Paystubs</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { month: 'July 2026', gross: '₹1,50,000', net: '₹1,30,000', status: 'Credited' },
            { month: 'June 2026', gross: '₹1,50,000', net: '₹1,30,000', status: 'Credited' },
            { month: 'May 2026', gross: '₹1,50,000', net: '₹1,30,000', status: 'Credited' },
            { month: 'April 2026', gross: '₹1,50,000', net: '₹1,30,000', status: 'Credited' }
          ].map((item, idx) => (
            <div key={idx} className="p-4 rounded-2xl bg-white/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between hover:border-blue-500/40 transition-all">
              <div>
                <span className="text-xs font-bold text-slate-900 dark:text-white">{item.month}</span>
                <p className="text-[11px] text-slate-500 mt-0.5">Net Payout: <span className="font-semibold text-emerald-600">{item.net}</span></p>
              </div>
              <button 
                onClick={() => handleDownloadPayslip(item.month)}
                className="p-2 rounded-xl bg-blue-500/10 text-blue-600 hover:bg-blue-500/20 transition-all active:scale-90" 
                title={`Download ${item.month} Payslip`}
              >
                <Download className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Apply Leave Modal */}
      {isLeaveModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 w-full max-w-lg shadow-2xl relative animate-in fade-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Calendar className="w-5 h-5 text-blue-500" />
                Submit Annual / Sick Leave Request
              </h2>
              <button 
                onClick={() => setIsLeaveModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleApplyLeave} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-600 dark:text-slate-300 mb-1 block">Leave Type</label>
                <select 
                  value={leaveType} 
                  onChange={(e) => setLeaveType(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Annual Leave">Annual Leave ({leaveBalance.annual} Days Left)</option>
                  <option value="Sick Leave">Sick Leave ({leaveBalance.sick} Days Left)</option>
                  <option value="Casual Leave">Casual Leave ({leaveBalance.casual} Days Left)</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-600 dark:text-slate-300 mb-1 block">Start Date</label>
                  <input 
                    type="date" 
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    required
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-600 dark:text-slate-300 mb-1 block">End Date</label>
                  <input 
                    type="date" 
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    required
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-600 dark:text-slate-300 mb-1 block">Reason / Description</label>
                <textarea 
                  value={leaveReason}
                  onChange={(e) => setLeaveReason(e.target.value)}
                  rows="3"
                  placeholder="State the reason for your leave request..."
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                ></textarea>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button 
                  type="button" 
                  onClick={() => setIsLeaveModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-200"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  disabled={isSubmitting}
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-md transition-all flex items-center gap-1.5"
                >
                  {isSubmitting ? 'Submitting...' : 'Submit Request'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create Ticket Modal */}
      {isTicketModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 w-full max-w-lg shadow-2xl relative animate-in fade-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <PlusCircle className="w-5 h-5 text-amber-500" />
                Raise HR / Payroll Helpdesk Ticket
              </h2>
              <button 
                onClick={() => setIsTicketModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateTicket} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-600 dark:text-slate-300 mb-1 block">Category</label>
                  <select 
                    value={ticketCategory} 
                    onChange={(e) => setTicketCategory(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="Payroll & Tax">Payroll & Tax Clarification</option>
                    <option value="Leave & Attendance">Leave & Attendance</option>
                    <option value="Medical & Insurance">Medical & Insurance</option>
                    <option value="IT & Hardware">IT & Hardware Request</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-600 dark:text-slate-300 mb-1 block">Priority</label>
                  <select 
                    value={ticketPriority} 
                    onChange={(e) => setTicketPriority(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                    <option value="Urgent">Urgent</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-600 dark:text-slate-300 mb-1 block">Subject</label>
                <input 
                  type="text"
                  value={ticketSubject}
                  onChange={(e) => setTicketSubject(e.target.value)}
                  placeholder="Summary of issue or question..."
                  required
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-600 dark:text-slate-300 mb-1 block">Details / Explanation</label>
                <textarea 
                  value={ticketDesc}
                  onChange={(e) => setTicketDesc(e.target.value)}
                  rows="3"
                  placeholder="Provide additional details..."
                  required
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                ></textarea>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button 
                  type="button" 
                  onClick={() => setIsTicketModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-200"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  disabled={isSubmitting}
                  className="px-5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shadow-md transition-all flex items-center gap-1.5"
                >
                  {isSubmitting ? 'Creating...' : 'Create Ticket'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default EmployeeDashboard;
