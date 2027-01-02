import { useState } from 'react';
import { Check, ChevronDown, ChevronUp, ExternalLink, ListMusic } from 'lucide-react';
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
  const [tracksOpen, setTracksOpen] = useState(false);
  const t = COPY[lang];

  const isFluctus = album.id === 'fluctus';
  const channelCode = isFluctus ? 'CH 02' : 'CH 01';
  const cabinLabel = isFluctus ? 'CLEAR SKY' : 'TWILIGHT';
  const lastRowStartSm =
    album.tracks.length % 2 === 0 ? album.tracks.length - 2 : album.tracks.length - 1;

  return (
    <article
      className="flex h-full flex-col overflow-hidden rounded-[12px] border bg-[var(--surface-card-solid)] transition-colors duration-300"
      style={{
        borderColor: isActiveTheme ? 'var(--border-accent)' : 'var(--border-hairline)',
        boxShadow: 'var(--shadow-card)',
      }}
    >
      {/* Top airline strip — reserves exact 3px band on both cards so heights stay aligned */}
      <div aria-hidden="true" className="h-[3px] w-full shrink-0">
        {isActiveTheme ? (
          <div className="bp-airmail-stripe h-full w-full" />
        ) : (
          <div className="h-px w-full bg-[var(--border-hairline)]" />
        )}
      </div>

      {/* Main feature body */}
      <div className="flex flex-1 flex-col p-5 sm:p-7 lg:p-8">
        {/* Header metadata row */}
        <div className="font-editorial-meta mb-6 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-3.5 text-[10.5px] tracking-[0.16em] uppercase">
          <div className="flex min-w-0 items-center gap-2">
            <span className="font-semibold text-[var(--accent-primary)]">{channelCode}</span>
            <span aria-hidden="true" className="text-[var(--ink-muted)] opacity-45">
              /
            </span>
            <span className="truncate text-[var(--ink-muted)]">{album.editionLabel[lang]}</span>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <span className="rounded-[4px] border border-[var(--border-hairline)] bg-[var(--surface-chip)] px-2 py-0.5 text-[9.5px] font-medium tracking-[0.16em] text-[var(--ink-secondary)]">
              {cabinLabel}
            </span>
            {isActiveTheme && (
              <span className="inline-flex items-center gap-1 rounded-[4px] border border-[var(--border-accent)] bg-[var(--accent-sky-soft)] px-2 py-0.5 text-[9.5px] font-semibold tracking-[0.14em] text-[var(--accent-primary)]">
                <Check className="h-2.5 w-2.5 shrink-0" strokeWidth={2.4} />
                <span>ACTIVE</span>
              </span>
            )}
          </div>
        </div>

        {/* Editorial spread: stacked on mobile & 2-col desktop, side-by-side on sm/md single-col */}
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:gap-7 lg:flex-col lg:items-stretch lg:gap-6">
          {/* Square album sleeve mat */}
          <div className="flex flex-col items-center sm:w-[220px] sm:shrink-0 sm:items-start lg:w-full lg:items-center lg:rounded-[8px] lg:bg-[var(--surface-soft)] lg:px-6 lg:py-7">
            <button
              id={`album-cover-${album.id}`}
              type="button"
              onClick={() => onSelectTheme(album.id)}
              aria-pressed={isActiveTheme}
              aria-label={`${album.title} — ${t.albumThemeHint}`}
              className={`group relative mx-auto aspect-square w-full max-w-[260px] cursor-pointer overflow-hidden rounded-[4px] border border-[var(--border-hairline)] text-left transition-transform duration-200 active:scale-[0.985] focus-visible:outline-offset-4 sm:mx-0 lg:mx-auto ${
                isActiveTheme
                  ? 'ring-1 ring-[var(--accent-primary)]/40 ring-offset-2 ring-offset-[var(--surface-card-solid)] lg:ring-offset-[var(--surface-soft)]'
                  : ''
              }`}
            >
              <AlbumArtwork
                albumId={album.id}
                title={album.title}
                catalogNo={album.catalogNo}
                year={album.year}
                artworkUrl={meta.artworkUrl}
                size="lg"
                imgClassName="transition-transform duration-500 ease-out group-hover:scale-[1.02]"
              />
            </button>

            <p className="mt-3 text-center text-[11.5px] leading-snug tracking-[0.04em] text-[var(--ink-secondary)] sm:text-left lg:text-center">
              {t.albumThemeHint}
            </p>
          </div>

          {/* Album title & editorial liner */}
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
              <h3
                className={`font-display-serif font-normal leading-[1.08] tracking-[0.03em] text-[var(--ink-primary)] ${
                  isFluctus ? 'text-[34px] italic sm:text-[38px]' : 'text-[31px] sm:text-[35px]'
                }`}
              >
                {album.title}
              </h3>
              <span className="font-editorial-num shrink-0 text-[13px] tracking-[0.14em] text-[var(--ink-muted)]">
                {album.releaseDate}
              </span>
            </div>

            <p className="mt-2.5 text-[13px] font-medium tracking-[0.06em] text-[var(--ink-primary)] sm:text-[13.5px]">
              {album.conceptTitle[lang]}
            </p>

            <p className="mt-2.5 text-[13px] leading-[1.85] tracking-[0.025em] text-[var(--ink-secondary)]">
              {album.conceptBody[lang]}
            </p>
          </div>
        </div>

        {/* Expandable In-Flight Tracklist Guide */}
        <div className="mt-auto pt-6">
          <div className="border-t border-[var(--border-hairline)]">
            <button
              type="button"
              onClick={() => setTracksOpen((prev) => !prev)}
              aria-expanded={tracksOpen}
              aria-controls={`album-tracks-${album.id}`}
              className="flex min-h-[44px] w-full cursor-pointer items-center justify-between gap-3 py-2 text-left text-[12px] font-medium tracking-[0.06em] text-[var(--ink-primary)] transition-colors hover:text-[var(--accent-primary)]"
            >
              <span className="inline-flex min-w-0 items-center gap-2">
                <ListMusic
                  className="h-4 w-4 shrink-0 text-[var(--accent-primary)] opacity-85"
                  strokeWidth={1.6}
                />
                <span className="truncate">
                  {tracksOpen ? t.albumTracksToggleClose : t.albumTracksToggleOpen}
                </span>
                <span className="font-editorial-meta shrink-0 text-[10px] tracking-[0.14em] text-[var(--ink-muted)]">
                  · {String(album.tracks.length).padStart(2, '0')}
                </span>
              </span>
              {tracksOpen ? (
                <ChevronUp className="h-4 w-4 shrink-0 text-[var(--ink-muted)]" strokeWidth={1.6} />
              ) : (
                <ChevronDown className="h-4 w-4 shrink-0 text-[var(--ink-muted)]" strokeWidth={1.6} />
              )}
            </button>

            {tracksOpen && (
              <div
                id={`album-tracks-${album.id}`}
                className="animate-fade-up border-t border-[var(--border-hairline)] pt-1"
              >
                <ol className="grid grid-cols-1 sm:grid-cols-2 sm:gap-x-6">
                  {album.tracks.map((track, idx) => {
                    const isLastMobile = idx === album.tracks.length - 1;
                    const isLastRowSm = idx >= lastRowStartSm;

                    return (
                      <li
                        key={track.no}
                        className={`flex items-center gap-2.5 border-[var(--border-hairline)] py-2.5 text-[12.5px] leading-snug tracking-[0.02em] ${
                          isLastMobile ? 'border-b-0' : 'border-b'
                        } ${isLastRowSm ? 'sm:border-b-0' : 'sm:border-b'}`}
                      >
                        <span className="font-editorial-num w-5 shrink-0 text-[11.5px] tracking-[0.08em] text-[var(--ink-muted)]">
                          {track.no}
                        </span>
                        <span
                          className={`min-w-0 flex-1 ${
                            track.highlight
                              ? 'font-medium text-[var(--ink-primary)]'
                              : 'text-[var(--ink-secondary)]'
                          }`}
                        >
                          {track.title}
                        </span>
                        {track.highlight && (
                          <span
                            aria-hidden="true"
                            className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent-primary)]"
                          />
                        )}
                      </li>
                    );
                  })}
                </ol>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Card footer */}
      <div className="flex flex-wrap items-center justify-between gap-x-2.5 gap-y-1.5 border-t border-[var(--border-hairline)] bg-[var(--surface-chip)] px-4 py-3.5 sm:gap-x-4 sm:gap-y-2 sm:px-7 lg:px-8">
        <span className="font-editorial-meta whitespace-nowrap text-[10px] tracking-[0.08em] text-[var(--ink-muted)] sm:text-[10.5px] sm:tracking-[0.12em]">
          {album.label} · {album.catalogNo}
        </span>

        {meta.appleMusicUrl && (
          <a
            href={meta.appleMusicUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[28px] shrink-0 items-center gap-1.5 whitespace-nowrap text-[11px] font-medium tracking-[0.04em] text-[var(--ink-secondary)] underline decoration-[var(--border-accent)] underline-offset-4 transition-colors hover:text-[var(--accent-primary)] hover:decoration-[var(--accent-primary)] sm:text-[11.5px]"
          >
            <span>{t.albumListenAppleMusic}</span>
            <ExternalLink className="h-3 w-3 shrink-0 opacity-85" strokeWidth={1.6} />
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
        className="vertical-marginalia font-editorial-serif pointer-events-none absolute top-28 -right-8 hidden text-[10px] tracking-[0.42em] text-[var(--ink-muted)] opacity-50 xl:block"
      >
        第一・第二作品集
      </span>

      {/* Minimal Editorial Section Header with Chapter Index */}
      <div className="mb-10 flex flex-col gap-3 sm:mb-14 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-3">
          <ChapterEyebrow index="02" label="IN-FLIGHT SELECTION" />
          <h2 className="font-editorial-serif text-[28px] font-normal tracking-[0.08em] text-[var(--ink-primary)] sm:text-[38px]">
            {t.discographyTitle}
          </h2>
        </div>

        <p className="font-editorial-meta hidden text-[10.5px] tracking-[0.2em] text-[var(--ink-muted)] uppercase sm:block">
          CH 01 — CH 02 · AUDIO ARCHIVE
        </p>
      </div>

      {/* Side-by-side on desktop, stacked on mobile with subtle stagger */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-9">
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
