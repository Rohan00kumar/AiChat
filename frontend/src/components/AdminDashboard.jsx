import React, { useState, useEffect } from 'react';
import { fetchAdminAnalytics, fetchUserRoster } from '../services/api';
import { BarChart3, TrendingUp, Users, AlertTriangle, ShieldCheck, Zap, Activity, GitBranch } from 'lucide-react';

const AdminDashboard = () => {
  const [analytics, setAnalytics] = useState(null);
  const [userRoster, setUserRoster] = useState([]);

  useEffect(() => {
    fetchAdminAnalytics().then(data => setAnalytics(data));
    fetchUserRoster().then(data => setUserRoster(data));
  }, []);

  if (!analytics) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <span className="px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 text-xs font-semibold">
            Executive Admin Analytics • Real-Time Telemetry & Roles
          </span>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
            Copilot Agent Telemetry & Integrated User Roles Roster
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Application Insights & Microsoft Entra ID SSO Role Correlation
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-semibold border border-emerald-500/20">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
            Agent Engine Healthy
          </span>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        
        <div className="glass-panel p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-400">
            <span>24h Query Volume</span>
            <Activity className="w-4 h-4 text-blue-500" />
          </div>
          <div className="text-3xl font-bold text-slate-900 dark:text-white mt-2">
            {analytics.conversation_count_24h.toLocaleString()}
          </div>
          <span className="text-[11px] text-emerald-600 font-medium">+14.2% from yesterday</span>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-400">
            <span>Resolution Rate</span>
            <TrendingUp className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-3xl font-bold text-slate-900 dark:text-white mt-2">
            {analytics.success_rate_percentage}%
          </div>
          <span className="text-[11px] text-slate-400">Fallback Rate: {analytics.fallback_rate_percentage}%</span>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-400">
            <span>Avg Latency</span>
            <Zap className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-3xl font-bold text-slate-900 dark:text-white mt-2">
            {analytics.avg_response_time_ms} ms
          </div>
          <span className="text-[11px] text-emerald-600 font-medium">-25ms SLA optimization</span>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-400">
            <span>User CSAT Score</span>
            <ShieldCheck className="w-4 h-4 text-indigo-500" />
          </div>
          <div className="text-3xl font-bold text-slate-900 dark:text-white mt-2">
            {analytics.csat_score} / 5.0
          </div>
          <span className="text-[11px] text-slate-400">Based on 850+ ratings</span>
        </div>

      </div>

      {/* User Roster & Integrated Hierarchy Table */}
      <div className="glass-panel p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <h3 className="font-bold text-slate-900 dark:text-white text-base mb-4 flex items-center gap-2">
          <GitBranch className="w-5 h-5 text-indigo-500" />
          Interconnected User Roles & Reporting Hierarchy Roster
        </h3>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] font-bold uppercase text-slate-400">
                <th className="py-2.5 px-3">Employee</th>
                <th className="py-2.5 px-3">Code</th>
                <th className="py-2.5 px-3">SSO Role</th>
                <th className="py-2.5 px-3">Department</th>
                <th className="py-2.5 px-3">Designation</th>
                <th className="py-2.5 px-3">Reporting Manager</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-xs">
              {userRoster.map((u, idx) => (
                <tr key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/50 transition-colors">
                  <td className="py-3 px-3 font-bold text-slate-900 dark:text-white">{u.full_name}</td>
                  <td className="py-3 px-3 text-slate-500">{u.employee_code}</td>
                  <td className="py-3 px-3">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                      u.role_name === 'Admin' ? 'bg-purple-500/10 text-purple-600 border-purple-500/20' :
                      u.role_name === 'HR' ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20' :
                      u.role_name === 'Manager' ? 'bg-amber-500/10 text-amber-600 border-amber-500/20' :
                      'bg-blue-500/10 text-blue-600 border-blue-500/20'
                    }`}>
                      {u.role_name}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-slate-600 dark:text-slate-300">{u.department}</td>
                  <td className="py-3 px-3 text-slate-600 dark:text-slate-300">{u.designation}</td>
                  <td className="py-3 px-3 text-blue-600 dark:text-blue-400 font-semibold">{u.manager_name || 'Board of Directors'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Topics Usage Breakdown */}
      <div className="glass-panel p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <h3 className="font-bold text-slate-900 dark:text-white text-base mb-4 flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-indigo-500" />
          Top Conversation Topics Breakdown
        </h3>

        <div className="space-y-4">
          {analytics.top_topics.map((item, idx) => {
            const maxVal = 600;
            const pct = Math.round((item.count / maxVal) * 100);

            return (
              <div key={idx} className="space-y-1">
                <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-300">
                  <span>{item.topic}</span>
                  <span className="font-semibold">{item.count} queries</span>
                </div>
                <div className="w-full bg-slate-200 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-blue-600 to-indigo-500 h-full rounded-full transition-all duration-500"
                    style={{ width: `${pct}%` }}
                  ></div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
};

export default AdminDashboard;
