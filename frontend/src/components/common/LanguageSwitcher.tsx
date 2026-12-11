import React from 'react';
import { Languages } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { LanguageCode } from '../../i18n/translations';

interface LanguageSwitcherProps {
  theme?: 'light' | 'dark';
  className?: string;
}

export const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({
  theme = 'light',
  className = ''
}) => {
  const { lang, setLang, languages } = useLanguage();
  const isDark = theme === 'dark';

  return (
    <label
      className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
        isDark
          ? 'bg-slate-900 border-slate-700 text-slate-200 hover:border-cyan-500'
          : 'bg-slate-100 border-slate-200 text-slate-800 hover:border-indigo-400'
      } ${className}`}
      title="Choose Language / भाषा चुनें"
    >
      <Languages className={`w-3.5 h-3.5 shrink-0 ${isDark ? 'text-cyan-400' : 'text-indigo-600'}`} />
      <span className="sr-only">Language</span>
      <select
        aria-label="Language"
        value={lang}
        onChange={(e) => setLang(e.target.value as LanguageCode)}
        className={`bg-transparent text-xs font-bold focus:outline-none cursor-pointer ${
          isDark ? 'text-white' : 'text-slate-800'
        }`}
      >
        {languages.map((item) => (
          <option
            key={item.code}
            value={item.code}
            className={isDark ? 'bg-slate-900 text-white' : 'bg-white text-slate-900'}
          >
            {item.nativeName}
          </option>
        ))}
      </select>
    </label>
  );
};

export default LanguageSwitcher;
