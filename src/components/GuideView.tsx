interface GuideViewProps {
  onGoToAnalyzer: () => void;
}

export function GuideView({ onGoToAnalyzer }: GuideViewProps) {
  return (
    <section className="space-y-6 rounded-xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-slate-900">
      <div className="max-w-2xl">
        <h2 className="text-xl font-extrabold text-slate-900 dark:text-slate-50">
          معماری سه مرحله‌ای درک، ترجمه همزمان و تحلیل فارسی
        </h2>
        <p className="mt-2 text-sm leading-7 text-slate-600 dark:text-slate-300">
          نگاه‌نگار به جای تکیه صرف بر زیرنویس‌های خودکار ناقص، کل جریان ویدیوی یوتیوب را به عنوان یک رسانه چندوجهی پردازش می‌کند.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 border-t border-slate-100 pt-6 md:grid-cols-3 dark:border-slate-800">
        <div className="space-y-2">
          <div className="font-mono text-xs font-semibold text-rose-700 tabular-nums dark:text-rose-400">
            01. درک چندوجهی محتوا
          </div>
          <h3 className="text-base font-bold text-slate-900 dark:text-slate-50">
            تحلیل صدا، تصویر و اسلایدها
          </h3>
          <p className="text-xs leading-6 text-slate-600 dark:text-slate-300">
            گفتار گوینده، متون روی صفحه، نمودارها و نمایش‌های عملی همگی در بافت واقعی ویدیو خوانده می‌شوند تا هیچ نکته بصری از قلم نیفتد.
          </p>
        </div>

        <div className="space-y-2">
          <div className="font-mono text-xs font-semibold text-rose-700 tabular-nums dark:text-rose-400">
            02. ترجمه و تحلیل همزمان
          </div>
          <h3 className="text-base font-bold text-slate-900 dark:text-slate-50">
            خط زمانی تعاملی و همگام با ویدیو
          </h3>
          <p className="text-xs leading-6 text-slate-600 dark:text-slate-300">
            ویدیو به بخش‌های زمانی متوالی تقسیم می‌شود و برای هر بازه، ترجمه روان فارسی در کنار یادداشت تحلیلی همزمان ارائه می‌گردد.
          </p>
        </div>

        <div className="space-y-2">
          <div className="font-mono text-xs font-semibold text-rose-700 tabular-nums dark:text-rose-400">
            03. تولید خروجی فارسی معیار
          </div>
          <h3 className="text-base font-bold text-slate-900 dark:text-slate-50">
            گزارش ساختارمند و قابل استخراج
          </h3>
          <p className="text-xs leading-6 text-slate-600 dark:text-slate-300">
            خلاصه اجرایی، واژه‌نامه دوزبانه اصطلاحات تخصصی، ارزیابی نقادانه و قابلیت کپی یا دانلود گزارش Markdown با استاندارد نگارشی فارسی تولید می‌شود.
          </p>
        </div>
      </div>

      <div className="rounded-lg border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-950/60">
        <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
          قالب‌های نشانی یوتیوب پشتیبانی‌شده
        </h3>
        <div className="mt-3 grid grid-cols-1 gap-2 font-mono text-xs text-slate-600 sm:grid-cols-2 dark:text-slate-300" dir="ltr">
          <div>https://www.youtube.com/watch?v=VIDEO_ID</div>
          <div>https://youtu.be/VIDEO_ID</div>
          <div>https://www.youtube.com/shorts/VIDEO_ID</div>
          <div>https://www.youtube.com/live/VIDEO_ID</div>
        </div>
      </div>

      <div>
        <button
          type="button"
          onClick={onGoToAnalyzer}
          className="cursor-pointer whitespace-nowrap rounded-lg bg-rose-700 px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-rose-800 dark:bg-rose-600 dark:hover:bg-rose-700"
        >
          بازگشت به تحلیلگر
        </button>
      </div>
    </section>
  );
}
