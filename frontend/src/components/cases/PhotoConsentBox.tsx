import React from 'react';
import { ShieldCheck, Lock } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

interface PhotoConsentBoxProps {
  consentGranted: boolean;
  onConsentChange: (granted: boolean) => void;
  consentedByRole: string;
  onRoleChange: (role: string) => void;
  roleOptions?: string[];
  theme?: 'light' | 'dark';
}

export const PhotoConsentBox: React.FC<PhotoConsentBoxProps> = ({
  consentGranted,
  onConsentChange,
  consentedByRole,
  onRoleChange,
  roleOptions = [
    'Legal Guardian / Parent / Next of Kin',
    'Authorized Law Enforcement Officer',
    'Consenting Adult Subject / Legal Representative'
  ],
  theme = 'light'
}) => {
  const { t } = useLanguage();
  const isDark = theme === 'dark';

  return (
    <div
      className={`p-4 rounded-xl border space-y-3 ${
        isDark
          ? consentGranted
            ? 'bg-emerald-950/30 border-emerald-500/40 text-slate-200'
            : 'bg-amber-950/20 border-amber-500/40 text-slate-200'
          : consentGranted
          ? 'bg-emerald-50/70 border-emerald-300 text-slate-800'
          : 'bg-amber-50/80 border-amber-300 text-slate-800'
      }`}
    >
      <div className="flex items-start gap-2.5">
        <ShieldCheck
          className={`w-4 h-4 mt-0.5 shrink-0 ${
            consentGranted
              ? isDark
                ? 'text-emerald-400'
                : 'text-emerald-600'
              : isDark
              ? 'text-amber-400'
              : 'text-amber-600'
          }`}
        />
        <div className="space-y-1 text-xs">
          <div className="font-bold flex items-center gap-1.5">
            {t('consent.title')}
            <Lock className="w-3 h-3 opacity-70" />
          </div>
          <p className={`text-[11px] leading-relaxed ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
            {t('consent.body')}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center pt-1">
        <div>
          <label className={`block text-[11px] font-semibold mb-1 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
            {t('consent.roleLabel')}
          </label>
          <select
            value={consentedByRole}
            onChange={(e) => onRoleChange(e.target.value)}
            className={`w-full rounded-lg px-3 py-1.5 text-xs font-medium border focus:outline-none ${
              isDark
                ? 'bg-slate-950 border-slate-700 text-white focus:border-cyan-500'
                : 'bg-white border-slate-300 text-slate-900 focus:border-indigo-500'
            }`}
          >
            {roleOptions.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>

        <label className="flex items-start gap-2.5 cursor-pointer select-none pt-1 sm:pt-4">
          <input
            type="checkbox"
            checked={consentGranted}
            onChange={(e) => onConsentChange(e.target.checked)}
            className="mt-0.5 w-4 h-4 rounded accent-cyan-600 cursor-pointer shrink-0"
          />
          <span className="text-[11px] font-semibold leading-snug">
            {t('consent.checkbox')}
          </span>
        </label>
      </div>
    </div>
  );
};

export default PhotoConsentBox;
