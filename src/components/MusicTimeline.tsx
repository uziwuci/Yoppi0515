import { ArrowRight, Calendar } from 'lucide-react';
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

  return (
    <div id="journey" className="relative mx-auto w-full max-w-6xl scroll-mt-24 px-4 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-10 flex flex-col gap-3 sm:mb-12">
        <ChapterEyebrow index="04" label="CHRONICLE" />
        <h2 className="font-editorial-serif text-[27px] font-normal tracking-[0.08em] text-[var(--ink-primary)] sm:text-[36px]">
          {t.timelineTitle}
        </h2>
        <p className="font-handwriting max-w-xl text-[15.5px] leading-[1.95] tracking-[0.04em] text-[var(--ink-secondary)] sm:text-[16.5px]">
          {t.timelineLead}
        </p>
      </div>

      {/* Connected Rail: 3-column horizontal on desktop, clean vertical rail on mobile */}
      <div className="relative">
        {/* Desktop horizontal hairline */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-[18px] right-0 left-0 hidden h-px bg-[var(--border-hairline)] md:block"
        />
        {/* Mobile vertical hairline */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-2 bottom-2 left-[7px] w-px bg-[var(--border-hairline)] md:hidden"
        />

        <div className="grid grid-cols-1 gap-8 md:grid-cols-3 md:gap-7">
          {/* 2023 la valigia */}
          <RevealSection delayMs={0}>
            <div className="relative pl-7 md:pl-0">
              <span
                aria-hidden="true"
                className="absolute top-[14px] left-[3px] h-2.5 w-2.5 rounded-full border border-[var(--accent-primary)] md:left-0"
                style={{
                  backgroundColor: theme === 'valigia' ? '#3D6E8F' : 'var(--surface-page)',
                }}
              />
              <p className="font-editorial-num pb-4 text-[13px] font-medium tracking-[0.16em] text-[var(--ink-muted)] md:pl-5">
                2023.03.08
              </p>
              <button
                type="button"
                onClick={() => onSelectTheme('valigia')}
                className="group flex w-full items-start gap-4 rounded-[6px] border border-[var(--border-hairline)] bg-[var(--surface-card)] p-4 text-left transition-colors hover:border-[#BCB0D4]"
              >
                <div className="h-16 w-16 shrink-0 overflow-hidden rounded-[2px] border border-[#DFD6C3]">
                  <AlbumArtwork
                    albumId="valigia"
                    title={valigia.title}
                    catalogNo={valigia.catalogNo}
                    year={valigia.year}
                    artworkUrl={albumMeta.laValigia.artworkUrl}
                    size="sm"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-editorial-meta text-[10px] tracking-[0.14em] text-[var(--ink-muted)]">
                    {valigia.catalogNo} · 1st Album
                  </p>
                  <p className="font-display-serif mt-0.5 text-[21px] tracking-[0.04em] text-[var(--ink-primary)]">
                    {valigia.title}
                  </p>
                  <p className="font-handwriting mt-1.5 line-clamp-2 text-[14px] leading-[1.7] tracking-[0.03em] text-[var(--ink-secondary)]">
                    {valigia.conceptTitle[lang]}
                  </p>
                </div>
              </button>
            </div>
          </RevealSection>

          {/* 2025 Fluctus */}
          <RevealSection delayMs={75}>
            <div className="relative pl-7 md:pl-0">
              <span
                aria-hidden="true"
                className="absolute top-[14px] left-[3px] h-2.5 w-2.5 rounded-full border border-[var(--accent-primary)] md:left-0"
                style={{
                  backgroundColor: theme === 'fluctus' ? '#147FA8' : 'var(--surface-page)',
                }}
              />
              <p className="font-editorial-num pb-4 text-[13px] font-medium tracking-[0.16em] text-[var(--ink-muted)] md:pl-5">
                2025.04.30
              </p>
              <button
                type="button"
                onClick={() => onSelectTheme('fluctus')}
                className="group flex w-full items-start gap-4 rounded-[6px] border border-[var(--border-hairline)] bg-[var(--surface-card)] p-4 text-left transition-colors hover:border-[#F6D5D8]"
              >
                <div className="h-16 w-16 shrink-0 overflow-hidden rounded-[2px] border border-[#F6D5D8]">
                  <AlbumArtwork
                    albumId="fluctus"
                    title={fluctus.title}
                    catalogNo={fluctus.catalogNo}
                    year={fluctus.year}
                    artworkUrl={albumMeta.fluctus.artworkUrl}
                    size="sm"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-editorial-meta text-[10px] tracking-[0.14em] text-[var(--ink-muted)]">
                    {fluctus.catalogNo} · 2nd Album
                  </p>
                  <p className="font-display-serif mt-0.5 text-[22px] italic tracking-[0.04em] text-[var(--ink-primary)]">
                    {fluctus.title}
                  </p>
                  <p className="font-handwriting mt-1.5 line-clamp-2 text-[14px] leading-[1.7] tracking-[0.03em] text-[var(--ink-secondary)]">
                    {fluctus.conceptTitle[lang]}
                  </p>
                </div>
              </button>
            </div>
          </RevealSection>

          {/* 2027.05.15 Birthday Special */}
          <RevealSection delayMs={150}>
            <div className="relative pl-7 md:pl-0">
              <span
                aria-hidden="true"
                className="absolute top-[14px] left-[3px] h-2.5 w-2.5 rounded-full border border-[var(--accent-primary)] bg-[var(--accent-sky)] md:left-0"
              />
              <p className="font-editorial-num pb-4 text-[13px] font-medium tracking-[0.16em] text-[var(--accent-primary)] md:pl-5">
                2027.05.15
              </p>
              <button
                type="button"
                onClick={onJumpToWishes}
                className="group flex w-full items-start gap-4 rounded-[6px] border border-[var(--border-accent)] bg-gradient-to-br from-[#F4FAFC] to-white p-4 text-left transition-colors hover:border-[var(--accent-primary)]"
              >
                <div className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-[2px] border border-[#7CC8E8]/55 bg-[#E7F5FB] text-[#0C2A40]">
                  <Calendar className="mb-0.5 h-3 w-3 text-[#147FA8]" strokeWidth={1.5} />
                  <span className="font-editorial-num text-[15px] font-medium tracking-[0.04em]">
                    05.15
                  </span>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-editorial-meta text-[10px] tracking-[0.14em] text-[#147FA8]">
                    {t.timelineSpecialDateSub}
                  </p>
                  <p className="font-display-serif mt-0.5 text-[21px] tracking-[0.04em] text-[#0C2A40]">
                    {t.timelineSpecialDateTitle}
                  </p>
                  <p className="font-editorial-serif mt-1 inline-flex items-center gap-1 text-[12px] font-medium tracking-[0.03em] text-[#147FA8]">
                    <span>{t.timelineSpecialCta}</span>
                    <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" strokeWidth={1.5} />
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
