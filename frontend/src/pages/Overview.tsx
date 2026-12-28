import { ArrowUpRight, CalendarCheck, Leaf, Stethoscope } from 'lucide-react';
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis } from 'recharts';
import BlurText from '@/components/BlurText';
import CountUp from '@/components/CountUp';
import type { PageKey } from '@/components/Navbar';
import { useLanguage } from '@/i18n/LanguageContext';
import type { AnalyticsResponse, PredictResponse } from '@/lib/api';

interface OverviewProps {
  analytics: AnalyticsResponse | null;
  lastPrediction: PredictResponse | null;
  onNavigate: (page: PageKey) => void;
}

const WEEKLY_SCAN_BARS = [
  { day: 'M', pct: 68 },
  { day: 'T', pct: 74 },
  { day: 'W', pct: 61 },
  { day: 'T', pct: 82 },
  { day: 'F', pct: 76 },
  { day: 'S', pct: 64 },
  { day: 'S', pct: 79 },
];

const RECOVERY_SERIES = [
  { day: 'Mon', score: 62 },
  { day: 'Tue', score: 67 },
  { day: 'Wed', score: 64 },
  { day: 'Thu', score: 73 },
  { day: 'Fri', score: 78 },
  { day: 'Sat', score: 84 },
  { day: 'Sun', score: 88 },
];

