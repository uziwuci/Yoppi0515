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
    ? 'theme-twilight-3d border-b border-[#A5DCF2]/18 text-[#EFF7FB] shadow-[0_6px_22px_-16px_rgba(0,0,0,0.72),inset_0_-1px_0_rgba(124,200,232,0.12)]'
    : theme === 'valigia'
      ? 'border-b border-[#8C7B68]/20 text-[#22272D] shadow-[0_6px_20px_-16px_rgba(48,38,28,0.22),inset_0_-1px_0_rgba(255,253,248,0.9)]'
      : 'border-b border-[#147FA8]/16 text-[#0C2A40] shadow-[0_6px_20px_-16px_rgba(12,62,92,0.2),inset_0_-1px_0_rgba(255,255,255,0.88)]';

  const headerBackgroundStyle = {
    backgroundImage: useDarkSurface
      ? 'linear-gradient(180deg, rgba(9, 21, 38, 0.96) 0%, rgba(11, 27, 48, 0.92) 100%)'
      : theme === 'valigia'
        ? 'linear-gradient(180deg, rgba(251, 248, 242, 0.97) 0%, rgba(247, 243, 234, 0.94) 100%)'
        : 'linear-gradient(180deg, rgba(235, 247, 252, 0.96) 0%, rgba(226, 243, 250, 0.92) 100%)',
  };

  const navCapsuleClass = useDarkSurface
    ? 'border-[#A5DCF2]/28 border-t-[#D8F3FF]/45 shadow-[0_2.5px_0_0_rgba(5,14,28,0.72),0_10px_22px_-12px_rgba(2,8,20,0.72),inset_0_1px_0_rgba(206,240,255,0.34),inset_0_-1px_0_rgba(124,200,232,0.14)]'
    : theme === 'valigia'
      ? 'border-[#8C7B68]/26 border-t-[#FFFDF8] shadow-[0_2.5px_0_0_rgba(110,96,134,0.2),0_10px_20px_-14px_rgba(48,38,28,0.24),inset_0_1px_0_rgba(255,255,255,0.96),inset_0_-1px_0_rgba(140,123,104,0.12)]'
      : 'border-[#147FA8]/24 border-t-white shadow-[0_2.5px_0_0_rgba(14,96,128,0.22),0_10px_20px_-14px_rgba(12,62,92,0.22),inset_0_1px_0_rgba(255,255,255,0.98),inset_0_-1px_0_rgba(20,127,168,0.12)]';

  const navCapsuleStyle = {
    backgroundImage: useDarkSurface
      ? 'linear-gradient(180deg, rgba(32, 66, 108, 0.78) 0%, rgba(15, 35, 64, 0.86) 100%)'
      : theme === 'valigia'
        ? 'linear-gradient(180deg, rgba(255, 254, 250, 0.96) 0%, rgba(242, 237, 226, 0.92) 100%)'
        : 'linear-gradient(180deg, rgba(255, 255, 255, 0.95) 0%, rgba(226, 244, 252, 0.91) 100%)',
  };

  const pillClass = useDarkSurface
    ? 'border-[#A5DCF2]/32 border-t-[#D8F3FF]/52 text-[#EFF7FB] hover:border-[#9ADAF4]/70'
    : theme === 'valigia'
      ? 'border-[#8C7B68]/28 border-t-[#FFFDF8] text-[#22272D] hover:border-[#3D6E8F]/65'
      : 'border-[#147FA8]/26 border-t-white text-[#0C2A40] hover:border-[#147FA8]/70';

  const pillStyle = {
    backgroundImage: useDarkSurface
      ? 'linear-gradient(180deg, rgba(30, 62, 102, 0.84) 0%, rgba(14, 33, 60, 0.9) 100%)'
      : theme === 'valigia'
        ? 'linear-gradient(180deg, rgba(255, 254, 250, 0.97) 0%, rgba(242, 236, 225, 0.93) 100%)'
        : 'linear-gradient(180deg, rgba(255, 255, 255, 0.97) 0%, rgba(225, 244, 252, 0.92) 100%)',
  };

  const specularRimStyle = {
    background: useDarkSurface
      ? 'linear-gradient(90deg, transparent 0%, rgba(214, 244, 255, 0.62) 50%, transparent 100%)'
      : 'linear-gradient(90deg, transparent 0%, rgba(255, 255, 255, 0.96) 50%, transparent 100%)',
  };

  const navLinkClass = useDarkSurface
    ? 'text-[#C8DEEB] hover:text-white'
    : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]';

  return (
    <header
      className={`fixed inset-x-0 z-40 transition-colors duration-500 ${topOffsetClass} ${surfaceClass}`}
      style={headerBackgroundStyle}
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

        {/* Center: 3D Thick-Glass Beveled Anchor Nav Capsule (Desktop) */}
        <nav
          aria-label="Section navigation"
          className={`relative hidden items-center gap-7 rounded-full border px-6 py-2 transition-colors duration-300 md:flex ${navCapsuleClass}`}
          style={navCapsuleStyle}
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-5 top-[1px] h-px rounded-full"
            style={specularRimStyle}
          />
          <a
            href="#discography"
            className={`font-editorial-meta whitespace-nowrap text-[11px] font-medium tracking-[0.22em] transition-colors ${navLinkClass}`}
          >
            {t.navDiscography}
          </a>
          <a
            href="#journey"
            className={`font-editorial-meta whitespace-nowrap text-[11px] font-medium tracking-[0.22em] transition-colors ${navLinkClass}`}
          >
            {t.navJournal}
          </a>
          <a
            href="#wishes"
            className={`font-editorial-meta whitespace-nowrap text-[11px] font-medium tracking-[0.22em] transition-colors ${navLinkClass}`}
          >
            {t.navWishes}
          </a>
        </nav>

        {/* Right: Atmosphere & Language 3D Beveled Glass Switches */}
        <div className="flex shrink-0 items-center gap-2">
          <button
            id="theme-toggle-btn"
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'fluctus' ? 'Switch to la valigia theme' : 'Switch to Fluctus theme'}
            style={pillStyle}
            className={`extruded-btn-3d relative inline-flex min-h-[36px] items-center gap-1.5 rounded-full border px-3 text-[11px] font-medium tracking-[0.06em] sm:min-h-[38px] sm:px-3.5 ${pillClass}`}
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-3 top-[1px] h-px rounded-full"
              style={specularRimStyle}
            />
            <Layers className="h-3.5 w-3.5 shrink-0 opacity-80" strokeWidth={1.5} />
            <span
              className="h-2.5 w-2.5 shrink-0 rounded-full border border-black/10"
              style={{
                background:
                  theme === 'fluctus'
                    ? 'radial-gradient(circle at 34% 28%, #FFFFFF 0%, #8FD5F2 48%, #1C7CA3 100%)'
                    : 'radial-gradient(circle at 34% 28%, #FFFFFF 0%, #DFD5EE 50%, #8E7BAE 100%)',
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
            style={pillStyle}
            className={`extruded-btn-3d font-editorial-meta relative inline-flex min-h-[36px] items-center gap-1.5 rounded-full border px-2.5 text-[11px] font-medium tracking-[0.12em] sm:min-h-[38px] sm:px-3.5 ${pillClass}`}
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-3 top-[1px] h-px rounded-full"
              style={specularRimStyle}
            />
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
