import { useEffect, useState } from 'react';
import { Globe, Layers } from 'lucide-react';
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

  const topOffsetClass = previewActive ? 'top-[40px] sm:top-[38px]' : 'top-0';
  const useDarkSurface = isCelebration && !scrolled;

  // No backdrop-blur anywhere here to avoid Android Chrome GPU tile tearing over Hero Canvas.
  const surfaceClass = useDarkSurface
    ? 'border-b border-white/12 bg-[#091526]/92 text-[#EFF7FB]'
    : theme === 'valigia'
      ? 'border-b border-[#8C7B68]/18 bg-[#FAF7F0]/95 text-[#22272D]'
      : 'border-b border-[#147FA8]/14 bg-[#EAF6FA]/94 text-[#0C2A40]';

  const pillClass = useDarkSurface
    ? 'border-white/22 bg-white/10 text-[#EFF7FB] hover:border-[#7CC8E8]/60 hover:bg-white/15'
    : theme === 'valigia'
      ? 'border-[#8C7B68]/24 bg-white/85 text-[#22272D] hover:border-[#3D6E8F]'
      : 'border-[#147FA8]/22 bg-white/85 text-[#0C2A40] hover:border-[#147FA8]';

  const navLinkClass = useDarkSurface
    ? 'text-[#C8DEEB] hover:text-white'
    : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]';

  return (
    <header
      className={`fixed inset-x-0 z-40 transition-colors duration-500 ${topOffsetClass} ${surfaceClass}`}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-4 sm:px-6 lg:px-8">
        {/* Left: Editorial Wordmark */}
        <a
          href="#top"
          className="group flex shrink-0 items-baseline gap-2 whitespace-nowrap transition-opacity hover:opacity-80"
        >
          <span className="font-editorial-num text-[17px] font-medium tracking-[0.14em] sm:text-[18px]">
            05.15
          </span>
          <span
            className={`text-[10px] tracking-[0.2em] sm:text-[11px] ${
              useDarkSurface ? 'text-[#8CB4CE]' : 'text-[var(--ink-muted)]'
            }`}
          >
            /
          </span>
          <span className="font-editorial-meta text-[10px] font-medium tracking-[0.18em] sm:text-[11px]">
            YOSHINO AOYAMA
          </span>
        </a>

        {/* Center: Subtle Anchor Nav (Desktop) */}
        <nav aria-label="Section navigation" className="hidden items-center gap-8 md:flex">
          <a
            href="#discography"
            className={`font-editorial-meta text-[11px] font-medium tracking-[0.22em] transition-colors ${navLinkClass}`}
          >
            {t.navDiscography}
          </a>
          <a
            href="#journey"
            className={`font-editorial-meta text-[11px] font-medium tracking-[0.22em] transition-colors ${navLinkClass}`}
          >
            {t.navJournal}
          </a>
          <a
            href="#wishes"
            className={`font-editorial-meta text-[11px] font-medium tracking-[0.22em] transition-colors ${navLinkClass}`}
          >
            {t.navWishes}
          </a>
        </nav>

        {/* Right: Atmosphere & Language Switches */}
        <div className="flex shrink-0 items-center gap-2">
          <button
            id="theme-toggle-btn"
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'fluctus' ? 'Switch to la valigia theme' : 'Switch to Fluctus theme'}
            className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-full border px-3 text-[11px] font-medium tracking-[0.06em] transition-colors sm:min-h-[38px] sm:px-3.5 ${pillClass}`}
          >
            <Layers className="h-3.5 w-3.5 shrink-0 opacity-80" strokeWidth={1.5} />
            <span
              className="h-2 w-2 shrink-0 rounded-full border border-black/10"
              style={{
                backgroundColor: theme === 'fluctus' ? '#7CC8E8' : '#D6CCE8',
              }}
            />
            <span
              className={`font-display-serif hidden text-[13px] tracking-[0.04em] sm:inline ${
                theme === 'fluctus' ? 'italic' : ''
              }`}
            >
              {theme === 'fluctus' ? 'Fluctus' : 'la valigia'}
            </span>
          </button>

          <button
            id="lang-toggle-btn"
            type="button"
            onClick={onToggleLang}
            aria-label="Toggle Japanese / Chinese"
            className={`font-editorial-meta inline-flex min-h-[36px] items-center gap-1.5 rounded-full border px-2.5 text-[11px] font-medium tracking-[0.12em] transition-colors sm:min-h-[38px] sm:px-3.5 ${pillClass}`}
          >
            <Globe className="h-3.5 w-3.5 shrink-0 opacity-80" strokeWidth={1.5} />
            <span>
              <span className={lang === 'ja' ? 'opacity-100' : 'opacity-45'}>JP</span>
              <span className="mx-1 opacity-35">/</span>
              <span className={lang === 'zh' ? 'opacity-100' : 'opacity-45'}>CN</span>
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
