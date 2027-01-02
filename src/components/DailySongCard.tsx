import { useEffect, useRef, useState } from 'react';
import { Check, Disc3, Shuffle, Sparkles } from 'lucide-react';
import type { AlbumMetaMap, Lang, ThemeMode } from '../types';
import { COPY } from '../data/i18n';
import { ALBUMS } from '../data/albums';
import { getDailySongIndex, SONG_NOTES } from '../data/songNotes';
import { AlbumArtwork } from './AlbumArtwork';
import { ChapterEyebrow } from './EditorialChrome';
import { Tilt3DCard } from './Tilt3DCard';

interface DailySongCardProps {
  lang: Lang;
  theme: ThemeMode;
  albumMeta: AlbumMetaMap;
  onSelectTheme: (mode: ThemeMode) => void;
}

type FlipStage = 'idle' | 'toBack' | 'toFront';

export function DailySongCard({ lang, theme, albumMeta, onSelectTheme }: DailySongCardProps) {
  const [todayIdx] = useState<number>(() => getDailySongIndex());
  const [currentIdx, setCurrentIdx] = useState<number>(todayIdx);
  const [flipStage, setFlipStage] = useState<FlipStage>('idle');
  const timersRef = useRef<number[]>([]);
  const t = COPY[lang];

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
    };
  }, []);

  const song = SONG_NOTES[currentIdx] ?? SONG_NOTES[0];
  const songAlbum = ALBUMS.find((a) => a.id === song.album);
  const songMeta = song.album === 'fluctus' ? albumMeta.fluctus : albumMeta.laValigia;
  const isFluctus = song.album === 'fluctus';
  const isToday = currentIdx === todayIdx;
  const isCurrentTheme = theme === song.album;

  const pickNextIndex = (prev: number) => {
    if (SONG_NOTES.length <= 1) return prev;
    let next = Math.floor(Math.random() * SONG_NOTES.length);
    if (next === prev) {
      next = (prev + 1) % SONG_NOTES.length;
    }
    return next;
  };

  const handleDrawAnother = () => {
    if (flipStage !== 'idle') return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setCurrentIdx((prev) => pickNextIndex(prev));
      return;
    }

    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];

    setFlipStage('toBack');

    const swapTimer = window.setTimeout(() => {
      setCurrentIdx((prev) => pickNextIndex(prev));
      setFlipStage('toFront');
    }, 230);

    const settleTimer = window.setTimeout(() => {
      setFlipStage('idle');
    }, 680);

    timersRef.current = [swapTimer, settleTimer];
  };

  const cardBorderColor = isFluctus ? '#F6D5D8' : 'rgba(140, 123, 104, 0.28)';
  const accentStripeColor = isFluctus ? '#7CC8E8' : '#D6CCE8';

  const flipTransform =
    flipStage === 'toBack'
      ? 'rotateY(180deg) scale(0.96)'
      : flipStage === 'toFront'
        ? 'rotateY(360deg) scale(1)'
        : 'rotateY(0deg)';

  const flipTransition =
    flipStage === 'toBack'
      ? 'transform 230ms cubic-bezier(0.45, 0, 0.85, 0.55)'
      : flipStage === 'toFront'
        ? 'transform 430ms cubic-bezier(0.22, 1.06, 0.36, 1)'
        : 'none';

  return (
    <div className="relative mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
        {/* Left editorial intro */}
        <div className="flex flex-col gap-3 lg:col-span-5">
          <ChapterEyebrow index="03" label="DAILY NOTE" />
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
              aria-busy={flipStage !== 'idle'}
              className="extruded-btn-3d inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/15 bg-[var(--ink-primary)] px-6 text-[12px] font-medium tracking-[0.08em] text-white [--btn-3d-edge:rgba(8,20,32,0.58)] [--btn-3d-highlight:rgba(255,255,255,0.26)] hover:brightness-110"
            >
              <Shuffle
                className={`h-3.5 w-3.5 transition-transform duration-300 ${
                  flipStage !== 'idle' ? 'rotate-180' : ''
                }`}
                strokeWidth={1.5}
              />
              <span>{t.dailySongDrawBtn}</span>
            </button>
          </div>
        </div>

        {/* Right 3D floating collector postcard stack */}
        <div className="lg:col-span-7">
          <Tilt3DCard
            perspective="mid"
            maxTilt={7}
            touchTilt={4}
            className="pr-3 pb-3 sm:pr-3.5 sm:pb-3.5"
          >
            <div
              className="preserve-3d relative"
              style={{
                transform: flipTransform,
                transition: flipTransition,
              }}
            >
              {/* Stacked cardstock sheet 2 (deepest backing layer) */}
              <div
                aria-hidden="true"
                className="backface-hidden pointer-events-none absolute inset-0 rounded-[6px] border transition-[background-color,border-color,box-shadow] duration-300"
                style={{
                  backgroundColor: isFluctus ? '#EDF6FA' : '#EFE9DD',
                  borderColor: isFluctus
                    ? 'rgba(182, 214, 228, 0.85)'
                    : 'rgba(166, 152, 188, 0.36)',
                  boxShadow: 'var(--shadow-3d-ambient)',
                  transform: 'translate3d(12px, 12px, -12px)',
                }}
              />

              {/* Stacked cardstock sheet 1 (middle backing layer) */}
              <div
                aria-hidden="true"
                className="backface-hidden pointer-events-none absolute inset-0 rounded-[6px] border transition-[background-color,border-color,box-shadow] duration-300"
                style={{
                  backgroundColor: isFluctus ? '#F6FBFE' : '#F7F3E9',
                  borderColor: isFluctus
                    ? 'rgba(231, 200, 206, 0.9)'
                    : 'rgba(140, 123, 104, 0.28)',
                  boxShadow: isFluctus
                    ? '0 10px 22px -14px rgba(20, 127, 168, 0.2)'
                    : '0 10px 22px -14px rgba(96, 82, 128, 0.18)',
                  transform: 'translate3d(6px, 6px, -6px)',
                }}
              />

              {/* Collector postcard reverse face (glimpsed during 3D Y-axis turn) */}
              <div
                aria-hidden="true"
                className="backface-hidden pointer-events-none absolute inset-0 flex items-center justify-center rounded-[6px] border p-5 sm:p-7"
                style={{
                  backgroundColor: isFluctus ? '#FBFDFE' : '#FCF9F2',
                  borderColor: cardBorderColor,
                  boxShadow: 'var(--shadow-3d-ambient)',
                  transform: 'rotateY(180deg) translateZ(13px)',
                }}
              >
                <div
                  className="relative flex h-full w-full flex-col items-center justify-center rounded-[3px] border border-dashed px-4 text-center"
                  style={{
                    borderColor: isFluctus
                      ? 'rgba(124, 200, 232, 0.55)'
                      : 'rgba(140, 123, 104, 0.34)',
                  }}
                >
                  <span
                    className="font-editorial-meta absolute top-3 right-3 flex h-9 w-7 items-center justify-center border border-dashed text-[6.5px] tracking-[0.12em] uppercase opacity-65"
                    style={{
                      borderColor: isFluctus ? '#7CC8E8' : '#BCB0D4',
                      color: 'var(--ink-muted)',
                    }}
                  >
                    NOTE
                  </span>
                  <span
                    className={`font-display-serif text-[22px] tracking-[0.06em] text-[var(--ink-primary)] opacity-80 sm:text-[26px] ${
                      isFluctus ? 'italic' : ''
                    }`}
                  >
                    {song.albumTitle}
                  </span>
                  <span
                    className="my-2.5 h-px w-12 opacity-60"
                    style={{ backgroundColor: accentStripeColor }}
                  />
                  <span className="font-editorial-meta text-[9px] tracking-[0.22em] text-[var(--ink-muted)] uppercase">
                    YOSHINO AOYAMA · {song.catalogNo}
                  </span>
                </div>
              </div>

              {/* Front postcard surface (no overflow-hidden so translateZ layers stay 3D) */}
              <article
                id="daily-song-card"
                className="card-3d-shell preserve-3d backface-hidden relative rounded-[6px] border bg-[var(--surface-card)] p-5 sm:p-7"
                style={{
                  borderColor: cardBorderColor,
                }}
              >
                {/* Clipped decorative accent & specular glare layer matching rounded corners */}
                <div
                  aria-hidden="true"
                  className="backface-hidden pointer-events-none absolute inset-0 overflow-hidden rounded-[5px]"
                >
                  <span
                    className="absolute inset-x-0 top-0 h-[2px]"
                    style={{ backgroundColor: accentStripeColor }}
                  />
                  <div className="surface-glare-3d" />
                </div>

                <div className="preserve-3d relative flex flex-col gap-5 sm:flex-row sm:items-center sm:gap-5">
                  {/* Elevated album jacket + peeking spinning mini-disc slot */}
                  <div className="preserve-3d relative h-24 w-[134px] shrink-0 sm:h-32 sm:w-[180px]">
                    {/* Peeking spinning mini-disc behind elevated jacket */}
                    <div
                      aria-hidden="true"
                      className="backface-hidden pointer-events-none absolute top-[6px] left-[50px] h-[84px] w-[84px] rounded-full sm:top-[8px] sm:left-[68px] sm:h-[112px] sm:w-[112px]"
                      style={{ transform: 'translateZ(12px)' }}
                    >
                      <div
                        className={`relative h-full w-full overflow-hidden rounded-full ${
                          isFluctus ? 'vinyl-disc' : 'vinyl-disc-valigia'
                        }`}
                      >
                        <div className="animate-mini-disc-spin flex h-full w-full items-center justify-center rounded-full">
                          <div
                            className="relative flex h-[38%] w-[38%] items-center justify-center rounded-full border"
                            style={{
                              background: isFluctus
                                ? 'radial-gradient(circle at 35% 30%, #FFFFFF 0%, #DDF3FC 52%, #9DD6EC 100%)'
                                : 'radial-gradient(circle at 35% 30%, #FFFDF8 0%, #EFE6F5 55%, #D6CCE8 100%)',
                              borderColor: isFluctus
                                ? 'rgba(246, 213, 216, 0.92)'
                                : 'rgba(188, 176, 212, 0.85)',
                            }}
                          >
                            <span
                              className="pointer-events-none absolute inset-[2px] rounded-full border border-dashed opacity-55"
                              style={{
                                borderColor: isFluctus ? '#147FA8' : '#6D5B97',
                              }}
                            />
                            <span
                              className="pointer-events-none absolute top-[3px] left-1/2 h-[2px] w-[2px] -translate-x-1/2 rounded-full opacity-75"
                              style={{
                                backgroundColor: isFluctus ? '#147FA8' : '#5E5370',
                              }}
                            />
                            <span
                              className="font-editorial-meta text-[5px] font-medium tracking-[0.08em] uppercase sm:text-[6px]"
                              style={{ color: isFluctus ? '#147FA8' : '#5E5370' }}
                            >
                              {isFluctus ? 'II' : 'I'}
                            </span>
                          </div>
                        </div>

                        <div className="vinyl-specular-sheen pointer-events-none absolute inset-0 rounded-full" />
                        <span className="absolute top-1/2 left-1/2 h-[7px] w-[7px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-black/20 bg-[var(--surface-card-solid)]" />
                      </div>
                    </div>

                    {/* Elevated album cover jacket thumbnail */}
                    <div
                      className="backface-hidden relative z-10 h-24 w-24 overflow-hidden rounded-[3px] border bg-[var(--surface-card-solid)] sm:h-32 sm:w-32"
                      style={{
                        borderColor: isFluctus ? '#F6D5D8' : 'rgba(64, 52, 38, 0.16)',
                        boxShadow:
                          '0 18px 30px -16px rgba(15, 38, 56, 0.36), 0 6px 14px -8px rgba(15, 38, 56, 0.2)',
                        transform: 'translateZ(20px)',
                      }}
                    >
                      <AlbumArtwork
                        albumId={song.album}
                        title={song.albumTitle}
                        catalogNo={song.catalogNo}
                        year={songAlbum?.year ?? ''}
                        artworkUrl={songMeta.artworkUrl}
                        size="md"
                      />
                    </div>
                  </div>

                  {/* Track liner notes */}
                  <div className="min-w-0 flex-1">
                    <div className="font-editorial-meta flex flex-wrap items-center gap-2 text-[10.5px] tracking-[0.14em] text-[var(--ink-muted)]">
                      <span className="font-medium text-[var(--accent-primary)]">
                        {song.trackNo}
                      </span>
                      <span>/</span>
                      <span
                        className={`font-display-serif text-[13.5px] tracking-[0.04em] text-[var(--ink-secondary)] ${
                          isFluctus ? 'italic' : ''
                        }`}
                      >
                        {song.albumTitle}
                      </span>
                      <span>({song.catalogNo})</span>
                      {isToday && (
                        <span className="rounded-full border border-[var(--border-accent)] bg-[var(--accent-sky-soft)] px-2 py-0.5 text-[9.5px] font-medium tracking-[0.14em] text-[var(--ink-primary)]">
                          {t.dailySongTodayTag}
                        </span>
                      )}
                    </div>

                    <h3 className="font-editorial-serif mt-2 text-[24px] font-normal tracking-[0.06em] text-[var(--ink-primary)] sm:text-[28px]">
                      {song.title}
                    </h3>

                    <p className="mt-2.5 text-[13px] leading-[1.85] tracking-[0.03em] text-[var(--ink-secondary)]">
                      {song.note[lang]}
                    </p>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-hairline)] pt-3.5">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-medium tracking-[0.08em] text-[var(--ink-muted)]">
                        <Disc3 className="h-3.5 w-3.5 opacity-75" strokeWidth={1.5} />
                        <span>{song.mood[lang]}</span>
                      </span>

                      <button
                        type="button"
                        onClick={() => onSelectTheme(song.album)}
                        className={`extruded-btn-3d inline-flex min-h-[34px] items-center gap-1.5 rounded-full border px-3.5 text-[11px] font-medium tracking-[0.06em] ${
                          isCurrentTheme
                            ? 'border-[var(--border-accent)]/45 bg-[var(--accent-sky-soft)] text-[var(--ink-primary)]'
                            : 'border-[var(--border-hairline)] bg-[var(--surface-card-solid)]/90 text-[var(--ink-secondary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]'
                        }`}
                      >
                        {isCurrentTheme ? (
                          <>
                            <Check className="h-3 w-3" strokeWidth={1.5} />
                            <span>{t.dailySongActiveTheme}</span>
                          </>
                        ) : (
                          <>
                            <Sparkles className="h-3 w-3 opacity-80" strokeWidth={1.5} />
                            <span>{t.dailySongApplyTheme(song.albumTitle)}</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            </div>
          </Tilt3DCard>
        </div>
      </div>
    </div>
  );
}
