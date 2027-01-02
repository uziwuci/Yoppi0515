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
        <p className="font-editorial-serif max-w-xl text-[13.5px] leading-[1.85] tracking-[0.04em] text-[var(--ink-secondary)]">
          {t.timelineLead}
        </p>
      </div>

      {/* 3D Recessed Channel Rail: 3-column horizontal on desktop, embossed vertical rail on mobile */}
      <div className="relative">
        {/* Desktop horizontal 3D recessed channel rail */}
        <div
          aria-hidden="true"
          className="recess-3d-well pointer-events-none absolute top-[15px] right-0 left-0 hidden h-[6px] rounded-full md:block"
        />
        {/* Mobile vertical 3D recessed channel rail */}
        <div
          aria-hidden="true"
          className="recess-3d-well pointer-events-none absolute top-2 bottom-2 left-[5px] w-[6px] rounded-full md:hidden"
        />

        <div className="grid grid-cols-1 gap-8 md:grid-cols-3 md:gap-7">
          {/* 2023 la valigia */}
          <RevealSection delayMs={0}>
            <div className="relative pl-8 md:pl-0">
              {/* 3D Glass Bead Year Node */}
              <span
                aria-hidden="true"
                className={`absolute top-[10px] left-0 h-4 w-4 rounded-full border md:left-0 ${
                  theme === 'valigia' ? 'orb-3d-node' : 'orb-3d-node-idle'
                }`}
                style={{
                  borderColor: theme === 'valigia' ? '#477899' : 'var(--border-accent)',
                }}
              />
              <p className="font-editorial-num pb-4 text-[13px] font-medium tracking-[0.16em] text-[var(--ink-muted)] md:pl-6">
                2023.03.08
              </p>
              <button
                type="button"
                onClick={() => onSelectTheme('valigia')}
                className="card-3d-slab card-3d-lift group flex w-full cursor-pointer items-start gap-4 overflow-hidden rounded-[8px] p-4 text-left"
              >
                <span
                  aria-hidden="true"
                  className="card-3d-sheen pointer-events-none absolute inset-0"
                />
                <div
                  className="relative z-10 h-16 w-16 shrink-0 overflow-hidden rounded-[4px] border border-[#D4C7E0]"
                  style={{
                    boxShadow: '2px 2px 0 #DFD6EC, 0 6px 12px -6px rgba(96, 82, 122, 0.28)',
                  }}
                >
                  <AlbumArtwork
                    albumId="valigia"
                    title={valigia.title}
                    catalogNo={valigia.catalogNo}
                    year={valigia.year}
                    artworkUrl={albumMeta.laValigia.artworkUrl}
                    size="sm"
                  />
                </div>
                <div className="relative z-10 min-w-0 flex-1">
                  <p className="font-editorial-meta text-[10px] tracking-[0.14em] text-[var(--ink-muted)]">
                    {valigia.catalogNo} · 1st Album
                  </p>
                  <p className="font-display-serif mt-0.5 text-[21px] tracking-[0.04em] text-[var(--ink-primary)]">
                    {valigia.title}
                  </p>
                  <p className="font-editorial-serif mt-1 line-clamp-2 text-[12px] leading-relaxed text-[var(--ink-secondary)]">
                    {valigia.conceptTitle[lang]}
                  </p>
                </div>
              </button>
            </div>
          </RevealSection>

          {/* 2025 Fluctus */}
          <RevealSection delayMs={75}>
            <div className="relative pl-8 md:pl-0">
              {/* 3D Glass Bead Year Node */}
              <span
                aria-hidden="true"
                className={`absolute top-[10px] left-0 h-4 w-4 rounded-full border md:left-0 ${
                  theme === 'fluctus' ? 'orb-3d-node' : 'orb-3d-node-idle'
                }`}
                style={{
                  borderColor: theme === 'fluctus' ? '#147FA8' : 'var(--border-accent)',
                }}
              />
              <p className="font-editorial-num pb-4 text-[13px] font-medium tracking-[0.16em] text-[var(--ink-muted)] md:pl-6">
                2025.04.30
              </p>
              <button
                type="button"
                onClick={() => onSelectTheme('fluctus')}
                className="card-3d-slab card-3d-lift group flex w-full cursor-pointer items-start gap-4 overflow-hidden rounded-[8px] p-4 text-left"
              >
                <span
                  aria-hidden="true"
                  className="card-3d-sheen pointer-events-none absolute inset-0"
                />
                <div
                  className="relative z-10 h-16 w-16 shrink-0 overflow-hidden rounded-[4px] border border-[#F2C6CD]"
                  style={{
                    boxShadow: '2px 2px 0 #C6E6F4, 0 6px 12px -6px rgba(20, 127, 168, 0.28)',
                  }}
                >
                  <AlbumArtwork
                    albumId="fluctus"
                    title={fluctus.title}
                    catalogNo={fluctus.catalogNo}
                    year={fluctus.year}
                    artworkUrl={albumMeta.fluctus.artworkUrl}
                    size="sm"
                  />
                </div>
                <div className="relative z-10 min-w-0 flex-1">
                  <p className="font-editorial-meta text-[10px] tracking-[0.14em] text-[var(--ink-muted)]">
                    {fluctus.catalogNo} · 2nd Album
                  </p>
                  <p className="font-display-serif mt-0.5 text-[22px] italic tracking-[0.04em] text-[var(--ink-primary)]">
                    {fluctus.title}
                  </p>
                  <p className="font-editorial-serif mt-1 line-clamp-2 text-[12px] leading-relaxed text-[var(--ink-secondary)]">
                    {fluctus.conceptTitle[lang]}
                  </p>
                </div>
              </button>
            </div>
          </RevealSection>

          {/* 2027.05.15 Birthday Special */}
          <RevealSection delayMs={150}>
            <div className="relative pl-8 md:pl-0">
              {/* Highlighted 3D Glass Bead Destination Node */}
              <span
                aria-hidden="true"
                className="orb-3d-node absolute top-[10px] left-0 h-4 w-4 rounded-full border border-[var(--accent-primary)] md:left-0"
              />
              <p className="font-editorial-num pb-4 text-[13px] font-medium tracking-[0.16em] text-[var(--accent-primary)] md:pl-6">
                2027.05.15
              </p>
              <button
                type="button"
                onClick={onJumpToWishes}
                className="card-3d-lift group relative flex w-full cursor-pointer items-start gap-4 overflow-hidden rounded-[8px] border border-[#7CC8E8]/60 p-4 text-left"
                style={{
                  background: 'linear-gradient(155deg, #F0FAFE 0%, #FFFFFF 55%, #E7F5FB 100%)',
                  boxShadow:
                    'inset 0 1px 0 rgba(255,255,255,0.98), 1.5px 1px 0 #C9E9F7, 0 4px 0 #95D2EC, 0 16px 28px -16px rgba(20, 127, 168, 0.24)',
                  transition: 'transform 220ms var(--ease-editorial)',
                }}
              >
                <span
                  aria-hidden="true"
                  className="card-3d-sheen pointer-events-none absolute inset-0"
                />
                <div
                  className="relative z-10 flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-[5px] border border-[#7CC8E8]/70 bg-gradient-to-b from-[#FFFFFF] to-[#DFF3FB] text-[#0C2A40]"
                  style={{
                    boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.95), 0 3px 0 #9BD4EC, 0 8px 14px -8px rgba(20, 127, 168, 0.34)',
                  }}
                >
                  <Calendar className="mb-0.5 h-3 w-3 text-[#147FA8]" strokeWidth={1.5} />
                  <span className="font-editorial-num text-[15px] font-medium tracking-[0.04em]">
                    05.15
                  </span>
                </div>
                <div className="relative z-10 min-w-0 flex-1">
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
