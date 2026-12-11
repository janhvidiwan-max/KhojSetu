import React from 'react';
import { Navigate, useLocation, Link } from 'react-router-dom';
import { Lock, LogOut, Globe } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const { isAuthenticated, user, logout } = useAuth();
  const location = useLocation();

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  const isPendingOrRevoked =
    user.approvalStatus === 'Pending' ||
    user.approvalStatus === 'Revoked' ||
    user.status === 'Pending Approval' ||
    user.status === 'Inactive';

  const isStaffRole = ['Admin', 'Investigator', 'Analyst'].includes(user.role);

  if (isPendingOrRevoked || !isStaffRole) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-3xl p-7 text-center space-y-5 shadow-2xl">
          <div className="w-14 h-14 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center mx-auto text-amber-400">
            <Lock className="w-7 h-7" />
          </div>
          <div className="space-y-2">
            <span className="inline-block text-[11px] font-mono font-bold uppercase px-3 py-1 rounded-full bg-amber-950/80 border border-amber-700/50 text-amber-300">
              {user.approvalStatus === 'Revoked' ? 'Access Revoked' : 'Approval Required'}
            </span>
            <h1 className="text-xl font-extrabold text-white">
              Sensitive Records Restricted to Approved Users
            </h1>
            <p className="text-xs text-slate-400 leading-relaxed">
              Phone numbers, home addresses, case photographs, and CCTV match leads are restricted to administrator-approved coordinators. Your account (<strong>{user.email}</strong>, role: <strong>{user.role}</strong>) is currently{' '}
              <strong>{user.approvalStatus || 'Restricted'}</strong>.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
            <Link
              to="/public-report"
              className="flex-1 py-2.5 px-4 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5"
            >
              <Globe className="w-4 h-4" /> Public Report Portal
            </Link>
            <button
              onClick={logout}
              className="flex-1 py-2.5 px-4 rounded-xl bg-slate-800 border border-slate-700 hover:bg-slate-700 text-slate-200 text-xs font-bold inline-flex items-center justify-center gap-1.5"
            >
              <LogOut className="w-4 h-4" /> Sign Out
            </button>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};

export default ProtectedRoute;
