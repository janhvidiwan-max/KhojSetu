import React from 'react';
import { Link } from 'react-router-dom';
import Logo from '../branding/Logo';
import { useLanguage } from '../../context/LanguageContext';

export const Footer: React.FC = () => {
  const { t } = useLanguage();

  return (
    <footer className="bg-white border-t border-slate-200 text-slate-700 py-8 px-4 sm:px-6 text-xs">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
        {/* Brand Column */}
        <div className="flex flex-col items-center md:items-start gap-2">
          <Logo variant="full" theme="light" size="sm" showTagline={true} />
          <p className="text-[11px] text-slate-600 max-w-sm text-center md:text-left">
            {t('affiliation.compactBody')}
          </p>
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 pt-1 text-[11px] font-bold">
            <a href="tel:112" className="text-red-700 hover:underline">
              {t('urgent.call112')}
            </a>
            <span className="text-slate-400" aria-hidden="true">•</span>
            <a href="tel:1098" className="text-amber-800 hover:underline">
              {t('urgent.call1098')}
            </a>
            <span className="text-slate-400" aria-hidden="true">•</span>
            <a
              href="https://digitalpolice.gov.in"
              target="_blank"
              rel="noopener noreferrer"
              className="text-indigo-700 hover:underline"
            >
              {t('urgent.policePortal')}
            </a>
          </div>
        </div>

        {/* Disclaimer */}
        <div className="bg-amber-50/90 border border-amber-300 rounded-xl p-3.5 max-w-md text-[11px] text-amber-950 text-center md:text-left shadow-sm">
          <strong className="text-amber-950 block mb-0.5 font-bold">{t('disclaimer.fullTitle')}</strong>
          {t('disclaimer.compactBody')}
        </div>

        {/* Links */}
        <div className="flex flex-col items-center md:items-end gap-1.5 text-[11px] text-slate-600 font-medium">
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link to="/about" className="hover:text-indigo-700 transition-colors">{t('nav.aboutTrust')}</Link>
            <span aria-hidden="true">•</span>
            <Link to="/privacy" className="hover:text-indigo-700 transition-colors">{t('nav.privacy')}</Link>
            <span aria-hidden="true">•</span>
            <Link to="/terms" className="hover:text-indigo-700 transition-colors">{t('nav.terms')}</Link>
            <span aria-hidden="true">•</span>
            <Link to="/contact" className="hover:text-indigo-700 transition-colors">{t('nav.contactSupport')}</Link>
          </div>
          <span className="font-mono text-[11px] text-slate-600">
            support@returnhome-project.org • privacy@returnhome-project.org
          </span>
          <span className="font-mono text-[11px] text-slate-600">
            © 2026 ReturnHome • ReturnHome AI v1.0.0
          </span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
