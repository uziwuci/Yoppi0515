import { useState } from 'react';
import { ChevronDown, ChevronUp, Disc3, ExternalLink } from 'lucide-react';
import { ALBUMS, type AlbumData } from '../data/albums';
import { COPY } from '../data/i18n';
import type { AlbumMetaEntry, AlbumMetaMap, Lang, ThemeMode } from '../types';
import { AlbumArtwork } from './AlbumArtwork';
import { ChapterEyebrow } from './EditorialChrome';
import { RevealSection } from './RevealSection';

interface DiscographyShowcaseProps {
  lang: Lang;
  theme: ThemeMode;
  albumMeta: AlbumMetaMap;
  onSelectTheme: (mode: ThemeMode) => void;
}

function VinylCenterLabel({ album }: { album: AlbumData }) {
  const isFluctus = album.id === 'fluctus';
  const gradId = isFluctus ? 'fluctusLabelGrad' : 'valigiaLabelGrad';

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 120 120"
      className="h-[40%] w-[40%] select-none"
      fill="none"
    >
      <defs>
        {isFluctus ? (
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#BCE9F7" />
            <stop offset="56%" stopColor="#EFF9FD" />
            <stop offset="100%" stopColor="#FBEBED" />
          </linearGradient>
        ) : (
          <linearGradient id={gradId} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#EAE3F4" />
            <stop offset="44%" stopColor="#FAF5EB" />
            <stop offset="100%" stopColor="#F3ECE0" />
          </linearGradient>
        )}
      </defs>

      <circle cx="60" cy="60" r="59" fill={`url(#${gradId})`} />
      <circle
        cx="60"
        cy="60"
        r="56.5"
        stroke={isFluctus ? '#F6D5D8' : '#D6CCE8'}
        strokeWidth="2.5"
      />
      <circle
        cx="60"
        cy="60"
        r="51.5"
        stroke={isFluctus ? 'rgba(20, 127, 168, 0.36)' : 'rgba(61, 110, 143, 0.35)'}
        strokeWidth="0.7"
      />

      <text
        x="60"
        y="25"
        textAnchor="middle"
        fill={isFluctus ? '#147FA8' : '#3D6E8F'}
        fontSize="5.2"
        fontWeight="600"
        letterSpacing="1.6"
        fontFamily='"DM Sans", sans-serif'
      >
        IMPERIAL RECORDS
      </text>

      <text
        x="60"
        y="46"
        textAnchor="middle"
        fill={isFluctus ? '#0F2638' : '#24292E'}
        fontSize={isFluctus ? '14.2' : '12.4'}
        fontStyle={isFluctus ? 'italic' : 'normal'}
        letterSpacing="0.8"
        fontFamily='"Cormorant Garamond", Georgia, serif'
      >
        {album.title}
      </text>

      <line
        x1="20"
        y1="60"
        x2="47"
        y2="60"
        stroke={isFluctus ? 'rgba(20, 127, 168, 0.25)' : 'rgba(61, 110, 143, 0.26)'}
        strokeWidth="0.6"
      />
      <line
        x1="73"
        y1="60"
        x2="100"
        y2="60"
        stroke={isFluctus ? 'rgba(20, 127, 168, 0.25)' : 'rgba(61, 110, 143, 0.26)'}
        strokeWidth="0.6"
      />

      <text
        x="60"
        y="83"
        textAnchor="middle"
        fill={isFluctus ? '#147FA8' : '#3D6E8F'}
        fontSize="5.6"
        fontWeight="500"
        letterSpacing="1.4"
        fontFamily='"DM Sans", sans-serif'
      >
        SIDE A · 05.15
      </text>

      <text
        x="60"
        y="95"
        textAnchor="middle"
        fill={isFluctus ? '#48697B' : '#5E6268'}
        fontSize="5.6"
        letterSpacing="1.1"
        fontFamily='"DM Sans", sans-serif'
      >
        {album.catalogNo}
      </text>

      <circle
        cx="60"
        cy="60"
        r="6.2"
        stroke="rgba(15, 38, 56, 0.22)"
        strokeWidth="0.8"
      />
    </svg>
  );
}

