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

  // Strict zero backdrop-blur / backdrop-filter to avoid mobile GPU tile tearing.
  const surfaceClass = isCelebration
    ? 'theme-twilight-3d border-[#7CC8E8]/42 border-t-[#C9EEFA]/62 text-[#EBF6FC] hover:border-[#A5DCF2]/78'
    : theme === 'valigia'
      ? 'border-[#8C7B68]/32 border-t-[#FFFDF8] text-[#2A2F35] hover:border-[#3D6E8F]/68'
      : 'border-[#147FA8]/28 border-t-white text-[#0F2638] hover:border-[#147FA8]/68';

  const pillBackgroundStyle = {
    bottom: 'max(1rem, env(safe-area-inset-bottom))',
    backgroundImage: isCelebration
      ? 'linear-gradient(180deg, rgba(28, 60, 98, 0.92) 0%, rgba(12, 30, 54, 0.94) 100%)'
      : theme === 'valigia'
        ? 'linear-gradient(180deg, rgba(255, 254, 250, 0.97) 0%, rgba(242, 236, 224, 0.94) 100%)'
        : 'linear-gradient(180deg, rgba(255, 255, 255, 0.97) 0%, rgba(226, 244, 252, 0.93) 100%)',
  };

  const specularRimStyle = {
    background: isCelebration
      ? 'linear-gradient(90deg, transparent 0%, rgba(214, 244, 255, 0.64) 50%, transparent 100%)'
      : 'linear-gradient(90deg, transparent 0%, rgba(255, 255, 255, 0.96) 50%, transparent 100%)',
  };

  const barColorClass = isCelebration
    ? 'bg-[#7CC8E8]'
    : theme === 'valigia'
      ? 'bg-[#3D6E8F]'
      : 'bg-[#147FA8]';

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
        onClick={() => {
          void handleToggle();
        }}
        aria-pressed={playing}
        aria-label={playing ? t.soundPauseAria : t.soundPlayAria}
        className={`extruded-btn-3d fixed right-4 z-40 inline-flex min-h-[38px] items-center gap-2 rounded-full border px-3.5 sm:right-6 ${surfaceClass}`}
        style={pillBackgroundStyle}
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-3 top-[1px] h-px rounded-full"
          style={specularRimStyle}
        />

        <span aria-hidden="true" className="flex h-3 items-end gap-[2.5px]">
          <span
            className={`w-[1.5px] rounded-full transition-all duration-300 ${barColorClass} ${
              playing ? 'sound-bar-1 h-full' : 'h-[5px] opacity-65'
            }`}
          />
          <span
            className={`w-[1.5px] rounded-full transition-all duration-300 ${barColorClass} ${
              playing ? 'sound-bar-2 h-full' : 'h-[8px] opacity-80'
            }`}
          />
          <span
            className={`w-[1.5px] rounded-full transition-all duration-300 ${barColorClass} ${
              playing ? 'sound-bar-3 h-full' : 'h-[5px] opacity-65'
            }`}
          />
        </span>

        <span className="font-editorial-meta text-[10px] font-medium tracking-[0.16em] whitespace-nowrap">
          {playing ? t.soundOnLabel : t.soundOffLabel}
        </span>
      </button>
    </>
  );
}
