import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Bell, Shield, LogOut, ChevronDown, CheckCircle2, Menu, PhoneCall } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useUI } from '../../context/UIContext';
import { useLanguage } from '../../context/LanguageContext';
import LanguageSwitcher from '../common/LanguageSwitcher';
import LowDataToggle from '../common/LowDataToggle';
import { UserRole } from '../../types';

export const Navbar: React.FC = () => {
  const navigate = useNavigate();
  const { user, activeRole, switchRole, logout } = useAuth();
  const { isSidebarOpen, toggleSidebar } = useUI();
  const { t } = useLanguage();
  const [showRoleMenu, setShowRoleMenu] = useState(false);
  const [showAlertsMenu, setShowAlertsMenu] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowRoleMenu(false);
        setShowAlertsMenu(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const roles: UserRole[] = ['Admin', 'Investigator', 'Analyst', 'Viewer'];

  return (
    <header className="h-16 bg-white border-b border-slate-200 px-3 sm:px-6 flex items-center justify-between gap-2 sticky top-0 z-20 shadow-sm transition-colors">
      <a href="#main-content" className="skip-link">
        {t('common.skipToMain')}
      </a>

      {/* Left: Mobile Drawer Button + Quick Search */}
      <div className="flex items-center gap-2 sm:gap-4 flex-1 min-w-0 max-w-md">
        <button
          type="button"
          onClick={toggleSidebar}
          aria-expanded={isSidebarOpen}
          aria-label="Toggle navigation menu"
          className="p-2 rounded-xl bg-slate-100 border border-slate-200 text-slate-700 hover:bg-slate-200 lg:hidden shrink-0"
        >
          <Menu className="w-4 h-4" aria-hidden="true" />
        </button>

        <div className="relative w-full min-w-0">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
          <label htmlFor="global-case-search" className="sr-only">
            Search case ID, name, or location
          </label>
          <input
            id="global-case-search"
            type="text"
            placeholder="Search case ID, name, location..."
            className="w-full bg-slate-100 border border-slate-200 text-slate-900 text-xs rounded-xl pl-9 pr-3 py-2 focus:border-cyan-500 focus:bg-white focus:ring-1 focus:ring-cyan-500 transition-all placeholder:text-slate-500"
          />
        </div>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
        <a
          href="tel:112"
          aria-label={t('urgent.call112')}
          className="hidden md:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-red-50 border border-red-200 text-red-800 hover:bg-red-100 text-[11px] font-extrabold transition-colors"
        >
          <PhoneCall className="w-3.5 h-3.5" aria-hidden="true" /> 112
        </a>
        <div className="hidden sm:block">
          <LowDataToggle theme="light" />
        </div>
        <LanguageSwitcher theme="light" />

        {/* Role Switcher Pill */}
        <div className="relative hidden sm:block">
          <button
            type="button"
            onClick={() => setShowRoleMenu(!showRoleMenu)}
            aria-expanded={showRoleMenu}
            aria-haspopup="menu"
            className="flex items-center gap-2 bg-slate-100 border border-slate-200 text-slate-800 text-xs font-semibold px-3 py-1.5 rounded-xl hover:bg-slate-200/70 transition-all"
          >
            <Shield className="w-3.5 h-3.5 text-indigo-600" aria-hidden="true" />
            <span>Role: <strong className="text-indigo-900 font-extrabold">{activeRole}</strong></span>
            <ChevronDown className="w-3.5 h-3.5 text-slate-600" aria-hidden="true" />
          </button>

          {showRoleMenu && (
            <div role="menu" className="absolute right-0 mt-2 w-48 bg-white border border-slate-200 rounded-2xl shadow-xl py-2 z-50">
              <div className="px-3.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-600 border-b border-slate-100 mb-1">
                Switch Role Context
              </div>
              {roles.map((r) => (
                <button
                  key={r}
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    switchRole(r);
                    setShowRoleMenu(false);
                  }}
                  className="w-full text-left px-3.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 flex items-center justify-between transition-colors"
                >
                  <span>{r}</span>
                  {activeRole === r && <CheckCircle2 className="w-3.5 h-3.5 text-cyan-600" aria-hidden="true" />}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Notifications Bell */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setShowAlertsMenu(!showAlertsMenu)}
            aria-expanded={showAlertsMenu}
            aria-label="Toggle ReturnHome notifications"
            className="relative p-2 rounded-xl bg-slate-100 border border-slate-200 text-slate-700 hover:text-slate-900 hover:bg-slate-200/70 transition-all"
          >
            <Bell className="w-4 h-4" aria-hidden="true" />
            <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-cyan-500 animate-ping" aria-hidden="true" />
            <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-cyan-500" aria-hidden="true" />
          </button>

          {showAlertsMenu && (
            <div role="region" aria-label="Notifications" className="absolute right-0 mt-2 w-80 max-w-[calc(100vw-2rem)] bg-white border border-slate-200 rounded-2xl shadow-2xl p-4 z-50">
              <div className="flex items-center justify-between pb-2.5 border-b border-slate-100">
                <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                  <Bell className="w-3.5 h-3.5 text-cyan-600" aria-hidden="true" /> Real-Time ReturnHome Alerts
                </span>
                <span className="text-[10px] bg-cyan-100 text-cyan-900 font-bold px-2 py-0.5 rounded-md font-mono">
                  Live Stream Active
                </span>
              </div>
              <div className="mt-3 space-y-2.5 max-h-60 overflow-y-auto">
                <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-xs space-y-1">
                  <span className="font-bold text-amber-900 block">High Score Potential Lead</span>
                  <p className="text-amber-900 text-[11px]">Aarav Sharma matched on CAM-01 (91% similarity).</p>
                  <span className="text-[10px] text-amber-800 block">2 mins ago</span>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1">
                  <span className="font-bold text-slate-900 block">CCTV Batch Analysis Complete</span>
                  <p className="text-slate-700 text-[11px]">7,240 frames analyzed for CAM-02 stream.</p>
                  <span className="text-[10px] text-slate-600 block">15 mins ago</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* User Avatar */}
        <div className="flex items-center gap-2.5 pl-2 sm:pl-3 border-l border-slate-200">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-600 via-blue-600 to-cyan-500 flex items-center justify-center font-black text-white text-xs shadow-sm" aria-hidden="true">
            {user?.name?.charAt(0) || 'U'}
          </div>
          <div className="hidden md:flex flex-col text-left">
            <span className="text-xs font-bold text-slate-900 leading-tight">{user?.name || 'Investigator'}</span>
            <span className="text-[10px] text-slate-600 font-medium leading-tight">{user?.organization || 'ReturnHome Unit'}</span>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            aria-label="Sign out of ReturnHome"
            title="Logout"
            className="p-1.5 rounded-xl text-slate-600 hover:text-red-700 hover:bg-slate-100 transition-all ml-1"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
