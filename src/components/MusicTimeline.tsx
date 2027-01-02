import type { CSSProperties } from 'react';
import { ArrowRight, Calendar } from 'lucide-react';
import type { AlbumMetaMap, Lang, ThemeMode } from '../types';
import { ALBUMS } from '../data/albums';
import { COPY } from '../data/i18n';
import { AlbumArtwork } from './AlbumArtwork';
import { ChapterEyebrow } from './EditorialChrome';
import { RevealSection } from './RevealSection';
import { Tilt3DCard } from './Tilt3DCard';

interface MusicTimelineProps {
  lang: Lang;
  theme: ThemeMode;
  albumMeta: AlbumMetaMap;
  onSelectTheme: (mode: ThemeMode) => void;
  onJumpToWishes: () => void;
}

interface CrystalMilestoneOrbProps {
  lit: boolean;
  tone: 'lavender' | 'mizuiro' | 'sky';
  featured?: boolean;
}

const INACTIVE_PILL_EDGE_STYLE = {
  '--btn-3d-edge': 'rgba(72, 105, 123, 0.18)',
} as CSSProperties;

const VALIGIA_ACTIVE_PILL_EDGE_STYLE = {
  '--btn-3d-edge': 'rgba(125, 107, 166, 0.34)',
} as CSSProperties;

const FLUCTUS_ACTIVE_PILL_EDGE_STYLE = {
  '--btn-3d-edge': 'rgba(20, 127, 168, 0.32)',
} as CSSProperties;

const SPECIAL_PILL_EDGE_STYLE = {
  '--btn-3d-edge': 'rgba(20, 127, 168, 0.36)',
} as CSSProperties;

