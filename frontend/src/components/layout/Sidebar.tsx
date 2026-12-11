import React, { useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Users, 
  UserPlus, 
  Video, 
  GitCompare, 
  Clock, 
  MapPin, 
  Bell, 
  FileText, 
  UserCheck, 
  ShieldCheck, 
  Settings, 
  Globe,
  ChevronRight,
  X
} from 'lucide-react';
import Logo from '../branding/Logo';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { useUI } from '../../context/UIContext';

export const Sidebar: React.FC = () => {
  const { activeRole } = useAuth();
  const { t } = useLanguage();
  const { isSidebarOpen, closeSidebar } = useUI();

  useEffect(() => {
    if (!isSidebarOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeSidebar();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isSidebarOpen, closeSidebar]);

  const navigation = [
    { name: t('sidebar.dashboard'), path: '/dashboard', icon: LayoutDashboard },
    { name: t('sidebar.cases'), path: '/cases', icon: Users },
    { name: t('sidebar.registerPerson'), path: '/cases/new', icon: UserPlus, roles: ['Admin', 'Investigator'] },
    { name: t('sidebar.videoAnalysis'), path: '/video-analysis', icon: Video },
    { name: t('sidebar.matches'), path: '/matches', icon: GitCompare, badge: '3 Leads' },
    { name: t('sidebar.timeline'), path: '/timeline', icon: Clock },
    { name: t('sidebar.map'), path: '/map', icon: MapPin },
    { name: t('sidebar.alerts'), path: '/alerts', icon: Bell },
    { name: t('sidebar.reports'), path: '/reports', icon: FileText },
    { name: t('sidebar.users'), path: '/users', icon: UserCheck, roles: ['Admin'] },
    { name: t('sidebar.auditLogs'), path: '/audit-logs', icon: ShieldCheck, roles: ['Admin', 'Investigator'] },
    { name: t('sidebar.publicPortal'), path: '/public-report', icon: Globe },
    { name: t('sidebar.settings'), path: '/settings', icon: Settings },
  ];

  return (
    <>
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-slate-900/50 backdrop-blur-[1px] z-40 lg:hidden"
          onClick={closeSidebar}
          aria-hidden="true"
        />
      )}
      <aside
        aria-label="Primary navigation"
        className={`w-64 shrink-0 bg-white border-r border-slate-200 text-slate-700 flex flex-col h-screen fixed inset-y-0 left-0 z-50 lg:sticky lg:top-0 lg:z-30 shadow-sm transition-transform duration-200 ease-out ${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Brand Header */}
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <Logo variant="full" theme="light" size="md" showTagline={false} />
          <button
            type="button"
            onClick={closeSidebar}
            className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100 lg:hidden"
            aria-label="Close navigation menu"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav aria-label="Workspace sections" className="flex-1 overflow-y-auto py-4 px-3 space-y-1 custom-scrollbar">
          <div className="px-3 pb-2 text-[10px] font-extrabold uppercase tracking-wider text-slate-600">
            ReturnHome Workspace
          </div>

          {navigation.map((item) => {
            if (item.roles && !item.roles.includes(activeRole)) return null;
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={closeSidebar}
                className={({ isActive }) =>
                  `flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all group ${
                    isActive
                      ? 'bg-gradient-to-r from-indigo-600 via-blue-600 to-cyan-600 text-white shadow-md shadow-indigo-100'
                      : 'text-slate-700 hover:text-slate-900 hover:bg-slate-100/80'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <div className="flex items-center gap-3">
                      <Icon className={`w-4 h-4 transition-transform group-hover:scale-110 ${isActive ? 'text-white' : 'text-slate-600 group-hover:text-indigo-600'}`} aria-hidden="true" />
                      <span>{item.name}</span>
                    </div>
                    {item.badge ? (
                      <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                        isActive ? 'bg-white/20 text-white' : 'bg-cyan-100 text-cyan-900 border border-cyan-200'
                      }`}>
                        {item.badge}
                      </span>
                    ) : (
                      <ChevronRight className={`w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity ${isActive ? 'text-white' : 'text-slate-500'}`} aria-hidden="true" />
                    )}
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Footer Role Badge */}
        <div className="p-3.5 border-t border-slate-100 bg-slate-50 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-xs text-slate-700 font-semibold">Role: {activeRole}</span>
          </div>
          <span className="text-[10px] text-cyan-800 font-mono font-bold bg-cyan-100 border border-cyan-200 px-2 py-0.5 rounded-md">
            ACTIVE ENGINE
          </span>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
