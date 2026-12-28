import { ArrowUpRight, LogOut } from 'lucide-react';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';
import { useLanguage } from '@/i18n/LanguageContext';
import type { User } from '@/lib/api';

export type PageKey = 'overview' | 'detect' | 'doctors' | 'appointments' | 'admin';

interface NavbarProps {
  user: User;
  activePage: PageKey;
  onNavigate: (page: PageKey) => void;
  onLogout: () => void;
}

export function Navbar({ user, activePage, onNavigate, onLogout }: NavbarProps) {
  const { t } = useLanguage();

  const links: { key: PageKey; label: string }[] =
    user.role === 'admin'
      ? [
          { key: 'overview', label: t.nav.overview },
          { key: 'admin', label: t.nav.admin },
          { key: 'detect', label: t.nav.modelLab },
          { key: 'appointments', label: t.nav.allBookings },
        ]
      : [
          { key: 'overview', label: t.nav.overview },
          { key: 'detect', label: t.nav.detect },
          { key: 'doctors', label: t.nav.doctors },
          { key: 'appointments', label: t.nav.appointments },
        ];

  return (
    <header className="w-full border-b border-[var(--border-subtle)] bg-[rgba(238,240,228,0.82)] backdrop-blur-md sticky top-0 z-30">
      <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-3 px-5 py-3.5">
        <button
          type="button"
          onClick={() => onNavigate('overview')}
          className="flex items-center gap-2.5 text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent-moss)] rounded-md"
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
            className="text-[var(--ink-primary)] shrink-0"
          >
            <circle cx="12" cy="12" r="4.2" stroke="currentColor" strokeWidth="1.75" />
            <path
              d="M12 2.5v2.3M12 19.2v2.3M2.5 12h2.3M19.2 12h2.3M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M18.7 5.3l-1.6 1.6M6.9 17.1l-1.6 1.6"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </svg>
          <span className="font-display text-xl font-semibold tracking-tight text-[var(--ink-primary)]">
            {t.brand}
          </span>
        </button>

        <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-1">
          {links.map((item) => {
            const active = activePage === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => onNavigate(item.key)}
                className={`px-3.5 py-1.5 rounded-full text-[var(--text-sm)] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-moss)] ${
                  active
                    ? 'bg-[var(--accent-botanical-soft)] text-[var(--ink-primary)]'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <LanguageSwitcher />

          <button
            type="button"
            onClick={() => onNavigate('detect')}
            className="moss-pill hidden sm:inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[var(--text-sm)] font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-moss)]"
          >
            <span>{t.nav.scanLeaf}</span>
            <ArrowUpRight className="pill-arrow h-4 w-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={onLogout}
            title={`${t.nav.signOut} (${user.name})`}
            aria-label={t.nav.signOut}
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-[var(--text-sm)] font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-moss)]"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">{user.name.split(' ')[0]}</span>
          </button>
        </div>
      </div>

      <nav
        aria-label="Mobile navigation"
        className="flex lg:hidden items-center gap-1 overflow-x-auto px-4 pb-2.5"
      >
        {links.map((item) => {
          const active = activePage === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => onNavigate(item.key)}
              className={`shrink-0 px-3 py-1 rounded-full text-[var(--text-sm)] font-medium ${
                active
                  ? 'bg-[var(--accent-botanical-soft)] text-[var(--ink-primary)]'
                  : 'text-[var(--ink-secondary)]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