export function Overview({ analytics, lastPrediction, onNavigate }: OverviewProps) {
  const { lang, t } = useLanguage();
  const totalScans = analytics?.total_scans ?? 0;
  const healthyRate = analytics?.healthy_rate ?? 0;
  const totalAppointments = analytics?.total_appointments ?? 0;
  const totalDoctors = analytics?.total_doctors ?? 5;

  const activeCondition = lastPrediction
    ? t.diseases[lastPrediction.class_name] || lastPrediction.info.display_name
    : t.overview.defaultCondition;
  const activeConfidence = lastPrediction?.confidence ?? 97.6;
  const activeSeverity = lastPrediction?.info.severity ?? 'moderate';

  const severityBadgeClass =
    activeSeverity === 'healthy'
      ? 'bg-[var(--status-healthy-bg)] text-[var(--status-healthy)]'
      : activeSeverity === 'high'
        ? 'bg-[var(--status-high-bg)] text-[var(--status-high)]'
        : 'bg-[var(--status-moderate-bg)] text-[var(--status-moderate)]';

  return (
    <main className="mx-auto max-w-[1280px] px-5 pt-10 pb-16">
      <section className="mx-auto max-w-2xl text-center mb-10">
        <BlurText
          key={lang}
          text={t.overview.headline}
          delay={60}
          animateBy="words"
          direction="top"
          className="font-display text-4xl sm:text-5xl font-semibold tracking-tight text-[var(--ink-primary)] justify-center leading-[1.15]"
        />
        <p className="mt-4 text-[var(--text-body)] text-[var(--ink-secondary)] max-w-[54ch] mx-auto">
          {t.overview.subtitle}
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate('detect')}
            className="moss-pill inline-flex items-center gap-2 rounded-full px-6 py-3 text-[var(--text-body)] font-medium"
          >
            <span>{t.overview.scanToday}</span>
            <ArrowUpRight className="pill-arrow h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate('doctors')}
            className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-5 py-3 text-[var(--text-body)] font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-surface-muted)] transition-colors"
          >
            <span>{t.overview.consultAgronomist}</span>
          </button>
        </div>
      </section>

      <section aria-label={t.overview.fieldScanHealth} className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <article
          className="glass-card glass-card-interactive card-stagger rounded-3xl p-6 flex flex-col justify-between min-h-[300px]"
          style={{ animationDelay: '0ms' }}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[var(--text-sm)] font-medium text-[var(--ink-secondary)]">
                {t.overview.fieldScanHealth}
              </p>
              <div className="mt-1 flex items-baseline gap-1.5 tabular-nums">
                <span className="text-3xl font-semibold text-[var(--ink-primary)]">
                  <CountUp to={healthyRate || 78} duration={1} />%
                </span>
                <span className="text-[var(--text-sm)] text-[var(--ink-muted)]">{t.overview.healthyIndex}</span>
              </div>
            </div>
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[var(--accent-botanical-soft)] text-[var(--ink-primary)]">
              <Leaf className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>

          <div className="my-6 grid grid-cols-7 gap-2.5 items-end h-28" aria-label={t.overview.fieldScanHealth}>
            {WEEKLY_SCAN_BARS.map((bar, idx) => (
              <div key={idx} className="flex flex-col items-center gap-2 h-full justify-end">
                <div className="w-2.5 rounded-full bg-[rgba(40,49,31,0.08)] h-20 flex items-end overflow-hidden">
                  <div
                    className="w-full rounded-full bg-[var(--accent-moss)]"
                    style={{ height: `${bar.pct}%` }}
                  />
                </div>
                <span className="text-[var(--text-sm)] text-[var(--ink-muted)] tabular-nums">{bar.day}</span>
              </div>
            ))}
          </div>

          <p className="text-[var(--text-sm)] text-[var(--ink-secondary)]">
            {t.overview.loggedScansPrefix}{' '}
            <span className="font-medium tabular-nums text-[var(--ink-primary)]">{totalScans}</span>{' '}
            {t.overview.loggedScansSuffix}
          </p>
        </article>

        <article
          className="glass-card glass-card-interactive card-stagger rounded-3xl p-6 flex flex-col justify-between min-h-[300px]"
          style={{ animationDelay: '120ms' }}
        >
          <div className="flex items-center justify-between">
            <p className="text-[var(--text-sm)] font-medium text-[var(--ink-secondary)]">
              {t.overview.latestBiomarker}
            </p>
            <span className={`rounded-full px-2.5 py-0.5 text-[var(--text-sm)] font-medium ${severityBadgeClass}`}>
              {t.severity[activeSeverity]}
            </span>
          </div>

          <div className="my-6 rounded-2xl border border-[var(--glass-border)] bg-[rgba(255,255,255,0.58)] p-4">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-3xl font-semibold text-[var(--ink-primary)] tabular-nums">
                <CountUp to={activeConfidence} duration={1} />%
              </span>
              <span className="text-[var(--text-sm)] font-medium text-[var(--ink-secondary)]">
                {t.overview.confidence}
              </span>
            </div>
            <p className="mt-2 font-medium text-[var(--text-body)] text-[var(--ink-primary)]">
              {activeCondition}
            </p>
            <p className="mt-1 text-[var(--text-sm)] text-[var(--ink-muted)]">
              {lastPrediction ? t.overview.fromRecentScan : t.overview.uploadHint}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('detect')}
            className="inline-flex items-center justify-between rounded-xl bg-[var(--bg-surface-muted)] px-4 py-2.5 text-[var(--text-sm)] font-medium text-[var(--ink-primary)] hover:bg-[var(--accent-botanical-soft)] transition-colors"
          >
            <span>{t.overview.openDiagnosticStudio}</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </article>

        <article
          className="glass-card glass-card-interactive card-stagger rounded-3xl p-6 flex flex-col justify-between min-h-[300px]"
          style={{ animationDelay: '240ms' }}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[var(--text-sm)] font-medium text-[var(--ink-secondary)]">
                {t.overview.consultationsRecovery}
              </p>
              <div className="mt-1 flex items-baseline gap-3 tabular-nums">
                <span className="text-3xl font-semibold text-[var(--ink-primary)]">
                  <CountUp to={totalAppointments} duration={1} />
                </span>
                <span className="text-[var(--text-sm)] text-[var(--ink-muted)]">
                  {t.overview.bookings} · {totalDoctors} {t.overview.specialists}
                </span>
              </div>
            </div>
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[var(--accent-botanical-soft)] text-[var(--ink-primary)]">
              <Stethoscope className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>

          <div className="my-4 h-32 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={RECOVERY_SERIES} margin={{ top: 8, right: 6, left: 6, bottom: 0 }}>
                <defs>
                  <linearGradient id="botanicalFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2C3A22" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#A9D18E" stopOpacity={0.04} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#5E6B51' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#F7F8F2',
                    borderColor: 'rgba(40,49,31,0.12)',
                    borderRadius: '12px',
                    fontSize: '13px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="score"
                  stroke="#2C3A22"
                  strokeWidth={2}
                  fill="url(#botanicalFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('appointments')}
            className="inline-flex items-center justify-between text-[var(--text-sm)] font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
          >
            <span className="inline-flex items-center gap-1.5">
              <CalendarCheck className="h-4 w-4" aria-hidden="true" />
              {t.overview.viewSchedule}
            </span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </article>
      </section>
    </main>
  );
}
