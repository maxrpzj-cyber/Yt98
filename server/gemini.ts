import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import type {
  AnalysisDepth,
  AnalysisTone,
  ChatMessage,
  VideoAnalysisResult,
  VideoMetadata,
} from '../src/types/analysis.ts';

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('کلید API جمنای روی سرور پیکربندی نشده است. لطفاً در بخش Settings > Secrets کلید GEMINI_API_KEY را بررسی کنید.');
  }

  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function mapGeminiErrorMessage(error: unknown): string {
  const raw = error instanceof Error ? error.message : String(error);

  if (raw.includes('PERMISSION_DENIED') || raw.includes('API_KEY_INVALID') || raw.includes('403') || raw.includes('400')) {
    if (raw.toLowerCase().includes('api key')) {
      return 'کلید API نامعتبر است یا دسترسی لازم را ندارد. لطفاً کلید خود را در بخش Settings > Secrets بررسی کنید.';
    }
  }
  if (raw.includes('RESOURCE_EXHAUSTED') || raw.includes('429')) {
    return 'سهمیه درخواست‌های API موقتاً به پایان رسیده است. لطفاً کمی صبر کنید یا پلن کلید خود را در Settings > Secrets بررسی نمایید.';
  }
  if (raw.includes('private') || raw.includes('unavailable') || raw.includes('not found') || raw.includes('404')) {
    return 'ویدیوی موردنظر در دسترس نیست (ممکن است خصوصی، حذف‌شده یا محدود شده باشد). لطفاً یک لینک عمومی یوتیوب وارد کنید.';
  }
  return `خطا در پردازش ویدیو توسط مدل هوش مصنوعی: ${raw}`;
}

function getDepthInstructions(depth: AnalysisDepth): string {
  switch (depth) {
    case 'quick':
      return 'خلاصه اجرایی دقیق و موجز بنویس. خط زمانی ترجمه همزمان را در ۴ تا ۶ بخش اصلی تنظیم کن و مهم‌ترین نکات کلیدی را برجسته کن.';
    case 'study':
      return 'ساختار خروجی را آموزشی و یادگیری‌محور تنظیم کن. مفاهیم را قدم‌به‌قدم بشکاف، مثال‌های ویدیو را توضیح بده، واژه‌نامه تخصصی جامعی استخراج کن و خط زمانی ترجمه همزمان را در ۶ تا ۱۲ بخش دقیق با یادداشت‌های آموزشی بنویس.';
    case 'deep':
    default:
      return 'تحلیل عمیق، همه‌جانبه و موشکافانه ارائه بده. خط زمانی ترجمه و تحلیل همزمان را در ۶ تا ۱۲ بخش پیوسته از ابتدا تا انتهای ویدیو تنظیم کن تا کاربر بدون نیاز به دیدن کامل ویدیو، تمام استدلال‌ها، داده‌ها، مثال‌ها و اتفاقات بصری را بفهمد.';
  }
}

function getToneInstructions(tone: AnalysisTone): string {
  switch (tone) {
    case 'conversational':
      return 'لحن فارسی روان، صمیمی، قابل فهم و طبیعی باشد؛ از اصطلاحات خشک اداری پرهیز کن اما دقت محتوایی را کامل حفظ کن.';
    case 'technical':
      return 'لحن فارسی تخصصی، دقیق و آکادمیک باشد؛ اصطلاحات فنی را با دقت بالا ترجمه و معادل‌سازی کن و ساختار استدلالی را حفظ کن.';
    case 'analytical':
    default:
      return 'لحن فارسی رسمی، روزنامه‌نگارانه، تحلیلی و ویراستاری‌شده باشد (مشابه گزارش‌های تحلیلی حرفه‌ای).';
  }
}

