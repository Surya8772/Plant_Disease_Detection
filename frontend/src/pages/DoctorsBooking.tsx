import { useEffect, useState, type FormEvent } from 'react';
import { ArrowUpRight, CheckCircle2, MapPin, MessageCircle, Stethoscope } from 'lucide-react';
import { useLanguage } from '@/i18n/LanguageContext';
import { api, type Appointment, type Doctor, type PredictResponse, type User } from '@/lib/api';

interface DoctorsBookingProps {
  token: string;
  user: User;
  lastPrediction: PredictResponse | null;
}

const TIME_SLOTS = ['10:00 AM', '11:00 AM', '2:00 PM', '3:00 PM', '4:00 PM'];

export function DoctorsBooking({ token, user, lastPrediction }: DoctorsBookingProps) {
  const { t } = useLanguage();
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [selectedDoctor, setSelectedDoctor] = useState('');
  const [farmerName, setFarmerName] = useState(user.name);
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('');
  const [disease, setDisease] = useState(lastPrediction?.class_name ?? 'Tomato___Early_blight');
  const [apptDate, setApptDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[0]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmation, setConfirmation] = useState<{
    booking: Appointment;
    email_sent: boolean;
    whatsapp_url: string;
  } | null>(null);

  useEffect(() => {
    api.getDoctors().then((res) => {
      setDoctors(res.doctors);
      if (res.doctors.length > 0) {
        setSelectedDoctor(res.doctors[0].name);
      }
    }).catch(() => {});
  }, []);

  useEffect(() => {
    if (lastPrediction?.class_name) {
      setDisease(lastPrediction.class_name);
    }
  }, [lastPrediction]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await api.bookAppointment(
        {
          doctor_name: selectedDoctor,
          farmer_name: farmerName,
          phone,
          location,
          crop_disease: disease,
          appointment_date: apptDate,
          time_slot: timeSlot,
        },
        token,
      );
      setConfirmation(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Booking failed.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="mx-auto max-w-[1200px] px-5 py-8">
      <div className="mb-6">
        <h1 className="font-display text-3xl font-semibold text-[var(--ink-primary)]">
          {t.doctors.title}
        </h1>
        <p className="mt-1 text-[var(--text-body)] text-[var(--ink-secondary)]">
          {t.doctors.subtitle}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-7 space-y-3" aria-label={t.doctors.specialist}>
          {doctors.map((doc) => {
            const active = selectedDoctor === doc.name;
            return (
              <button
                key={doc.id}
                type="button"
                onClick={() => setSelectedDoctor(doc.name)}
                className={`w-full text-left glass-card rounded-2xl p-5 transition-colors ${
                  active ? 'ring-2 ring-[var(--accent-moss)]' : ''
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h2 className="text-[var(--text-heading)] font-semibold text-[var(--ink-primary)] flex items-center gap-2">
                      <Stethoscope className="h-4 w-4 text-[var(--status-healthy)]" aria-hidden="true" />
                      {doc.name}
                    </h2>
                    <p className="text-[var(--text-sm)] text-[var(--ink-secondary)]">{doc.degree}</p>
                  </div>
                  <span className="rounded-full bg-[var(--accent-botanical-soft)] px-3 py-1 text-[var(--text-sm)] font-medium text-[var(--ink-primary)] tabular-nums">
                    {doc.consultation_fee}
                  </span>
                </div>
                <p className="mt-2 text-[var(--text-sm)] text-[var(--ink-primary)]">
                  {doc.specialization} · {doc.experience}
                </p>
                <p className="mt-1 flex items-center gap-1.5 text-[var(--text-sm)] text-[var(--ink-muted)]">
                  <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{doc.hospital}, {doc.location} · {doc.available}</span>
                </p>
              </button>
            );
          })}
        </section>

        <section className="lg:col-span-5 glass-card rounded-3xl p-6">
          <h2 className="font-display text-xl font-semibold text-[var(--ink-primary)] mb-4">
            {t.doctors.scheduleTitle}
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="bk-doctor" className="block text-[var(--text-sm)] font-medium text-[var(--ink-primary)] mb-1">
                {t.doctors.specialist}
              </label>
              <select
                id="bk-doctor"
                value={selectedDoctor}
                onChange={(e) => setSelectedDoctor(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-[var(--text-body)] text-[var(--ink-primary)]"
              >
                {doctors.map((d) => (
                  <option key={d.id} value={d.name}>{d.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="bk-disease" className="block text-[var(--text-sm)] font-medium text-[var(--ink-primary)] mb-1">
                {t.doctors.detectedCondition}
              </label>
              <input
                id="bk-disease"
                type="text"
                required
                value={disease}
                onChange={(e) => setDisease(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-[var(--text-body)] text-[var(--ink-primary)]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="bk-name" className="block text-[var(--text-sm)] font-medium text-[var(--ink-primary)] mb-1">
                  {t.doctors.farmerName}
                </label>
                <input
                  id="bk-name"
                  type="text"
                  required
                  value={farmerName}
                  onChange={(e) => setFarmerName(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-[var(--text-body)] text-[var(--ink-primary)]"
                />
              </div>
              <div>
                <label htmlFor="bk-phone" className="block text-[var(--text-sm)] font-medium text-[var(--ink-primary)] mb-1">
                  {t.doctors.phone}
                </label>
                <input
                  id="bk-phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-[var(--text-body)] text-[var(--ink-primary)]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="bk-location" className="block text-[var(--text-sm)] font-medium text-[var(--ink-primary)] mb-1">
                {t.doctors.location}
              </label>
              <input
                id="bk-location"
                type="text"
                required
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Yelahanka, Bengaluru"
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-[var(--text-body)] text-[var(--ink-primary)]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="bk-date" className="block text-[var(--text-sm)] font-medium text-[var(--ink-primary)] mb-1">
                  {t.doctors.date}
                </label>
                <input
                  id="bk-date"
                  type="date"
                  required
                  min={new Date().toISOString().slice(0, 10)}
                  value={apptDate}
                  onChange={(e) => setApptDate(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-[var(--text-body)] text-[var(--ink-primary)] tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="bk-time" className="block text-[var(--text-sm)] font-medium text-[var(--ink-primary)] mb-1">
                  {t.doctors.timeSlot}
                </label>
                <select
                  id="bk-time"
                  value={timeSlot}
                  onChange={(e) => setTimeSlot(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-[var(--text-body)] text-[var(--ink-primary)]"
                >
                  {TIME_SLOTS.map((slot) => (
                    <option key={slot} value={slot}>{slot}</option>
                  ))}
                </select>
              </div>
            </div>

            {error && (
              <p role="alert" className="rounded-xl bg-[var(--status-high-bg)] px-3.5 py-2.5 text-[var(--text-sm)] text-[var(--status-high)]">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="moss-pill w-full inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-[var(--text-body)] font-medium disabled:opacity-60"
            >
              <span>{submitting ? t.doctors.confirming : t.doctors.confirmBooking}</span>
              <ArrowUpRight className="pill-arrow h-4 w-4" aria-hidden="true" />
            </button>
          </form>

          {confirmation && (
            <div className="mt-5 rounded-2xl bg-[var(--status-healthy-bg)] p-4 space-y-3" aria-live="polite">
              <div className="flex items-center gap-2 text-[var(--status-healthy)] font-medium text-[var(--text-sm)]">
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{t.doctors.confirmedPrefix} · {confirmation.booking.Booking_ID}</span>
              </div>
              <p className="text-[var(--text-sm)] text-[var(--ink-secondary)]">
                {confirmation.email_sent ? t.doctors.emailSentNote : t.doctors.whatsappFallbackNote}
              </p>
              <a
                href={confirmation.whatsapp_url}
                target="_blank"
                rel="noopener noreferrer"
                className="moss-pill inline-flex w-full items-center justify-center gap-2 rounded-full px-4 py-2.5 text-[var(--text-sm)] font-medium"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>{t.doctors.messageWhatsapp}</span>
              </a>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
