import React from 'react';
import { Info } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

interface AffiliationNoticeProps {
  theme?: 'light' | 'dark';
  compact?: boolean;
  className?: string;
}

export const AffiliationNotice: React.FC<AffiliationNoticeProps> = ({
  theme = 'light',
  compact = false,
  className = ''
}) => {
  const { t } = useLanguage();
  const isDark = theme === 'dark';

  return (
    <div
      role="note"
      aria-label="Police and government affiliation disclosure"
      className={`rounded-xl border px-4 py-3 text-xs leading-relaxed flex items-start gap-2.5 ${
        isDark
          ? 'bg-slate-900/90 border-slate-700 text-slate-300'
          : 'bg-slate-100/90 border-slate-300 text-slate-700'
      } ${className}`}
    >
      <Info
        className={`w-4 h-4 shrink-0 mt-0.5 ${
          isDark ? 'text-cyan-400' : 'text-indigo-600'
        }`}
      />
      <div>
        <strong className={isDark ? 'text-white' : 'text-slate-900'}>
          {t('affiliation.title')}
        </strong>{' '}
        {compact ? t('affiliation.compactBody') : t('affiliation.fullBody')}
      </div>
    </div>
  );
};

export default AffiliationNotice;
