import React from 'react';
import { Gauge } from 'lucide-react';
import { useUI } from '../../context/UIContext';
import { useLanguage } from '../../context/LanguageContext';

interface LowDataToggleProps {
  theme?: 'light' | 'dark';
  className?: string;
}

export const LowDataToggle: React.FC<LowDataToggleProps> = ({
  theme = 'light',
  className = ''
}) => {
  const { isLowDataConnection, toggleLowDataMode } = useUI();
  const { t } = useLanguage();
  const isDark = theme === 'dark';

  const activeStyles = isLowDataConnection
    ? 'bg-emerald-100 border-emerald-300 text-emerald-900'
    : isDark
      ? 'bg-slate-900 border-slate-700 text-slate-200 hover:border-cyan-500'
      : 'bg-slate-100 border-slate-200 text-slate-800 hover:border-indigo-400';

  return (
    <button
      type="button"
      onClick={toggleLowDataMode}
      aria-pressed={isLowDataConnection}
      title={t('common.lowDataActive')}
      className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-bold transition-colors whitespace-nowrap ${activeStyles} ${className}`}
    >
      <Gauge className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>{isLowDataConnection ? t('common.lowDataOn') : t('common.lowDataMode')}</span>
    </button>
  );
};

export default LowDataToggle;