function AlbumCard({
  album,
  lang,
  isActiveTheme,
  meta,
  onSelectTheme,
}: {
  album: AlbumData;
  lang: Lang;
  isActiveTheme: boolean;
  meta: AlbumMetaEntry;
  onSelectTheme: (mode: ThemeMode) => void;
}) {
  const [discOut, setDiscOut] = useState(false);
  const [tracksOpen, setTracksOpen] = useState(false);
  const [hoverSuppressed, setHoverSuppressed] = useState(false);
  const t = COPY[lang];
  const isFluctus = album.id === 'fluctus';

  const handleCoverClick = () => {
    setDiscOut((prev) => {
      const next = !prev;
      setHoverSuppressed(!next);
      return next;
    });
    onSelectTheme(album.id);
  };

  return (
    <article
      className="card-3d-slab-lg relative flex h-full flex-col justify-between overflow-hidden rounded-[10px] p-6 sm:p-8 lg:p-9"
      style={{
        borderColor: isActiveTheme ? album.accentHex : undefined,
      }}
    >
      {/* Subtle diagonal glass sheen across card face */}
      <span
        aria-hidden="true"
        className="card-3d-sheen pointer-events-none absolute inset-0"
      />

      {/* Top accent frame ribbon */}
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-[3px] transition-opacity duration-300"
        style={{
          backgroundColor: album.frameHex,
          opacity: isActiveTheme ? 1 : 0.78,
        }}
      />

      <div className="relative z-10">
        {/* Edition & catalog metadata */}
        <div className="font-editorial-meta mb-6 flex items-center justify-between gap-2 text-[10.5px] tracking-[0.18em] text-[var(--ink-muted)] uppercase">
          <span>{album.editionLabel[lang]}</span>
          <span className="tracking-[0.14em]">{album.catalogNo}</span>
        </div>

        {/* 3D Physical Hardcover CD/LP Case + Preserved Sliding Vinyl Extraction Stage */}
        <button
          id={`album-cover-${album.id}`}
          type="button"
          onClick={handleCoverClick}
          onPointerLeave={() => setHoverSuppressed(false)}
          data-disc-out={discOut ? 'true' : 'false'}
          data-hover-suppressed={hoverSuppressed ? 'true' : 'false'}
          aria-expanded={discOut}
          aria-label={`${album.title} — ${t.albumThemeHint}`}
          className="album-stage relative mx-auto mb-4 flex w-full max-w-[348px] cursor-pointer items-center justify-start py-1.5 pl-3.5 text-left transition-transform duration-200 active:scale-[0.985] focus-visible:outline-offset-4 sm:mx-0"
        >
          <div className="relative aspect-square w-[74%] sm:w-[72%]">
            {/* Sliding Vinyl Disc on z-0 layer cleanly behind the 3D jacket (zero Z-clipping) */}
            <div
              aria-hidden="true"
              className={`album-vinyl absolute top-1/2 left-[18%] z-0 aspect-square w-[94%] overflow-hidden rounded-full ${
                isFluctus ? 'vinyl-disc' : 'vinyl-disc-valigia'
              }`}
            >
              {/* Spinning grooves + printed center label */}
              <div className="album-vinyl-spin flex h-full w-full items-center justify-center rounded-full">
                <VinylCenterLabel album={album} />
              </div>

              {/* Anchored non-rotating diagonal light reflection */}
              <div className="vinyl-specular-sheen pointer-events-none absolute inset-0 rounded-full" />

              {/* Physical spindle hole */}
              <span className="absolute top-1/2 left-1/2 h-[9px] w-[9px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-black/15 bg-[var(--surface-page)]" />
            </div>

            {/* Scoped 3D Perspective Container strictly for the Hardcover Case + Left Spine */}
            <div className="album-stage-3d relative z-10 h-full w-full">
              <div className="album-case-3d relative h-full w-full">
              {/* True 3D Left Spine Thickness Face */}
              <span
                aria-hidden="true"
                className="album-spine-3d flex items-center justify-center overflow-hidden rounded-l-[2px] border-y border-l"
                style={{
                  background: isFluctus
                    ? 'linear-gradient(180deg, #E8F6FC 0%, #F5D5D9 52%, #C9E7F4 100%)'
                    : 'linear-gradient(180deg, #E5DDF0 0%, #DDD2C0 54%, #CFC3DF 100%)',
                  borderColor: isFluctus ? '#DFBAC0' : '#B7A9C8',
                }}
              >
                <span
                  className="vertical-marginalia font-editorial-meta text-[7px] font-medium tracking-[0.22em] opacity-75"
                  style={{ color: isFluctus ? '#145C7A' : '#3E4650' }}
                >
                  {album.catalogNo}
                </span>
              </span>

              {/* Front Cover Artwork + Cellophane Glare + Cardboard Thickness */}
              <div
                className="sleeve-jacket-craft relative h-full w-full overflow-hidden rounded-[3px] border bg-white"
                style={{
                  borderColor: isFluctus ? '#F1C6CC' : '#CFC3D9',
                }}
              >
                <AlbumArtwork
                  albumId={album.id}
                  title={album.title}
                  catalogNo={album.catalogNo}
                  year={album.year}
                  artworkUrl={meta.artworkUrl}
                  size="lg"
                  imgClassName="album-cover-img transition-transform duration-700"
                />
                {/* Spine fold shadow & ridge */}
                <span
                  aria-hidden="true"
                  className="sleeve-spine-crease pointer-events-none absolute inset-0"
                />
                {/* Diagonal acrylic/cellophane specular sheen */}
                <span
                  aria-hidden="true"
                  className="sleeve-poly-sheen pointer-events-none absolute inset-0"
                />
              </div>
              </div>
            </div>
          </div>
        </button>

        <p className="mb-6 text-center text-[11px] tracking-[0.06em] text-[var(--ink-muted)] sm:text-left">
          {t.albumThemeHint}
        </p>

        {/* Title & Concept */}
        <div className="flex items-baseline justify-between gap-3">
          <h3
            className={`font-display-serif font-normal tracking-[0.04em] text-[var(--ink-primary)] ${
              isFluctus
                ? 'text-[34px] italic sm:text-[40px]'
                : 'text-[32px] sm:text-[38px]'
            }`}
          >
            {album.title}
          </h3>
          <span className="font-editorial-num shrink-0 text-[13px] tracking-[0.14em] text-[var(--ink-muted)]">
            {album.releaseDate}
          </span>
        </div>

        <p className="mt-1.5 text-[12px] font-medium tracking-[0.08em] text-[var(--ink-secondary)] sm:text-[13px]">
          {album.conceptTitle[lang]}
        </p>

        <p className="mt-3 text-[13px] leading-[1.85] tracking-[0.03em] text-[var(--ink-secondary)]">
          {album.conceptBody[lang]}
        </p>

        {/* Expandable Tracklist Panel */}
        <div className="mt-5 border-t border-[var(--border-hairline)] pt-4">
          <button
            type="button"
            onClick={() => setTracksOpen((prev) => !prev)}
            aria-expanded={tracksOpen}
            className="inline-flex min-h-[40px] w-full cursor-pointer items-center justify-between text-[12px] font-medium tracking-[0.08em] text-[var(--ink-primary)] transition-colors hover:text-[var(--accent-primary)]"
          >
            <span className="inline-flex items-center gap-2">
              <Disc3 className="h-4 w-4 opacity-75" strokeWidth={1.5} />
              <span>{tracksOpen ? t.albumTracksToggleClose : t.albumTracksToggleOpen}</span>
            </span>
            {tracksOpen ? (
              <ChevronUp className="h-4 w-4 opacity-70" strokeWidth={1.5} />
            ) : (
              <ChevronDown className="h-4 w-4 opacity-70" strokeWidth={1.5} />
            )}
          </button>

          {tracksOpen && (
            <div className="animate-fade-up mt-3">
              <div className="flex flex-wrap gap-2">
                {album.tracks.map((track) => (
                  <span
                    key={track.no}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[12px] tracking-[0.03em] ${
                      track.highlight
                        ? 'border-[var(--border-accent)] bg-[var(--accent-sky-soft)] text-[var(--ink-primary)] shadow-[inset_0_1px_0_rgba(255,255,255,0.85),0_2px_0_var(--slab-edge-bottom)]'
                        : 'border-[var(--border-hairline)] bg-[var(--surface-card-solid)] text-[var(--ink-secondary)] shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_2px_0_var(--slab-edge-right)]'
                    }`}
                  >
                    <span className="font-editorial-num text-[10px] opacity-65">
                      {track.no}
                    </span>
                    <span>{track.title}</span>
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Catalog Metadata & Official Apple Music Link */}
      <div className="relative z-10 mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-hairline)]/70 pt-3.5">
        <span className="font-editorial-meta text-[10.5px] tracking-[0.12em] text-[var(--ink-muted)]">
          {album.label} · {album.catalogNo}
        </span>

        {meta.appleMusicUrl && (
          <a
            href={meta.appleMusicUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[28px] items-center gap-1.5 text-[11px] font-medium tracking-[0.05em] text-[var(--ink-secondary)] underline decoration-[var(--border-hairline)] underline-offset-4 transition-colors hover:text-[var(--accent-primary)] hover:decoration-[var(--accent-primary)]"
          >
            <span>{t.albumListenAppleMusic}</span>
            <ExternalLink className="h-3 w-3 shrink-0 opacity-80" strokeWidth={1.5} />
          </a>
        )}
      </div>
    </article>
  );
}

export function DiscographyShowcase({
  lang,
  theme,
  albumMeta,
  onSelectTheme,
}: DiscographyShowcaseProps) {
  const t = COPY[lang];

  return (
    <section
      id="discography"
      className="relative mx-auto w-full max-w-6xl scroll-mt-20 px-4 py-20 sm:px-6 sm:py-28 lg:px-8"
    >
      {/* Subtle desktop vertical-rl editorial anchor */}
      <span
        aria-hidden="true"
        className="vertical-marginalia font-editorial-serif pointer-events-none absolute top-28 -right-8 hidden text-[10px] tracking-[0.42em] text-[var(--ink-muted)] opacity-60 xl:block"
      >
        第一・第二作品集
      </span>

      {/* Minimal Editorial Section Header with Chapter Index */}
      <div className="mb-10 flex flex-col gap-3 sm:mb-14">
        <ChapterEyebrow index="02" label={t.discographyEyebrow} />
        <h2 className="font-editorial-serif text-[28px] font-normal tracking-[0.08em] text-[var(--ink-primary)] sm:text-[38px]">
          {t.discographyTitle}
        </h2>
      </div>

      {/* Side-by-side on desktop, stacked on mobile with subtle stagger */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-10">
        {ALBUMS.map((album, idx) => (
          <RevealSection key={album.id} delayMs={idx * 75} className="h-full">
            <AlbumCard
              album={album}
              lang={lang}
              isActiveTheme={theme === album.id}
              meta={album.id === 'valigia' ? albumMeta.laValigia : albumMeta.fluctus}
              onSelectTheme={onSelectTheme}
            />
          </RevealSection>
        ))}
      </div>
    </section>
  );
}
