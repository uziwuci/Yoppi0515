import { ArrowRight, Calendar, Check } from 'lucide-react';
import type { AlbumMetaMap, Lang, ThemeMode } from '../types';
import { ALBUMS } from '../data/albums';
import { COPY } from '../data/i18n';
import { AlbumArtwork } from './AlbumArtwork';
import { ChapterEyebrow } from './EditorialChrome';
import { RevealSection } from './RevealSection';

interface MusicTimelineProps {
  lang: Lang;
  theme: ThemeMode;
  albumMeta: AlbumMetaMap;
  onSelectTheme: (mode: ThemeMode) => void;
  onJumpToWishes: () => void;
}

function AirwayPlaneGlyph() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      className="h-3.5 w-3.5 shrink-0 fill-current text-[var(--accent-primary)]"
    >
      <path d="M18.5 10c0-.65-.7-1.1-1.6-1.1h-4.3L9 2.5H7.2l2.2 6.4H4.9L3.1 6.3H1.8L2.9 10l-1.1 3.7h1.3l1.8-2.6h4.5L7.2 17.5H9l3.6-6.4h4.3c.9 0 1.6-.45 1.6-1.1Z" />
    </svg>
  );
}

export function MusicTimeline({
  lang,
  theme,
  albumMeta,
  onSelectTheme,
  onJumpToWishes,
}: MusicTimelineProps) {
  const t = COPY[lang];
  const valigia = ALBUMS.find((a) => a.id === 'valigia') ?? ALBUMS[0];
  const fluctus = ALBUMS.find((a) => a.id === 'fluctus') ?? ALBUMS[1];
  const isValigiaActive = theme === 'valigia';
  const isFluctusActive = theme === 'fluctus';

  return (
    <div id="journey" className="relative mx-auto w-full max-w-6xl scroll-mt-24 px-4 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-10 flex flex-col gap-3 sm:mb-12">
        <ChapterEyebrow index="04" label="FLIGHT LOG · WAYPOINTS" />
        <h2 className="font-editorial-serif text-[27px] font-normal tracking-[0.08em] text-[var(--ink-primary)] sm:text-[36px]">
          {t.timelineTitle}
        </h2>
        <p className="font-editorial-serif max-w-xl text-[13.5px] leading-[1.85] tracking-[0.04em] text-[var(--ink-secondary)]">
          {t.timelineLead}
        </p>
      </div>

      {/* Connected Airway Route: horizontal dashed track on md+, vertical dashed track on mobile */}
      <div className="relative">
        {/* Desktop horizontal dashed airway track */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-[13.5px] right-0 left-[10px] hidden border-t border-dashed border-[var(--border-perforation)] md:block"
        />
        {/* Mobile vertical dashed airway track */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-[14px] bottom-2 left-[9.5px] border-l border-dashed border-[var(--border-perforation)] md:hidden"
        />

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3 md:gap-7">
          {/* WPT-01 · 2023.03.08 la valigia */}
          <RevealSection delayMs={0} className="h-full">
            <div className="relative flex h-full flex-col pl-8 md:pl-0">
              {/* Waypoint ring node */}
              <span
                aria-hidden="true"
                className={`absolute top-[4px] left-0 z-10 flex h-5 w-5 items-center justify-center rounded-full border transition-colors ${
                  isValigiaActive
                    ? 'border-[var(--border-accent)] bg-[var(--surface-card-solid)]'
                    : 'border-transparent bg-transparent'
                }`}
              >
                <span
                  className="h-3 w-3 rounded-full border-[1.5px] border-[var(--accent-primary)] transition-colors"
                  style={{
                    backgroundColor: isValigiaActive
                      ? 'var(--accent-primary)'
                      : 'var(--surface-card-solid)',
                  }}
                />
              </span>

              {/* Station-signage header pill */}
              <div className="mb-3.5 flex h-7 items-center md:pl-6">
                <div className="font-editorial-meta relative z-10 inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-[var(--border-hairline)] bg-[var(--surface-chip)] px-2.5 py-0.5 text-[10.5px] tracking-[0.14em]">
                  <span className="font-semibold text-[var(--accent-primary)]">WPT-01</span>
                  <span aria-hidden="true" className="h-2.5 w-px bg-[var(--border-hairline)]" />
                  <span className="font-editorial-num text-[11.5px] font-medium tracking-[0.12em] text-[var(--ink-muted)]">
                    2023.03.08
                  </span>
                </div>
              </div>

              <button
                type="button"
                aria-pressed={isValigiaActive}
                onClick={() => onSelectTheme('valigia')}
                className={`group relative flex w-full flex-1 flex-row items-start gap-3.5 overflow-hidden rounded-[10px] border bg-[var(--surface-card-solid)] p-4 text-left transition-colors sm:gap-4 md:flex-col lg:flex-row ${
                  isValigiaActive
                    ? 'border-[var(--border-accent)]'
                    : 'border-[var(--border-hairline)] hover:border-[var(--border-accent)]'
                }`}
                style={{ boxShadow: 'var(--shadow-card)' }}
              >
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-x-0 top-0 h-[2px] transition-colors ${
                    isValigiaActive ? 'bg-[var(--accent-primary)]' : 'bg-transparent'
                  }`}
                />

                <div className="h-16 w-16 shrink-0 overflow-hidden rounded-[6px] border border-[var(--border-hairline)] bg-[var(--surface-soft)]">
                  <AlbumArtwork
                    albumId="valigia"
                    title={valigia.title}
                    catalogNo={valigia.catalogNo}
                    year={valigia.year}
                    artworkUrl={albumMeta.laValigia.artworkUrl}
                    size="sm"
                  />
                </div>

                <div className="flex min-w-0 flex-1 flex-col self-stretch md:w-full md:basis-auto lg:w-auto lg:basis-0">
                  <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
                    <p className="font-editorial-meta text-[10px] tracking-[0.12em] text-[var(--ink-muted)]">
                      {valigia.catalogNo} · 1st Album
                    </p>
                    <span
                      className={`font-editorial-meta inline-flex shrink-0 items-center rounded-[4px] border px-1.5 py-0.5 text-[8.5px] font-medium tracking-[0.14em] uppercase transition-colors ${
                        isValigiaActive
                          ? 'border-[var(--border-accent)] bg-[var(--accent-sky-soft)] text-[var(--accent-primary)]'
                          : 'border-[var(--border-hairline)] bg-[var(--surface-soft)] text-[var(--ink-secondary)]'
                      }`}
                    >
                      TWILIGHT
                    </span>
                  </div>

                  <p className="font-display-serif mt-1 text-[21px] leading-tight tracking-[0.04em] text-[var(--ink-primary)]">
                    {valigia.title}
                  </p>

                  <p className="font-editorial-serif mt-1 line-clamp-2 text-[12px] leading-[1.6] text-[var(--ink-secondary)]">
                    {valigia.conceptTitle[lang]}
                  </p>

                  <p
                    className={`font-editorial-meta mt-auto flex items-center gap-1.5 pt-2.5 text-[10px] tracking-[0.06em] transition-colors ${
                      isValigiaActive
                        ? 'font-medium text-[var(--accent-primary)]'
                        : 'text-[var(--ink-muted)] group-hover:text-[var(--accent-primary)]'
                    }`}
                  >
                    {isValigiaActive && <Check className="h-3 w-3 shrink-0" strokeWidth={1.75} />}
                    <span className="truncate">
                      {isValigiaActive
                        ? t.dailySongActiveTheme
                        : t.dailySongApplyTheme(valigia.title)}
                    </span>
                  </p>
                </div>
              </button>
            </div>
          </RevealSection>

          {/* WPT-02 · 2025.04.30 Fluctus */}
          <RevealSection delayMs={75} className="h-full">
            <div className="relative flex h-full flex-col pl-8 md:pl-0">
              {/* Waypoint ring node */}
              <span
                aria-hidden="true"
                className={`absolute top-[4px] left-0 z-10 flex h-5 w-5 items-center justify-center rounded-full border transition-colors ${
                  isFluctusActive
                    ? 'border-[var(--border-accent)] bg-[var(--surface-card-solid)]'
                    : 'border-transparent bg-transparent'
                }`}
              >
                <span
                  className="h-3 w-3 rounded-full border-[1.5px] border-[var(--accent-primary)] transition-colors"
                  style={{
                    backgroundColor: isFluctusActive
                      ? 'var(--accent-primary)'
                      : 'var(--surface-card-solid)',
                  }}
                />
              </span>

              {/* Station-signage header pill */}
              <div className="mb-3.5 flex h-7 items-center md:pl-6">
                <div className="font-editorial-meta relative z-10 inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-[var(--border-hairline)] bg-[var(--surface-chip)] px-2.5 py-0.5 text-[10.5px] tracking-[0.14em]">
                  <span className="font-semibold text-[var(--accent-primary)]">WPT-02</span>
                  <span aria-hidden="true" className="h-2.5 w-px bg-[var(--border-hairline)]" />
                  <span className="font-editorial-num text-[11.5px] font-medium tracking-[0.12em] text-[var(--ink-muted)]">
                    2025.04.30
                  </span>
                </div>
              </div>

              <button
                type="button"
                aria-pressed={isFluctusActive}
                onClick={() => onSelectTheme('fluctus')}
                className={`group relative flex w-full flex-1 flex-row items-start gap-3.5 overflow-hidden rounded-[10px] border bg-[var(--surface-card-solid)] p-4 text-left transition-colors sm:gap-4 md:flex-col lg:flex-row ${
                  isFluctusActive
                    ? 'border-[var(--border-accent)]'
                    : 'border-[var(--border-hairline)] hover:border-[var(--border-accent)]'
                }`}
                style={{ boxShadow: 'var(--shadow-card)' }}
              >
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-x-0 top-0 h-[2px] transition-colors ${
                    isFluctusActive ? 'bg-[var(--accent-primary)]' : 'bg-transparent'
                  }`}
                />

                <div className="h-16 w-16 shrink-0 overflow-hidden rounded-[6px] border border-[var(--border-hairline)] bg-[var(--surface-soft)]">
                  <AlbumArtwork
                    albumId="fluctus"
                    title={fluctus.title}
                    catalogNo={fluctus.catalogNo}
                    year={fluctus.year}
                    artworkUrl={albumMeta.fluctus.artworkUrl}
                    size="sm"
                  />
                </div>

                <div className="flex min-w-0 flex-1 flex-col self-stretch md:w-full md:basis-auto lg:w-auto lg:basis-0">
                  <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
                    <p className="font-editorial-meta text-[10px] tracking-[0.12em] text-[var(--ink-muted)]">
                      {fluctus.catalogNo} · 2nd Album
                    </p>
                    <span
                      className={`font-editorial-meta inline-flex shrink-0 items-center rounded-[4px] border px-1.5 py-0.5 text-[8.5px] font-medium tracking-[0.14em] uppercase transition-colors ${
                        isFluctusActive
                          ? 'border-[var(--border-accent)] bg-[var(--accent-sky-soft)] text-[var(--accent-primary)]'
                          : 'border-[var(--border-hairline)] bg-[var(--surface-soft)] text-[var(--ink-secondary)]'
                      }`}
                    >
                      CLEAR SKY
                    </span>
                  </div>

                  <p className="font-display-serif mt-1 text-[22px] italic leading-tight tracking-[0.04em] text-[var(--ink-primary)]">
                    {fluctus.title}
                  </p>

                  <p className="font-editorial-serif mt-1 line-clamp-2 text-[12px] leading-[1.6] text-[var(--ink-secondary)]">
                    {fluctus.conceptTitle[lang]}
                  </p>

                  <p
                    className={`font-editorial-meta mt-auto flex items-center gap-1.5 pt-2.5 text-[10px] tracking-[0.06em] transition-colors ${
                      isFluctusActive
                        ? 'font-medium text-[var(--accent-primary)]'
                        : 'text-[var(--ink-muted)] group-hover:text-[var(--accent-primary)]'
                    }`}
                  >
                    {isFluctusActive && <Check className="h-3 w-3 shrink-0" strokeWidth={1.75} />}
                    <span className="truncate">
                      {isFluctusActive
                        ? t.dailySongActiveTheme
                        : t.dailySongApplyTheme(fluctus.title)}
                    </span>
                  </p>
                </div>
              </button>
            </div>
          </RevealSection>

          {/* DEST · 2027.05.15 Birthday */}
          <RevealSection delayMs={150} className="h-full">
            <div className="relative flex h-full flex-col pl-8 md:pl-0">
              {/* Subtle right-pointing airplane glyph approaching destination node */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-[14px] -left-[22px] z-10 hidden -translate-y-1/2 items-center md:flex"
              >
                <AirwayPlaneGlyph />
              </span>

              {/* Accent destination ring node */}
              <span
                aria-hidden="true"
                className="absolute top-[4px] left-0 z-10 flex h-5 w-5 items-center justify-center rounded-full border border-[var(--border-accent)] bg-[var(--surface-card-solid)]"
              >
                <span className="h-3 w-3 rounded-full border-[1.5px] border-[var(--accent-primary)] bg-[var(--accent-sky)]" />
              </span>

              {/* Station-signage header pill */}
              <div className="mb-3.5 flex h-7 items-center md:pl-6">
                <div className="font-editorial-meta relative z-10 inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-[var(--border-accent)] bg-[var(--surface-card-solid)] px-2.5 py-0.5 text-[10.5px] tracking-[0.14em]">
                  <span className="font-semibold text-[var(--accent-primary)]">DEST</span>
                  <span aria-hidden="true" className="h-2.5 w-px bg-[var(--border-accent)]" />
                  <span className="font-editorial-num text-[11.5px] font-medium tracking-[0.12em] text-[var(--accent-primary)]">
                    2027.05.15
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={onJumpToWishes}
                className="group relative flex w-full flex-1 flex-row items-start gap-3.5 overflow-hidden rounded-[10px] border border-[var(--border-accent)] bg-[var(--accent-sky-soft)] p-4 text-left transition-colors hover:border-[var(--accent-primary)] sm:gap-4 md:flex-col lg:flex-row"
                style={{ boxShadow: 'var(--shadow-card)' }}
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-[var(--accent-runway)]"
                />

                <div className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-[6px] border border-[var(--border-accent)] bg-[var(--surface-card-solid)] text-[var(--ink-primary)]">
                  <Calendar className="mb-0.5 h-3.5 w-3.5 text-[var(--accent-primary)]" strokeWidth={1.5} />
                  <span className="font-editorial-num text-[15px] font-medium leading-none tracking-[0.05em]">
                    05.15
                  </span>
                </div>

                <div className="flex min-w-0 flex-1 flex-col self-stretch md:w-full md:basis-auto lg:w-auto lg:basis-0">
                  <p className="font-editorial-meta text-[10px] tracking-[0.12em] text-[var(--accent-primary)]">
                    {t.timelineSpecialDateSub}
                  </p>
                  <p className="font-display-serif mt-1 text-[21px] leading-tight tracking-[0.04em] text-[var(--ink-primary)]">
                    {t.timelineSpecialDateTitle}
                  </p>
                  <p className="font-editorial-serif mt-auto inline-flex items-center gap-1.5 pt-2.5 text-[12px] font-medium tracking-[0.03em] text-[var(--accent-primary)]">
                    <span>{t.timelineSpecialCta}</span>
                    <ArrowRight
                      className="h-3.5 w-3.5 shrink-0 transition-transform group-hover:translate-x-0.5"
                      strokeWidth={1.5}
                    />
                  </p>
                </div>
              </button>
            </div>
          </RevealSection>
        </div>
      </div>
    </div>
  );
}
