import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';
import { UIProvider } from './context/UIContext';
import { ProtectedRoute } from './components/auth/ProtectedRoute';

// Eagerly loaded public & auth routes so pre-rendered SSR HTML contains full content without JS
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import PublicReportPage from './pages/PublicReportPage';
import AboutPage from './pages/AboutPage';
import PrivacyPolicyPage from './pages/PrivacyPolicyPage';
import TermsPage from './pages/TermsPage';
import ContactPage from './pages/ContactPage';

// Route-level code splitting for heavy authenticated investigation tools (recharts, leaflet, etc.)
const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const MissingPersonsPage = lazy(() => import('./pages/MissingPersonsPage'));
const RegisterMissingPersonPage = lazy(() => import('./pages/RegisterMissingPersonPage'));
const CaseDetailsPage = lazy(() => import('./pages/CaseDetailsPage'));
const EditCasePage = lazy(() => import('./pages/EditCasePage'));
const VideoAnalysisPage = lazy(() => import('./pages/VideoAnalysisPage'));
const PotentialMatchesPage = lazy(() => import('./pages/PotentialMatchesPage'));
const InvestigationTimelinePage = lazy(() => import('./pages/InvestigationTimelinePage'));
const MapViewPage = lazy(() => import('./pages/MapViewPage'));
const AlertsPage = lazy(() => import('./pages/AlertsPage'));
const ReportsPage = lazy(() => import('./pages/ReportsPage'));
const UsersPage = lazy(() => import('./pages/UsersPage'));
const AuditLogsPage = lazy(() => import('./pages/AuditLogsPage'));
const SettingsPage = lazy(() => import('./pages/SettingsPage'));

const RouteLoader: React.FC = () => (
  <div className="min-h-screen bg-slate-50 text-slate-700 flex items-center justify-center p-6">
    <div className="text-center space-y-2.5">
      <div className="w-7 h-7 rounded-full border-2 border-indigo-600 border-t-transparent animate-spin mx-auto" />
      <p className="text-xs font-semibold">Loading ReturnHome...</p>
    </div>
  </div>
);

export const AppShell: React.FC = () => {
  return (
    <LanguageProvider>
      <UIProvider>
        <AuthProvider>
          <Suspense fallback={<RouteLoader />}>
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/public-report" element={<PublicReportPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/privacy" element={<PrivacyPolicyPage />} />
              <Route path="/terms" element={<TermsPage />} />
              <Route path="/contact" element={<ContactPage />} />

              {/* Protected Routes */}
              <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
              <Route path="/cases" element={<ProtectedRoute><MissingPersonsPage /></ProtectedRoute>} />
              <Route path="/cases/new" element={<ProtectedRoute><RegisterMissingPersonPage /></ProtectedRoute>} />
              <Route path="/cases/:id" element={<ProtectedRoute><CaseDetailsPage /></ProtectedRoute>} />
              <Route path="/share/cases/:id" element={<ProtectedRoute><CaseDetailsPage /></ProtectedRoute>} />
              <Route path="/cases/:id/edit" element={<ProtectedRoute><EditCasePage /></ProtectedRoute>} />

              <Route path="/video-analysis" element={<ProtectedRoute><VideoAnalysisPage /></ProtectedRoute>} />
              <Route path="/matches" element={<ProtectedRoute><PotentialMatchesPage /></ProtectedRoute>} />
              <Route path="/timeline" element={<ProtectedRoute><InvestigationTimelinePage /></ProtectedRoute>} />
              <Route path="/map" element={<ProtectedRoute><MapViewPage /></ProtectedRoute>} />
              <Route path="/alerts" element={<ProtectedRoute><AlertsPage /></ProtectedRoute>} />
              <Route path="/reports" element={<ProtectedRoute><ReportsPage /></ProtectedRoute>} />

              <Route path="/users" element={<ProtectedRoute><UsersPage /></ProtectedRoute>} />
              <Route path="/audit-logs" element={<ProtectedRoute><AuditLogsPage /></ProtectedRoute>} />
              <Route path="/settings" element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </AuthProvider>
      </UIProvider>
    </LanguageProvider>
  );
};

export const App: React.FC = () => {
  return (
    <Router>
      <AppShell />
    </Router>
  );
};

export default App;
