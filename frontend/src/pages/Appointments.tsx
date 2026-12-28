import { useEffect, useState } from 'react';
import { CalendarDays } from 'lucide-react';
import { useLanguage } from '@/i18n/LanguageContext';
import { api, type Appointment } from '@/lib/api';

interface AppointmentsProps {
  token: string;
  isAdmin: boolean;
}

export function Appointments({ token, isAdmin }: AppointmentsProps) {
  const { t } = useLanguage();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .getAppointments(token)
      .then((res) => setAppointments(res.appointments))
      .finally(() => setLoading(false));
  }, [token]);

  return (
    <main className="mx-auto max-w-[1160px] px-5 py-8">
      <div className="mb-6">
        <h1 className="font-display text-3xl font-semibold text-[var(--ink-primary)]">
          {isAdmin ? t.appointments.allTitle : t.appointments.myTitle}
        </h1>
        <p className="mt-1 text-[var(--text-body)] text-[var(--ink-secondary)]">
          {isAdmin ? t.appointments.allSubtitle : t.appointments.mySubtitle}
        </p>
      </div>

      <div className="glass-card rounded-3xl overflow-hidden">
        {loading ? (
          <p className="p-8 text-center text-[var(--text-sm)] text-[var(--ink-muted)]">{t.appointments.loading}</p>
        ) : appointments.length === 0 ? (
          <div className="p-12 text-center">
            <CalendarDays className="mx-auto h-7 w-7 text-[var(--ink-muted)] mb-2" aria-hidden="true" />
            <p className="text-[var(--text-body)] font-medium text-[var(--ink-primary)]">{t.appointments.emptyTitle}</p>
            <p className="mt-1 text-[var(--text-sm)] text-[var(--ink-muted)]">
              {t.appointments.emptyDesc}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-sm)] font-medium text-[var(--ink-secondary)]">
                  <th className="px-4 py-3">{t.appointments.colBookingId}</th>
                  <th className="px-4 py-3">{t.appointments.colFarmer}</th>
                  <th className="px-4 py-3">{t.appointments.colCondition}</th>
                  <th className="px-4 py-3">{t.appointments.colDoctor}</th>
                  <th className="px-4 py-3">{t.appointments.colSchedule}</th>
                  <th className="px-4 py-3">{t.appointments.colStatus}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)] text-[var(--text-sm)]">
                {appointments.map((row) => (
                  <tr key={row.Booking_ID} className="hover:bg-[rgba(255,255,255,0.45)]">
                    <td className="px-4 py-3 font-medium text-[var(--ink-primary)] tabular-nums">{row.Booking_ID}</td>
                    <td className="px-4 py-3 text-[var(--ink-primary)]">
                      <div>{row.Farmer_Name}</div>
                      <div className="text-[var(--ink-muted)]">{row.Location}</div>
                    </td>
                    <td className="px-4 py-3 text-[var(--ink-secondary)]">
                      {t.diseases[row.Crop_Disease] || row.Crop_Disease}
                    </td>
                    <td className="px-4 py-3 text-[var(--ink-primary)]">{row.Doctor}</td>
                    <td className="px-4 py-3 text-[var(--ink-secondary)] tabular-nums">
                      {row.Appointment_Date} · {row.Time_Slot}
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded-full bg-[var(--status-healthy-bg)] px-2.5 py-0.5 font-medium text-[var(--status-healthy)]">
                        {t.appointments.confirmed}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </main>
  );
}
