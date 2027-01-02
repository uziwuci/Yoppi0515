import { useRef, type PointerEvent, type RefObject } from 'react';
import { ArrowDown } from 'lucide-react';
import type { CountdownParts, Lang, ThemeMode } from '../types';
import { COPY } from '../data/i18n';
import { padNumber } from '../utils/time';
import { useTilt3D } from '../hooks/useTilt3D';
import { HeroCanvas, type HeroCanvasHandle } from './HeroCanvas';
import { ChapterEyebrow } from './EditorialChrome';
import { HeroStarlightControls } from './HeroStarlightControls';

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

function CornerFastener({
  positionClass,
  isCelebration,
  theme,
}: {
  positionClass: string;
  isCelebration: boolean;
  theme: ThemeMode;
}) {
  const capStyle = isCelebration
    ? {
        background:
          'radial-gradient(circle at 32% 30%, #FFFFFF 0%, #D9F1FC 34%, #6CAFD0 72%, #294B6E 100%)',
        borderColor: 'rgba(233, 213, 161, 0.52)',
        boxShadow:
          '0 1px 3px rgba(2, 8, 20, 0.65), 0 0 6px rgba(124, 200, 232, 0.34)',
      }
    : theme === 'valigia'
      ? {
          background:
            'radial-gradient(circle at 32% 30%, #FFFDF8 0%, #E7DFD2 40%, #B3A28E 78%, #766858 100%)',
          borderColor: 'rgba(110, 96, 134, 0.34)',
          boxShadow: '0 1px 2px rgba(48, 38, 28, 0.28)',
        }
      : {
          background:
            'radial-gradient(circle at 32% 30%, #FFFFFF 0%, #E9F7FC 40%, #9BCDE0 80%, #4E8BA6 100%)',
          borderColor: 'rgba(255, 255, 255, 0.92)',
          boxShadow:
            '0 1px 2px rgba(15, 38, 56, 0.2), 0 0 0 1px rgba(20, 127, 168, 0.2)',
        };

  const slotColor = isCelebration
    ? 'rgba(14, 34, 62, 0.65)'
    : theme === 'valigia'
      ? 'rgba(64, 52, 38, 0.42)'
      : 'rgba(15, 58, 84, 0.38)';

  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute z-20 flex h-[9px] w-[9px] items-center justify-center rounded-full border sm:h-[10px] sm:w-[10px] ${positionClass}`}
      style={{
        ...capStyle,
        transform: 'translateZ(11px)',
      }}
    >
      <span
        className="h-[1px] w-[5px] rotate-45 rounded-full"
        style={{ backgroundColor: slotColor }}
      />
    </span>
  );
}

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
      ? 'rgba(61, 110, 143, 0.46)'
      : 'rgba(20, 127, 168, 0.46)';

  const textColor = isCelebration
    ? 'rgba(232, 246, 253, 0.8)'
    : theme === 'valigia'
      ? 'rgba(54, 62, 70, 0.7)'
      : 'rgba(12, 42, 64, 0.68)';

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none relative flex h-full w-full items-center justify-center"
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
        className="font-editorial-num absolute text-[10px] font-medium tracking-[0.06em] sm:text-[12.5px]"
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

  const standTilt = useTilt3D<HTMLDivElement>({
    maxTilt: 6,
    touchTilt: 4,
    pressScale: 0.996,
  });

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

  const deepSlabStyle = isCelebration
    ? {
        background:
          'linear-gradient(155deg, rgba(16, 42, 74, 0.78) 0%, rgba(10, 25, 48, 0.84) 55%, rgba(30, 42, 64, 0.76) 100%)',
        borderColor: 'rgba(124, 200, 232, 0.34)',
        boxShadow: '0 12px 26px -12px rgba(2, 8, 20, 0.82)',
      }
    : theme === 'valigia'
      ? {
          background:
            'linear-gradient(155deg, rgba(224, 216, 234, 0.72) 0%, rgba(214, 202, 186, 0.68) 100%)',
          borderColor: 'rgba(116, 98, 148, 0.28)',
          boxShadow: '0 10px 22px -12px rgba(72, 58, 42, 0.28)',
        }
      : {
          background:
            'linear-gradient(155deg, rgba(176, 224, 242, 0.64) 0%, rgba(242, 206, 212, 0.6) 100%)',
          borderColor: 'rgba(20, 127, 168, 0.25)',
          boxShadow: '0 10px 24px -12px rgba(20, 127, 168, 0.26)',
        };

  const midSlabStyle = isCelebration
    ? {
        background:
          'linear-gradient(155deg, rgba(24, 58, 98, 0.56) 0%, rgba(14, 34, 62, 0.52) 100%)',
        borderColor: 'rgba(233, 213, 161, 0.26)',
      }
    : theme === 'valigia'
      ? {
          background:
            'linear-gradient(155deg, rgba(245, 240, 231, 0.78) 0%, rgba(226, 218, 238, 0.68) 100%)',
          borderColor: 'rgba(140, 123, 104, 0.24)',
        }
      : {
          background:
            'linear-gradient(155deg, rgba(224, 244, 252, 0.76) 0%, rgba(250, 229, 232, 0.64) 100%)',
          borderColor: 'rgba(124, 200, 232, 0.36)',
        };

  const innerBevelClass = isCelebration
    ? 'border-[#B6E8F9]/22 border-t-[#E9D5A1]/40 border-b-[#7CC8E8]/34'
    : theme === 'valigia'
      ? 'border-[#8C7B68]/18 border-t-[#FFFDF8]/95 border-b-[#BCB0D4]/55'
      : 'border-white/75 border-b-[#F6D5D8]/90';

  const topSpecularStyle = isCelebration
    ? 'linear-gradient(90deg, transparent 4%, rgba(233, 213, 161, 0.55) 28%, rgba(182, 232, 249, 0.72) 55%, transparent 96%)'
    : theme === 'valigia'
      ? 'linear-gradient(90deg, transparent 4%, rgba(255, 253, 248, 0.96) 34%, rgba(214, 204, 232, 0.7) 64%, transparent 96%)'
      : 'linear-gradient(90deg, transparent 4%, rgba(255, 255, 255, 0.98) 42%, rgba(246, 213, 216, 0.72) 72%, transparent 96%)';

  const bottomEdgeGleamStyle = isCelebration
    ? 'linear-gradient(90deg, transparent 6%, rgba(124, 200, 232, 0.45) 38%, rgba(233, 213, 161, 0.38) 66%, transparent 94%)'
    : theme === 'valigia'
      ? 'linear-gradient(90deg, transparent 6%, rgba(214, 204, 232, 0.65) 40%, rgba(140, 123, 104, 0.25) 68%, transparent 94%)'
      : 'linear-gradient(90deg, transparent 6%, rgba(124, 200, 232, 0.48) 38%, rgba(246, 213, 216, 0.85) 68%, transparent 94%)';

  const causticShadowStyle = isCelebration
    ? 'radial-gradient(ellipse at 50% 50%, rgba(124, 200, 232, 0.34) 0%, rgba(233, 213, 161, 0.14) 44%, transparent 74%)'
    : theme === 'valigia'
      ? 'radial-gradient(ellipse at 50% 50%, rgba(116, 98, 148, 0.2) 0%, rgba(140, 123, 104, 0.14) 46%, transparent 75%)'
      : 'radial-gradient(ellipse at 50% 50%, rgba(20, 127, 168, 0.2) 0%, rgba(246, 213, 216, 0.3) 48%, transparent 76%)';

  const sealDiscStyle = isCelebration
    ? {
        background:
          'linear-gradient(145deg, rgba(24, 58, 98, 0.84) 0%, rgba(10, 26, 48, 0.82) 100%)',
        borderColor: 'rgba(182, 232, 249, 0.42)',
        boxShadow:
          '0 10px 24px -8px rgba(2, 8, 20, 0.72), 0 0 18px -6px rgba(124, 200, 232, 0.4), inset 0 1px 0 rgba(233, 213, 161, 0.45)',
      }
    : theme === 'valigia'
      ? {
          background:
            'linear-gradient(145deg, rgba(255, 253, 248, 0.92) 0%, rgba(238, 232, 246, 0.84) 100%)',
          borderColor: 'rgba(140, 123, 104, 0.34)',
          boxShadow:
            '0 10px 22px -10px rgba(72, 58, 42, 0.28), inset 0 1px 0 rgba(255, 255, 252, 0.96)',
        }
      : {
          background:
            'linear-gradient(145deg, rgba(255, 255, 255, 0.9) 0%, rgba(232, 246, 252, 0.8) 65%, rgba(252, 234, 236, 0.78) 100%)',
          borderColor: 'rgba(255, 255, 255, 0.94)',
          boxShadow:
            '0 10px 22px -10px rgba(20, 127, 168, 0.28), 0 0 0 1px rgba(20, 127, 168, 0.16), inset 0 1px 0 rgba(255, 255, 255, 0.98)',
        };

  const slotBorderClass = isCelebration
    ? 'border-[#9ED8F0]/22'
    : theme === 'valigia'
      ? 'border-[#8C7B68]/24'
      : 'border-[#147FA8]/20';

  const slotWallClass = isCelebration
    ? 'border-t-black/45 border-x-black/22 border-b-[#B6E8F9]/22'
    : theme === 'valigia'
      ? 'border-t-[#544636]/14 border-x-[#544636]/[0.07] border-b-[#FFFDF8]/88'
      : 'border-t-[#0F2638]/10 border-x-[#0F2638]/[0.05] border-b-white/82';

  const slotCatchlightStyle = isCelebration
    ? 'linear-gradient(90deg, transparent 8%, rgba(200, 236, 250, 0.52) 50%, transparent 92%)'
    : theme === 'valigia'
      ? 'linear-gradient(90deg, transparent 8%, rgba(255, 253, 248, 0.95) 50%, transparent 92%)'
      : 'linear-gradient(90deg, transparent 8%, rgba(255, 255, 255, 0.94) 50%, transparent 92%)';

  const slotTopSheenStyle = isCelebration
    ? 'linear-gradient(180deg, rgba(165, 220, 242, 0.12) 0%, transparent 100%)'
    : theme === 'valigia'
      ? 'linear-gradient(180deg, rgba(255, 253, 248, 0.34) 0%, transparent 100%)'
      : 'linear-gradient(180deg, rgba(255, 255, 255, 0.38) 0%, transparent 100%)';

  const slotMidHairlineColor = isCelebration
    ? 'rgba(165, 220, 242, 0.1)'
    : theme === 'valigia'
      ? 'rgba(140, 123, 104, 0.12)'
      : 'rgba(20, 127, 168, 0.11)';

  const wordmarkShadow = isCelebration
    ? 'drop-shadow(0 8px 16px rgba(124, 200, 232, 0.24))'
    : theme === 'valigia'
      ? 'drop-shadow(0 5px 8px rgba(64, 52, 38, 0.12))'
      : 'drop-shadow(0 6px 10px rgba(20, 127, 168, 0.16))';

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
      className={`relative flex min-h-[100svh] w-full flex-col justify-between overflow-x-clip transition-colors duration-700 ${
        isCelebration ? 'theme-twilight-3d' : ''
      } ${topPadding} pb-10 sm:pb-12`}
      style={{
        background: heroBackground,
        color: inkColor,
      }}
    >
      <HeroCanvas ref={canvasRef} theme={theme} isCelebration={isCelebration} />

      {/* Crisp architectural frame (flat compositing over canvas) */}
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
        <div className="flex flex-col items-end gap-1 pt-1 text-right">
          <span className={`font-editorial-meta text-[9.5px] tracking-[0.22em] uppercase opacity-80 sm:text-[10.5px] ${labelInkClass}`}>
            ED. 2027 · 05.15
          </span>
          <span
            aria-hidden="true"
            className="h-px w-10 opacity-45 sm:w-14"
            style={{
              backgroundColor: isCelebration
                ? '#7CC8E8'
                : theme === 'valigia'
                  ? '#8C7B68'
                  : '#147FA8',
            }}
          />
        </div>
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

      {/* Center Editorial Content — 3D Transparent Acrylic Commemorative Stand */}
      <div className="relative z-10 mx-auto my-auto flex w-full max-w-4xl flex-col items-center px-5 py-4 text-center sm:px-10">
        <div className="perspective-far relative mt-5 w-full max-w-[780px] sm:mt-4">
          {/* Anchored desk caustic reflection beneath the floating stand */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-3.5 left-1/2 h-4 w-[82%] -translate-x-1/2 rounded-full sm:-bottom-4 sm:h-5"
            style={{ background: causticShadowStyle }}
          />

          {/* Tilting preserve-3d stand plane (never clip overflow here so translateZ pops in true 3D) */}
          <div
            ref={standTilt.ref}
            style={standTilt.style}
            {...standTilt.handlers}
            className={`tilt-3d-plane preserve-3d relative w-full rounded-[18px] sm:rounded-[22px] ${
              !standTilt.isInteracting ? 'animate-float-3d-subtle' : ''
            }`}
          >
            {/* Extruded optical acrylic thickness — deep rear slab */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-[18px] border sm:rounded-[22px]"
              style={{
                ...deepSlabStyle,
                transform: 'translate3d(0px, 6px, -12px)',
              }}
            />

            {/* Extruded optical acrylic thickness — mid chamfer slab */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-[18px] border sm:rounded-[22px]"
              style={{
                ...midSlabStyle,
                transform: 'translate3d(0px, 3px, -6px)',
              }}
            />

            {/* Primary translucent acrylic front plate (zero blur filter for clean mobile compositing) */}
            <div
              aria-hidden="true"
              className="acrylic-stage-3d pointer-events-none absolute inset-0 rounded-[18px] sm:rounded-[22px]"
              style={{ transform: 'translateZ(0px)' }}
            />

            {/* Dedicated clipping sibling for diagonal sheen & dynamic pointer glare */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 overflow-hidden rounded-[18px] sm:rounded-[22px]"
              style={{ transform: 'translateZ(1px)' }}
            >
              {/* Static diagonal optical acrylic sheen */}
              <div
                className="absolute inset-0"
                style={{
                  background: isCelebration
                    ? 'linear-gradient(124deg, transparent 10%, rgba(182, 232, 249, 0.08) 28%, rgba(255, 255, 255, 0.11) 33%, transparent 44%, transparent 66%, rgba(233, 213, 161, 0.07) 75%, transparent 86%)'
                    : 'linear-gradient(124deg, transparent 8%, rgba(255, 255, 255, 0.24) 24%, rgba(255, 255, 255, 0.44) 30%, transparent 42%, transparent 64%, rgba(255, 255, 255, 0.2) 72%, transparent 84%)',
                }}
              />
              {/* Pointer-reactive specular glare */}
              <div className="surface-glare-3d" />
              {/* Top laser-cut rim catchlight */}
              <span
                className="absolute inset-x-5 top-0 h-[1.5px]"
                style={{ background: topSpecularStyle }}
              />
              {/* Bottom chamfer optical gleam */}
              <span
                className="absolute inset-x-6 bottom-0 h-[2px]"
                style={{ background: bottomEdgeGleamStyle }}
              />
            </div>

            {/* Inner chamfered bevel border frame */}
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-[6px] rounded-[13px] border sm:inset-[8px] sm:rounded-[16px] ${innerBevelClass}`}
              style={{ transform: 'translateZ(2px)' }}
            />

            {/* 4 corner machined acrylic fastener ticks / standoffs */}
            <CornerFastener positionClass="top-3 left-3 sm:top-4 sm:left-4" isCelebration={isCelebration} theme={theme} />
            <CornerFastener positionClass="top-3 right-3 sm:top-4 sm:right-4" isCelebration={isCelebration} theme={theme} />
            <CornerFastener positionClass="bottom-3 left-3 sm:bottom-4 sm:left-4" isCelebration={isCelebration} theme={theme} />
            <CornerFastener positionClass="bottom-3 right-3 sm:bottom-4 sm:right-4" isCelebration={isCelebration} theme={theme} />

            {/* la valigia delicate lavender washi tape tabs on opposing diagonal corners */}
            {!isCelebration && theme === 'valigia' && (
              <>
                <span
                  aria-hidden="true"
                  className="washi-tape-serrated pointer-events-none absolute -top-2.5 left-7 z-20 h-[17px] w-[54px] rounded-[1px] sm:left-10 sm:h-[19px] sm:w-[62px]"
                  style={{ transform: 'translateZ(13px) rotate(-3deg)' }}
                />
                <span
                  aria-hidden="true"
                  className="washi-tape-serrated pointer-events-none absolute -bottom-2.5 right-7 z-20 h-[17px] w-[54px] rounded-[1px] sm:right-10 sm:h-[19px] sm:w-[62px]"
                  style={{ transform: 'translateZ(13px) rotate(2.5deg)' }}
                />
              </>
            )}

            {/* Floating acrylic seal medallion */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-9 right-7 z-20 flex h-[54px] w-[54px] items-center justify-center rounded-full border p-[2px] sm:-top-10 sm:right-10 sm:h-[76px] sm:w-[76px] sm:p-[3px]"
              style={{
                ...sealDiscStyle,
                transform: 'translateZ(14px)',
              }}
            >
              <RotatingSealSvg isCelebration={isCelebration} theme={theme} />
            </div>

            {/* Stand foreground content (all intermediate wrappers keep preserve-3d) */}
            <div className="preserve-3d relative z-10 flex w-full flex-col items-center px-2 pt-9 pb-6 sm:px-9 sm:pt-10 sm:pb-8 md:px-12">
              <p
                className={`font-editorial-meta mb-2.5 text-[9.5px] font-medium tracking-[0.28em] sm:mb-4 sm:text-[10.5px] ${labelInkClass}`}
                style={{ transform: 'translateZ(10px)' }}
              >
                {isCelebration ? t.celebrationEyebrow : t.heroEyebrow}
              </p>

              {!isCelebration ? (
                <div className="preserve-3d flex w-full flex-col items-center">
                  {/* Layered CD-booklet Art-Title Lockup (100% real local .woff2 webfonts, zero SVG Hanzi paths) */}
                  <div className="preserve-3d relative flex flex-col items-center pt-2 sm:pt-3">
                    <span
                      aria-hidden="true"
                      className="font-script-flourish pointer-events-none select-none absolute -top-2 left-1/2 whitespace-nowrap text-[42px] leading-none sm:-top-3 sm:text-[60px] lg:-top-4 lg:text-[74px]"
                      style={{
                        color:
                          theme === 'valigia'
                            ? 'rgba(116, 98, 148, 0.24)'
                            : 'rgba(20, 127, 168, 0.2)',
                        transform: 'translateX(-50%) translateZ(8px) rotate(-2.5deg)',
                      }}
                    >
                      Yoshino Aoyama
                    </span>

                    <h1 className="preserve-3d relative z-10 flex flex-col items-center">
                      <span
                        className={`font-art-title block text-[38px] leading-[1.15] font-normal tracking-[0.18em] sm:text-[56px] sm:tracking-[0.22em] lg:text-[66px] ${
                          theme === 'valigia' ? 'hero-wordmark-valigia' : 'hero-wordmark-fluctus'
                        }`}
                        style={{
                          transform: 'translateZ(26px)',
                          filter: wordmarkShadow,
                        }}
                      >
                        青山吉能
                      </span>
                      <span
                        className="mt-2 flex items-center justify-center gap-3 sm:mt-3 sm:gap-4"
                        style={{ transform: 'translateZ(16px)' }}
                      >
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

                  {/* Recessed 3D depth glass countdown slots */}
                  <div
                    aria-live="off"
                    className="preserve-3d mt-6 grid w-full max-w-2xl grid-cols-4 gap-1.5 sm:mt-9 sm:gap-3"
                    style={{ transform: 'translateZ(12px)' }}
                  >
                    {blocks.map((block) => (
                      <div
                        key={block.key}
                        className={`recessed-slot-3d relative flex min-w-0 flex-col items-center justify-center overflow-hidden rounded-[8px] border px-0.5 py-3.5 sm:rounded-[12px] sm:px-2 sm:py-6 ${slotBorderClass}`}
                      >
                        {/* Top glass specular catchlight strip */}
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px]"
                          style={{ background: slotCatchlightStyle }}
                        />
                        {/* Soft recessed upper sheen fade */}
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-x-0 top-0 h-[44%]"
                          style={{ background: slotTopSheenStyle }}
                        />
                        {/* Inner depth wall bevel frame */}
                        <span
                          aria-hidden="true"
                          className={`pointer-events-none absolute inset-[1px] rounded-[7px] border sm:rounded-[11px] ${slotWallClass}`}
                        />
                        {/* Optical split-glass midpoint hairline */}
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-x-2 top-1/2 h-px"
                          style={{ backgroundColor: slotMidHairlineColor }}
                        />

                        <div className="relative z-10 flex flex-col items-center">
                          <span
                            className="font-countdown inline-flex items-center justify-center text-[32px] font-normal leading-[1.12] tracking-normal min-[380px]:text-[36px] sm:text-[56px] lg:text-[68px]"
                            aria-label={block.value}
                          >
                            {block.value.split('').map((ch, digitIdx) => (
                              <span
                                key={`${block.key}-${digitIdx}`}
                                className="inline-flex w-[0.57em] shrink-0 justify-center overflow-hidden py-0.5"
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
                          <span className={`font-editorial-meta mt-2 text-[8.5px] font-medium tracking-[0.18em] sm:mt-3.5 sm:text-[10.5px] sm:tracking-[0.24em] ${labelInkClass}`}>
                            {block.label}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>

                  <p
                    className={`font-editorial-num mt-4 text-[13.5px] font-normal tracking-[0.22em] sm:mt-6 sm:text-[15px] sm:tracking-[0.24em] ${subInkClass}`}
                    style={{ transform: 'translateZ(10px)' }}
                  >
                    {t.heroCountdownLine}
                  </p>
                </div>
              ) : (
                <div
                  id="celebration-centerpiece"
                  className="preserve-3d relative flex w-full flex-col items-center py-3 sm:py-7"
                >
                  <span
                    aria-hidden="true"
                    className="font-script-flourish pointer-events-none select-none mb-1 text-[34px] leading-none text-[#E9D5A1]/85 sm:text-[46px]"
                    style={{ transform: 'translateZ(10px) rotate(-2deg)' }}
                  >
                    May 15, 2027
                  </span>

                  <h1
                    className="hero-wordmark-night relative font-display-serif text-[36px] font-light leading-[1.12] tracking-[0.04em] sm:text-[58px] lg:text-[70px]"
                    style={{
                      transform: 'translateZ(24px)',
                      filter: wordmarkShadow,
                    }}
                  >
                    Happy Birthday,{' '}
                    <span className="block italic font-normal sm:inline">
                      Yoshino Aoyama
                    </span>
                  </h1>

                  <div
                    aria-hidden="true"
                    className="relative my-5 flex items-center justify-center gap-3 sm:my-7"
                    style={{ transform: 'translateZ(16px)' }}
                  >
                    <span className="h-px w-10 bg-gradient-to-r from-transparent to-[#7CC8E8]/80 sm:w-14" />
                    <span className="h-1.5 w-1.5 rotate-45 border border-[#E9D5A1]/75 bg-[#7CC8E8]/40" />
                    <span className="h-px w-10 bg-gradient-to-l from-transparent to-[#E9D5A1]/75 sm:w-14" />
                  </div>

                  <p
                    className="font-editorial-serif relative max-w-md px-2 text-[13.5px] leading-relaxed tracking-[0.08em] text-[#D7ECF7] sm:text-[15.5px]"
                    style={{ transform: 'translateZ(14px)' }}
                  >
                    {t.celebrationSub}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        <HeroStarlightControls
          lang={lang}
          theme={theme}
          isCelebration={isCelebration}
          candles={candles}
          lighting={lighting}
          onLightUp={onLightUp}
        />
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
