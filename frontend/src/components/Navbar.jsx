import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Bot, Sun, Moon, ShieldCheck, LayoutDashboard, MessageSquare, BarChart2, UserCheck } from 'lucide-react';

const Navbar = ({ activeTab, setActiveTab, onOpenLogin }) => {
  const { user } = useAuth();
  const { darkMode, toggleTheme } = useTheme();

  return (
    <>
      {/* Desktop / Tablet Top Header */}
      <header className="sticky top-0 z-50 glass-panel border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          
          {/* Brand Logo & Tag */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-emerald-500 p-0.5 shadow-md flex items-center justify-center">
              <div className="w-full h-full bg-slate-900 rounded-[10px] flex items-center justify-center text-white">
                <Bot className="w-6 h-6 text-blue-400" />
              </div>
            </div>
            <div>
              <span className="font-bold text-base sm:text-lg text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
                Enterprise HR Copilot <span className="hidden sm:inline text-xs px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400 font-semibold border border-blue-500/20">v1.0</span>
              </span>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 hidden sm:block">
                Microsoft Copilot Studio & Multi-Agent Architecture
              </p>
            </div>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-1 bg-slate-100 dark:bg-slate-900/80 p-1 rounded-xl border border-slate-200 dark:border-slate-800">
            <button
              onClick={() => setActiveTab('copilot')}
              className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all flex items-center gap-2 ${
                activeTab === 'copilot'
                  ? 'bg-white dark:bg-slate-800 text-blue-600 dark:text-blue-400 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <MessageSquare className="w-4 h-4" />
              <span>AI Copilot Chat</span>
            </button>
            
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all flex items-center gap-2 ${
                activeTab === 'dashboard'
                  ? 'bg-white dark:bg-slate-800 text-blue-600 dark:text-blue-400 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>Employee Portal</span>
            </button>

            {(user?.role_name === 'HR' || user?.role_name === 'Admin') && (
              <button
                onClick={() => setActiveTab('admin')}
                className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all flex items-center gap-2 ${
                  activeTab === 'admin'
                    ? 'bg-white dark:bg-slate-800 text-blue-600 dark:text-blue-400 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <BarChart2 className="w-4 h-4" />
                <span>Admin Analytics</span>
              </button>
            )}
          </nav>

          {/* Right Actions (Theme & Role Switcher) */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={toggleTheme}
              className="p-2 sm:p-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors border border-slate-200 dark:border-slate-800"
              title="Toggle Dark Mode"
            >
              {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-600" />}
            </button>

            <button
              onClick={onOpenLogin}
              className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-blue-500/10 hover:bg-blue-500/20 text-blue-600 dark:text-blue-400 text-xs font-bold border border-blue-500/20 transition-all"
            >
              <ShieldCheck className="w-4 h-4" />
              <span className="hidden xs:inline">Role:</span> {user?.role_name || 'Employee'}
            </button>
          </div>

        </div>
      </header>

      {/* Native Mobile Bottom Navigation Bar (iOS / Android Native Style) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 glass-panel border-t border-slate-200 dark:border-slate-800 px-4 py-2 flex items-center justify-around shadow-2xl">
        <button
          onClick={() => setActiveTab('copilot')}
          className={`flex flex-col items-center gap-1 p-1 text-[10px] font-medium transition-all ${
            activeTab === 'copilot' ? 'text-blue-600 dark:text-blue-400 scale-105' : 'text-slate-400'
          }`}
        >
          <MessageSquare className="w-5 h-5" />
          <span>Copilot</span>
        </button>

        <button
          onClick={() => setActiveTab('dashboard')}
          className={`flex flex-col items-center gap-1 p-1 text-[10px] font-medium transition-all ${
            activeTab === 'dashboard' ? 'text-blue-600 dark:text-blue-400 scale-105' : 'text-slate-400'
          }`}
        >
          <LayoutDashboard className="w-5 h-5" />
          <span>Portal</span>
        </button>

        {(user?.role_name === 'HR' || user?.role_name === 'Admin') && (
          <button
            onClick={() => setActiveTab('admin')}
            className={`flex flex-col items-center gap-1 p-1 text-[10px] font-medium transition-all ${
              activeTab === 'admin' ? 'text-blue-600 dark:text-blue-400 scale-105' : 'text-slate-400'
            }`}
          >
            <BarChart2 className="w-5 h-5" />
            <span>Analytics</span>
          </button>
        )}

        <button
          onClick={onOpenLogin}
          className="flex flex-col items-center gap-1 p-1 text-[10px] font-medium text-slate-400 hover:text-blue-500"
        >
          <UserCheck className="w-5 h-5" />
          <span>SSO Role</span>
        </button>
      </nav>
    </>
  );
};

export default Navbar;
