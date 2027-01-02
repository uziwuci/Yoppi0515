import { useRef, type PointerEvent, type RefObject } from 'react';
import { ArrowDown, Plane } from 'lucide-react';
import type { CountdownParts, Lang, ThemeMode } from '../types';
import { COPY } from '../data/i18n';
import { HeroCanvas, type HeroCanvasHandle } from './HeroCanvas';
import { SplitFlapCountdown } from './SplitFlapCountdown';
import { FlightRouteControls } from './FlightRouteControls';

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

function BoardingStampSvg({ isNight }: { isNight: boolean }) {
  const ink = isNight ? 'var(--accent-runway)' : 'var(--accent-primary)';
  const subtleInk = isNight
    ? 'rgba(229, 209, 162, 0.56)'
    : 'rgba(14, 120, 163, 0.45)';

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 100 100"
      className="h-11 w-11 shrink-0 -rotate-[8deg] sm:h-14 sm:w-14"
      fill="none"
    >
      <circle cx="50" cy="50" r="45" stroke={ink} strokeWidth="2.1" strokeOpacity="0.88" />
      <circle
        cx="50"
        cy="50"
        r="39"
        stroke={subtleInk}
        strokeWidth="0.9"
        strokeDasharray="2.5 2.5"
      />
      <line x1="16" y1="36" x2="84" y2="36" stroke={subtleInk} strokeWidth="1" />
      <line x1="16" y1="64" x2="84" y2="64" stroke={subtleInk} strokeWidth="1" />
      <text
        x="50"
        y="29"
        textAnchor="middle"
        fill={ink}
        fillOpacity="0.9"
        fontSize="10.5"
        fontWeight="600"
        letterSpacing="2.2"
        fontFamily='"DM Sans", sans-serif'
      >
        TYO
      </text>
      <text
        x="50"
        y="57.5"
        textAnchor="middle"
        fill={ink}
        fontSize="21"
        fontWeight="700"
        letterSpacing="0.8"
        fontFamily='"DM Sans", sans-serif'
      >
        05.15
      </text>
      <text
        x="50"
        y="78"
        textAnchor="middle"
        fill={ink}
        fillOpacity="0.82"
        fontSize="9.5"
        fontWeight="600"
        letterSpacing="1.8"
        fontFamily='"DM Sans", sans-serif'
      >
        2027
      </text>
    </svg>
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
  const isNight = isCelebration || theme === 'valigia';

  const topPadding = previewActive
    ? 'pt-[132px] sm:pt-[116px]'
    : 'pt-[72px] sm:pt-24';

  const marginaliaText = isCelebration
    ? t.heroMarginaliaCelebration
    : theme === 'valigia'
      ? t.heroMarginaliaValigia
      : t.heroMarginaliaFluctus;

  const cabinLabel = isNight ? 'TWILIGHT' : 'CLEAR SKY';

  const handlePointerDown = (e: PointerEvent<HTMLElement>) => {
    const target = e.target as HTMLElement;
    if (target.closest('button, a')) return;
    const rect = sectionRef.current?.getBoundingClientRect();
    if (!rect) return;
    canvasRef.current?.emitRipple(e.clientX - rect.left, e.clientY - rect.top);
  };

  return (
    <section
      id="top"
      ref={sectionRef}
      onPointerDown={handlePointerDown}
      className={`relative flex min-h-[100svh] w-full flex-col justify-between overflow-x-clip transition-colors duration-500 ${topPadding} pb-24 sm:pb-16 ${
        isCelebration ? 'flight-twilight-scope' : ''
      }`}
      style={{
        background: 'var(--hero-bg)',
        color: 'var(--ink-primary)',
      }}
    >
      <HeroCanvas ref={canvasRef} theme={theme} isCelebration={isCelebration} />

      {/* Centered Commemorative Boarding Pass */}
      <div className="relative z-10 mx-auto my-auto w-full px-3.5 py-2 sm:px-6 sm:py-4">
        <div className="bp-ticket mx-auto w-full max-w-[740px]">
          {/* Upper Ticket: Flight Identity, Headline & Countdown */}
          <div className="bp-upper">
            <div aria-hidden="true" className="bp-airmail-stripe w-full" />

            {/* Header Metadata Strip */}
            <div className="flex items-center justify-between gap-2 border-b border-[var(--border-hairline)] px-4 pt-3 pb-2.5 sm:px-8 sm:pt-5 sm:pb-3">
              <div className="min-w-0 flex-1 text-left">
                <div className="flex items-center gap-1.5 text-[var(--ink-primary)]">
                  <Plane
                    className="h-3.5 w-3.5 shrink-0"
                    strokeWidth={1.6}
                    style={{ color: 'var(--accent-primary)' }}
                  />
                  <span className="font-editorial-meta text-[10px] font-semibold tracking-[0.18em] sm:text-[11px]">
                    FLIGHT YP-0515
                  </span>
                </div>
                <p className="font-editorial-meta mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[8.5px] tracking-[0.13em] text-[var(--ink-muted)] sm:text-[9.5px] sm:tracking-[0.16em]">
                  <span className="whitespace-nowrap">BOARDING TO 2027.05.15</span>
                  <span aria-hidden="true" className="opacity-50">
                    ·
                  </span>
                  <span className="whitespace-nowrap">GATE 05</span>
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-2 sm:gap-3">
                <span
                  className="font-editorial-meta inline-flex items-center gap-1.5 rounded-[4px] border border-[var(--border-hairline)] px-1.5 py-0.5 text-[8px] font-medium tracking-[0.18em] text-[var(--ink-secondary)] whitespace-nowrap sm:px-2 sm:py-1 sm:text-[9px]"
                  style={{ backgroundColor: 'var(--surface-chip)' }}
                >
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 rounded-full"
                    style={{
                      backgroundColor: isNight
                        ? 'var(--accent-runway)'
                        : 'var(--accent-primary)',
                    }}
                  />
                  {cabinLabel}
                </span>
                <BoardingStampSvg isNight={isNight} />
              </div>
            </div>

            {/* Main Ticket Body */}
            <div className="px-4 py-3.5 text-center sm:px-8 sm:py-6">
              <p className="font-editorial-meta text-[9px] font-medium tracking-[0.26em] text-[var(--ink-muted)] sm:text-[10px]">
                {t.heroEyebrow}
              </p>

              {!isCelebration ? (
                <>
                  <h1 className="font-art-title mt-1.5 text-[38px] font-normal leading-[1.08] tracking-[0.1em] text-[var(--ink-primary)] sm:mt-2 sm:text-[54px] lg:text-[62px]">
                    青山吉能
                  </h1>

                  {/* Route Pill & Subtitle */}
                  <div className="mt-2 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 sm:mt-3 sm:gap-x-3">
                    <span className="inline-flex shrink-0 items-center gap-1.5 text-[var(--ink-primary)]">
                      <span
                        className="font-editorial-meta rounded-[3px] border border-[var(--border-hairline)] px-1.5 py-0.5 text-[9px] font-semibold tracking-[0.14em] sm:text-[10px]"
                        style={{ backgroundColor: 'var(--surface-soft)' }}
                      >
                        TYO
                      </span>
                      <span className="inline-flex items-center gap-1" aria-hidden="true">
                        <span className="h-px w-4 border-t border-dashed border-[var(--border-perforation)] sm:w-7" />
                        <Plane
                          className="h-3 w-3 shrink-0"
                          strokeWidth={1.6}
                          style={{ color: 'var(--accent-primary)' }}
                        />
                        <span className="h-px w-4 border-t border-dashed border-[var(--border-perforation)] sm:w-7" />
                      </span>
                      <span
                        className="font-editorial-meta rounded-[3px] border border-[var(--border-hairline)] px-1.5 py-0.5 text-[9px] font-semibold tracking-[0.14em] sm:text-[10px]"
                        style={{ backgroundColor: 'var(--surface-soft)' }}
                      >
                        05.15
                      </span>
                    </span>

                    <span
                      aria-hidden="true"
                      className="hidden h-3 w-px bg-[var(--border-hairline)] sm:inline-block"
                    />

                    <span className="font-editorial-serif text-[12px] tracking-[0.14em] text-[var(--ink-secondary)] sm:text-[13px]">
                      {t.heroSubtitle}
                    </span>
                  </div>

                  <p className="font-editorial-serif mt-1.5 text-[10.5px] leading-snug tracking-[0.14em] text-[var(--ink-muted)] sm:mt-2 sm:text-[11.5px]">
                    {marginaliaText}
                  </p>

                  <div
                    aria-hidden="true"
                    className="bp-metallic-rule mx-auto my-3 w-full max-w-[540px] sm:my-5"
                  />

                  <SplitFlapCountdown
                    countdown={countdown}
                    lang={lang}
                    isNight={isNight}
                  />
                </>
              ) : (
                <div
                  id="celebration-centerpiece"
                  className="flex flex-col items-center pt-2 sm:pt-3"
                >
                  <span
                    className="font-editorial-meta inline-flex items-center gap-1.5 rounded-full border border-[var(--border-accent)] px-2.5 py-0.5 text-[9px] font-semibold tracking-[0.22em] sm:text-[10px]"
                    style={{
                      backgroundColor: 'var(--accent-sky-soft)',
                      color: 'var(--accent-runway)',
                    }}
                  >
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: 'var(--accent-runway)' }}
                    />
                    ARRIVED · MAY 15, 2027
                  </span>

                  <h1 className="font-display-serif mt-2.5 text-[32px] font-light leading-[1.1] tracking-[0.03em] text-[var(--ink-primary)] sm:mt-3 sm:text-[48px] lg:text-[56px]">
                    Happy Birthday,{' '}
                    <span className="block font-normal italic sm:inline">
                      Yoshino Aoyama
                    </span>
                  </h1>

                  <p className="font-editorial-serif mt-2 text-[10.5px] tracking-[0.14em] text-[var(--ink-muted)] sm:text-[11.5px]">
                    {marginaliaText}
                  </p>

                  <div
                    aria-hidden="true"
                    className="bp-metallic-rule mx-auto my-3 w-full max-w-[540px] sm:my-4"
                  />

                  <p className="font-editorial-serif max-w-md text-[12.5px] leading-relaxed tracking-[0.08em] text-[var(--ink-secondary)] sm:text-[14.5px]">
                    {t.celebrationSub}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Perforated Tear Line (transparent side semicircle notches) */}
          <div className="bp-perforation px-3.5 sm:px-4" aria-hidden="true">
            <div className="bp-perforation-line relative flex items-center justify-center">
              <span className="font-editorial-meta bg-[var(--surface-card-solid)] px-2.5 text-[8px] font-medium tracking-[0.22em] whitespace-nowrap text-[var(--ink-muted)] uppercase sm:text-[9px]">
                BOARDING STUB · YP-0515
              </span>
            </div>
          </div>

          {/* Lower Stub: Light-Up Controls & Milestone Route */}
          <div className="bp-lower flex justify-center px-4 py-3.5 sm:px-8 sm:py-5">
            <FlightRouteControls
              lang={lang}
              theme={theme}
              isCelebration={isCelebration}
              candles={candles}
              lighting={lighting}
              onLightUp={onLightUp}
            />
          </div>
        </div>
      </div>

      {/* Minimal bottom scroll cue */}
      <div className="relative z-10 mt-3 flex justify-center sm:mt-5">
        <a
          href="#discography"
          aria-label="Scroll to discography"
          className="font-editorial-meta inline-flex min-h-[36px] items-center gap-1.5 text-[10px] tracking-[0.24em] text-[var(--ink-muted)] transition-colors hover:text-[var(--ink-primary)]"
        >
          <span>SCROLL</span>
          <ArrowDown className="h-3.5 w-3.5" strokeWidth={1.5} />
        </a>
      </div>
    </section>
  );
}
