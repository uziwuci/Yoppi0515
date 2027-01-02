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
  const fadeTimerRef = useRef<number | null>(null);
  const t = COPY[lang];

  const cancelFade = () => {
    if (fadeTimerRef.current !== null) {
      window.clearInterval(fadeTimerRef.current);
      fadeTimerRef.current = null;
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

    fadeTimerRef.current = window.setInterval(() => {
      const progress = Math.min(1, (performance.now() - startMs) / durationMs);
      const eased = 1 - Math.pow(1 - progress, 2);
      audio.volume = Math.max(0, Math.min(1, from + (to - from) * eased));

      if (progress >= 1) {
        cancelFade();
        onDone?.();
      }
    }, 32);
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

  // Strict zero backdrop-blur; 3D extruded porcelain/night capsule
  const surfaceClass = isCelebration
    ? 'border-[#7CC8E8]/42 bg-gradient-to-b from-[#173A60] to-[#0E2440] text-[#EBF6FC] shadow-[inset_0_1px_0_rgba(202,238,255,0.3),0_3px_0_#1D517C,0_12px_20px_-10px_rgba(2,10,24,0.65)] hover:border-[#7CC8E8]/75'
    : theme === 'valigia'
      ? 'border-[#B6A7CE] bg-gradient-to-b from-[#FFFDF9] to-[#F3EDF8] text-[#2A2F35] shadow-[inset_0_1px_0_rgba(255,255,255,0.96),0_3px_0_#C7BBD9,0_12px_20px_-12px_rgba(96,82,122,0.3)] hover:border-[#3D6E8F]/65'
      : 'border-[#84C6E0] bg-gradient-to-b from-[#FFFFFF] to-[#E8F6FC] text-[#0F2638] shadow-[inset_0_1px_0_rgba(255,255,255,0.98),0_3px_0_#9AD1E8,0_12px_20px_-12px_rgba(20,127,168,0.28)] hover:border-[#147FA8]/65';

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
        className={`fixed right-3.5 z-40 inline-flex min-h-[36px] cursor-pointer items-center gap-2 rounded-full border px-3 transition-transform duration-150 active:translate-y-[2px] sm:right-6 sm:min-h-[38px] sm:px-3.5 ${surfaceClass}`}
        style={{ bottom: 'max(0.85rem, env(safe-area-inset-bottom))' }}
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

        <span className="font-editorial-meta text-[10px] font-medium tracking-[0.16em] whitespace-nowrap">
          {playing ? t.soundOnLabel : t.soundOffLabel}
        </span>
      </button>
    </>
  );
}
