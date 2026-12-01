import { Check, Copy, Download, ExternalLink, Printer } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { VideoAnalysisResult } from '../types/analysis';
import { buildPersianMarkdown, downloadMarkdownFile } from '../utils/markdownExport';
import { formatJalaliDateTime } from '../utils/youtubeClient';

interface VideoPlayerCardProps {
  result: VideoAnalysisResult;
  seekRequest: { seconds: number; nonce: number } | null;
}

export function VideoPlayerCard({ result, seekRequest }: VideoPlayerCardProps) {
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!seekRequest || !iframeRef.current?.contentWindow) return;
    const win = iframeRef.current.contentWindow;
    win.postMessage(
      JSON.stringify({
        event: 'command',
        func: 'seekTo',
        args: [seekRequest.seconds, true],
      }),
      '*'
    );
    win.postMessage(
      JSON.stringify({
        event: 'command',
        func: 'playVideo',
        args: [],
      }),
      '*'
    );
  }, [seekRequest]);

  const handleCopyMarkdown = async () => {
    try {
      const text = buildPersianMarkdown(result);
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const embedUrl = `https://www.youtube.com/embed/${result.metadata.videoId}?enablejsapi=1&rel=0`;

  return (
    <aside className="space-y-5 lg:sticky lg:top-20">
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="aspect-video w-full bg-slate-950">
          <iframe
            ref={iframeRef}
            src={embedUrl}
            title={result.metadata.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="h-full w-full border-0"
          />
        </div>

        <div className="space-y-4 p-5">
          <div>
            <h2 className="text-base font-bold leading-7 text-slate-900 dark:text-slate-50">
              {result.persianTitle}
            </h2>
            <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400" dir="auto">
              {result.metadata.title}
            </p>
          </div>

          {/* Unboxed clean metadata with typographic separators */}
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-slate-100 pt-3 text-xs text-slate-600 dark:border-slate-800 dark:text-slate-300">
            <span>{result.metadata.authorName}</span>
            <span aria-hidden="true">·</span>
            <span>زبان مبدأ: {result.detectedLanguage}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{result.estimatedDuration}</span>
          </div>

          {result.topics.length > 0 && (
            <div className="text-xs leading-6 text-slate-500 dark:text-slate-400">
              <span className="font-medium text-slate-700 dark:text-slate-300">محورها: </span>
              {result.topics.join(' · ')}
            </div>
          )}

          <div className="text-xs text-slate-400 dark:text-slate-500">
            ثبت گزارش: {formatJalaliDateTime(result.createdAt)}
          </div>

          {/* Export and external link actions */}
          <div className="no-print grid grid-cols-2 gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
            <button
              type="button"
              onClick={handleCopyMarkdown}
              className="inline-flex cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                  <span>کپی شد</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>کپی خروجی</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => downloadMarkdownFile(result)}
              className="inline-flex cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>دانلود Markdown</span>
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              <span>چاپ گزارش</span>
            </button>

            <a
              href={result.metadata.canonicalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              <span>مشاهده در یوتیوب</span>
            </a>
          </div>
        </div>
      </div>
    </aside>
  );
}
