import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Disc3, Shuffle, Sparkles } from 'lucide-react';
import type { AlbumMetaMap, Lang, ThemeMode } from '../types';
import { COPY } from '../data/i18n';
import { ALBUMS } from '../data/albums';
import { getDailySongIndex, SONG_NOTES } from '../data/songNotes';
import { AlbumArtwork } from './AlbumArtwork';
import { ChapterEyebrow } from './EditorialChrome';

interface DailySongCardProps {
  lang: Lang;
  theme: ThemeMode;
  albumMeta: AlbumMetaMap;
  onSelectTheme: (mode: ThemeMode) => void;
}

const WAVE_PROFILES: readonly (readonly number[])[] = [
  [2, 4, 6, 4, 8, 12, 8, 14, 10, 6, 12, 8, 10, 6, 4, 4, 2],
  [2, 4, 8, 6, 4, 10, 14, 8, 12, 10, 6, 4, 8, 12, 6, 4, 2],
  [2, 6, 4, 10, 6, 12, 10, 8, 14, 8, 12, 6, 4, 8, 6, 4, 2],
];

const BAR_WIDTHS = [1, 2, 1, 3, 2, 1, 2] as const;
const BAR_GAPS = [1, 2, 1, 1, 3, 2, 1] as const;

function buildBarcodeBars(seed: string): Array<{ x: number; w: number }> {
  const bars: Array<{ x: number; w: number }> = [
    { x: 0, w: 2 },
    { x: 3, w: 1 },
  ];
  let x = 6;
  let i = 0;

  while (x < 101) {
    const code = seed.charCodeAt(i % seed.length) + i * 7;
    const w = BAR_WIDTHS[code % BAR_WIDTHS.length];
    const g = BAR_GAPS[(code >> 2) % BAR_GAPS.length];
    if (x + w > 101) break;
    bars.push({ x, w });
    x += w + g;
    i += 1;
  }

  bars.push({ x: 103, w: 1 }, { x: 105, w: 2 });
  return bars;
}

