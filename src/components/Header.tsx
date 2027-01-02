import { useEffect, useState } from 'react';
import { Globe, Moon, Sun } from 'lucide-react';
import type { Lang, ThemeMode } from '../types';
import { COPY } from '../data/i18n';

interface HeaderProps {
  theme: ThemeMode;
  lang: Lang;
  previewActive: boolean;
  isCelebration: boolean;
  onToggleTheme: () => void;
  onToggleLang: () => void;
}

export function Header({
  theme,
  lang,
  previewActive,
  isCelebration,
  onToggleTheme,
  onToggleLang,
}: HeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const t = COPY[lang];

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > Math.max(80, window.innerHeight - 120));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const topOffsetClass = previewActive ? 'top-[60px] sm:top-[41px]' : 'top-0';
  const scopeClass = isCelebration && !scrolled ? 'flight-twilight-scope' : '';

  return (
    <header
      className={`fixed inset-x-0 z-40 h-14 border-b border-[var(--border-hairline)] bg-[var(--surface-header)] text-[var(--ink-primary)] transition-colors duration-300 sm:h-16 ${topOffsetClass} ${scopeClass}`}
    >
      <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-2 px-3.5 sm:px-6 lg:px-8">
        {/* Left: Flight Wordmark */}
        <a
          href="#top"
          className="flex shrink-0 items-baseline gap-1.5 whitespace-nowrap transition-opacity hover:opacity-80 sm:gap-2"
        >
          <span className="font-editorial-num text-[15px] font-medium tracking-[0.14em] sm:text-[17px]">
            05.15
          </span>
          <span
            aria-hidden="true"
            className="text-[10px] tracking-[0.18em] text-[var(--ink-muted)] sm:text-[11px]"
          >
            /
          </span>
          <span className="font-editorial-meta text-[10px] font-medium tracking-[0.16em] text-[var(--ink-primary)] sm:text-[11px] sm:tracking-[0.18em]">
            <span className="sm:hidden">YP-0515</span>
            <span className="hidden sm:inline">YOSHINO AOYAMA</span>
          </span>
        </a>

        {/* Center: Flat Section Nav (Desktop) */}
        <nav aria-label="Section navigation" className="hidden items-center gap-7 md:flex">
          <a
            href="#discography"
            className="font-editorial-meta text-[11px] font-medium tracking-[0.2em] text-[var(--ink-secondary)] transition-colors hover:text-[var(--ink-primary)]"
          >
            {t.navDiscography}
          </a>
          <a
            href="#journey"
            className="font-editorial-meta text-[11px] font-medium tracking-[0.2em] text-[var(--ink-secondary)] transition-colors hover:text-[var(--ink-primary)]"
          >
            {t.navJournal}
          </a>
          <a
            href="#wishes"
            className="font-editorial-meta text-[11px] font-medium tracking-[0.2em] text-[var(--ink-secondary)] transition-colors hover:text-[var(--ink-primary)]"
          >
            {t.navWishes}
          </a>
        </nav>

        {/* Right: Sky Mode & Language Pills */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <button
            id="theme-toggle-btn"
            type="button"
            onClick={onToggleTheme}
            aria-label={
              theme === 'fluctus'
                ? 'Switch to Twilight theme'
                : 'Switch to Clear Sky theme'
            }
            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-[var(--surface-chip)] px-2.5 text-[11px] font-medium text-[var(--ink-primary)] transition-colors hover:border-[var(--accent-primary)] sm:min-h-[36px] sm:px-3.5"
          >
            {theme === 'fluctus' ? (
              <Sun
                aria-hidden="true"
                className="h-3.5 w-3.5 shrink-0 text-[var(--accent-primary)]"
                strokeWidth={1.6}
              />
            ) : (
              <Moon
                aria-hidden="true"
                className="h-3.5 w-3.5 shrink-0 text-[var(--accent-primary)]"
                strokeWidth={1.6}
              />
            )}
            <span className="font-editorial-meta hidden text-[10px] font-medium tracking-[0.12em] uppercase min-[380px]:inline sm:text-[10.5px]">
              {theme === 'fluctus' ? 'Clear Sky' : 'Twilight'}
            </span>
          </button>

          <button
            id="lang-toggle-btn"
            type="button"
            onClick={onToggleLang}
            aria-label="Toggle Japanese / Chinese"
            className="font-editorial-meta inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-[var(--surface-chip)] px-2.5 text-[10px] font-medium tracking-[0.1em] text-[var(--ink-primary)] transition-colors hover:border-[var(--accent-primary)] sm:min-h-[36px] sm:px-3 sm:text-[10.5px]"
          >
            <Globe
              aria-hidden="true"
              className="hidden h-3 w-3 shrink-0 text-[var(--ink-muted)] sm:block"
              strokeWidth={1.6}
            />
            <span className="whitespace-nowrap">
              <span
                className={
                  lang === 'ja'
                    ? 'text-[var(--ink-primary)]'
                    : 'text-[var(--ink-muted)]'
                }
              >
                JP
              </span>
              <span className="mx-0.5 text-[var(--ink-muted)] opacity-60 sm:mx-1">
                /
              </span>
              <span
                className={
                  lang === 'zh'
                    ? 'text-[var(--ink-primary)]'
                    : 'text-[var(--ink-muted)]'
                }
              >
                CN
              </span>
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