function CrystalMilestoneOrb({ lit, tone, featured = false }: CrystalMilestoneOrbProps) {
  const haloClass = featured
    ? 'animate-aqua-halo bg-[#7CC8E8]/55 blur-[4px]'
    : tone === 'lavender'
      ? 'bg-[#9E8EC4]/45 blur-[3.5px]'
      : 'bg-[#2FA0CB]/42 blur-[3.5px]';

  const ringClass = featured
    ? 'ring-1 ring-[#7CC8E8]/75'
    : lit
      ? tone === 'lavender'
        ? 'ring-1 ring-[#BCB0D4]/65'
        : 'ring-1 ring-[#7CC8E8]/65'
      : '';

  const featuredCoreStyle: CSSProperties | undefined = featured
    ? {
        background:
          'radial-gradient(circle at 34% 28%, #FFFFFF 0%, #C7EEFB 30%, #37A8D3 72%, #126C91 100%)',
        boxShadow:
          'inset 0 -2px 3px rgba(12, 42, 64, 0.28), inset 0 1.5px 2px rgba(255, 255, 255, 0.96), 0 0 16px rgba(20, 127, 168, 0.42), 0 4px 10px -2px rgba(20, 127, 168, 0.28)',
      }
    : undefined;

  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute top-[10px] left-0 z-10 flex h-4 w-4 items-center justify-center"
    >
      {(lit || featured) && (
        <span
          className={`absolute -inset-1.5 rounded-full transition-opacity duration-300 ${haloClass}`}
        />
      )}
      <span
        data-lit={lit || featured ? 'true' : 'false'}
        style={featuredCoreStyle}
        className={`crystal-orb-3d relative h-4 w-4 rounded-full border border-white/85 transition-all duration-300 ${ringClass}`}
      >
        <span className="absolute top-[2.5px] left-[3px] h-[4px] w-[5px] -rotate-[24deg] rounded-full bg-white/95 blur-[0.2px]" />
        {(lit || featured) && (
          <span className="absolute right-[2.5px] bottom-[2px] h-[2px] w-[2px] rounded-full bg-white/80" />
        )}
      </span>
    </span>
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
        <ChapterEyebrow index="04" label="CHRONICLE" />
        <h2 className="font-editorial-serif text-[27px] font-normal tracking-[0.08em] text-[var(--ink-primary)] sm:text-[36px]">
          {t.timelineTitle}
        </h2>
        <p className="font-editorial-serif max-w-xl text-[13.5px] leading-[1.85] tracking-[0.04em] text-[var(--ink-secondary)]">
          {t.timelineLead}
        </p>
      </div>

      {/* Connected Rail: 3-column horizontal on desktop, clean vertical rail on mobile */}
      <div className="relative">
        {/* Desktop horizontal 3D translucent luminous rail beam */}
        <div
          aria-hidden="true"
          className="recessed-slot-3d pointer-events-none absolute top-[13px] right-0 left-0 z-0 hidden h-[10px] items-center rounded-full border border-white/80 p-[1.5px] md:flex"
        >
          <span
            className="relative h-full w-full overflow-hidden rounded-full transition-all duration-500"
            style={{
              background: isValigiaActive
                ? 'linear-gradient(90deg, rgba(142, 123, 190, 0.82) 0%, rgba(154, 178, 210, 0.72) 50%, rgba(124, 200, 232, 0.88) 100%)'
                : 'linear-gradient(90deg, rgba(188, 176, 212, 0.74) 0%, rgba(124, 200, 232, 0.84) 50%, rgba(20, 127, 168, 0.88) 100%)',
              boxShadow: isValigiaActive
                ? '0 0 10px rgba(125, 107, 166, 0.28), inset 0 1px 0 rgba(255, 255, 255, 0.85), inset 0 -1px 0 rgba(61, 110, 143, 0.2)'
                : '0 0 12px rgba(20, 127, 168, 0.28), inset 0 1px 0 rgba(255, 255, 255, 0.88), inset 0 -1px 0 rgba(20, 127, 168, 0.24)',
            }}
          >
            <span className="block h-[1px] w-full bg-gradient-to-r from-white/45 via-white/95 to-white/60" />
          </span>
        </div>

        {/* Mobile vertical 3D translucent luminous rail beam */}
        <div
          aria-hidden="true"
          className="recessed-slot-3d pointer-events-none absolute top-[14px] bottom-3 left-[3px] z-0 flex w-[10px] flex-col rounded-full border border-white/80 p-[1.5px] md:hidden"
        >
          <span
            className="relative h-full w-full overflow-hidden rounded-full transition-all duration-500"
            style={{
              background: isValigiaActive
                ? 'linear-gradient(180deg, rgba(142, 123, 190, 0.82) 0%, rgba(154, 178, 210, 0.72) 50%, rgba(124, 200, 232, 0.88) 100%)'
                : 'linear-gradient(180deg, rgba(188, 176, 212, 0.74) 0%, rgba(124, 200, 232, 0.84) 50%, rgba(20, 127, 168, 0.88) 100%)',
              boxShadow: isValigiaActive
                ? '0 0 10px rgba(125, 107, 166, 0.28), inset 1px 0 0 rgba(255, 255, 255, 0.85), inset -1px 0 0 rgba(61, 110, 143, 0.2)'
                : '0 0 12px rgba(20, 127, 168, 0.28), inset 1px 0 0 rgba(255, 255, 255, 0.88), inset -1px 0 0 rgba(20, 127, 168, 0.24)',
            }}
          >
            <span className="block h-full w-[1px] bg-gradient-to-b from-white/45 via-white/95 to-white/60" />
          </span>
        </div>

        <div className="grid grid-cols-1 gap-8 md:grid-cols-3 md:gap-7">
          {/* 2023 la valigia */}
          <RevealSection delayMs={0} className="flex flex-col">
            <div className="relative flex flex-1 flex-col pl-8 md:pl-0">
              <CrystalMilestoneOrb lit={isValigiaActive} tone="lavender" />
              <p
                className={`font-editorial-num pb-4 text-[13px] tracking-[0.16em] transition-colors md:pl-6 ${
                  isValigiaActive
                    ? 'font-semibold text-[#5A4B7C]'
                    : 'font-medium text-[var(--ink-muted)]'
                }`}
              >
                2023.03.08
              </p>
              <Tilt3DCard
                perspective="mid"
                maxTilt={6}
                touchTilt={4}
                showGlare
                glareRoundedClass="rounded-[6px]"
                className="flex-1"
                surfaceClassName={`card-3d-shell h-full rounded-[6px] border border-b-[2px] ${
                  isValigiaActive
                    ? 'border-[#BCB0D4] border-b-[#9E8EC4] bg-gradient-to-br from-[#FFFDF9] to-[#F3EFFA]'
                    : 'border-[var(--border-hairline)] border-b-[#D8CEBE] bg-[var(--surface-card)] hover:border-[#BCB0D4] hover:border-b-[#A596C6]'
                }`}
              >
                <button
                  type="button"
                  aria-pressed={isValigiaActive}
                  onClick={() => onSelectTheme('valigia')}
                  className="group preserve-3d relative flex h-full w-full flex-col justify-between gap-3.5 rounded-[6px] p-4 text-left"
                >
                  <div className="preserve-3d flex items-start gap-4">
                    <div className="h-16 w-16 shrink-0 overflow-hidden rounded-[3px] border border-[#DFD6C3] shadow-[0_10px_18px_-8px_rgba(48,38,28,0.3),0_2px_5px_rgba(48,38,28,0.12)] transition-[transform,box-shadow] duration-300 ease-[var(--ease-spring-3d)] [transform:translateZ(18px)] group-hover:shadow-[0_14px_24px_-8px_rgba(96,82,128,0.34),0_4px_8px_rgba(48,38,28,0.14)] motion-safe:group-hover:[transform:translateZ(24px)_translateY(-1px)] motion-safe:group-active:[transform:translateZ(12px)_scale(0.985)]">
                      <AlbumArtwork
                        albumId="valigia"
                        title={valigia.title}
                        catalogNo={valigia.catalogNo}
                        year={valigia.year}
                        artworkUrl={albumMeta.laValigia.artworkUrl}
                        size="sm"
                      />
                    </div>
                    <div
                      className="min-w-0 flex-1"
                      style={{ transform: 'translateZ(10px)' }}
                    >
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
                  </div>

                  <div className="flex items-center" style={{ transform: 'translateZ(14px)' }}>
                    <span
                      style={
                        isValigiaActive ? VALIGIA_ACTIVE_PILL_EDGE_STYLE : INACTIVE_PILL_EDGE_STYLE
                      }
                      className={`extruded-btn-3d inline-flex max-w-full items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-medium tracking-[0.03em] motion-safe:group-active:translate-y-[2px] ${
                        isValigiaActive
                          ? 'border-[#BCB0D4] bg-gradient-to-b from-[#FAF7FE] to-[#ECE5F6] text-[#4E3F70]'
                          : 'border-[var(--border-hairline)] bg-[var(--surface-card-solid)]/90 text-[var(--ink-secondary)] group-hover:border-[#BCB0D4] group-hover:text-[#4E3F70]'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                          isValigiaActive
                            ? 'bg-[#7D6BA6] shadow-[0_0_6px_rgba(125,107,166,0.65)]'
                            : 'bg-[#BCB0D4]'
                        }`}
                      />
                      <span className="font-editorial-serif truncate">
                        {isValigiaActive
                          ? t.dailySongActiveTheme
                          : t.dailySongApplyTheme(valigia.title)}
                      </span>
                    </span>
                  </div>
                </button>
              </Tilt3DCard>
            </div>
          </RevealSection>

          {/* 2025 Fluctus */}
          <RevealSection delayMs={75} className="flex flex-col">
            <div className="relative flex flex-1 flex-col pl-8 md:pl-0">
              <CrystalMilestoneOrb lit={isFluctusActive} tone="mizuiro" />
              <p
                className={`font-editorial-num pb-4 text-[13px] tracking-[0.16em] transition-colors md:pl-6 ${
                  isFluctusActive
                    ? 'font-semibold text-[var(--accent-primary)]'
                    : 'font-medium text-[var(--ink-muted)]'
                }`}
              >
                2025.04.30
              </p>
              <Tilt3DCard
                perspective="mid"
                maxTilt={6}
                touchTilt={4}
                showGlare
                glareRoundedClass="rounded-[6px]"
                className="flex-1"
                surfaceClassName={`card-3d-shell h-full rounded-[6px] border border-b-[2px] ${
                  isFluctusActive
                    ? 'border-[#7CC8E8]/85 border-b-[#3DA3C8] bg-gradient-to-br from-white to-[#EDF8FC]'
                    : 'border-[var(--border-hairline)] border-b-[#E7CFD3] bg-[var(--surface-card)] hover:border-[#EAB8BE] hover:border-b-[#DFABB2]'
                }`}
              >
                <button
                  type="button"
                  aria-pressed={isFluctusActive}
                  onClick={() => onSelectTheme('fluctus')}
                  className="group preserve-3d relative flex h-full w-full flex-col justify-between gap-3.5 rounded-[6px] p-4 text-left"
                >
                  <div className="preserve-3d flex items-start gap-4">
                    <div className="h-16 w-16 shrink-0 overflow-hidden rounded-[3px] border border-[#F6D5D8] shadow-[0_10px_18px_-8px_rgba(20,127,168,0.28),0_2px_5px_rgba(15,38,56,0.12)] transition-[transform,box-shadow] duration-300 ease-[var(--ease-spring-3d)] [transform:translateZ(18px)] group-hover:shadow-[0_14px_24px_-8px_rgba(20,127,168,0.34),0_4px_8px_rgba(234,184,190,0.28)] motion-safe:group-hover:[transform:translateZ(24px)_translateY(-1px)] motion-safe:group-active:[transform:translateZ(12px)_scale(0.985)]">
                      <AlbumArtwork
                        albumId="fluctus"
                        title={fluctus.title}
                        catalogNo={fluctus.catalogNo}
                        year={fluctus.year}
                        artworkUrl={albumMeta.fluctus.artworkUrl}
                        size="sm"
                      />
                    </div>
                    <div
                      className="min-w-0 flex-1"
                      style={{ transform: 'translateZ(10px)' }}
                    >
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
                  </div>

                  <div className="flex items-center" style={{ transform: 'translateZ(14px)' }}>
                    <span
                      style={
                        isFluctusActive ? FLUCTUS_ACTIVE_PILL_EDGE_STYLE : INACTIVE_PILL_EDGE_STYLE
                      }
                      className={`extruded-btn-3d inline-flex max-w-full items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-medium tracking-[0.03em] motion-safe:group-active:translate-y-[2px] ${
                        isFluctusActive
                          ? 'border-[#7CC8E8]/80 bg-gradient-to-b from-[#F4FBFE] to-[#DCF0F8] text-[#0E5E7E]'
                          : 'border-[var(--border-hairline)] bg-[var(--surface-card-solid)]/90 text-[var(--ink-secondary)] group-hover:border-[#EAB8BE] group-hover:text-[#0F2638]'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                          isFluctusActive
                            ? 'bg-[#147FA8] shadow-[0_0_6px_rgba(20,127,168,0.65)]'
                            : 'bg-[#EAB8BE]'
                        }`}
                      />
                      <span className="font-editorial-serif truncate">
                        {isFluctusActive
                          ? t.dailySongActiveTheme
                          : t.dailySongApplyTheme(fluctus.title)}
                      </span>
                    </span>
                  </div>
                </button>
              </Tilt3DCard>
            </div>
          </RevealSection>

          {/* 2027.05.15 Birthday Special */}
          <RevealSection delayMs={150} className="flex flex-col">
            <div className="relative flex flex-1 flex-col pl-8 md:pl-0">
              <CrystalMilestoneOrb lit tone="sky" featured />
              <p className="font-editorial-num pb-4 text-[13px] font-semibold tracking-[0.16em] text-[var(--accent-primary)] md:pl-6">
                2027.05.15
              </p>
              <Tilt3DCard
                perspective="mid"
                maxTilt={6}
                touchTilt={4}
                showGlare
                glareRoundedClass="rounded-[6px]"
                className="flex-1"
                surfaceClassName="card-3d-shell h-full rounded-[6px] border border-b-[2px] border-[#7CC8E8]/70 border-b-[#3798BE] bg-gradient-to-br from-[#F4FAFC] via-[#FCFEFF] to-[#E9F5FB] hover:border-[#147FA8] hover:border-b-[#116C90]"
              >
                <button
                  type="button"
                  onClick={onJumpToWishes}
                  className="group preserve-3d relative flex h-full w-full flex-col justify-between gap-3.5 rounded-[6px] p-4 text-left"
                >
                  <div className="preserve-3d flex items-start gap-4">
                    <div className="relative flex h-16 w-16 shrink-0 flex-col items-center justify-center overflow-hidden rounded-[3px] border border-[#7CC8E8]/70 bg-gradient-to-br from-white via-[#EAF6FC] to-[#D4ECF8] text-[#0C2A40] shadow-[0_10px_20px_-8px_rgba(20,127,168,0.34),0_2px_5px_rgba(20,127,168,0.14),inset_0_1px_0_rgba(255,255,255,0.95)] transition-[transform,box-shadow] duration-300 ease-[var(--ease-spring-3d)] [transform:translateZ(18px)] group-hover:shadow-[0_15px_26px_-8px_rgba(20,127,168,0.42),0_4px_10px_rgba(20,127,168,0.18),inset_0_1px_0_rgba(255,255,255,0.98)] motion-safe:group-hover:[transform:translateZ(24px)_translateY(-1px)] motion-safe:group-active:[transform:translateZ(12px)_scale(0.985)]">
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-0 top-0 h-[5px] border-b border-[#7CC8E8]/45 bg-[#7CC8E8]/28"
                      />
                      <Calendar className="mt-1 mb-0.5 h-3 w-3 text-[#147FA8]" strokeWidth={1.5} />
                      <span className="font-editorial-num text-[15px] font-medium tracking-[0.04em]">
                        05.15
                      </span>
                    </div>
                    <div
                      className="min-w-0 flex-1"
                      style={{ transform: 'translateZ(10px)' }}
                    >
                      <p className="font-editorial-meta text-[10px] tracking-[0.14em] text-[#147FA8]">
                        {t.timelineSpecialDateSub}
                      </p>
                      <p className="font-display-serif mt-0.5 text-[21px] tracking-[0.04em] text-[#0C2A40]">
                        {t.timelineSpecialDateTitle}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center" style={{ transform: 'translateZ(14px)' }}>
                    <span
                      style={SPECIAL_PILL_EDGE_STYLE}
                      className="extruded-btn-3d inline-flex max-w-full items-center gap-1.5 rounded-full border border-[#7CC8E8]/85 bg-gradient-to-b from-[#F2FAFE] to-[#D4EDF8] px-3.5 py-1 text-[11.5px] font-medium tracking-[0.03em] text-[#0E5E7E] group-hover:from-white group-hover:to-[#C8E7F5] motion-safe:group-active:translate-y-[2px]"
                    >
                      <span className="font-editorial-serif truncate">{t.timelineSpecialCta}</span>
                      <ArrowRight
                        className="h-3 w-3 shrink-0 transition-transform group-hover:translate-x-0.5"
                        strokeWidth={1.6}
                      />
                    </span>
                  </div>
                </button>
              </Tilt3DCard>
            </div>
          </RevealSection>
        </div>
      </div>
    </div>
  );
}
