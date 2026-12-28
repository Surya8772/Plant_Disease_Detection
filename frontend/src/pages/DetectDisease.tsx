import { useState, type ChangeEvent } from 'react';
import { ArrowUpRight, CheckCircle2, ImagePlus, ShieldAlert, Sparkles } from 'lucide-react';
import { useLanguage } from '@/i18n/LanguageContext';
import { api, type PredictResponse } from '@/lib/api';

interface DetectDiseaseProps {
  token: string;
  onDetected: (result: PredictResponse) => void;
  onConsultDoctor: () => void;
}

export function DetectDisease({ token, onDetected, onConsultDoctor }: DetectDiseaseProps) {
  const { t } = useLanguage();
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [result, setResult] = useState<PredictResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setResult(null);
    setPreviewUrl(URL.createObjectURL(file));
    setLoading(true);
    try {
      const data = await api.predictLeaf(file, token);
      setResult(data);
      onDetected(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Prediction failed.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto max-w-[1160px] px-5 py-8">
      <div className="mb-6">
        <h1 className="font-display text-3xl font-semibold text-[var(--ink-primary)]">
          {t.detect.title}
        </h1>
        <p className="mt-1 text-[var(--text-body)] text-[var(--ink-secondary)]">
          {t.detect.subtitle}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-5 glass-card rounded-3xl p-6">
          <label
            htmlFor="leaf-upload"
            className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[var(--border-subtle)] bg-[var(--bg-surface)] px-5 py-8 text-center cursor-pointer hover:border-[var(--accent-moss)] transition-colors"
          >
            {previewUrl ? (
              <img
                src={previewUrl}
                alt="Uploaded leaf preview"
                className="max-h-64 w-full rounded-xl object-contain mb-4"
              />
            ) : (
              <span className="mb-3 inline-flex h-12 w-12 items-center justify-center rounded-full bg-[var(--accent-botanical-soft)] text-[var(--ink-primary)]">
                <ImagePlus className="h-6 w-6" aria-hidden="true" />
              </span>
            )}
            <span className="text-[var(--text-body)] font-medium text-[var(--ink-primary)]">
              {previewUrl ? t.detect.chooseAnother : t.detect.selectImage}
            </span>
            <span className="mt-1 text-[var(--text-sm)] text-[var(--ink-muted)]">
              {t.detect.sizeHint}
            </span>
            <input
              id="leaf-upload"
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handleFileChange}
              className="sr-only"
            />
          </label>

          {loading && (
            <p aria-live="polite" className="mt-4 text-center text-[var(--text-sm)] text-[var(--ink-secondary)]">
              {t.detect.runningInference}
            </p>
          )}
          {error && (
            <p role="alert" className="mt-4 rounded-xl bg-[var(--status-high-bg)] px-4 py-3 text-[var(--text-sm)] text-[var(--status-high)]">
              {error}
            </p>
          )}
        </section>

        <section className="lg:col-span-7 glass-card rounded-3xl p-6">
          {!result ? (
            <div className="py-12 text-center">
              <Sparkles className="mx-auto h-7 w-7 text-[var(--ink-muted)] mb-3" aria-hidden="true" />
              <p className="text-[var(--text-body)] font-medium text-[var(--ink-primary)]">
                {t.detect.waitingTitle}
              </p>
              <p className="mt-1 text-[var(--text-sm)] text-[var(--ink-muted)] max-w-[44ch] mx-auto">
                {t.detect.waitingDesc}
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
                <div>
                  <span className="text-[var(--text-sm)] text-[var(--ink-muted)]">
                    {result.info.crop} · {t.detect.primaryClassification}
                  </span>
                  <h2 className="font-display text-2xl font-semibold text-[var(--ink-primary)] mt-0.5">
                    {t.diseases[result.class_name] || result.info.display_name}
                  </h2>
                </div>
                <div className="text-right tabular-nums">
                  <span className="text-2xl font-semibold text-[var(--ink-primary)]">
                    {result.confidence.toFixed(1)}%
                  </span>
                  <div className="mt-1">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[var(--text-sm)] font-medium ${
                        result.info.severity === 'healthy'
                          ? 'bg-[var(--status-healthy-bg)] text-[var(--status-healthy)]'
                          : result.info.severity === 'high'
                            ? 'bg-[var(--status-high-bg)] text-[var(--status-high)]'
                            : 'bg-[var(--status-moderate-bg)] text-[var(--status-moderate)]'
                      }`}
                    >
                      {result.info.severity === 'healthy' ? (
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      {t.severity[result.info.severity]}
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-2.5">
                <p className="text-[var(--text-sm)] font-medium text-[var(--ink-secondary)]">
                  {t.detect.probabilityBreakdown}
                </p>
                {result.top_predictions.map((item) => (
                  <div key={item.class_name} className="space-y-1">
                    <div className="flex justify-between text-[var(--text-sm)]">
                      <span className="text-[var(--ink-primary)]">
                        {t.diseases[item.class_name] || item.display_name}
                      </span>
                      <span className="tabular-nums text-[var(--ink-secondary)]">{item.confidence.toFixed(1)}%</span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-[var(--bg-surface-muted)] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[var(--accent-moss)]"
                        style={{ width: `${Math.min(100, item.confidence)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                <div className="rounded-2xl bg-[var(--bg-surface)] p-4 border border-[var(--border-subtle)]">
                  <p className="text-[var(--text-sm)] font-medium text-[var(--ink-primary)]">{t.detect.causeAndTreatment}</p>
                  <p className="mt-1.5 text-[var(--text-sm)] text-[var(--ink-secondary)]">{result.info.cause}</p>
                  <p className="mt-2 text-[var(--text-sm)] text-[var(--ink-primary)]">{result.info.treatment}</p>
                </div>
                <div className="rounded-2xl bg-[var(--bg-surface)] p-4 border border-[var(--border-subtle)]">
                  <p className="text-[var(--text-sm)] font-medium text-[var(--ink-primary)]">{t.detect.prevention}</p>
                  <p className="mt-1.5 text-[var(--text-sm)] text-[var(--ink-secondary)]">{result.info.prevention}</p>
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={onConsultDoctor}
                  className="moss-pill inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-[var(--text-sm)] font-medium"
                >
                  <span>{t.detect.bookConsultation}</span>
                  <ArrowUpRight className="pill-arrow h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
