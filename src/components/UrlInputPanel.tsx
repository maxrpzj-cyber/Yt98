import { ArrowLeft, Link2, Loader2, X } from 'lucide-react';
import type { FormEvent } from 'react';
import type { AnalysisDepth, AnalysisTone, VideoMetadata } from '../types/analysis';
import { SAMPLE_YOUTUBE_LINKS } from '../utils/youtubeClient';

interface UrlInputPanelProps {
  url: string;
  onUrlChange: (value: string) => void;
  depth: AnalysisDepth;
  onDepthChange: (depth: AnalysisDepth) => void;
  tone: AnalysisTone;
  onToneChange: (tone: AnalysisTone) => void;
  isAnalyzing: boolean;
  progressMessage: string;
  pendingMetadata: VideoMetadata | null;
  error: string | null;
  onSubmit: (e: FormEvent) => void;
  hasResult: boolean;
}

const DEPTH_OPTIONS: Array<{ value: AnalysisDepth; label: string }> = [
  { value: 'quick', label: 'خلاصه سریع' },
  { value: 'deep', label: 'ترجمه و تحلیل جامع' },
  { value: 'study', label: 'یادداشت آموزشی' },
];

const TONE_OPTIONS: Array<{ value: AnalysisTone; label: string }> = [
  { value: 'analytical', label: 'رسمی و تحلیلی' },
  { value: 'conversational', label: 'ساده و روان' },
  { value: 'technical', label: 'تخصصی و فنی' },
];

export function UrlInputPanel({
  url,
  onUrlChange,
  depth,
  onDepthChange,
  tone,
  onToneChange,
  isAnalyzing,
  progressMessage,
  pendingMetadata,
  error,
  onSubmit,
  hasResult,
}: UrlInputPanelProps) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
      {!hasResult && (
        <div className="mb-6 max-w-3xl">
          <h1 className="text-balance text-2xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-3xl dark:text-slate-50">
            درک محتوای ویدیوی یوتیوب، ترجمه همزمان و گزارش فارسی
          </h1>
          <p className="mt-2.5 text-sm leading-7 text-slate-600 sm:text-base dark:text-slate-300">
            نشانی ویدیوی یوتیوب را وارد کنید تا محتوای صوتی و بصری آن بررسی شود، خط زمانی ترجمه و تحلیل همزمان شکل بگیرد و خروجی یکپارچه به زبان فارسی تولید شود.
          </p>
        </div>
      )}

      <form onSubmit={onSubmit} className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <div className="pointer-events-none absolute inset-y-0 right-3.5 flex items-center text-slate-400">
              <Link2 className="h-4 w-4" aria-hidden="true" />
            </div>
            <input
              type="text"
              dir="ltr"
              value={url}
              onChange={(e) => onUrlChange(e.target.value)}
              placeholder="https://www.youtube.com/watch?v=..."
              disabled={isAnalyzing}
              aria-label="نشانی ویدیوی یوتیوب"
              className="h-12 w-full rounded-lg border border-slate-300 bg-slate-50 pr-10 pl-10 text-left font-mono text-sm text-slate-900 placeholder:text-slate-400 focus:border-rose-700 focus:bg-white focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-rose-500 dark:focus:bg-slate-900"
            />
            {url && !isAnalyzing && (
              <button
                type="button"
                onClick={() => onUrlChange('')}
                aria-label="پاک کردن نشانی"
                className="absolute inset-y-0 left-2.5 flex cursor-pointer items-center px-1 text-slate-400 transition-colors hover:text-slate-700 dark:hover:text-slate-200"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <button
            type="submit"
            disabled={isAnalyzing || !url.trim()}
            className="inline-flex h-12 cursor-pointer items-center justify-center gap-2 whitespace-nowrap shrink-0 rounded-lg bg-rose-700 px-6 text-sm font-semibold text-white transition-colors hover:bg-rose-800 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500 dark:bg-rose-600 dark:hover:bg-rose-700 dark:disabled:bg-slate-800 dark:disabled:text-slate-500"
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>در حال پردازش...</span>
              </>
            ) : (
              <>
                <span>درک و تحلیل ویدیو</span>
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </>
            )}
          </button>
        </div>

        {/* Depth and Tone segmented controls */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-4 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-6">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">عمق تحلیل:</span>
              <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
                {DEPTH_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    disabled={isAnalyzing}
                    onClick={() => onDepthChange(opt.value)}
                    className={`cursor-pointer whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                      depth === opt.value
                        ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-950 dark:text-slate-50'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-slate-100'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">لحن فارسی:</span>
              <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
                {TONE_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    disabled={isAnalyzing}
                    onClick={() => onToneChange(opt.value)}
                    className={`cursor-pointer whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                      tone === opt.value
                        ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-950 dark:text-slate-50'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-slate-100'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {!hasResult && !isAnalyzing && (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="text-slate-500 dark:text-slate-400">نمونه آزمایشی:</span>
              {SAMPLE_YOUTUBE_LINKS.map((sample) => (
                <button
                  key={sample.url}
                  type="button"
                  onClick={() => onUrlChange(sample.url)}
                  className="cursor-pointer whitespace-nowrap rounded-md border border-slate-200 px-2.5 py-1 text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  {sample.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </form>

      {error && (
        <div
          role="alert"
          className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200"
        >
          {error}
        </div>
      )}

      {isAnalyzing && (
        <div className="mt-5 border-t border-slate-100 pt-5 dark:border-slate-800">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            {pendingMetadata ? (
              <div className="h-20 w-36 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-100 dark:border-slate-700 dark:bg-slate-800">
                <img
                  src={pendingMetadata.thumbnailUrl}
                  alt={pendingMetadata.title}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </div>
            ) : (
              <div className="h-20 w-36 shrink-0 animate-pulse rounded-lg bg-slate-200 dark:bg-slate-800" />
            )}

            <div className="min-w-0 flex-1 space-y-2">
              <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {pendingMetadata ? pendingMetadata.title : 'در حال شناسایی ویدیو...'}
              </div>
              {pendingMetadata && (
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {pendingMetadata.authorName}
                </div>
              )}
              <div className="flex items-center gap-2 text-xs font-medium text-rose-700 dark:text-rose-400">
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                <span>{progressMessage || 'در حال تحلیل و ترجمه همزمان...'}</span>
              </div>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="h-20 animate-pulse rounded-lg bg-slate-100 dark:bg-slate-800/70" />
            <div className="h-20 animate-pulse rounded-lg bg-slate-100 dark:bg-slate-800/70" />
            <div className="h-20 animate-pulse rounded-lg bg-slate-100 dark:bg-slate-800/70" />
          </div>
        </div>
      )}
    </section>
  );
}
