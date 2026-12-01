import { Search, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { VideoAnalysisResult } from '../types/analysis';
import { formatJalaliDateTime } from '../utils/youtubeClient';

interface HistoryViewProps {
  items: VideoAnalysisResult[];
  onSelect: (item: VideoAnalysisResult) => void;
  onDelete: (id: string) => void;
  onClearAll: () => void;
  onGoToAnalyzer: () => void;
}

export function HistoryView({
  items,
  onSelect,
  onDelete,
  onClearAll,
  onGoToAnalyzer,
}: HistoryViewProps) {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.persianTitle.toLowerCase().includes(q) ||
        item.metadata.title.toLowerCase().includes(q) ||
        item.metadata.authorName.toLowerCase().includes(q)
    );
  }, [items, searchQuery]);

  if (items.length === 0) {
    return (
      <section className="rounded-xl border border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-lg font-bold text-slate-900 dark:text-slate-50">
          آرشیو تحلیل‌ها خالی است
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-7 text-slate-500 dark:text-slate-400">
          پس از تحلیل هر لینک یوتیوب، نسخه کامل خلاصه فارسی، خط زمانی ترجمه همزمان و واژه‌نامه آن به صورت خودکار در مرورگر شما ذخیره می‌شود.
        </p>
        <button
          type="button"
          onClick={onGoToAnalyzer}
          className="mt-5 cursor-pointer whitespace-nowrap rounded-lg bg-rose-700 px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-rose-800 dark:bg-rose-600 dark:hover:bg-rose-700"
        >
          تحلیل اولین ویدیو
        </button>
      </section>
    );
  }

  return (
    <section className="space-y-4">
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 dark:bg-slate-900">
        <div className="relative flex-1 sm:max-w-sm">
          <Search className="pointer-events-none absolute inset-y-0 right-3 my-auto h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="جستجو در عنوان یا نام کانال..."
            className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 pr-9 pl-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-rose-700 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
        </div>

        <button
          type="button"
          onClick={onClearAll}
          className="cursor-pointer whitespace-nowrap self-start rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-medium text-slate-600 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-700 sm:self-auto dark:border-slate-700 dark:text-slate-300 dark:hover:border-red-900 dark:hover:bg-red-950/40 dark:hover:text-red-300"
        >
          پاک‌سازی کامل آرشیو
        </button>
      </div>

      <div className="divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
        {filteredItems.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
            تحلیلی مطابق جستجوی شما یافت نشد.
          </div>
        ) : (
          filteredItems.map((item) => (
            <div
              key={item.id}
              className="flex flex-col gap-4 p-4 transition-colors hover:bg-slate-50/70 sm:flex-row sm:items-center sm:justify-between dark:hover:bg-slate-800/40"
            >
              <button
                type="button"
                onClick={() => onSelect(item)}
                className="flex flex-1 cursor-pointer items-start gap-4 text-right"
              >
                <div className="h-16 w-28 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-100 dark:border-slate-700 dark:bg-slate-800">
                  <img
                    src={item.metadata.thumbnailUrl}
                    alt={item.metadata.title}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="truncate text-sm font-bold text-slate-900 dark:text-slate-50">
                    {item.persianTitle}
                  </div>
                  <div className="truncate text-xs text-slate-500 dark:text-slate-400" dir="auto">
                    {item.metadata.title}
                  </div>
                  <div className="flex flex-wrap items-center gap-x-2 text-xs text-slate-500 dark:text-slate-400">
                    <span>{item.metadata.authorName}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.detectedLanguage}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{item.estimatedDuration}</span>
                    <span aria-hidden="true">·</span>
                    <span>{formatJalaliDateTime(item.createdAt)}</span>
                  </div>
                </div>
              </button>

              <div className="flex shrink-0 items-center gap-2 self-end sm:self-center">
                <button
                  type="button"
                  onClick={() => onSelect(item)}
                  className="cursor-pointer whitespace-nowrap rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                >
                  مشاهده گزارش
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(item.id)}
                  aria-label="حذف از آرشیو"
                  className="cursor-pointer rounded-lg border border-slate-200 p-2 text-slate-400 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-700 dark:border-slate-700 dark:hover:border-red-900 dark:hover:bg-red-950/40 dark:hover:text-red-300"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
