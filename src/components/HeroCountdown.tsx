import { useRef, type PointerEvent, type RefObject } from 'react';
import { Flame, ArrowDown } from 'lucide-react';
import type { CountdownParts, Lang, ThemeMode } from '../types';
import { COPY } from '../data/i18n';
import { HeroCanvas, type HeroCanvasHandle } from './HeroCanvas';
import { ChapterEyebrow } from './EditorialChrome';
import { Countdown3D } from './Countdown3D';

interface HeroCountdownProps {
  lang: Lang;
  theme: ThemeMode;
  countdown: CountdownParts;
  isCelebration: boolean;
  candles: number;
  lighting: boolean;
  previewActive: boolean;
  canvasRef: RefObject<HeroCanvasHandle | null>;
  onLightUp: () => void;
}

const RAIL_MILESTONES = [515, 1996, 5150] as const;

function RotatingSealSvg({
  isCelebration,
  theme,
}: {
  isCelebration: boolean;
  theme: ThemeMode;
}) {
  const strokeColor = isCelebration
    ? 'rgba(182, 232, 249, 0.56)'
    : theme === 'valigia'
      ? 'rgba(61, 110, 143, 0.45)'
      : 'rgba(20, 127, 168, 0.45)';

  const textColor = isCelebration
    ? 'rgba(220, 242, 252, 0.78)'
    : theme === 'valigia'
      ? 'rgba(54, 62, 70, 0.7)'
      : 'rgba(12, 42, 64, 0.68)';

  const medallionBg = isCelebration
    ? 'radial-gradient(circle at 32% 28%, rgba(36, 78, 122, 0.55) 0%, rgba(12, 30, 54, 0.45) 100%)'
    : theme === 'valigia'
      ? 'radial-gradient(circle at 32% 28%, rgba(255, 253, 248, 0.92) 0%, rgba(238, 230, 244, 0.62) 100%)'
      : 'radial-gradient(circle at 32% 28%, rgba(255, 255, 255, 0.94) 0%, rgba(217, 240, 248, 0.62) 100%)';

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none relative flex h-[60px] w-[60px] items-center justify-center rounded-full sm:h-[78px] sm:w-[78px]"
      style={{
        background: medallionBg,
        boxShadow: isCelebration
          ? 'inset 0 1px 0 rgba(214,244,255,0.3), 0 3px 0 rgba(20,56,90,0.72), 0 10px 18px -10px rgba(0,0,0,0.55)'
          : theme === 'valigia'
            ? 'inset 0 1px 0 rgba(255,255,255,0.92), 0 3px 0 rgba(200,188,218,0.85), 0 10px 18px -12px rgba(96,82,122,0.28)'
            : 'inset 0 1px 0 rgba(255,255,255,0.95), 0 3px 0 rgba(176,220,238,0.88), 0 10px 18px -12px rgba(20,127,168,0.28)',
      }}
    >
      <svg
        viewBox="0 0 100 100"
        className="animate-seal-spin h-full w-full"
        fill="none"
      >
        <defs>
          <path
            id="yoppiSealCircle"
            d="M 50, 50 m -36, 0 a 36,36 0 1,1 72,0 a 36,36 0 1,1 -72,0"
          />
        </defs>
        <circle cx="50" cy="50" r="46" stroke={strokeColor} strokeWidth="0.9" />
        <circle
          cx="50"
          cy="50"
          r="25"
          stroke={strokeColor}
          strokeWidth="0.7"
          strokeDasharray="2 2.5"
        />
        <text
          fill={textColor}
          fontSize="7.4"
          fontWeight="500"
          letterSpacing="2.3"
          fontFamily='"DM Sans", sans-serif'
        >
          <textPath href="#yoppiSealCircle" startOffset="0%">
            YOSHINO AOYAMA · 05.15 · SPECIAL ·
          </textPath>
        </text>
      </svg>
      <span
        className="font-editorial-num absolute text-[11px] font-medium tracking-[0.06em] sm:text-[13px]"
        style={{ color: textColor }}
      >
        05.15
      </span>
    </div>
  );
}

