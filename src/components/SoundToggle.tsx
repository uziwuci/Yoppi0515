import { useEffect, useRef, useState } from 'react';
import type { Lang, ThemeMode } from '../types';
import { COPY } from '../data/i18n';

interface SoundToggleProps {
  theme: ThemeMode;
  lang: Lang;
  isCelebration: boolean;
}

const TARGET_VOLUME = 0.55;
const FADE_IN_MS = 800;
const FADE_OUT_MS = 400;

export function SoundToggle({ theme, lang, isCelebration }: SoundToggleProps) {
  const [playing, setPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const t = COPY[lang];

  const cancelFade = () => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  };

  const animateVolume = (
    audio: HTMLAudioElement,
    from: number,
    to: number,
    durationMs: number,
    onDone?: () => void,
  ) => {
    cancelFade();
    const startMs = performance.now();

    const step = (nowMs: number) => {
      const progress = Math.min(1, (nowMs - startMs) / durationMs);
      const eased = 1 - Math.pow(1 - progress, 2);
      const nextVol = Math.max(0, Math.min(1, from + (to - from) * eased));
      audio.volume = nextVol;

      if (progress < 1) {
        rafRef.current = window.requestAnimationFrame(step);
      } else {
        rafRef.current = null;
        onDone?.();
      }
    };

    rafRef.current = window.requestAnimationFrame(step);
  };

  const stopImmediately = () => {
    const audio = audioRef.current;
    cancelFade();
    if (audio) {
      audio.pause();
      audio.volume = 0;
    }
    setPlaying(false);
  };

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        stopImmediately();
      }
    };
    const handlePageHide = () => {
      stopImmediately();
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('pagehide', handlePageHide);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('pagehide', handlePageHide);
      stopImmediately();
    };
  }, []);

  const handleToggle = async () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (playing) {
      setPlaying(false);
      const startVol = audio.volume;
      animateVolume(audio, startVol, 0, FADE_OUT_MS, () => {
        audio.pause();
        audio.volume = 0;
      });
      return;
    }

    cancelFade();
    try {
      audio.volume = 0;
      await audio.play();
      setPlaying(true);
      animateVolume(audio, 0, TARGET_VOLUME, FADE_IN_MS);
    } catch {
      audio.pause();
      audio.volume = 0;
      setPlaying(false);
    }
  };

  // Strict zero backdrop-blur / filter: blur to keep scrolling silky at 60fps.
  const surfaceClass = isCelebration
    ? 'border-[#7CC8E8]/40 bg-[#0C1F36] text-[#EEF6FC] hover:border-[#7CC8E8]'
    : 'border-[var(--border-ticket)] bg-[var(--surface-card-solid)] text-[var(--ink-primary)] hover:border-[var(--accent-primary)]';

  const barColorClass = isCelebration
    ? 'bg-[#7CC8E8]'
    : 'bg-[var(--accent-primary)]';

  return (
    <>
      <audio
        ref={audioRef}
        src="/audio/bgm.mp3"
        preload="none"
        loop
        playsInline
      />

      <button
        id="sound-toggle-btn"
        type="button"
        data-theme-mode={theme}
        onClick={() => {
          void handleToggle();
        }}
        aria-pressed={playing}
        aria-label={playing ? t.soundPauseAria : t.soundPlayAria}
        className={`fixed right-3.5 z-40 inline-flex min-h-[34px] items-center gap-1.5 rounded-full border px-2.5 shadow-[0_6px_18px_-12px_rgba(8,22,38,0.38)] transition-colors duration-200 active:scale-[0.98] sm:right-6 sm:min-h-[38px] sm:gap-2 sm:px-3.5 ${surfaceClass}`}
        style={{ bottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}
      >
        <span aria-hidden="true" className="flex h-3 items-end gap-[2.5px]">
          <span
            className={`w-[1.5px] rounded-full transition-transform duration-200 ${barColorClass} ${
              playing ? 'sound-bar-1 h-full' : 'h-[5px] opacity-65'
            }`}
          />
          <span
            className={`w-[1.5px] rounded-full transition-transform duration-200 ${barColorClass} ${
              playing ? 'sound-bar-2 h-full' : 'h-[8px] opacity-80'
            }`}
          />
          <span
            className={`w-[1.5px] rounded-full transition-transform duration-200 ${barColorClass} ${
              playing ? 'sound-bar-3 h-full' : 'h-[5px] opacity-65'
            }`}
          />
        </span>

        <span className="font-editorial-meta whitespace-nowrap text-[9.5px] font-medium tracking-[0.14em] sm:text-[10px] sm:tracking-[0.16em]">
          {playing ? t.soundOnLabel : t.soundOffLabel}
        </span>
      </button>
    </>
  );
}
