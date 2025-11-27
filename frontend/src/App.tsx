import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { MainLayout } from './components/layout/MainLayout';
import { Dashboard } from './pages/Dashboard';
import { Contracts } from './pages/Contracts';
import { CNPJQuery } from './pages/CNPJQuery';
import { Settings } from './pages/Settings';

function App() {
  return (
    <Routes>
      {/* Main App with Sidebar Layout */}
      <Route element={<MainLayout />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/contracts" element={<Contracts />} />
        <Route path="/cnpj-query" element={<CNPJQuery />} />
        <Route path="/settings" element={<Settings />} />

        {/* Redirect root to dashboard */}
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
      </Route>

      {/* Catch all - redirect to dashboard */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

export default App;
