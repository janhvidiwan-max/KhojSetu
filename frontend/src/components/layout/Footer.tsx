import React from 'react';
import { Link } from 'react-router-dom';
import Logo from '../branding/Logo';
import { useLanguage } from '../../context/LanguageContext';

export const Footer: React.FC = () => {
  const { t } = useLanguage();

  return (
    <footer className="bg-white border-t border-slate-200 text-slate-600 py-8 px-6 text-xs">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
        {/* Brand Column */}
        <div className="flex flex-col items-center md:items-start gap-2">
          <Logo variant="full" theme="light" size="sm" showTagline={true} />
          <p className="text-[11px] text-slate-500 max-w-sm text-center md:text-left">
            {t('affiliation.compactBody')}
          </p>
        </div>

        {/* Disclaimer */}
        <div className="bg-amber-50/80 border border-amber-200 rounded-xl p-3.5 max-w-md text-[11px] text-amber-900 text-center md:text-left shadow-sm">
          <strong className="text-amber-950 block mb-0.5 font-bold">{t('disclaimer.fullTitle')}</strong>
          {t('disclaimer.compactBody')}
        </div>

        {/* Links */}
        <div className="flex flex-col items-center md:items-end gap-1.5 text-[11px] text-slate-500 font-medium">
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link to="/about" className="hover:text-indigo-600 transition-colors">{t('nav.aboutTrust')}</Link>
            <span>•</span>
            <Link to="/privacy" className="hover:text-indigo-600 transition-colors">{t('nav.privacy')}</Link>
            <span>•</span>
            <Link to="/terms" className="hover:text-indigo-600 transition-colors">{t('nav.terms')}</Link>
            <span>•</span>
            <Link to="/contact" className="hover:text-indigo-600 transition-colors">{t('nav.contactSupport')}</Link>
          </div>
          <span className="font-mono text-[10px] text-slate-500">
            support@returnhome-project.org • privacy@returnhome-project.org
          </span>
          <span className="font-mono text-[10px] text-slate-400">
            ReturnHome AI v1.0.0 • Independent Open Platform
          </span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
