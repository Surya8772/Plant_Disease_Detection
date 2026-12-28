import { Globe } from 'lucide-react';
import { useLanguage } from '@/i18n/LanguageContext';
import { LANGUAGES, type Language } from '@/i18n/translations';

export function LanguageSwitcher() {
  const { lang, setLang, t } = useLanguage();

  return (
    <div className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5">
      <Globe className="h-3.5 w-3.5 text-[var(--ink-secondary)] shrink-0" aria-hidden="true" />
      <select
        aria-label={t.languageLabel}
        value={lang}
        onChange={(e) => setLang(e.target.value as Language)}
        className="bg-transparent text-[var(--text-sm)] font-medium text-[var(--ink-primary)] focus:outline-none cursor-pointer pr-1"
      >
        {LANGUAGES.map((item) => (
          <option key={item.code} value={item.code}>
            {item.nativeName}
          </option>
        ))}
      </select>
    </div>
  );
}
