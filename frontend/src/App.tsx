import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';
import { UIProvider } from './context/UIContext';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import Logo from './components/branding/Logo';
import { resetDefaultSocialMetaTags } from './utils/socialMeta';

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
    <div className="text-center space-y-3 flex flex-col items-center">
      <Logo variant="full" theme="light" size="md" showTagline={false} />
      <div className="w-7 h-7 rounded-full border-2 border-indigo-600 border-t-transparent animate-spin" />
      <p className="text-xs font-semibold text-slate-600">Loading ReturnHome...</p>
    </div>
  </div>
);

const NotFoundPage: React.FC = () => (
  <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col items-center justify-center p-6 text-center">
    <div className="max-w-md w-full bg-white border border-slate-200 rounded-3xl p-8 shadow-sm space-y-5">
      <div className="flex justify-center">
        <Logo variant="full" theme="light" size="md" showTagline={false} />
      </div>
      <div className="space-y-2">
        <span className="inline-block px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 font-mono text-xs font-bold border border-indigo-200">
          404 • Page Not Found
        </span>
        <h1 className="text-2xl font-extrabold text-slate-900">ReturnHome Route Not Found</h1>
        <p className="text-xs text-slate-600 leading-relaxed">
          The requested page does not exist on ReturnHome. If someone is currently missing, call 112 (or 1098 for a child) immediately.
        </p>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Link
          to="/"
          className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 text-white text-xs font-bold shadow-sm hover:opacity-95"
        >
          Back to ReturnHome
        </Link>
        <Link
          to="/public-report"
          className="px-4 py-2.5 rounded-xl bg-slate-100 border border-slate-200 text-slate-800 text-xs font-bold hover:bg-slate-200"
        >
          Public Report Portal
        </Link>
      </div>
      <p className="text-[11px] font-mono text-slate-400 pt-2 border-t border-slate-100">
        © 2026 ReturnHome
      </p>
    </div>
  </div>
);

interface ErrorBoundaryState {
  hasError: boolean;
}

class AppErrorBoundary extends React.Component<{ children: React.ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col items-center justify-center p-6 text-center">
          <div className="max-w-md w-full bg-white border border-slate-200 rounded-3xl p-8 shadow-sm space-y-5">
            <div className="flex justify-center">
              <Logo variant="full" theme="light" size="md" showTagline={false} />
            </div>
            <div className="space-y-2">
              <h1 className="text-xl font-extrabold text-slate-900">ReturnHome Encountered an Unexpected Error</h1>
              <p className="text-xs text-slate-600 leading-relaxed">
                Please reload the page to continue using ReturnHome. In an active missing-person emergency, contact police on 112.
              </p>
            </div>
            <button
              type="button"
              onClick={() => window.location.assign('/')}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 text-white text-xs font-bold shadow-sm"
            >
              Return to ReturnHome
            </button>
            <p className="text-[11px] font-mono text-slate-400 pt-2 border-t border-slate-100">
              © 2026 ReturnHome
            </p>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

const RouteMetaSync: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    resetDefaultSocialMetaTags(pathname);
  }, [pathname]);
  return null;
};

export const AppShell: React.FC = () => {
  return (
    <AppErrorBoundary>
      <LanguageProvider>
        <UIProvider>
          <AuthProvider>
            <RouteMetaSync />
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

                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </Suspense>
          </AuthProvider>
        </UIProvider>
      </LanguageProvider>
    </AppErrorBoundary>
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
