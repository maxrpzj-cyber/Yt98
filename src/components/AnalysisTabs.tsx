import { Loader2, Play, Search, Send } from 'lucide-react';
import { type FormEvent, useMemo, useState } from 'react';
import type { ChatMessage, VideoAnalysisResult } from '../types/analysis';

type WorkspaceTab = 'summary' | 'timeline' | 'glossary' | 'qa';

interface AnalysisTabsProps {
  result: VideoAnalysisResult;
  onSeekVideo: (seconds: number) => void;
  chatMessages: ChatMessage[];
  onSendQuestion: (question: string) => Promise<void>;
  isAskingQuestion: boolean;
  askError: string | null;
}

const TAB_ITEMS: Array<{ id: WorkspaceTab; label: string }> = [
  { id: 'summary', label: 'خلاصه و تحلیل جامع' },
  { id: 'timeline', label: 'ترجمه و خط زمانی همزمان' },
  { id: 'glossary', label: 'واژه‌نامه تخصصی' },
  { id: 'qa', label: 'پرسش و پاسخ از ویدیو' },
];

export function AnalysisTabs({
  result,
  onSeekVideo,
  chatMessages,
  onSendQuestion,
  isAskingQuestion,
  askError,
}: AnalysisTabsProps) {
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('summary');
  const [timelineQuery, setTimelineQuery] = useState('');
  const [questionInput, setQuestionInput] = useState('');

  const filteredTimeline = useMemo(() => {
    const q = timelineQuery.trim().toLowerCase();
    if (!q) return result.timeline;
    return result.timeline.filter(
      (seg) =>
        seg.sectionTitle.toLowerCase().includes(q) ||
        seg.simultaneousTranslation.toLowerCase().includes(q) ||
        seg.analyticalNote.toLowerCase().includes(q) ||
        seg.startTime.includes(q)
    );
  }, [result.timeline, timelineQuery]);

  const handleQuestionSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = questionInput.trim();
    if (!trimmed || isAskingQuestion) return;
    setQuestionInput('');
    await onSendQuestion(trimmed);
  };

  return (
    <div className="space-y-6">
      {/* Segmented Tab Controls */}
      <div className="no-print flex flex-wrap items-center gap-1 rounded-xl border border-slate-200 bg-slate-100 p-1.5 dark:border-slate-800 dark:bg-slate-900">
        {TAB_ITEMS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 cursor-pointer whitespace-nowrap rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors sm:text-sm ${
              activeTab === tab.id
                ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-slate-50'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab 1: Executive Summary & Comprehensive Analysis */}
      {activeTab === 'summary' && (
        <div className="space-y-6 rounded-xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-slate-900">
          {/* Core Thesis */}
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-950/60">
            <div className="text-xs font-semibold text-rose-700 dark:text-rose-400">
              پیام محوری ویدیو
            </div>
            <p className="mt-2 text-base font-semibold leading-8 text-slate-900 dark:text-slate-50">
              {result.coreThesis}
            </p>
          </div>

          {/* Executive Summary */}
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-50">
              خلاصه اجرایی
            </h3>
            <div className="mt-3 space-y-4 text-[15px] leading-8 text-slate-700 dark:text-slate-300">
              {result.executiveSummary
                .split(/\n+/)
                .filter(Boolean)
                .map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                ))}
            </div>
          </div>

          <hr className="border-slate-100 dark:border-slate-800" />

          {/* Key Takeaways */}
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-50">
              نکات کلیدی و دستاوردها
            </h3>
            <ol className="mt-4 space-y-3">
              {result.keyTakeaways.map((point, index) => (
                <li key={index} className="flex items-start gap-3 text-sm leading-7 text-slate-700 dark:text-slate-300">
                  <span className="mt-0.5 font-mono text-xs font-semibold text-rose-700 tabular-nums dark:text-rose-400">
                    {String(index + 1).padStart(2, '0')}.
                  </span>
                  <span>{point}</span>
                </li>
              ))}
            </ol>
          </div>

          <hr className="border-slate-100 dark:border-slate-800" />

          {/* Visual and Structural Understanding */}
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-50">
              تحلیل ساختار ارائه و عناصر بصری
            </h3>
            <p className="mt-3 text-[15px] leading-8 text-slate-700 dark:text-slate-300">
              {result.visualAndStructuralAnalysis}
            </p>
          </div>

          <hr className="border-slate-100 dark:border-slate-800" />

          {/* Critical Insights 3-column breakdown */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            <div className="space-y-3">
              <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                نقاط قوت محتوا
              </h4>
              <ul className="space-y-2 text-xs leading-6 text-slate-600 dark:text-slate-300">
                {result.criticalInsights.strengths.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-emerald-700 dark:text-emerald-400">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-3">
              <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                محدودیت‌ها و پرسش‌های باز
              </h4>
              <ul className="space-y-2 text-xs leading-6 text-slate-600 dark:text-slate-300">
                {result.criticalInsights.limitationsOrQuestions.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-amber-700 dark:text-amber-400">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-3">
              <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                کاربردهای عملی
              </h4>
              <ul className="space-y-2 text-xs leading-6 text-slate-600 dark:text-slate-300">
                {result.criticalInsights.practicalApplications.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-rose-700 dark:text-rose-400">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Simultaneous Translation & Timestamped Analysis */}
      {activeTab === 'timeline' && (
        <div className="space-y-4">
          <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 dark:bg-slate-900">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              روی هر برچسب زمانی کلیک کنید تا پخش‌کننده ویدیو دقیقاً به همان لحظه منتقل شود.
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute inset-y-0 right-3 my-auto h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                value={timelineQuery}
                onChange={(e) => setTimelineQuery(e.target.value)}
                placeholder="جستجو در ترجمه و تحلیل..."
                className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 pr-9 pl-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-rose-700 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>
          </div>

          {filteredTimeline.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
              موردی مطابق عبارت جستجوشده یافت نشد.
            </div>
          ) : (
            <div className="divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
              {filteredTimeline.map((segment, index) => (
                <article key={`${segment.startTime}-${index}`} className="p-5 sm:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h3 className="text-base font-bold text-slate-900 dark:text-slate-50">
                      <span className="ml-2 font-mono text-xs text-slate-400 tabular-nums">
                        {String(index + 1).padStart(2, '0')}.
                      </span>
                      {segment.sectionTitle}
                    </h3>

                    <button
                      type="button"
                      onClick={() => onSeekVideo(segment.startSeconds)}
                      className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 font-mono text-xs font-medium text-slate-700 tabular-nums transition-colors hover:border-rose-300 hover:bg-rose-50 hover:text-rose-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-rose-700 dark:hover:bg-rose-950/40 dark:hover:text-rose-300"
                    >
                      <Play className="h-3 w-3" aria-hidden="true" />
                      <span>
                        {segment.startTime} – {segment.endTime}
                      </span>
                    </button>
                  </div>

                  <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-12">
                    <div className="lg:col-span-7">
                      <div className="mb-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
                        ترجمه همزمان فارسی
                      </div>
                      <p className="text-sm leading-7 text-slate-800 dark:text-slate-200">
                        {segment.simultaneousTranslation}
                      </p>
                    </div>

                    <div className="rounded-lg bg-slate-50 p-4 lg:col-span-5 dark:bg-slate-950/70">
                      <div className="mb-1.5 text-xs font-semibold text-rose-700 dark:text-rose-400">
                        تحلیل همزمان
                      </div>
                      <p className="text-xs leading-6 text-slate-600 dark:text-slate-300">
                        {segment.analyticalNote}
                      </p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Terminology Glossary */}
      {activeTab === 'glossary' && (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          {result.glossary.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
              اصطلاح تخصصی خاصی برای این ویدیو استخراج نشده است.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-right text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-300">
                    <th className="w-12 px-4 py-3 font-mono tabular-nums">#</th>
                    <th className="px-4 py-3">اصطلاح مبدأ</th>
                    <th className="px-4 py-3">معادل فارسی</th>
                    <th className="px-4 py-3">توضیح مفهومی در ویدیو</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {result.glossary.map((item, idx) => (
                    <tr
                      key={`${item.term}-${idx}`}
                      className="transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                    >
                      <td className="px-4 py-3.5 font-mono text-xs text-slate-400 tabular-nums">
                        {String(idx + 1).padStart(2, '0')}
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs font-medium text-slate-800 dark:text-slate-200" dir="ltr">
                        {item.term}
                      </td>
                      <td className="px-4 py-3.5 font-semibold text-slate-900 dark:text-slate-50">
                        {item.persianEquivalent}
                      </td>
                      <td className="px-4 py-3.5 text-xs leading-6 text-slate-600 dark:text-slate-300">
                        {item.explanation}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Tab 4: Interactive Video Q&A */}
      {activeTab === 'qa' && (
        <div className="flex flex-col rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <div className="border-b border-slate-100 p-5 dark:border-slate-800">
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-50">
              گفتگوی تحلیلی درباره محتوای ویدیو
            </h3>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              هر پرسشی درباره جزئیات، استدلال‌ها، نقل‌قول‌ها یا بخش‌های تصویری ویدیو بپرسید.
            </p>

            {result.suggestedQuestions.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                {result.suggestedQuestions.map((q, idx) => (
                  <button
                    key={idx}
                    type="button"
                    disabled={isAskingQuestion}
                    onClick={() => onSendQuestion(q)}
                    className="cursor-pointer rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-right text-xs text-slate-700 transition-colors hover:border-rose-300 hover:bg-rose-50/60 hover:text-rose-900 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-rose-700 dark:hover:bg-rose-950/30"
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="max-h-[420px] min-h-[220px] space-y-4 overflow-y-auto p-5">
            {chatMessages.length === 0 ? (
              <div className="py-10 text-center text-xs text-slate-400 dark:text-slate-500">
                هنوز پرسشی ثبت نشده است. یکی از پرسش‌های پیشنهادی بالا را انتخاب کنید یا سؤال خود را بنویسید.
              </div>
            ) : (
              chatMessages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.role === 'user' ? 'justify-start' : 'justify-end'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-xl px-4 py-3 text-sm leading-7 ${
                      msg.role === 'user'
                        ? 'bg-rose-700 text-white dark:bg-rose-600'
                        : 'border border-slate-200 bg-slate-50 text-slate-800 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200'
                    }`}
                  >
                    <p className="whitespace-pre-wrap">{msg.content}</p>
                  </div>
                </div>
              ))
            )}

            {isAskingQuestion && (
              <div className="flex justify-end">
                <div className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  <span>در حال بررسی ویدیو و تنظیم پاسخ...</span>
                </div>
              </div>
            )}
          </div>

          {askError && (
            <div className="mx-5 mb-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
              {askError}
            </div>
          )}

          <form
            onSubmit={handleQuestionSubmit}
            className="flex items-center gap-2 border-t border-slate-100 p-4 dark:border-slate-800"
          >
            <input
              type="text"
              value={questionInput}
              onChange={(e) => setQuestionInput(e.target.value)}
              disabled={isAskingQuestion}
              placeholder="پرسش خود را درباره این ویدیو بنویسید..."
              className="h-10 flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-rose-700 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
            <button
              type="submit"
              disabled={isAskingQuestion || !questionInput.trim()}
              className="inline-flex h-10 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg bg-slate-900 px-4 text-xs font-semibold text-white transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-300 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white dark:disabled:bg-slate-800 dark:disabled:text-slate-500"
            >
              <Send className="h-3.5 w-3.5" aria-hidden="true" />
              <span>ارسال</span>
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
