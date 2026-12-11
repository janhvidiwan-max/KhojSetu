import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import Logo from '../branding/Logo';
import Footer from './Footer';
import AffiliationNotice from '../trust/AffiliationNotice';
import UrgentHelpBanner from '../trust/UrgentHelpBanner';
import LanguageSwitcher from '../common/LanguageSwitcher';
import { useLanguage } from '../../context/LanguageContext';

interface PublicPageLayoutProps {
  children: React.ReactNode;
}

export const PublicPageLayout: React.FC<PublicPageLayoutProps> = ({ children }) => {
  const { t } = useLanguage();

  const navLinks = [
    { label: t('nav.aboutTrust'), to: '/about' },
    { label: t('nav.privacy'), to: '/privacy' },
    { label: t('nav.terms'), to: '/terms' },
    { label: t('nav.contact'), to: '/contact' },
    { label: t('nav.publicPortal'), to: '/public-report' }
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans">
      <UrgentHelpBanner variant="topbar" />
      <header className="border-b border-slate-200 bg-white/95 backdrop-blur-md sticky top-0 z-40 px-4 sm:px-6 py-4 shadow-sm">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-4">
            <Link to="/" className="hover:opacity-90 transition-opacity">
              <Logo variant="full" theme="light" size="md" showTagline={false} />
            </Link>
          </div>

          <nav className="flex flex-wrap items-center gap-2 sm:gap-3 text-xs font-semibold text-slate-600">
            {navLinks.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="px-2 py-1.5 rounded-lg hover:bg-slate-100 hover:text-indigo-700 transition-colors"
              >
                {item.label}
              </Link>
            ))}
            <LanguageSwitcher theme="light" />
            <Link
              to="/login"
              className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-indigo-600 via-blue-600 to-cyan-600 text-white font-bold shadow-sm hover:opacity-95 transition-opacity"
            >
              {t('nav.signIn')}
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
        <div className="flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-indigo-700"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> {t('common.backHome')}
          </Link>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
            <ShieldCheck className="w-3.5 h-3.5 text-indigo-600" />
            Transparency &amp; Trust Documentation
          </span>
        </div>

        <AffiliationNotice theme="light" />

        {children}
      </main>

      <Footer />
    </div>
  );
};

export default PublicPageLayout;
