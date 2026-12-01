import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { analyzeYouTubeVideo, askAboutYouTubeVideo } from './server/gemini.ts';
import { createProjectSourceZip } from './server/sourceZip.ts';
import { extractYouTubeVideoId, fetchYouTubeMetadata } from './server/youtube.ts';
import type { AnalysisDepth, AnalysisTone, ChatMessage, VideoMetadata } from './src/types/analysis.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.get('/api/source-zip', (_req, res) => {
  try {
    const zipBuffer = createProjectSourceZip(__dirname);
    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', 'attachment; filename="negahnegar-source.zip"');
    res.setHeader('Content-Length', String(zipBuffer.length));
    res.send(zipBuffer);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'خطا در آماده‌سازی فایل زیپ.';
    res.status(500).json({ error: message });
  }
});

app.post('/api/analyze', async (req, res) => {
  const { url, depth = 'deep', tone = 'analytical' } = req.body as {
    url?: string;
    depth?: AnalysisDepth;
    tone?: AnalysisTone;
  };

  if (!url || typeof url !== 'string') {
    res.status(400).json({ error: 'لطفاً نشانی معتبر یوتیوب را وارد کنید.' });
    return;
  }

  const videoId = extractYouTubeVideoId(url);
  if (!videoId) {
    res.status(400).json({
      error: 'نشانی واردشده یک لینک معتبر یوتیوب نیست. قالب‌های پشتیبانی‌شده: youtube.com/watch?v=... یا youtu.be/... یا Shorts',
    });
    return;
  }

  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders?.();

  const sendEvent = (payload: Record<string, unknown>) => {
    if (!res.writableEnded) {
      res.write(`data: ${JSON.stringify(payload)}\n\n`);
    }
  };

  let closed = false;
  req.on('close', () => {
    closed = true;
  });

  try {
    sendEvent({
      type: 'progress',
      stage: 'metadata',
      message: 'در حال دریافت اطلاعات و تایید لینک ویدیو...',
    });

    const metadata = await fetchYouTubeMetadata(videoId);
    if (closed) return;

    sendEvent({
      type: 'metadata',
      metadata,
    });

    sendEvent({
      type: 'progress',
      stage: 'understanding',
      message: 'در حال درک محتوای صوتی و بصری ویدیو، ترجمه همزمان و نگارش تحلیل فارسی...',
    });

    const validDepth: AnalysisDepth = ['quick', 'deep', 'study'].includes(depth) ? depth : 'deep';
    const validTone: AnalysisTone = ['analytical', 'conversational', 'technical'].includes(tone)
      ? tone
      : 'analytical';

    const result = await analyzeYouTubeVideo({
      metadata,
      depth: validDepth,
      tone: validTone,
    });

    if (closed) return;

    sendEvent({
      type: 'result',
      result,
    });
    res.end();
  } catch (error) {
    if (!closed) {
      const message = error instanceof Error ? error.message : 'خطای غیرمنتظره در تحلیل ویدیو رخ داد.';
      sendEvent({
        type: 'error',
        message,
      });
      res.end();
    }
  }
});

app.post('/api/ask', async (req, res) => {
  const { metadata, summaryContext, history, question } = req.body as {
    metadata?: VideoMetadata;
    summaryContext?: string;
    history?: ChatMessage[];
    question?: string;
  };

  if (!metadata?.canonicalUrl || !question?.trim()) {
    res.status(400).json({ error: 'اطلاعات ویدیو یا متن پرسش ناقص است.' });
    return;
  }

  try {
    const answer = await askAboutYouTubeVideo({
      metadata,
      summaryContext: summaryContext ?? '',
      history: Array.isArray(history) ? history : [],
      question: question.trim(),
    });
    res.json({ answer });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'خطا در پاسخ‌گویی به پرسش شما.';
    res.status(500).json({ error: message });
  }
});

async function startServer() {
  const distDir = path.resolve(__dirname, 'dist');
  const hasBuiltDist = fs.existsSync(path.join(distDir, 'index.html'));
  const lifecycle = process.env.npm_lifecycle_event;
  const isProd =
    process.env.NODE_ENV === 'production' ||
    lifecycle === 'start' ||
    (lifecycle !== 'dev' && hasBuiltDist && !process.env.VITE_DEV);

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