export async function analyzeYouTubeVideo(params: {
  metadata: VideoMetadata;
  depth: AnalysisDepth;
  tone: AnalysisTone;
}): Promise<VideoAnalysisResult> {
  const { metadata, depth, tone } = params;
  const ai = getGeminiClient();

  const prompt = `تو یک تحلیلگر چندرسانه‌ای، مترجم همزمان و ویراستار ارشد زبان فارسی هستی.
لینک ویدیوی یوتیوب پیوست‌شده را به صورت کامل (هم بخش شنیداری/گفتاری و هم عناصر بصری، اسلایدها، نمودارها، متن‌های روی صفحه و لحن ارائه‌دهنده) بررسی و درک کن.

مشخصات اولیه ویدیو:
- عنوان اصلی: ${metadata.title}
- کانال: ${metadata.authorName}
- نشانی ویدیو: ${metadata.canonicalUrl}

سه مأموریت اصلی تو:
1. درک عمیق محتوای ویدیو: کل محتوای ویدیو را از ابتدا تا انتها دنبال کن؛ نه‌تنها جملات گفتاری، بلکه نمودارها، کدها، نمایش‌های عملی یا اسلایدهای روی تصویر را نیز لحاظ کن.
2. ترجمه و تحلیل همزمان: در آرایه timeline، ویدیو را به بخش‌های زمانی متوالی تقسیم کن. برای هر بازه زمانی:
   - startTime و endTime را با قالب استاندارد MM:SS (یا HH:MM:SS برای ویدیوهای بالای یک ساعت) بنویس.
   - startSeconds را به صورت عدد صحیح ثانیه شروع بده.
   - simultaneousTranslation: ترجمه روان، دقیق و کامل فارسیِ آنچه در این بازه گفته یا نمایش داده می‌شود.
   - analyticalNote: تحلیل همزمان، زمینه‌چینی، توضیح منظور پنهان، نقد یا اشاره به نکته بصری مهم در همان لحظه.
3. تولید خروجی فارسی استاندارد و بدون غلط: تمام متن‌های خروجی (به‌جز term در واژه‌نامه که می‌تواند عبارت اصلی انگلیسی/زبان مبدأ باشد) باید به فارسی فصیح، خوش‌خوان و با نیم‌فاصله استاندارد نوشته شوند.

تنظیمات درخواستی کاربر:
- عمق تحلیل: ${getDepthInstructions(depth)}
- لحن نگارش: ${getToneInstructions(tone)}

محدودیت مهم: هرگز اطلاعات تخیلی اضافه نکن. اگر بخشی در ویدیو مبهم است یا به آن پرداخته نشده، صادقانه بر اساس محتوای واقعی ویدیو تحلیل کن.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: [
        {
          fileData: {
            fileUri: metadata.canonicalUrl,
          },
        },
        {
          text: prompt,
        },
      ],
      config: {
        thinkingConfig: {
          thinkingLevel: depth === 'quick' ? ThinkingLevel.LOW : ThinkingLevel.MEDIUM,
        },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            persianTitle: {
              type: Type.STRING,
              description: 'عنوان گویا و حرفه‌ای فارسی برای این ویدیو',
            },
            detectedLanguage: {
              type: Type.STRING,
              description: 'زبان اصلی گفتاری ویدیو به فارسی (مثلاً انگلیسی، آلمانی، فارسی، چندزبانه)',
            },
            estimatedDuration: {
              type: Type.STRING,
              description: 'مدت زمان تقریبی ویدیو با قالب MM:SS یا HH:MM:SS',
            },
            topics: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: '۳ تا ۵ محور یا موضوع اصلی ویدیو به فارسی کوتاه',
            },
            executiveSummary: {
              type: Type.STRING,
              description: 'خلاصه اجرایی جامع و روان در ۲ تا ۴ پاراگراف منسجم فارسی',
            },
            coreThesis: {
              type: Type.STRING,
              description: 'پیام محوری یا ایده اصلی کل ویدیو در یک تا دو جمله دقیق فارسی',
            },
            keyTakeaways: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: '۵ تا ۸ نکته کلیدی و کاربردی استخراج‌شده از ویدیو به فارسی',
            },
            visualAndStructuralAnalysis: {
              type: Type.STRING,
              description: 'تحلیل ساختار ارائه، ریتم ویدیو و عناصر بصری (اسلایدها، دموها، نمودارها یا تصاویر کلیدی)',
            },
            criticalInsights: {
              type: Type.OBJECT,
              properties: {
                strengths: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: 'نقاط قوت استدلال یا ارائه در ویدیو',
                },
                limitationsOrQuestions: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: 'محدودیت‌ها، سوگیری‌های احتمالی یا پرسش‌های بی‌پاسخ در ویدیو',
                },
                practicalApplications: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: 'کاربردهای عملی و اقدام‌پذیر مطالب ویدیو برای مخاطب',
                },
              },
              required: ['strengths', 'limitationsOrQuestions', 'practicalApplications'],
            },
            timeline: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  startTime: { type: Type.STRING, description: 'زمان شروع با قالب MM:SS' },
                  endTime: { type: Type.STRING, description: 'زمان پایان با قالب MM:SS' },
                  startSeconds: { type: Type.INTEGER, description: 'زمان شروع به ثانیه (عدد صحیح)' },
                  sectionTitle: { type: Type.STRING, description: 'عنوان بخش به فارسی' },
                  simultaneousTranslation: {
                    type: Type.STRING,
                    description: 'ترجمه همزمان و روان محتوای گفتاری و متون روی تصویر در این بازه زمانی',
                  },
                  analyticalNote: {
                    type: Type.STRING,
                    description: 'یادداشت تحلیلی همزمان برای درک عمیق‌تر منظور و زمینه این بخش',
                  },
                },
                required: [
                  'startTime',
                  'endTime',
                  'startSeconds',
                  'sectionTitle',
                  'simultaneousTranslation',
                  'analyticalNote',
                ],
              },
            },
            glossary: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  term: { type: Type.STRING, description: 'عبارت یا اصطلاح اصلی به زبان مبدأ' },
                  persianEquivalent: { type: Type.STRING, description: 'معادل دقیق فارسی' },
                  explanation: { type: Type.STRING, description: 'توضیح کوتاه مفهوم در بافت این ویدیو' },
                },
                required: ['term', 'persianEquivalent', 'explanation'],
              },
              description: '۴ تا ۸ اصطلاح یا مفهوم کلیدی مطرح‌شده در ویدیو',
            },
            suggestedQuestions: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: '۳ تا ۴ پرسش هوشمندانه و پیشنهادی به فارسی که کاربر می‌تواند درباره این ویدیو بپرسد',
            },
          },
          required: [
            'persianTitle',
            'detectedLanguage',
            'estimatedDuration',
            'topics',
            'executiveSummary',
            'coreThesis',
            'keyTakeaways',
            'visualAndStructuralAnalysis',
            'criticalInsights',
            'timeline',
            'glossary',
            'suggestedQuestions',
          ],
        },
      },
    });

    const rawText = response.text?.trim();
    if (!rawText) {
      throw new Error('مدل پاسخی برای این ویدیو تولید نکرد.');
    }

    const parsed = JSON.parse(rawText) as Omit<
      VideoAnalysisResult,
      'id' | 'createdAt' | 'depth' | 'tone' | 'metadata'
    >;

    return {
      id: `${metadata.videoId}-${Date.now()}`,
      createdAt: new Date().toISOString(),
      depth,
      tone,
      metadata,
      ...parsed,
    };
  } catch (error) {
    throw new Error(mapGeminiErrorMessage(error));
  }
}

export async function askAboutYouTubeVideo(params: {
  metadata: VideoMetadata;
  summaryContext: string;
  history: ChatMessage[];
  question: string;
}): Promise<string> {
  const { metadata, summaryContext, history, question } = params;
  const ai = getGeminiClient();

  const conversationLines = history
    .slice(-8)
    .map((m) => `${m.role === 'user' ? 'کاربر' : 'تحلیلگر'}: ${m.content}`)
    .join('\n');

  const prompt = `تو دستیار تحلیلی و مترجم فارسی ویدیوی یوتیوب «${metadata.title}» (${metadata.canonicalUrl}) هستی.
بر اساس محتوای واقعی ویدیوی پیوست‌شده (صدا، تصویر و متن‌های روی صفحه) به پرسش کاربر به زبان فارسی دقیق، روان و مستند پاسخ بده.
اگر پاسخ به لحظه خاصی از ویدیو مربوط می‌شود، زمان دقیق آن را با قالب [MM:SS] ذکر کن.

خلاصه زمینه تحلیل قبلی:
${summaryContext}

${conversationLines ? `گفتگوی قبلی:\n${conversationLines}\n` : ''}
پرسش جدید کاربر:
${question}`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: [
        {
          fileData: {
            fileUri: metadata.canonicalUrl,
          },
        },
        {
          text: prompt,
        },
      ],
      config: {
        thinkingConfig: {
          thinkingLevel: ThinkingLevel.LOW,
        },
        systemInstruction:
          'پاسخ‌ها را به زبان فارسی استاندارد، ساختارمند و مستند به محتوای واقعی ویدیو بنویس. از زیاده‌گویی پرهیز کن.',
      },
    });

    const answer = response.text?.trim();
    if (!answer) {
      throw new Error('پاسخی دریافت نشد.');
    }
    return answer;
  } catch (error) {
    throw new Error(mapGeminiErrorMessage(error));
  }
}
