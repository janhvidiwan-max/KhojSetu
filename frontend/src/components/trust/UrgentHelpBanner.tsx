import React from 'react';
import { PhoneCall, AlertOctagon } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

interface UrgentHelpBannerProps {
  variant?: 'topbar' | 'card';
  className?: string;
}

export const UrgentHelpBanner: React.FC<UrgentHelpBannerProps> = ({
  variant = 'topbar',
  className = ''
}) => {
  const { t } = useLanguage();

  if (variant === 'card') {
    return (
      <section
        aria-label="Urgent Emergency Help — Report to Police Immediately"
        className={`rounded-2xl border-2 border-red-500/80 bg-red-950/90 text-white p-5 shadow-lg space-y-3 ${className}`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-xl bg-red-600 text-white shrink-0 mt-0.5">
              <AlertOctagon className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h2 className="text-sm sm:text-base font-black text-white">
                {t('urgent.title')}
              </h2>
              <p className="text-xs text-red-100 leading-relaxed">
                {t('urgent.body')}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <a
              href="tel:112"
              className="px-4 py-2.5 rounded-xl bg-white text-red-700 hover:bg-red-50 font-black text-xs shadow-md inline-flex items-center gap-1.5 transition-colors"
            >
              <PhoneCall className="w-4 h-4" /> {t('urgent.call112')}
            </a>
            <a
              href="tel:1098"
              className="px-4 py-2.5 rounded-xl bg-amber-400 text-slate-950 hover:bg-amber-300 font-black text-xs shadow-md inline-flex items-center gap-1.5 transition-colors"
            >
              <PhoneCall className="w-4 h-4" /> {t('urgent.call1098')}
            </a>
          </div>
        </div>
      </section>
    );
  }

  return (
    <div
      role="region"
      aria-label="Urgent Emergency Help — Call 112 or 1098"
      className={`w-full bg-red-700 text-white border-b border-red-800 px-4 sm:px-6 py-2.5 ${className}`}
    >
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-2.5 text-xs">
        <div className="flex items-start md:items-center gap-2 leading-snug">
          <AlertOctagon className="w-4 h-4 text-amber-300 shrink-0 mt-0.5 md:mt-0" />
          <p>
            <strong className="font-black text-white">{t('urgent.title')}</strong>{' '}
            <span className="text-red-50">{t('urgent.body')}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <a
            href="tel:112"
            className="px-3 py-1.5 rounded-lg bg-white text-red-700 hover:bg-red-50 font-black text-xs shadow-sm inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
          >
            <PhoneCall className="w-3.5 h-3.5" /> {t('urgent.call112')}
          </a>
          <a
            href="tel:1098"
            className="px-3 py-1.5 rounded-lg bg-amber-300 text-slate-950 hover:bg-amber-200 font-black text-xs shadow-sm inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
          >
            <PhoneCall className="w-3.5 h-3.5" /> {t('urgent.call1098')}
          </a>
        </div>
      </div>
    </div>
  );
};

export default UrgentHelpBanner;
