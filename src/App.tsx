import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Layout } from '@/components/layout/Layout';
import { Dashboard } from '@/pages/Dashboard/Dashboard';
import { DecisionMethods } from '@/pages/DecisionMethods/DecisionMethods';
import { Brainstorm } from '@/pages/DecisionMethods/Brainstorm/Brainstorm';
import { History } from '@/pages/History/History';
import { AIAnalysis } from '@/pages/AIAnalysis/AIAnalysis';
import Settings from '@/pages/Settings/Settings';
import { useTheme } from '@/hooks/useTheme';
import { useNotifications } from '@/hooks/useNotifications';
import { NotificationContainer } from '@/components/ui/NotificationContainer';

function App() {
  const { theme } = useTheme();
  const { notifications } = useNotifications();

  React.useEffect(() => {
    // 应用主题
    document.documentElement.className = theme;
  }, [theme]);

  return (
    <div className={`min-h-screen bg-white text-gray-900 dark:bg-gray-900 dark:text-white ${theme}`}>
      <Router>
        <Layout>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/decision/*" element={<DecisionMethods />} />
            <Route path="/brainstorm/*" element={<Brainstorm />} />
            <Route path="/history" element={<History />} />
            <Route path="/ai-analysis" element={<AIAnalysis />} />
            <Route path="/settings" element={<Settings />} />
          </Routes>
        </Layout>
      </Router>
      
      {/* 通知容器 */}
      <NotificationContainer notifications={notifications} />
    </div>
  );
}

export default App;