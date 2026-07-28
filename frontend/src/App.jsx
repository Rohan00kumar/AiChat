import React, { useState } from 'react';
import Navbar from './components/Navbar';
import CopilotChat from './components/CopilotChat';
import EmployeeDashboard from './components/EmployeeDashboard';
import AdminDashboard from './components/AdminDashboard';
import LoginModal from './components/LoginModal';

function App() {
  const [activeTab, setActiveTab] = useState('copilot');
  const [isLoginOpen, setIsLoginOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 flex flex-col font-sans">
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenLogin={() => setIsLoginOpen(true)}
      />

      <main className="flex-1">
        {activeTab === 'copilot' && <CopilotChat />}
        {activeTab === 'dashboard' && <EmployeeDashboard setActiveTab={setActiveTab} />}
        {activeTab === 'admin' && <AdminDashboard />}
      </main>

      <LoginModal isOpen={isLoginOpen} onClose={() => setIsLoginOpen(false)} />
    </div>
  );
}

export default App;
