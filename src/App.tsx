import { Download, Moon, Sun } from 'lucide-react';
import { type FormEvent, useEffect, useState } from 'react';
import { AnalysisTabs } from './components/AnalysisTabs';
import { GuideView } from './components/GuideView';
import { type ActiveSection, Header } from './components/Header';
import { HistoryView } from './components/HistoryView';
import { UrlInputPanel } from './components/UrlInputPanel';
import { VideoPlayerCard } from './components/VideoPlayerCard';
import type {
  AnalysisDepth,
  AnalysisTone,
  ChatMessage,
  StreamProgressEvent,
  VideoAnalysisResult,
  VideoMetadata,
} from './types/analysis';
import { isValidYouTubeInput } from './utils/youtubeClient';

const HISTORY_STORAGE_KEY = 'negahnegar_history_v1';
const THEME_STORAGE_KEY = 'negahnegar_theme_v1';

export default function App() {
  const [activeSection, setActiveSection] = useState<ActiveSection>('analyzer');
  const [url, setUrl] = useState('');
  const [depth, setDepth] = useState<AnalysisDepth>('deep');
  const [tone, setTone] = useState<AnalysisTone>('analytical');

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [progressMessage, setProgressMessage] = useState('');
  const [pendingMetadata, setPendingMetadata] = useState<VideoMetadata | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [currentResult, setCurrentResult] = useState<VideoAnalysisResult | null>(null);
  const [seekRequest, setSeekRequest] = useState<{ seconds: number; nonce: number } | null>(null);

  const [history, setHistory] = useState<VideoAnalysisResult[]>(() => {
    try {
      const saved = localStorage.getItem(HISTORY_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as VideoAnalysisResult[]) : [];
    } catch {
      return [];
    }
  });

  const [chatByResultId, setChatByResultId] = useState<Record<string, ChatMessage[]>>({});
  const [isAskingQuestion, setIsAskingQuestion] = useState(false);
  const [askError, setAskError] = useState<string | null>(null);

  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      return saved === 'dark';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, isDark ? 'dark' : 'light');
    } catch {
      // Ignore storage quota errors
    }
  }, [isDark]);

  const persistHistory = (next: VideoAnalysisResult[]) => {
    setHistory(next);
    try {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(next.slice(0, 30)));
    } catch {
      // Ignore storage quota errors
    }
  };

  const handleAnalyzeSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = url.trim();
    if (!isValidYouTubeInput(trimmed)) {
      setError('نشانی واردشده معتبر نیست. لطفاً یک لینک استاندارد یوتیوب (watch، youtu.be یا Shorts) وارد کنید.');
      return;
    }

    setError(null);
    setAskError(null);
    setIsAnalyzing(true);
    setPendingMetadata(null);
    setProgressMessage('در حال برقراری ارتباط با سرور تحلیل...');

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: trimmed, depth, tone }),
      });

      if (!response.ok) {
        const errBody = (await response.json().catch(() => ({}))) as { error?: string };
        throw new Error(errBody.error || 'خطا در برقراری ارتباط با سرور تحلیل ویدیو.');
      }

      if (!response.body) {
        throw new Error('پاسخ جریانی از سرور دریافت نشد.');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const events = buffer.split('\n\n');
        buffer = events.pop() ?? '';

        for (const rawEvent of events) {
          const dataLines = rawEvent
            .split('\n')
            .filter((line) => line.startsWith('data:'))
            .map((line) => line.slice(5).trim());

          if (dataLines.length === 0) continue;

          const parsed = JSON.parse(dataLines.join('\n')) as StreamProgressEvent;

          if (parsed.type === 'progress' && parsed.message) {
            setProgressMessage(parsed.message);
          } else if (parsed.type === 'metadata' && parsed.metadata) {
            setPendingMetadata(parsed.metadata);
          } else if (parsed.type === 'result' && parsed.result) {
            const finalResult = parsed.result;
            setCurrentResult(finalResult);
            setActiveSection('analyzer');
            persistHistory([
              finalResult,
              ...history.filter((item) => item.id !== finalResult.id),
            ]);
          } else if (parsed.type === 'error') {
            throw new Error(parsed.message || 'خطا در تحلیل ویدیو.');
          }
        }
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'خطای غیرمنتظره در تحلیل ویدیو.';
      setError(msg);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSendQuestion = async (question: string) => {
    if (!currentResult) return;

    const resultId = currentResult.id;
    const prevMessages = chatByResultId[resultId] ?? [];
    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: question,
      timestamp: new Date().toISOString(),
    };

    const updatedWithUser = [...prevMessages, userMsg];
    setChatByResultId((prev) => ({ ...prev, [resultId]: updatedWithUser }));
    setIsAskingQuestion(true);
    setAskError(null);

    try {
      const response = await fetch('/api/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          metadata: currentResult.metadata,
          summaryContext: `${currentResult.coreThesis}\n\n${currentResult.executiveSummary}`,
          history: updatedWithUser,
          question,
        }),
      });

      const data = (await response.json()) as { answer?: string; error?: string };
      if (!response.ok || !data.answer) {
        throw new Error(data.error || 'خطا در دریافت پاسخ از مدل.');
      }

      const assistantMsg: ChatMessage = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        content: data.answer,
        timestamp: new Date().toISOString(),
      };

      setChatByResultId((prev) => ({
        ...prev,
        [resultId]: [...(prev[resultId] ?? updatedWithUser), assistantMsg],
      }));
    } catch (err) {
      setAskError(err instanceof Error ? err.message : 'خطا در ارتباط با سرور.');
    } finally {
      setIsAskingQuestion(false);
    }
  };

  const handleStartNew = () => {
    setActiveSection('analyzer');
    setCurrentResult(null);
    setUrl('');
    setError(null);
    setAskError(null);
    setPendingMetadata(null);
  };

  const handleSelectHistoryItem = (item: VideoAnalysisResult) => {
    setCurrentResult(item);
    setUrl(item.metadata.canonicalUrl);
    setError(null);
    setAskError(null);
    setActiveSection('analyzer');
  };

  const handleDeleteHistoryItem = (id: string) => {
    const next = history.filter((item) => item.id !== id);
    persistHistory(next);
    if (currentResult?.id === id) {
      setCurrentResult(null);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <Header
        activeSection={activeSection}
        onNavigate={setActiveSection}
        onStartNew={handleStartNew}
        historyCount={history.length}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
        {activeSection === 'analyzer' && (
          <div className="space-y-6">
            <UrlInputPanel
              url={url}
              onUrlChange={setUrl}
              depth={depth}
              onDepthChange={setDepth}
              tone={tone}
              onToneChange={setTone}
              isAnalyzing={isAnalyzing}
              progressMessage={progressMessage}
              pendingMetadata={pendingMetadata}
              error={error}
              onSubmit={handleAnalyzeSubmit}
              hasResult={Boolean(currentResult)}
            />

            {currentResult ? (
              <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
                <div className="lg:col-span-4">
                  <VideoPlayerCard result={currentResult} seekRequest={seekRequest} />
                </div>

                <div className="lg:col-span-8">
                  <AnalysisTabs
                    result={currentResult}
                    onSeekVideo={(seconds) =>
                      setSeekRequest({ seconds, nonce: Date.now() })
                    }
                    chatMessages={chatByResultId[currentResult.id] ?? []}
                    onSendQuestion={handleSendQuestion}
                    isAskingQuestion={isAskingQuestion}
                    askError={askError}
                  />
                </div>
              </div>
            ) : (
              !isAnalyzing && (
                <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
                    <div className="font-mono text-xs font-semibold text-rose-700 tabular-nums dark:text-rose-400">
                      01
                    </div>
                    <h2 className="mt-2 text-base font-bold text-slate-900 dark:text-slate-50">
                      درک کامل محتوای ویدیو
                    </h2>
                    <p className="mt-2 text-xs leading-6 text-slate-600 dark:text-slate-300">
                      پردازش همزمان گفتار، متون روی تصویر، اسلایدها و سیر منطقی بحث برای فهم دقیق پیام ویدیو بدون اتکا به زیرنویس‌های ناقص.
                    </p>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
                    <div className="font-mono text-xs font-semibold text-rose-700 tabular-nums dark:text-rose-400">
                      02
                    </div>
                    <h2 className="mt-2 text-base font-bold text-slate-900 dark:text-slate-50">
                      ترجمه و تحلیل همزمان
                    </h2>
                    <p className="mt-2 text-xs leading-6 text-slate-600 dark:text-slate-300">
                      تفکیک زمانی ویدیو به بخش‌های پیاپی همراه با ترجمه روان فارسی و یادداشت تحلیلی همزمان که با کلیک روی زمان، ویدیو را به همان لحظه می‌برد.
                    </p>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
                    <div className="font-mono text-xs font-semibold text-rose-700 tabular-nums dark:text-rose-400">
                      03
                    </div>
                    <h2 className="mt-2 text-base font-bold text-slate-900 dark:text-slate-50">
                      خروجی فارسی و پرسش و پاسخ
                    </h2>
                    <p className="mt-2 text-xs leading-6 text-slate-600 dark:text-slate-300">
                      تولید خلاصه اجرایی، واژه‌نامه دوزبانه، نقد ساختارمند، امکان گفتگو با ویدیو و دریافت گزارش Markdown به زبان فارسی.
                    </p>
                  </div>
                </section>
              )
            )}
          </div>
        )}

        {activeSection === 'history' && (
          <HistoryView
            items={history}
            onSelect={handleSelectHistoryItem}
            onDelete={handleDeleteHistoryItem}
            onClearAll={() => {
              persistHistory([]);
              setCurrentResult(null);
            }}
            onGoToAnalyzer={() => setActiveSection('analyzer')}
          />
        )}

        {activeSection === 'guide' && (
          <GuideView onGoToAnalyzer={() => setActiveSection('analyzer')} />
        )}
      </main>

      <footer className="no-print border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 text-xs text-slate-500 sm:px-6 lg:px-8 dark:text-slate-400">
          <div>نگاه‌نگار · خلاصه‌سازی، ترجمه و تحلیل همزمان ویدیوهای یوتیوب به زبان فارسی</div>

          <div className="flex items-center gap-2">
            <a
              href="/api/source-zip"
              download="negahnegar-source.zip"
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-900"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>دانلود کدها (ZIP)</span>
            </a>

            <button
              type="button"
              onClick={() => setIsDark((prev) => !prev)}
              className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-900"
            >
              {isDark ? (
                <>
                  <Sun className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>نمای روشن</span>
                </>
              ) : (
                <>
                  <Moon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>نمای تیره</span>
                </>
              )}
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
