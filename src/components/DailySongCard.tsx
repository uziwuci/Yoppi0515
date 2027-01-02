import { useEffect, useRef, useState } from 'react';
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

export function DailySongCard({ lang, theme, albumMeta, onSelectTheme }: DailySongCardProps) {
  const [todayIdx] = useState<number>(() => getDailySongIndex());
  const [currentIdx, setCurrentIdx] = useState<number>(todayIdx);
  const [flipping, setFlipping] = useState(false);
  const timerRef = useRef<number | null>(null);
  const t = COPY[lang];

  const song = SONG_NOTES[currentIdx] ?? SONG_NOTES[0];
  const songAlbum = ALBUMS.find((a) => a.id === song.album);
  const songMeta = song.album === 'fluctus' ? albumMeta.fluctus : albumMeta.laValigia;
  const isToday = currentIdx === todayIdx;
  const isCurrentTheme = theme === song.album;
  const isFluctus = song.album === 'fluctus';

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleDrawAnother = () => {
    if (flipping) return;
    setFlipping(true);
    timerRef.current = window.setTimeout(() => {
      let next = Math.floor(Math.random() * SONG_NOTES.length);
      if (SONG_NOTES.length > 1 && next === currentIdx) {
        next = (currentIdx + 1) % SONG_NOTES.length;
      }
      setCurrentIdx(next);
      setFlipping(false);
      timerRef.current = null;
    }, 180);
  };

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
              className="btn-3d-ink inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full px-6 text-[12px] font-medium tracking-[0.08em]"
            >
              <Shuffle className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>{t.dailySongDrawBtn}</span>
            </button>
          </div>
        </div>

        {/* Right Double-Layer Stacked 3D Liner-Note Card */}
        <div className="pr-2 pb-2 lg:col-span-7">
          <div className="stacked-card-3d">
            <article
              id="daily-song-card"
              className="card-3d-slab card-3d-lift relative z-10 overflow-hidden rounded-[8px] p-5 sm:p-7"
              style={{
                borderColor: isFluctus ? '#EABEC5' : '#CBBEDB',
                opacity: flipping ? 0 : 1,
                transform: flipping
                  ? 'perspective(700px) translateY(6px) rotateX(4deg) scale(0.99)'
                  : undefined,
                transition: 'transform 220ms var(--ease-editorial), opacity 180ms ease',
              }}
            >
              {/* Specular top glass sheen */}
              <span
                aria-hidden="true"
                className="card-3d-sheen pointer-events-none absolute inset-0"
              />
              {/* Top hairline accent matching song's album */}
              <span
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-[3px]"
                style={{
                  backgroundColor: isFluctus ? '#7CC8E8' : '#C8B9DF',
                }}
              />

              <div className="relative z-10 flex flex-col gap-5 sm:flex-row sm:items-center sm:gap-7">
                {/* 3D Mini Album Sleeve + Peeking Mini Vinyl Disc */}
                <div className="relative h-24 w-[114px] shrink-0 sm:h-32 sm:w-[150px]">
                  {/* Peeking mini vinyl disc */}
                  <div
                    aria-hidden="true"
                    className={`absolute top-1/2 right-0 h-[86%] aspect-square -translate-y-1/2 rounded-full ${
                      isFluctus ? 'vinyl-disc' : 'vinyl-disc-valigia'
                    }`}
                  >
                    <span
                      className="absolute top-1/2 left-1/2 h-[34%] w-[34%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/40"
                      style={{
                        background: isFluctus
                          ? 'radial-gradient(circle, #EFF9FD 0%, #9AD8F1 100%)'
                          : 'radial-gradient(circle, #FAF5EB 0%, #D6CCE8 100%)',
                      }}
                    />
                    <span className="absolute top-1/2 left-1/2 h-[5px] w-[5px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--surface-card-solid)]" />
                  </div>

                  {/* Raised 3D mini jacket */}
                  <div
                    className="relative z-10 h-24 w-24 overflow-hidden rounded-[4px] border sm:h-32 sm:w-32"
                    style={{
                      borderColor: isFluctus ? '#F2C6CD' : '#CFC3DC',
                      boxShadow: isFluctus
                        ? 'inset 0 1px 0 rgba(255,255,255,0.8), 2px 2px 0 #C4E5F4, 0 10px 18px -10px rgba(20,127,168,0.34)'
                        : 'inset 0 1px 0 rgba(255,255,255,0.8), 2px 2px 0 #D8CDE6, 0 10px 18px -10px rgba(96,82,122,0.32)',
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
                    <span
                      aria-hidden="true"
                      className="sleeve-poly-sheen pointer-events-none absolute inset-0"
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
                      <span className="rounded-full border border-[var(--border-accent)] bg-[var(--accent-sky-soft)] px-2 py-0.5 text-[9.5px] font-medium tracking-[0.14em] text-[var(--ink-primary)] shadow-[inset_0_1px_0_rgba(255,255,255,0.85)]">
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
                      className={`inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-full px-3.5 text-[11px] font-medium tracking-[0.06em] ${
                        isCurrentTheme
                          ? 'btn-3d-pill-active text-[var(--ink-primary)]'
                          : 'btn-3d-pill text-[var(--ink-secondary)] hover:text-[var(--accent-primary)]'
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
        </div>
      </div>
    </div>
  );
}
