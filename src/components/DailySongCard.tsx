import { useState } from 'react';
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
  const t = COPY[lang];

  const song = SONG_NOTES[currentIdx] ?? SONG_NOTES[0];
  const songAlbum = ALBUMS.find((a) => a.id === song.album);
  const songMeta = song.album === 'fluctus' ? albumMeta.fluctus : albumMeta.laValigia;
  const isToday = currentIdx === todayIdx;
  const isCurrentTheme = theme === song.album;

  const handleDrawAnother = () => {
    if (flipping) return;
    setFlipping(true);
    window.setTimeout(() => {
      let next = Math.floor(Math.random() * SONG_NOTES.length);
      if (SONG_NOTES.length > 1 && next === currentIdx) {
        next = (currentIdx + 1) % SONG_NOTES.length;
      }
      setCurrentIdx(next);
      setFlipping(false);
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
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[var(--ink-primary)] px-6 text-[12px] font-medium tracking-[0.08em] text-white transition-opacity hover:opacity-90 active:scale-[0.99]"
            >
              <Shuffle className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>{t.dailySongDrawBtn}</span>
            </button>
          </div>
        </div>

        {/* Right silent liner-note flip card */}
        <div className="lg:col-span-7">
          <article
            id="daily-song-card"
            className="relative overflow-hidden rounded-[6px] border bg-[var(--surface-card)] p-5 transition-all duration-300 sm:p-7"
            style={{
              borderColor:
                song.album === 'fluctus' ? '#F6D5D8' : 'rgba(140, 123, 104, 0.28)',
              boxShadow: 'var(--shadow-card)',
              opacity: flipping ? 0 : 1,
              transform: flipping ? 'translateY(6px) scale(0.99)' : 'none',
            }}
          >
            {/* Top hairline accent matching album */}
            <span
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-[2px]"
              style={{
                backgroundColor: song.album === 'fluctus' ? '#7CC8E8' : '#D6CCE8',
              }}
            />

            <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:gap-7">
              {/* Compact album cover thumbnail */}
              <div
                className="relative h-24 w-24 shrink-0 overflow-hidden rounded-[3px] border sm:h-32 sm:w-32"
                style={{
                  borderColor:
                    song.album === 'fluctus' ? '#F6D5D8' : 'rgba(64, 52, 38, 0.16)',
                  boxShadow: '0 10px 24px -14px rgba(15, 38, 56, 0.28)',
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

              {/* Track liner notes */}
              <div className="min-w-0 flex-1">
                <div className="font-editorial-meta flex flex-wrap items-center gap-2 text-[10.5px] tracking-[0.14em] text-[var(--ink-muted)]">
                  <span className="font-medium text-[var(--accent-primary)]">
                    {song.trackNo}
                  </span>
                  <span>/</span>
                  <span
                    className={`font-display-serif text-[13.5px] tracking-[0.04em] text-[var(--ink-secondary)] ${
                      song.album === 'fluctus' ? 'italic' : ''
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

                <p className="font-handwriting mt-3 text-[15px] leading-[1.95] tracking-[0.04em] text-[var(--ink-secondary)] sm:text-[16px]">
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
                    className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-full border px-3.5 text-[11px] font-medium tracking-[0.06em] transition-colors ${
                      isCurrentTheme
                        ? 'border-transparent bg-[var(--accent-sky-soft)] text-[var(--ink-primary)]'
                        : 'border-[var(--border-hairline)] text-[var(--ink-secondary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]'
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
  );
}
