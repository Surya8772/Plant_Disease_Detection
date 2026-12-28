import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ArrowUpRight, ShieldCheck, Sprout } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';
import { useLanguage } from '@/i18n/LanguageContext';
import { api, type User } from '@/lib/api';

interface AuthProps {
  onSuccess: (token: string, user: User) => void;
}

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: {
            client_id: string;
            callback: (response: { credential?: string }) => void;
          }) => void;
          renderButton: (
            parent: HTMLElement,
            options: { theme?: string; size?: string; shape?: string; width?: number; text?: string },
          ) => void;
        };
      };
    };
  }
}

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];
const GOOGLE_CLIENT_ID = (import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined)?.trim() || '';

export function Auth({ onSuccess }: AuthProps) {
  const { t } = useLanguage();
  const shouldReduceMotion = useReducedMotion();
  const [mode, setMode] = useState<'login' | 'signup' | 'admin'>('login');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleReady, setGoogleReady] = useState(false);
  const googleBtnRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID || mode === 'admin') return;

    let cancelled = false;
    function initGis() {
      if (cancelled || !window.google?.accounts?.id || !googleBtnRef.current) return;
      window.google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: async (response) => {
          if (!response.credential) return;
          setError('');
          setLoading(true);
          try {
            const res = await api.googleLogin(response.credential);
            onSuccess(res.token, res.user);
          } catch (err) {
            setError(err instanceof Error ? err.message : 'Google Sign-In failed.');
          } finally {
            setLoading(false);
          }
        },
      });
      googleBtnRef.current.innerHTML = '';
      window.google.accounts.id.renderButton(googleBtnRef.current, {
        theme: 'outline',
        size: 'large',
        shape: 'pill',
        width: 360,
        text: mode === 'signup' ? 'signup_with' : 'signin_with',
      });
      setGoogleReady(true);
    }

    if (window.google?.accounts?.id) {
      initGis();
      return () => {
        cancelled = true;
      };
    }

    const existingScript = document.querySelector<HTMLScriptElement>('script[data-gis="true"]');
    if (existingScript) {
      existingScript.addEventListener('load', initGis);
      return () => {
        cancelled = true;
        existingScript.removeEventListener('load', initGis);
      };
    }

    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.dataset.gis = 'true';
    script.addEventListener('load', initGis);
    document.head.appendChild(script);

    return () => {
      cancelled = true;
      script.removeEventListener('load', initGis);
    };
  }, [mode, onSuccess]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (mode === 'signup') {
        if (password !== confirmPassword) {
          throw new Error(t.auth.passwordMismatch);
        }
        const res = await api.signup({ name, email, phone, password });
        onSuccess(res.token, res.user);
      } else {
        const role = mode === 'admin' ? 'admin' : 'user';
        const res = await api.login(email, password, role);
        onSuccess(res.token, res.user);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mindwood-canvas relative min-h-screen overflow-hidden flex items-center justify-center px-4 py-12">
      {/* Rich botanical shapes & floating orbs behind the glass so refraction is clearly visible */}
      <motion.div
        aria-hidden="true"
        initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.9 }}
        animate={
          shouldReduceMotion
            ? { opacity: 1, scale: 1 }
            : { opacity: 1, scale: 1, y: [0, -14, 0], x: [0, 8, 0] }
        }
        transition={{
          opacity: { duration: 0.8, ease: EASE_OUT },
          y: { duration: 9, repeat: Infinity, ease: 'easeInOut' },
          x: { duration: 11, repeat: Infinity, ease: 'easeInOut' },
        }}
        className="pointer-events-none absolute top-[10%] left-[calc(50%-340px)] h-72 w-72 rounded-full bg-gradient-to-br from-[#6CA354] via-[#A9D18E] to-[#DDE8CC] opacity-80"
      />
      <motion.div
        aria-hidden="true"
        initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.9 }}
        animate={
          shouldReduceMotion
            ? { opacity: 1, scale: 1 }
            : { opacity: 1, scale: 1, y: [0, 16, 0], x: [0, -10, 0] }
        }
        transition={{
          opacity: { duration: 0.9, delay: 0.1, ease: EASE_OUT },
          y: { duration: 11, repeat: Infinity, ease: 'easeInOut' },
          x: { duration: 13, repeat: Infinity, ease: 'easeInOut' },
        }}
        className="pointer-events-none absolute bottom-[8%] right-[calc(50%-350px)] h-80 w-80 rounded-full bg-gradient-to-tr from-[#2C3A22] via-[#4F6B3C] to-[#A9D18E] opacity-75"
      />
      <motion.div
        aria-hidden="true"
        initial={shouldReduceMotion ? false : { opacity: 0 }}
        animate={{ opacity: 0.55 }}
        transition={{ duration: 1, ease: EASE_OUT }}
        className="pointer-events-none absolute top-[44%] left-[calc(50%-110px)] h-56 w-56 rounded-full bg-gradient-to-br from-[#8CC170] to-[#3B522B] blur-xl"
      />

      {/* Subtle botanical leaf silhouette behind the card */}
      <svg
        aria-hidden="true"
        viewBox="0 0 400 400"
        className="pointer-events-none absolute w-[520px] h-[520px] text-[#2C3A22] opacity-[0.14]"
      >
        <path
          d="M200 40C275 85 335 160 335 245C335 315 275 360 200 360C125 360 65 315 65 245C65 160 125 85 200 40Z"
          fill="currentColor"
        />
        <path
          d="M200 65V350M200 140L265 190M200 195L135 240M200 245L260 290"
          stroke="#EEF0E4"
          strokeWidth="4"
          strokeLinecap="round"
        />
      </svg>

      <motion.div
        initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: EASE_OUT }}
        className="auth-glass-card relative z-10 w-full max-w-md rounded-3xl p-7 sm:p-9"
      >
        <div className="flex items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[rgba(169,209,142,0.34)] border border-[rgba(255,255,255,0.7)]">
              <Sprout className="h-4 w-4 text-[var(--status-healthy)]" aria-hidden="true" />
            </span>
            <span className="font-display text-2xl font-semibold text-[var(--ink-primary)]">
              {t.brand}
            </span>
          </div>
          <LanguageSwitcher />
        </div>
        <p className="text-[var(--text-sm)] text-[var(--ink-secondary)] mb-6">
          {t.auth.subtitle}
        </p>

        {/* Glassy 3-tab selector with animated layoutId pill */}
        <div
          className="grid grid-cols-3 gap-1 rounded-full border border-[rgba(255,255,255,0.65)] bg-[rgba(228,232,215,0.55)] p-1 mb-6 backdrop-blur-md"
          role="tablist"
        >
          {(
            [
              { id: 'login', label: t.auth.farmerLogin },
              { id: 'signup', label: t.auth.signUp },
              { id: 'admin', label: t.auth.admin },
            ] as const
          ).map((tab) => {
            const active = mode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setMode(tab.id);
                  setError('');
                }}
                className="relative rounded-full py-1.5 px-2 text-[var(--text-sm)] font-medium transition-colors truncate z-10"
              >
                {active && (
                  <motion.span
                    layoutId="auth-tab-pill"
                    transition={shouldReduceMotion ? { duration: 0 } : { type: 'spring', stiffness: 420, damping: 34 }}
                    className="absolute inset-0 rounded-full bg-[rgba(255,255,255,0.88)] shadow-xs -z-10"
                  />
                )}
                <span className={active ? 'text-[var(--ink-primary)]' : 'text-[var(--ink-secondary)]'}>
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>

        <AnimatePresence mode="wait" initial={false}>
          {mode === 'admin' && (
            <motion.div
              key="admin-banner"
              initial={shouldReduceMotion ? false : { opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: 0.18, ease: EASE_OUT }}
              className="mb-4 flex items-center gap-2 rounded-xl border border-[rgba(154,103,0,0.18)] bg-[var(--status-moderate-bg)] px-3.5 py-2.5 text-[var(--text-sm)] text-[var(--status-moderate)]"
            >
              <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{t.auth.adminNotice}</span>
            </motion.div>
          )}
        </AnimatePresence>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <AnimatePresence initial={false}>
            {mode === 'signup' && (
              <motion.div
                key="signup-fields"
                initial={shouldReduceMotion ? false : { opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={shouldReduceMotion ? undefined : { opacity: 0, height: 0 }}
                transition={{ duration: 0.22, ease: EASE_OUT }}
                className="space-y-3.5 overflow-hidden"
              >
                <div>
                  <label htmlFor="auth-name" className="block text-[var(--text-sm)] font-medium text-[var(--ink-primary)] mb-1">
                    {t.auth.fullName}
                  </label>
                  <input
                    id="auth-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Rana Surya"
                    className="glass-input w-full rounded-xl px-3.5 py-2.5 text-[var(--text-body)] text-[var(--ink-primary)] focus:outline-2 focus:outline-[var(--accent-moss)]"
                  />
                </div>
                <div>
                  <label htmlFor="auth-phone" className="block text-[var(--text-sm)] font-medium text-[var(--ink-primary)] mb-1">
                    {t.auth.phone}
                  </label>
                  <input
                    id="auth-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="glass-input w-full rounded-xl px-3.5 py-2.5 text-[var(--text-body)] text-[var(--ink-primary)] focus:outline-2 focus:outline-[var(--accent-moss)]"
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div>
            <label htmlFor="auth-email" className="block text-[var(--text-sm)] font-medium text-[var(--ink-primary)] mb-1">
              {t.auth.email}
            </label>
            <input
              id="auth-email"
              type="email"
              required
              spellCheck={false}
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={mode === 'admin' ? 'admin@krishirakshak.com' : 'farmer@example.com'}
              className="glass-input w-full rounded-xl px-3.5 py-2.5 text-[var(--text-body)] text-[var(--ink-primary)] focus:outline-2 focus:outline-[var(--accent-moss)]"
            />
          </div>

          <div>
            <label htmlFor="auth-password" className="block text-[var(--text-sm)] font-medium text-[var(--ink-primary)] mb-1">
              {t.auth.password}
            </label>
            <input
              id="auth-password"
              type="password"
              required
              autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="glass-input w-full rounded-xl px-3.5 py-2.5 text-[var(--text-body)] text-[var(--ink-primary)] focus:outline-2 focus:outline-[var(--accent-moss)]"
            />
          </div>

          <AnimatePresence initial={false}>
            {mode === 'signup' && (
              <motion.div
                key="confirm-field"
                initial={shouldReduceMotion ? false : { opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={shouldReduceMotion ? undefined : { opacity: 0, height: 0 }}
                transition={{ duration: 0.2, ease: EASE_OUT }}
                className="overflow-hidden"
              >
                <label htmlFor="auth-confirm" className="block text-[var(--text-sm)] font-medium text-[var(--ink-primary)] mb-1">
                  {t.auth.confirmPassword}
                </label>
                <input
                  id="auth-confirm"
                  type="password"
                  required
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="glass-input w-full rounded-xl px-3.5 py-2.5 text-[var(--text-body)] text-[var(--ink-primary)] focus:outline-2 focus:outline-[var(--accent-moss)]"
                />
              </motion.div>
            )}
          </AnimatePresence>

          {error && (
            <p role="alert" aria-live="polite" className="rounded-xl bg-[var(--status-high-bg)] px-3.5 py-2.5 text-[var(--text-sm)] text-[var(--status-high)]">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="moss-pill w-full inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-[var(--text-body)] font-medium disabled:opacity-60"
          >
            <span>
              {loading
                ? t.auth.pleaseWait
                : mode === 'signup'
                  ? t.auth.createAccount
                  : t.auth.continueBtn}
            </span>
            <ArrowUpRight className="pill-arrow h-4 w-4" aria-hidden="true" />
          </button>
        </form>

        {/* Google Sign-In section for Farmer Login & Sign Up */}
        {mode !== 'admin' && (
          <div className="mt-5">
            <div className="relative flex items-center justify-center mb-4">
              <span className="w-full border-t border-[var(--border-subtle)]" />
              <span className="px-3 text-[var(--text-sm)] text-[var(--ink-muted)] bg-transparent shrink-0">
                {t.auth.orContinueWith}
              </span>
              <span className="w-full border-t border-[var(--border-subtle)]" />
            </div>

            {GOOGLE_CLIENT_ID ? (
              <div className="flex flex-col items-center">
                <div ref={googleBtnRef} className="w-full flex justify-center min-h-[42px]" />
                {!googleReady && (
                  <span className="text-[var(--text-sm)] text-[var(--ink-muted)]">
                    {t.auth.pleaseWait}
                  </span>
                )}
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setError(t.auth.googleNotConfigured)}
                className="w-full inline-flex items-center justify-center gap-2.5 rounded-full border border-[rgba(255,255,255,0.8)] bg-[rgba(255,255,255,0.65)] px-5 py-2.5 text-[var(--text-sm)] font-medium text-[var(--ink-primary)] backdrop-blur-md hover:bg-[rgba(255,255,255,0.88)] transition-colors"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                  />
                </svg>
                <span>{t.auth.continueWithGoogle}</span>
              </button>
            )}
          </div>
        )}
      </motion.div>
    </div>
  );
}
