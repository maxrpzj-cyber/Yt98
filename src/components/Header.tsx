export type ActiveSection = 'analyzer' | 'history' | 'guide';

interface HeaderProps {
  activeSection: ActiveSection;
  onNavigate: (section: ActiveSection) => void;
  onStartNew: () => void;
  historyCount: number;
}

export function Header({ activeSection, onNavigate, onStartNew, historyCount }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm dark:border-slate-800 dark:bg-slate-950/95">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Zone 1: Single text wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('analyzer')}
          className="cursor-pointer whitespace-nowrap shrink-0 text-lg font-extrabold tracking-tight text-slate-900 dark:text-slate-50 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-rose-700"
        >
          نگاه‌نگار
        </button>

        {/* Zone 2: Clean single-line text navigation links */}
        <nav className="flex items-center gap-6 text-sm font-medium">
          <button
            type="button"
            onClick={() => onNavigate('analyzer')}
            className={`cursor-pointer whitespace-nowrap shrink-0 border-b-2 py-1 transition-colors ${
              activeSection === 'analyzer'
                ? 'border-rose-700 text-slate-900 dark:border-rose-500 dark:text-slate-50'
                : 'border-transparent text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
            }`}
          >
            تحلیلگر
          </button>
          <button
            type="button"
            onClick={() => onNavigate('history')}
            className={`cursor-pointer whitespace-nowrap shrink-0 border-b-2 py-1 transition-colors ${
              activeSection === 'history'
                ? 'border-rose-700 text-slate-900 dark:border-rose-500 dark:text-slate-50'
                : 'border-transparent text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
            }`}
          >
            <span>آرشیو</span>
            {historyCount > 0 && (
              <span className="mr-1.5 font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400">
                ({historyCount})
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('guide')}
            className={`cursor-pointer whitespace-nowrap shrink-0 border-b-2 py-1 transition-colors ${
              activeSection === 'guide'
                ? 'border-rose-700 text-slate-900 dark:border-rose-500 dark:text-slate-50'
                : 'border-transparent text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
            }`}
          >
            روش کار
          </button>
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="shrink-0">
          <button
            type="button"
            onClick={onStartNew}
            className="cursor-pointer whitespace-nowrap shrink-0 rounded-lg bg-rose-700 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-rose-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-700 dark:bg-rose-600 dark:hover:bg-rose-700"
          >
            تحلیل جدید
          </button>
        </div>
      </div>
    </header>
  );
}
