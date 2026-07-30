import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Shield, User, ShieldCheck, X } from 'lucide-react';

const MOCK_PROFILES = [
  {
    role: 'Employee',
    full_name: 'Rohan Sharma',
    email: 'rohan.sharma@enterprise.com',
    employee_code: 'EMP-10024',
    department: 'Engineering',
    badgeColor: 'bg-blue-500/10 text-blue-600 border-blue-500/20'
  },
  {
    role: 'Manager',
    full_name: 'Amit Verma',
    email: 'amit.verma@enterprise.com',
    employee_code: 'EMP-10005',
    department: 'Engineering',
    badgeColor: 'bg-amber-500/10 text-amber-600 border-amber-500/20'
  },
  {
    role: 'HR',
    full_name: 'Priya Patel',
    email: 'priya.patel@enterprise.com',
    employee_code: 'EMP-10010',
    department: 'Human Resources',
    badgeColor: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20'
  },
  {
    role: 'Admin',
    full_name: 'Global HR Admin',
    email: 'admin.hr@enterprise.com',
    employee_code: 'EMP-10001',
    department: 'Global HR',
    badgeColor: 'bg-purple-500/10 text-purple-600 border-purple-500/20'
  }
];

const LoginModal = ({ isOpen, onClose }) => {
  const { setUser } = useAuth();

  if (!isOpen) return null;

  const handleSelectRole = (profile) => {
    setUser({
      user_id: 'user-' + profile.role.toLowerCase(),
      email: profile.email,
      full_name: profile.full_name,
      role_name: profile.role,
      employee_code: profile.employee_code,
      department: profile.department
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
      <div className="glass-panel max-w-md w-full p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-white"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-2xl bg-blue-600/10 text-blue-600 mx-auto flex items-center justify-center mb-2">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-lg text-slate-900 dark:text-white">Microsoft Entra ID Authentication</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Simulate Single Sign-On (SSO) Role-Based Access Control (RBAC)
          </p>
        </div>

        <div className="space-y-3">
          {MOCK_PROFILES.map((profile, idx) => (
            <button
              key={idx}
              onClick={() => handleSelectRole(profile)}
              className="w-full text-left p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 hover:border-blue-500 transition-all flex items-center justify-between group"
            >
              <div>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${profile.badgeColor}`}>
                  {profile.role}
                </span>
                <p className="font-bold text-sm text-slate-900 dark:text-white mt-1 group-hover:text-blue-600 transition-colors">
                  {profile.full_name}
                </p>
                <p className="text-[11px] text-slate-400">{profile.email} • {profile.department}</p>
              </div>
              <span className="text-xs font-semibold text-blue-600 dark:text-blue-400 opacity-0 group-hover:opacity-100 transition-opacity">
                Switch →
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default LoginModal;
