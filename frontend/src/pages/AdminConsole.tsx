import { useEffect, useState } from 'react';
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import CountUp from '@/components/CountUp';
import { useLanguage } from '@/i18n/LanguageContext';
import { api, type AnalyticsResponse, type PublicUser } from '@/lib/api';

interface AdminConsoleProps {
  token: string;
}

export function AdminConsole({ token }: AdminConsoleProps) {
  const { t } = useLanguage();
  const [analytics, setAnalytics] = useState<AnalyticsResponse | null>(null);
  const [users, setUsers] = useState<PublicUser[]>([]);

  useEffect(() => {
    api.getAnalytics(token).then(setAnalytics).catch(() => {});
    api.getAdminUsers(token).then((res) => setUsers(res.users)).catch(() => {});
  }, [token]);

  return (
    <main className="mx-auto max-w-[1200px] px-5 py-8 space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold text-[var(--ink-primary)]">
          {t.admin.title}
        </h1>
        <p className="mt-1 text-[var(--text-body)] text-[var(--ink-secondary)]">
          {t.admin.subtitle}
        </p>
      </div>

      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="glass-card rounded-2xl p-5">
          <p className="text-[var(--text-sm)] text-[var(--ink-secondary)]">{t.admin.registeredFarmers}</p>
          <p className="mt-1 text-3xl font-semibold text-[var(--ink-primary)] tabular-nums">
            <CountUp to={users.length} duration={0.8} />
          </p>
        </div>
        <div className="glass-card rounded-2xl p-5">
          <p className="text-[var(--text-sm)] text-[var(--ink-secondary)]">{t.admin.totalAppointments}</p>
          <p className="mt-1 text-3xl font-semibold text-[var(--ink-primary)] tabular-nums">
            <CountUp to={analytics?.total_appointments ?? 0} duration={0.8} />
          </p>
        </div>
        <div className="glass-card rounded-2xl p-5">
          <p className="text-[var(--text-sm)] text-[var(--ink-secondary)]">{t.admin.loggedScans}</p>
          <p className="mt-1 text-3xl font-semibold text-[var(--ink-primary)] tabular-nums">
            <CountUp to={analytics?.total_scans ?? 0} duration={0.8} />
          </p>
        </div>
      </section>

      {analytics && analytics.disease_distribution.length > 0 && (
        <section className="glass-card rounded-3xl p-6">
          <h2 className="font-display text-xl font-semibold text-[var(--ink-primary)] mb-4">
            {t.admin.diseaseDistribution}
          </h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics.disease_distribution}>
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#5E6B51' }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#5E6B51' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#F7F8F2',
                    borderColor: 'rgba(40,49,31,0.12)',
                    borderRadius: '12px',
                    fontSize: '13px',
                  }}
                />
                <Bar dataKey="count" fill="#2C3A22" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      )}

      <section className="glass-card rounded-3xl overflow-hidden">
        <div className="px-6 py-4 border-b border-[var(--border-subtle)]">
          <h2 className="font-display text-xl font-semibold text-[var(--ink-primary)]">
            {t.admin.registeredFarmers}
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-sm)] font-medium text-[var(--ink-secondary)]">
                <th className="px-4 py-3">{t.admin.colName}</th>
                <th className="px-4 py-3">{t.admin.colEmail}</th>
                <th className="px-4 py-3">{t.admin.colPhone}</th>
                <th className="px-4 py-3">{t.admin.colJoined}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)] text-[var(--text-sm)]">
              {users.map((u) => (
                <tr key={u.email} className="hover:bg-[rgba(255,255,255,0.45)]">
                  <td className="px-4 py-3 font-medium text-[var(--ink-primary)]">{u.name}</td>
                  <td className="px-4 py-3 text-[var(--ink-secondary)]">{u.email}</td>
                  <td className="px-4 py-3 text-[var(--ink-secondary)] tabular-nums">{u.phone}</td>
                  <td className="px-4 py-3 text-[var(--ink-muted)] tabular-nums">{u.joined}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
