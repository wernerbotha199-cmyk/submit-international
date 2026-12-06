import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useEffect, useState } from 'react';
import MainLayout from './components/Navigation/MainLayout';
import ProtectedRoute from './components/ProtectedRoute';
import UpdateBanner from './components/UpdateBanner';
import Dashboard from './pages/Dashboard';
import CompliancePage from './pages/Compliance';
import VaultPage from './pages/Vault';
import LoginPage from './pages/Login';
import RegisterPage from './pages/RegisterPage';
import AdminPanel from './pages/Admin';
import Calendar from './pages/Calendar';
import EmmaChat from './pages/EmmaChat';
import RiskAnalytics from './pages/RiskAnalytics';
import MaturityRoadmap from './pages/MaturityRoadmap';
import FilingWorkflows from './pages/FilingWorkflows';
import AuditReport from './pages/AuditReport';
import Integrations from './pages/Integrations';
import WhatsAppAlerts from './pages/WhatsAppAlerts';
import IndustryIntel from './pages/IndustryIntel';
import Settings from './pages/Settings';
import AfricaExpansion from './pages/AfricaExpansion';
import InternationalWorkspace from './pages/InternationalWorkspace';
import CountryCataloguePreview from './pages/CountryCataloguePreview';
import Onboarding from './pages/Onboarding';
import SouthAfricaModuleGuard from './components/SouthAfricaModuleGuard';
import { useAuthStore } from './stores/authStore';
import { startUpdateCheck } from './services/updateService';
import './App.css';
import './theme.css';

function App() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const authInitialized = useAuthStore((state) => state.authInitialized);
  const fetchUser = useAuthStore((state) => state.fetchUser);
  const [updateAvailable, setUpdateAvailable] = useState(false);

  // Validate a stored session before any protected route can redirect.
  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  // Poll for new builds every 60s
  useEffect(() => {
    const stop = startUpdateCheck(() => setUpdateAvailable(true));
    return stop;
  }, []);

  return (
    <BrowserRouter>
      {updateAvailable && <UpdateBanner />}
      <Toaster position="top-right" />
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/countries" element={<CountryCataloguePreview />} />
        <Route path="/onboarding" element={<ProtectedRoute><Onboarding /></ProtectedRoute>} />

        {/* Protected Routes */}
        <Route
          element={
            <ProtectedRoute>
              <MainLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/" element={<Dashboard />} />
          <Route path="/compliance/*" element={<SouthAfricaModuleGuard moduleName="South African compliance workspace"><CompliancePage /></SouthAfricaModuleGuard>} />
          <Route path="/vault" element={<VaultPage />} />
          <Route path="/calendar" element={<SouthAfricaModuleGuard moduleName="South African compliance calendar"><Calendar /></SouthAfricaModuleGuard>} />
          <Route path="/emma-i" element={<EmmaChat />} />
          <Route path="/risk-analytics" element={<SouthAfricaModuleGuard moduleName="South African risk analytics"><RiskAnalytics /></SouthAfricaModuleGuard>} />
          <Route path="/maturity-roadmap" element={<SouthAfricaModuleGuard moduleName="South African maturity roadmap"><MaturityRoadmap /></SouthAfricaModuleGuard>} />
          <Route path="/filing-workflows" element={<SouthAfricaModuleGuard moduleName="South African filing workflows"><FilingWorkflows /></SouthAfricaModuleGuard>} />
          <Route path="/audit" element={<SouthAfricaModuleGuard moduleName="South African audit reporting"><AuditReport /></SouthAfricaModuleGuard>} />
          <Route path="/integrations" element={<Integrations />} />
          <Route path="/whatsapp-alerts" element={<WhatsAppAlerts />} />
          <Route path="/industry-intel" element={<SouthAfricaModuleGuard moduleName="South African industry intelligence"><IndustryIntel /></SouthAfricaModuleGuard>} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/international-workspace" element={<InternationalWorkspace />} />
          <Route path="/africa-expansion" element={<AfricaExpansion />} />
          <Route path="/admin/*" element={<AdminPanel />} />
        </Route>

        {/* Catch all - redirect to dashboard if authenticated, login otherwise */}
        <Route path="*" element={
          !authInitialized
            ? <main role="status">Checking your account…</main>
            : <Navigate to={isAuthenticated ? '/' : '/login'} replace />
        } />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