export function DailySongCard({ lang, theme, albumMeta, onSelectTheme }: DailySongCardProps) {
  const [todayIdx] = useState<number>(() => getDailySongIndex());
  const [currentIdx, setCurrentIdx] = useState<number>(todayIdx);
  const [flipping, setFlipping] = useState(false);
  const flipTimerRef = useRef<number | null>(null);
  const t = COPY[lang];

  useEffect(() => {
    return () => {
      if (flipTimerRef.current !== null) {
        window.clearTimeout(flipTimerRef.current);
      }
    };
  }, []);

  const song = SONG_NOTES[currentIdx] ?? SONG_NOTES[0];
  const songAlbum = ALBUMS.find((a) => a.id === song.album);
  const songMeta = song.album === 'fluctus' ? albumMeta.fluctus : albumMeta.laValigia;
  const isToday = currentIdx === todayIdx;
  const isCurrentTheme = theme === song.album;
  const channelNo = song.trackNo.replace(/^TR\./i, '');

  const waveHeights = WAVE_PROFILES[currentIdx % WAVE_PROFILES.length];
  const barcodeBars = useMemo(() => buildBarcodeBars(song.id), [song.id]);

  const handleDrawAnother = () => {
    if (flipping) return;
    setFlipping(true);
    flipTimerRef.current = window.setTimeout(() => {
      let next = Math.floor(Math.random() * SONG_NOTES.length);
      if (SONG_NOTES.length > 1 && next === currentIdx) {
        next = (currentIdx + 1) % SONG_NOTES.length;
      }
      setCurrentIdx(next);
      setFlipping(false);
      flipTimerRef.current = null;
    }, 180);
  };

  return (
    <div className="relative mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
        {/* Left editorial column */}
        <div className="flex flex-col gap-3 lg:col-span-5">
          <ChapterEyebrow index="03" label="IN-FLIGHT AUDIO" />
          <h2 className="font-editorial-serif text-[27px] font-normal tracking-[0.08em] text-[var(--ink-primary)] sm:text-[36px]">
            {t.dailySongTitle}
          </h2>
          <p className="text-[13px] leading-[1.85] tracking-[0.04em] text-[var(--ink-secondary)]">
            {t.dailySongSub}
          </p>

          <div className="mt-2 flex flex-wrap items-center gap-3">
            <button
              id="daily-song-flip-btn"
              type="button"
              onClick={handleDrawAnother}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[var(--btn-primary-bg)] px-6 text-[12px] font-medium tracking-[0.08em] text-[var(--btn-primary-ink)] transition-colors hover:bg-[var(--btn-primary-hover)] active:scale-[0.99]"
            >
              <Shuffle className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
              <span>{t.dailySongDrawBtn}</span>
            </button>
          </div>
        </div>

        {/* Right in-flight listening stub */}
        <div className="lg:col-span-7">
          <article
            id="daily-song-card"
            className="bp-ticket transition-[opacity,transform] duration-200 ease-out"
            style={{
              opacity: flipping ? 0 : 1,
              transform: flipping ? 'translateY(4px)' : 'none',
            }}
          >
            <div className="bp-upper">
              <div aria-hidden="true" className="bp-airmail-stripe" />

              {/* Stub micro header strip */}
              <div className="flex flex-col gap-1 border-b border-[var(--border-hairline)] bg-[var(--surface-chip)] px-5 py-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:px-6">
                <div className="font-editorial-meta flex items-center justify-between gap-2 text-[10px] tracking-[0.16em] text-[var(--ink-muted)] sm:justify-start">
                  <span className="font-medium whitespace-nowrap text-[var(--accent-primary)]">
                    LISTENING STUB · CH.{channelNo}
                  </span>
                  <span className="font-editorial-meta shrink-0 text-[9.5px] font-medium tracking-[0.22em] text-[var(--ink-muted)] sm:hidden">
                    YP-0515
                  </span>
                  <span aria-hidden="true" className="hidden opacity-45 sm:inline">
                    /
                  </span>
                  <span
                    className={`hidden font-display-serif text-[13px] tracking-[0.04em] text-[var(--ink-secondary)] sm:inline ${
                      song.album === 'fluctus' ? 'italic' : ''
                    }`}
                  >
                    {song.albumTitle}
                  </span>
                  <span className="hidden sm:inline">({song.catalogNo})</span>
                  {isToday && (
                    <span className="hidden rounded-full border border-[var(--border-accent)] bg-[var(--accent-sky-soft)] px-2 py-0.5 text-[9px] font-medium tracking-[0.14em] text-[var(--ink-primary)] sm:inline-flex">
                      {t.dailySongTodayTag}
                    </span>
                  )}
                </div>

                <div className="font-editorial-meta flex flex-wrap items-center gap-x-2 gap-y-1 text-[10px] tracking-[0.14em] text-[var(--ink-muted)] sm:hidden">
                  <span
                    className={`font-display-serif text-[13px] tracking-[0.04em] text-[var(--ink-secondary)] ${
                      song.album === 'fluctus' ? 'italic' : ''
                    }`}
                  >
                    {song.albumTitle}
                  </span>
                  <span>({song.catalogNo})</span>
                  {isToday && (
                    <span className="rounded-full border border-[var(--border-accent)] bg-[var(--accent-sky-soft)] px-2 py-0.5 text-[9px] font-medium tracking-[0.14em] text-[var(--ink-primary)]">
                      {t.dailySongTodayTag}
                    </span>
                  )}
                </div>

                <span className="font-editorial-meta hidden shrink-0 text-[9.5px] font-medium tracking-[0.22em] text-[var(--ink-muted)] sm:inline">
                  YP-0515
                </span>
              </div>

              {/* Track body + quiet SVG waveform & barcode */}
              <div className="flex flex-col gap-4 px-5 py-5 sm:px-6 sm:py-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:gap-6">
                  <div className="h-20 w-20 shrink-0 overflow-hidden rounded-[6px] border border-[var(--border-hairline)] sm:h-28 sm:w-28">
                    <AlbumArtwork
                      albumId={song.album}
                      title={song.albumTitle}
                      catalogNo={song.catalogNo}
                      year={songAlbum?.year ?? ''}
                      artworkUrl={songMeta.artworkUrl}
                      size="md"
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="font-editorial-serif text-[22px] leading-[1.35] font-normal tracking-[0.06em] text-[var(--ink-primary)] sm:text-[26px]">
                      {song.title}
                    </h3>
                    <p className="mt-2.5 text-[13px] leading-[1.85] tracking-[0.03em] text-[var(--ink-secondary)]">
                      {song.note[lang]}
                    </p>
                  </div>
                </div>

                {/* Decorative static soundwave + barcode strip */}
                <div
                  aria-hidden="true"
                  className="flex flex-wrap items-end justify-between gap-x-4 gap-y-2 border-t border-dashed border-[var(--border-hairline)] pt-3.5"
                >
                  <svg
                    viewBox="0 0 68 16"
                    focusable="false"
                    className="h-4 w-[68px] shrink-0 text-[var(--ink-muted)] opacity-50"
                    fill="currentColor"
                  >
                    {waveHeights.map((h, idx) => (
                      <rect
                        key={idx}
                        x={idx * 4}
                        y={(16 - h) / 2}
                        width={2}
                        height={h}
                        rx={1}
                      />
                    ))}
                  </svg>

                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-editorial-meta text-[9px] tracking-[0.18em] text-[var(--ink-muted)] opacity-75">
                      AUDIO LOG · YP-{channelNo}
                    </span>
                    <svg
                      viewBox="0 0 108 16"
                      focusable="false"
                      className="h-3.5 w-[108px] shrink-0 text-[var(--ink-muted)] opacity-50"
                      fill="currentColor"
                    >
                      {barcodeBars.map((bar, idx) => (
                        <rect key={idx} x={bar.x} y={0} width={bar.w} height={16} />
                      ))}
                    </svg>
                  </div>
                </div>
              </div>
            </div>

            <div className="bp-perforation-sm px-3" aria-hidden="true">
              <span className="bp-perforation-line" />
            </div>

            <div className="bp-lower flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 sm:px-6">
              <span className="inline-flex items-center gap-1.5 text-[11.5px] font-medium tracking-[0.08em] text-[var(--ink-muted)]">
                <Disc3
                  className="h-3.5 w-3.5 shrink-0 text-[var(--accent-primary)] opacity-80"
                  strokeWidth={1.5}
                />
                <span>{song.mood[lang]}</span>
              </span>

              <button
                type="button"
                aria-pressed={isCurrentTheme}
                onClick={() => onSelectTheme(song.album)}
                className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-full border px-3.5 text-[11px] font-medium tracking-[0.06em] transition-colors ${
                  isCurrentTheme
                    ? 'border-[var(--border-accent)] bg-[var(--accent-sky-soft)] text-[var(--ink-primary)]'
                    : 'border-[var(--border-hairline)] bg-[var(--surface-chip)] text-[var(--ink-secondary)] hover:border-[var(--border-accent)] hover:bg-[var(--accent-sky-soft)] hover:text-[var(--ink-primary)]'
                }`}
              >
                {isCurrentTheme ? (
                  <>
                    <Check
                      className="h-3 w-3 shrink-0 text-[var(--accent-primary)]"
                      strokeWidth={1.75}
                    />
                    <span>{t.dailySongActiveTheme}</span>
                  </>
                ) : (
                  <>
                    <Sparkles
                      className="h-3 w-3 shrink-0 text-[var(--accent-primary)] opacity-85"
                      strokeWidth={1.5}
                    />
                    <span>{t.dailySongApplyTheme(song.albumTitle)}</span>
                  </>
                )}
              </button>
            </div>
          </article>
        </div>
      </div>
    </div>
  );
}