export function HeroCountdown({
  lang,
  theme,
  countdown,
  isCelebration,
  candles,
  lighting,
  previewActive,
  canvasRef,
  onLightUp,
}: HeroCountdownProps) {
  const t = COPY[lang];
  const sectionRef = useRef<HTMLElement | null>(null);

  const topPadding = previewActive ? 'pt-[132px] sm:pt-[122px]' : 'pt-22 sm:pt-26';

  const heroBackground = isCelebration
    ? 'linear-gradient(180deg, #091526 0%, #0D1E38 56%, #102542 100%)'
    : theme === 'valigia'
      ? 'linear-gradient(180deg, #FBF8F1 0%, #F7F2E7 52%, #F1EBF6 100%)'
      : 'linear-gradient(180deg, #C7EDF8 0%, #DEF4FB 36%, #EEF9FC 68%, #FBF0F2 100%)';

  const inkColor = isCelebration
    ? '#F2F8FC'
    : theme === 'valigia'
      ? '#22272D'
      : '#0C2A40';

  const subInkClass = isCelebration
    ? 'text-[#B5D7EB]'
    : theme === 'valigia'
      ? 'text-[#5A5F66]'
      : 'text-[#2D5B74]';

  const labelInkClass = isCelebration
    ? 'text-[#8EBBD7]'
    : theme === 'valigia'
      ? 'text-[#766D64]'
      : 'text-[#3D728C]';

  const frameClass = isCelebration
    ? 'border-white/[0.1]'
    : theme === 'valigia'
      ? 'border-dashed border-[#8C7B68]/32'
      : 'border-[#F6D5D8]';

  const cornerBevelColor =
    theme === 'valigia' ? '#B9A9CF' : '#85CBE8';

  const titleDropShadow = isCelebration
    ? '0 3px 10px rgba(4, 14, 28, 0.5)'
    : theme === 'valigia'
      ? '0 2px 0 rgba(214, 204, 232, 0.55)'
      : '0 2px 0 rgba(124, 200, 232, 0.34)';

  // Milestone progress rail math (0 -> 515 -> 1996 -> 5150)
  const nextMilestone = RAIL_MILESTONES.find((m) => candles < m) ?? null;
  const maxRail = RAIL_MILESTONES[RAIL_MILESTONES.length - 1];
  const progressPct = (() => {
    if (candles <= 0) return 0;
    if (candles >= maxRail) return 100;
    if (candles <= 515) return (candles / 515) * 33.33;
    if (candles <= 1996) return 33.33 + ((candles - 515) / (1996 - 515)) * 33.33;
    return 66.66 + ((candles - 1996) / (5150 - 1996)) * 33.34;
  })();

  const handlePointerDown = (e: PointerEvent<HTMLElement>) => {
    const target = e.target as HTMLElement;
    if (target.closest('button, a')) return;
    const rect = sectionRef.current?.getBoundingClientRect();
    if (!rect) return;
    canvasRef.current?.emitRipple(e.clientX - rect.left, e.clientY - rect.top);
  };

  const marginaliaText = isCelebration
    ? t.heroMarginaliaCelebration
    : theme === 'valigia'
      ? t.heroMarginaliaValigia
      : t.heroMarginaliaFluctus;

  return (
    <section
      id="top"
      ref={sectionRef}
      onPointerDown={handlePointerDown}
      className={`relative flex min-h-[100svh] w-full flex-col justify-between overflow-x-clip transition-colors duration-700 ${
        isCelebration ? 'stage-celebration-3d' : ''
      } ${topPadding} pb-24 sm:pb-14`}
      style={{
        background: heroBackground,
        color: inkColor,
      }}
    >
      <HeroCanvas ref={canvasRef} theme={theme} isCelebration={isCelebration} />

      {/* Crisp architectural outer frame (no blur, no washi tape — refined 3D corner bevels) */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-3 bottom-5 sm:inset-x-8 sm:bottom-6 ${
          previewActive ? 'top-[122px] sm:top-[114px]' : 'top-[76px] sm:top-[84px]'
        } rounded-[4px] border transition-colors duration-700 ${frameClass}`}
      >
        {!isCelebration && (
          <>
            <span
              className="absolute -top-px -left-px h-3.5 w-3.5 rounded-tl-[4px] border-t-2 border-l-2"
              style={{ borderColor: cornerBevelColor }}
            />
            <span
              className="absolute -top-px -right-px h-3.5 w-3.5 rounded-tr-[4px] border-t-2 border-r-2"
              style={{ borderColor: cornerBevelColor }}
            />
            <span
              className="absolute -bottom-px -left-px h-3.5 w-3.5 rounded-bl-[4px] border-b-2 border-l-2"
              style={{ borderColor: cornerBevelColor }}
            />
            <span
              className="absolute -right-px -bottom-px h-3.5 w-3.5 rounded-br-[4px] border-r-2 border-b-2"
              style={{ borderColor: cornerBevelColor }}
            />
          </>
        )}
      </div>

      {/* Top metadata bar inside Hero frame */}
      <div className="relative z-10 mx-auto flex w-full max-w-6xl items-start justify-between px-6 sm:px-12">
        <div className="flex flex-col items-start gap-1.5 pt-1 text-left">
          <ChapterEyebrow
            index="01"
            label="COUNTDOWN"
            invert={isCelebration}
          />
          <p className={`font-editorial-meta text-[9.5px] tracking-[0.2em] uppercase sm:text-[10.5px] ${labelInkClass}`}>
            {!isCelebration && theme === 'valigia'
              ? 'TYO 35°41′N · FLIGHT 0515'
              : isCelebration
                ? 'STAGE · 00:00'
                : 'CLEAR SKY · 05.15 SPECIAL'}
          </p>
        </div>
        <RotatingSealSvg isCelebration={isCelebration} theme={theme} />
      </div>

      {/* Left vertical poetic marginalia (Desktop only) */}
      <div
        aria-hidden="true"
        className={`vertical-marginalia font-editorial-serif pointer-events-none absolute top-1/2 left-10 hidden -translate-y-1/2 text-[11px] tracking-[0.38em] lg:block xl:left-14 ${labelInkClass}`}
      >
        {marginaliaText}
      </div>

      {/* Right vertical colophon anchor (Wide desktop only) */}
      <div
        aria-hidden="true"
        className={`vertical-marginalia font-editorial-serif pointer-events-none absolute top-1/2 right-10 hidden -translate-y-1/2 text-[10.5px] tracking-[0.42em] opacity-75 xl:block xl:right-14 ${labelInkClass}`}
      >
        青山吉能 二〇二七年五月十五日
      </div>

      {/* Center Editorial Content — 3D Floating Thick Gallery Plinth */}
      <div className="relative z-10 mx-auto my-auto flex w-full max-w-[760px] flex-col items-center px-5 py-3 text-center sm:px-10">
        <div className="card-3d-slab-lg relative w-full overflow-hidden rounded-[12px] px-3.5 pt-5 pb-6 sm:px-9 sm:pt-8 sm:pb-8">
          {/* Subtle top specular glass reflection */}
          <span
            aria-hidden="true"
            className="card-3d-sheen pointer-events-none absolute inset-0"
          />
          {/* Theme-bound inner hairline accent border */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-[6px] rounded-[8px] border"
            style={{
              borderColor: isCelebration
                ? 'rgba(124, 200, 232, 0.2)'
                : theme === 'valigia'
                  ? 'rgba(214, 204, 232, 0.72)'
                  : 'rgba(246, 213, 216, 0.85)',
            }}
          />

          <div className="relative z-10 flex w-full flex-col items-center">
            <p className={`font-editorial-meta mb-2.5 text-[9.5px] font-medium tracking-[0.28em] sm:mb-3.5 sm:text-[10.5px] ${labelInkClass}`}>
              {isCelebration ? t.celebrationEyebrow : t.heroEyebrow}
            </p>

            {!isCelebration ? (
              <div className="flex w-full flex-col items-center">
                {/* Layered CD-booklet Art-Title Lockup with Z-axis Depth Separation */}
                <div className="relative flex flex-col items-center pt-2.5 sm:pt-4">
                  <span
                    aria-hidden="true"
                    className="font-script-flourish pointer-events-none select-none absolute -top-2 left-1/2 -translate-x-1/2 -rotate-[2.5deg] whitespace-nowrap text-[40px] leading-none sm:-top-3 sm:text-[58px] lg:-top-4 lg:text-[72px]"
                    style={{
                      color:
                        theme === 'valigia'
                          ? 'rgba(116, 98, 148, 0.22)'
                          : 'rgba(20, 127, 168, 0.16)',
                    }}
                  >
                    Yoshino Aoyama
                  </span>

                  <h1 className="relative z-10 flex flex-col items-center">
                    <span
                      className={`font-art-title block text-[36px] leading-[1.14] font-normal tracking-[0.18em] sm:text-[54px] sm:tracking-[0.22em] lg:text-[64px] ${
                        theme === 'valigia' ? 'hero-wordmark-valigia' : 'hero-wordmark-fluctus'
                      }`}
                      style={{ filter: `drop-shadow(${titleDropShadow})` }}
                    >
                      青山吉能
                    </span>
                    <span className="mt-2 flex items-center justify-center gap-2.5 sm:mt-3 sm:gap-4">
                      <span
                        aria-hidden="true"
                        className="h-px w-4 opacity-45 sm:w-6"
                        style={{ backgroundColor: theme === 'valigia' ? '#3D6E8F' : '#147FA8' }}
                      />
                      <span className="font-display-serif text-[20px] font-light leading-none tracking-[0.24em] sm:text-[26px] lg:text-[30px]">
                        2027
                      </span>
                      <span aria-hidden="true" className="text-[12px] opacity-40">
                        ·
                      </span>
                      <span
                        className={`font-art-title text-[19px] font-normal leading-none tracking-[0.32em] sm:text-[24px] lg:text-[28px] ${
                          theme === 'valigia' ? 'hero-wordmark-valigia' : 'hero-wordmark-fluctus'
                        }`}
                      >
                        生誕祭
                      </span>
                      <span
                        aria-hidden="true"
                        className="h-px w-4 opacity-45 sm:w-6"
                        style={{ backgroundColor: theme === 'valigia' ? '#3D6E8F' : '#147FA8' }}
                      />
                    </span>
                  </h1>
                </div>

                {/* Theme-Linked Pure-CSS 3D Countdown (valigia Split-Flap / Fluctus Cylindrical Drum) */}
                <Countdown3D countdown={countdown} lang={lang} theme={theme} />

                <p className={`font-editorial-num mt-4 text-[13.5px] font-normal tracking-[0.24em] sm:mt-5 sm:text-[15px] ${subInkClass}`}>
                  {t.heroCountdownLine}
                </p>
              </div>
            ) : (
              <div
                id="celebration-centerpiece"
                className="relative flex w-full flex-col items-center py-3 sm:py-6"
              >
                <span
                  aria-hidden="true"
                  className="font-script-flourish pointer-events-none select-none mb-1 -rotate-[2deg] text-[32px] leading-none text-[#E9D5A1]/85 sm:text-[44px]"
                >
                  May 15, 2027
                </span>

                <h1
                  className="hero-wordmark-night relative font-display-serif text-[34px] font-light leading-[1.12] tracking-[0.04em] sm:text-[56px] lg:text-[68px]"
                  style={{ filter: `drop-shadow(${titleDropShadow})` }}
                >
                  Happy Birthday,{' '}
                  <span className="block italic font-normal sm:inline">
                    Yoshino Aoyama
                  </span>
                </h1>

                <div
                  aria-hidden="true"
                  className="relative my-5 h-px w-20 bg-gradient-to-r from-transparent via-[#7CC8E8] to-transparent sm:my-7 sm:w-28"
                />

                <p className="font-editorial-serif relative max-w-md text-[13px] leading-relaxed tracking-[0.08em] text-[#D7ECF7] sm:text-[15px]">
                  {t.celebrationSub}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Primary 3D Tactile Crystal/Porcelain Light-Up Interaction & 3D Recessed Milestone Rail */}
        <div className="mt-6 flex w-full max-w-sm flex-col items-center gap-3.5 sm:mt-8 sm:gap-4">
          <div className="btn-3d-wrap">
            <span aria-hidden="true" className="btn-3d-base" />
            <button
              id="light-candle-btn"
              type="button"
              onClick={onLightUp}
              disabled={lighting}
              className="btn-3d-cap group inline-flex min-h-[46px] cursor-pointer items-center justify-center gap-2.5 rounded-full px-7 text-[13px] font-medium tracking-[0.12em] disabled:cursor-wait disabled:opacity-75 sm:min-h-[50px] sm:px-9 sm:text-[14px]"
              style={{ color: inkColor }}
            >
              <span
                aria-hidden="true"
                className="orb-3d-node h-2.5 w-2.5 rounded-full transition-transform duration-200 group-hover:scale-110"
              />
              <Flame className="h-4 w-4 opacity-85" strokeWidth={1.5} />
              <span>{lighting ? t.lightButtonBusy : t.lightButton}</span>
            </button>
          </div>

          <p className={`flex items-baseline gap-2 text-[11px] tracking-[0.12em] sm:text-[12px] ${subInkClass}`}>
            <span>{t.lightTotalLabel}</span>
            <span
              id="candles-count-value"
              className="font-editorial-num text-[18px] font-medium sm:text-[20px]"
              style={{ color: inkColor }}
            >
              {candles.toLocaleString()}
            </span>
            <span>{t.lightTotalUnit}</span>
          </p>

          {/* 3D Recessed Milestone Groove Rail + Raised Glass-Bead Nodes (515 -> 1996 -> 5150) */}
          <div className="w-full max-w-[300px] pt-0.5 sm:max-w-[344px]">
            <div className="relative flex h-4 items-center">
              {/* Recessed 3D groove */}
              <div className="recess-3d-well relative h-2.5 w-full overflow-hidden rounded-full">
                <div
                  className="h-full rounded-full transition-[width] duration-700"
                  style={{
                    width: `${progressPct}%`,
                    background: isCelebration
                      ? 'linear-gradient(90deg, #42A5CF 0%, #8FD8F5 100%)'
                      : theme === 'valigia'
                        ? 'linear-gradient(90deg, #5284A6 0%, #9E8BC2 100%)'
                        : 'linear-gradient(90deg, #147FA8 0%, #6EC6E8 100%)',
                    boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.5)',
                  }}
                />
              </div>

              {/* 3 Raised 3D Glass Bead Nodes */}
              {RAIL_MILESTONES.map((m, idx) => {
                const leftPct = idx === 0 ? 33.33 : idx === 1 ? 66.66 : 100;
                const reached = candles >= m;
                return (
                  <span
                    key={m}
                    aria-hidden="true"
                    className={`absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border transition-transform duration-300 ${
                      reached ? 'orb-3d-node scale-105' : 'orb-3d-node-idle'
                    }`}
                    style={{
                      left: `${leftPct}%`,
                      borderColor: isCelebration
                        ? reached
                          ? '#A9E2F8'
                          : 'rgba(124,200,232,0.42)'
                        : reached
                          ? theme === 'valigia'
                            ? '#477899'
                            : '#147FA8'
                          : theme === 'valigia'
                            ? 'rgba(122,108,146,0.36)'
                            : 'rgba(20,127,168,0.32)',
                    }}
                  />
                );
              })}
            </div>

            <div className={`mt-1.5 flex items-center justify-between text-[9.5px] font-editorial-num tracking-[0.08em] ${labelInkClass}`}>
              <span>0</span>
              <span className="ml-[10%]">{RAIL_MILESTONES[0]}</span>
              <span>{RAIL_MILESTONES[1]}</span>
              <span>{RAIL_MILESTONES[2]}</span>
            </div>

            <p
              id="hero-milestone-caption"
              className={`mt-1.5 text-[10.5px] tracking-[0.06em] ${subInkClass}`}
            >
              {nextMilestone
                ? t.milestoneProgressNext(nextMilestone, nextMilestone - candles)
                : t.milestoneProgressAllDone}
            </p>
          </div>
        </div>
      </div>

      {/* Bottom scroll cue */}
      <div className="relative z-10 mt-4 flex flex-col items-center gap-2">
        <a
          href="#discography"
          aria-label="Scroll to discography"
          className={`font-editorial-meta inline-flex min-h-[34px] items-center gap-1.5 text-[10px] tracking-[0.24em] transition-opacity hover:opacity-100 ${labelInkClass}`}
        >
          <span>SCROLL</span>
          <ArrowDown className="h-3.5 w-3.5" strokeWidth={1.5} />
        </a>
      </div>
    </section>
  );
}
