import { useRef, type PointerEvent, type RefObject } from 'react';
import { Flame, ArrowDown } from 'lucide-react';
import type { CountdownParts, Lang, ThemeMode } from '../types';
import { COPY } from '../data/i18n';
import { padNumber } from '../utils/time';
import { HeroCanvas, type HeroCanvasHandle } from './HeroCanvas';
import { ChapterEyebrow } from './EditorialChrome';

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
    ? 'rgba(182, 232, 249, 0.5)'
    : theme === 'valigia'
      ? 'rgba(61, 110, 143, 0.42)'
      : 'rgba(20, 127, 168, 0.42)';

  const textColor = isCelebration
    ? 'rgba(220, 242, 252, 0.72)'
    : theme === 'valigia'
      ? 'rgba(54, 62, 70, 0.65)'
      : 'rgba(12, 42, 64, 0.62)';

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none relative flex h-[60px] w-[60px] items-center justify-center sm:h-[78px] sm:w-[78px]"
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
  const lastMoveRippleRef = useRef<number>(0);

  const blocks = [
    { key: 'days', value: padNumber(countdown.days, countdown.days >= 100 ? 3 : 2), label: t.unitDays },
    { key: 'hours', value: padNumber(countdown.hours), label: t.unitHours },
    { key: 'min', value: padNumber(countdown.minutes), label: t.unitMin },
    { key: 'sec', value: padNumber(countdown.seconds), label: t.unitSec },
  ];

  const topPadding = previewActive ? 'pt-32 sm:pt-36' : 'pt-24 sm:pt-28';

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
    ? 'border-white/[0.08]'
    : theme === 'valigia'
      ? 'border-dashed border-[#8C7B68]/30'
      : 'border-[#F6D5D8]';

  const countdownBoxClass = isCelebration
    ? 'border-white/16 bg-[#0B1C33]/35'
    : theme === 'valigia'
      ? 'border-[#8C7B68]/24 bg-[#FFFDF8]/72'
      : 'border-[#147FA8]/20 bg-white/58';

  const dividerBorderClass = isCelebration
    ? 'border-white/12'
    : theme === 'valigia'
      ? 'border-[#8C7B68]/20'
      : 'border-[#147FA8]/16';

  const buttonClass = isCelebration
    ? 'border-[#A5DCF2]/50 bg-[#102948]/80 text-white hover:border-[#C9EEFA] hover:bg-[#19406B]/85'
    : theme === 'valigia'
      ? 'border-[#3D6E8F]/45 bg-[#FFFDF8]/92 text-[#22272D] hover:border-[#3D6E8F] hover:bg-[#EEF3F7]'
      : 'border-[#147FA8]/45 bg-white/88 text-[#0C2A40] hover:border-[#147FA8] hover:bg-[#E8F6FB]';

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

  const handlePointerMove = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse') return;
    const now = performance.now();
    if (now - lastMoveRippleRef.current < 320) return;
    lastMoveRippleRef.current = now;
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
      onPointerMove={handlePointerMove}
      className={`relative flex min-h-[100svh] w-full flex-col justify-between overflow-x-clip transition-colors duration-700 ${topPadding} pb-10 sm:pb-12`}
      style={{
        background: heroBackground,
        color: inkColor,
      }}
    >
      <HeroCanvas ref={canvasRef} theme={theme} isCelebration={isCelebration} />

      {/* Crisp architectural frame (no blur / no filter) */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-3 bottom-5 sm:inset-x-8 sm:bottom-6 ${
          previewActive ? 'top-[116px] sm:top-[118px]' : 'top-[76px] sm:top-[84px]'
        } rounded-[2px] border transition-colors duration-700 ${frameClass}`}
      >
        {/* la valigia corner tape details */}
        {!isCelebration && theme === 'valigia' && (
          <>
            <span className="washi-tape absolute -top-2.5 left-6 h-5 w-16 -rotate-2 rounded-[1px]" />
            <span className="washi-tape absolute right-6 -bottom-2.5 h-5 w-16 rotate-2 rounded-[1px]" />
          </>
        )}
      </div>

      {/* Top metadata bar inside Hero frame */}
      <div className="relative z-10 mx-auto flex w-full max-w-6xl items-start justify-between px-6 sm:px-12">
        <div className="flex flex-col items-start gap-2 pt-1 text-left">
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

      {/* Center Editorial Content — static layer without persistent transform animations */}
      <div className="relative z-10 mx-auto my-auto flex w-full max-w-4xl flex-col items-center px-6 py-4 text-center sm:px-10">
        <p className={`font-editorial-meta mb-3 text-[9.5px] font-medium tracking-[0.28em] sm:mb-4 sm:text-[10.5px] ${labelInkClass}`}>
          {isCelebration ? t.celebrationEyebrow : t.heroEyebrow}
        </p>

        {!isCelebration ? (
          <div className="flex w-full flex-col items-center">
            {/* Layered CD-booklet Art-Title Lockup (100% real local .woff2 webfonts, zero SVG Hanzi paths) */}
            <div className="relative flex flex-col items-center pt-3 sm:pt-4">
              <span
                aria-hidden="true"
                className="font-script-flourish pointer-events-none select-none absolute -top-2 left-1/2 -translate-x-1/2 -rotate-[2.5deg] whitespace-nowrap text-[42px] leading-none sm:-top-3 sm:text-[60px] lg:-top-4 lg:text-[74px]"
                style={{
                  color:
                    theme === 'valigia'
                      ? 'rgba(116, 98, 148, 0.24)'
                      : 'rgba(20, 127, 168, 0.18)',
                }}
              >
                Yoshino Aoyama
              </span>

              <h1 className="relative z-10 flex flex-col items-center">
                <span
                  className={`font-handwriting block px-1.5 py-0.5 text-[44px] leading-[1.28] font-normal tracking-[0.12em] sm:text-[64px] sm:tracking-[0.16em] lg:text-[78px] ${
                    theme === 'valigia' ? 'hero-wordmark-valigia' : 'hero-wordmark-fluctus'
                  }`}
                >
                  青山吉能
                </span>
                <span className="mt-2 flex items-center justify-center gap-3 sm:mt-3 sm:gap-4">
                  <span
                    aria-hidden="true"
                    className="h-px w-4 opacity-45 sm:w-6"
                    style={{ backgroundColor: theme === 'valigia' ? '#3D6E8F' : '#147FA8' }}
                  />
                  <span className="font-display-serif text-[21px] font-light leading-none tracking-[0.24em] sm:text-[27px] lg:text-[31px]">
                    2027
                  </span>
                  <span aria-hidden="true" className="text-[12px] opacity-40">
                    ·
                  </span>
                  <span
                    className={`font-art-title text-[20px] font-normal leading-none tracking-[0.34em] sm:text-[25px] lg:text-[29px] ${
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

            {/* Countdown panel: crisp translucent fill + 1px hairline border, ZERO backdrop-filter */}
            <div
              aria-live="off"
              className={`mt-8 grid w-full max-w-2xl grid-cols-4 rounded-[4px] border py-6 transition-colors duration-500 sm:mt-10 sm:py-8 ${countdownBoxClass}`}
            >
              {blocks.map((block, index) => (
                <div
                  key={block.key}
                  className={`flex flex-col items-center justify-center ${
                    index > 0 ? `border-l ${dividerBorderClass}` : ''
                  }`}
                >
                  <span
                    className="font-handwriting inline-flex items-center justify-center text-[42px] font-normal leading-[1.2] tracking-normal sm:text-[68px] lg:text-[80px]"
                    aria-label={block.value}
                  >
                    {block.value.split('').map((ch, digitIdx) => (
                      <span
                        key={`${block.key}-${digitIdx}`}
                        className="inline-flex w-[0.58em] shrink-0 justify-center overflow-hidden py-0.5"
                      >
                        <span
                          key={`${block.key}-${digitIdx}-${ch}`}
                          className="animate-digit-flow inline-block"
                        >
                          {ch}
                        </span>
                      </span>
                    ))}
                  </span>
                  <span className={`font-editorial-meta mt-2.5 text-[9px] font-medium tracking-[0.24em] sm:mt-3.5 sm:text-[10.5px] ${labelInkClass}`}>
                    {block.label}
                  </span>
                </div>
              ))}
            </div>

            <p className={`font-editorial-num mt-5 text-[14px] font-normal tracking-[0.24em] sm:mt-6 sm:text-[15px] ${subInkClass}`}>
              {t.heroCountdownLine}
            </p>
          </div>
        ) : (
          <div
            id="celebration-centerpiece"
            className="relative flex w-full flex-col items-center py-4 sm:py-8"
          >
            <span
              aria-hidden="true"
              className="font-script-flourish pointer-events-none select-none mb-1 -rotate-[2deg] text-[34px] leading-none text-[#E9D5A1]/80 sm:text-[46px]"
            >
              May 15, 2027
            </span>

            <h1 className="hero-wordmark-night relative font-display-serif text-[38px] font-light leading-[1.12] tracking-[0.04em] sm:text-[60px] lg:text-[72px]">
              Happy Birthday,{' '}
              <span className="block italic font-normal sm:inline">
                Yoshino Aoyama
              </span>
            </h1>

            <div
              aria-hidden="true"
              className="relative my-6 h-px w-20 bg-gradient-to-r from-transparent via-[#7CC8E8] to-transparent sm:my-8 sm:w-28"
            />

            <p className="font-editorial-serif relative max-w-md text-[13.5px] leading-relaxed tracking-[0.08em] text-[#D7ECF7] sm:text-[15.5px]">
              {t.celebrationSub}
            </p>
          </div>
        )}

        {/* Primary Light-Up Interaction (no backdrop-blur, no glowing box-shadow) */}
        <div className="mt-8 flex w-full max-w-sm flex-col items-center gap-4 sm:mt-10">
          <button
            id="light-candle-btn"
            type="button"
            onClick={onLightUp}
            disabled={lighting}
            className={`group inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-full border px-7 text-[13px] font-medium tracking-[0.12em] transition-colors duration-300 active:scale-[0.98] disabled:cursor-wait disabled:opacity-75 sm:min-h-[52px] sm:px-9 sm:text-[14px] ${buttonClass}`}
          >
            <span
              className="h-2 w-2 rounded-full transition-transform duration-300 group-hover:scale-125"
              style={{
                backgroundColor: isCelebration
                  ? '#7CC8E8'
                  : theme === 'valigia'
                    ? '#8EBAD2'
                    : '#147FA8',
              }}
            />
            <Flame className="h-4 w-4 opacity-85" strokeWidth={1.5} />
            <span>{lighting ? t.lightButtonBusy : t.lightButton}</span>
          </button>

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

          {/* Mizuiro Starlight Milestone Progress Rail (515 -> 1996 -> 5150) */}
          <div className="w-full max-w-[300px] pt-1 sm:max-w-[340px]">
            <div className="relative flex h-3 items-center">
              <div
                className="h-px w-full"
                style={{
                  backgroundColor: isCelebration
                    ? 'rgba(255,255,255,0.2)'
                    : theme === 'valigia'
                      ? 'rgba(140,123,104,0.28)'
                      : 'rgba(20,127,168,0.22)',
                }}
              />
              <div
                className="absolute left-0 h-[2px] transition-all duration-700"
                style={{
                  width: `${progressPct}%`,
                  backgroundColor: isCelebration
                    ? '#7CC8E8'
                    : theme === 'valigia'
                      ? '#3D6E8F'
                      : '#147FA8',
                }}
              />
              {RAIL_MILESTONES.map((m, idx) => {
                const leftPct = idx === 0 ? 33.33 : idx === 1 ? 66.66 : 100;
                const reached = candles >= m;
                return (
                  <span
                    key={m}
                    aria-hidden="true"
                    className="absolute top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full border transition-colors duration-500"
                    style={{
                      left: `${leftPct}%`,
                      borderColor: isCelebration
                        ? reached
                          ? '#7CC8E8'
                          : 'rgba(255,255,255,0.35)'
                        : reached
                          ? theme === 'valigia'
                            ? '#3D6E8F'
                            : '#147FA8'
                          : theme === 'valigia'
                            ? 'rgba(140,123,104,0.45)'
                            : 'rgba(20,127,168,0.35)',
                      backgroundColor: reached
                        ? isCelebration
                          ? '#7CC8E8'
                          : theme === 'valigia'
                            ? '#3D6E8F'
                            : '#147FA8'
                        : isCelebration
                          ? '#0D1E38'
                          : theme === 'valigia'
                            ? '#FAF7F0'
                            : '#EEF9FC',
                    }}
                  />
                );
              })}
            </div>

            <div className={`mt-1 flex items-center justify-between text-[9.5px] font-editorial-num tracking-[0.08em] ${labelInkClass}`}>
              <span>0</span>
              <span className="ml-[10%]">{RAIL_MILESTONES[0]}</span>
              <span>{RAIL_MILESTONES[1]}</span>
              <span>{RAIL_MILESTONES[2]}</span>
            </div>

            <p className={`mt-1.5 text-[10.5px] tracking-[0.06em] ${subInkClass}`}>
              {nextMilestone
                ? t.milestoneProgressNext(nextMilestone, nextMilestone - candles)
                : t.milestoneProgressAllDone}
            </p>
          </div>
        </div>
      </div>

      {/* Bottom scroll cue */}
      <div className="relative z-10 mt-6 flex flex-col items-center gap-2">
        <a
          href="#discography"
          aria-label="Scroll to discography"
          className={`font-editorial-meta inline-flex min-h-[36px] items-center gap-1.5 text-[10px] tracking-[0.24em] transition-opacity hover:opacity-100 ${labelInkClass}`}
        >
          <span>SCROLL</span>
          <ArrowDown className="h-3.5 w-3.5" strokeWidth={1.5} />
        </a>
      </div>
    </section>
  );
}
