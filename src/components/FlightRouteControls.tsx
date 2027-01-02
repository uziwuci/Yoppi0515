import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Sparkles } from 'lucide-react';
import type { Lang, ThemeMode } from '../types';
import { COPY } from '../data/i18n';

export interface FlightRouteControlsProps {
  lang: Lang;
  theme: ThemeMode;
  isCelebration: boolean;
  candles: number;
  lighting: boolean;
  onLightUp: () => void;
}

const RAIL_MILESTONES = [515, 1996, 5150] as const;
const SWEEP_DURATION_MS = 700;

function computeRouteProgress(candles: number): number {
  const maxRail = RAIL_MILESTONES[RAIL_MILESTONES.length - 1];
  if (candles <= 0) return 0;
  if (candles >= maxRail) return 100;
  if (candles <= 515) return (candles / 515) * 33.33;
  if (candles <= 1996) return 33.33 + ((candles - 515) / (1996 - 515)) * 33.33;
  return 66.66 + ((candles - 1996) / (5150 - 1996)) * 33.34;
}

export function FlightRouteControls({
  lang,
  theme,
  isCelebration,
  candles,
  lighting,
  onLightUp,
}: FlightRouteControlsProps) {
  const t = COPY[lang];
  const [sweepTick, setSweepTick] = useState(0);
  const [checkedIn, setCheckedIn] = useState(false);
  const sweepTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (sweepTimerRef.current !== null) {
        window.clearTimeout(sweepTimerRef.current);
      }
    };
  }, []);

  const handleClick = () => {
    if (sweepTimerRef.current !== null) {
      window.clearTimeout(sweepTimerRef.current);
    }
    setSweepTick((prev) => prev + 1);
    setCheckedIn(true);
    sweepTimerRef.current = window.setTimeout(() => {
      setCheckedIn(false);
      sweepTimerRef.current = null;
    }, SWEEP_DURATION_MS);

    onLightUp();
  };

  const nextMilestone = RAIL_MILESTONES.find((m) => candles < m) ?? null;
  const progressPct = computeRouteProgress(candles);
  const planePct = Math.max(0, Math.min(98, progressPct));
  const checkInAccentColor = isCelebration
    ? 'var(--accent-runway)'
    : 'var(--accent-primary)';

  return (
    <div
      data-route-theme={theme}
      className="flex w-full max-w-[332px] flex-col items-center gap-2.5 sm:max-w-[360px] sm:gap-3"
    >
      {/* Check-In Starlight Button */}
      <button
        id="light-candle-btn"
        type="button"
        onClick={handleClick}
        disabled={lighting}
        className="group relative inline-flex min-h-[44px] items-center justify-center gap-2 overflow-hidden rounded-full border border-[var(--border-accent)] bg-[var(--accent-sky-soft)] px-6 text-[12.5px] font-medium tracking-[0.1em] text-[var(--ink-primary)] transition-colors duration-200 hover:border-[var(--accent-primary)] active:scale-[0.99] disabled:cursor-wait disabled:opacity-75 sm:min-h-[48px] sm:px-8 sm:text-[13.5px]"
      >
        {checkedIn && sweepTick > 0 && (
          <span
            key={sweepTick}
            aria-hidden="true"
            className="checkin-beam pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-[var(--accent-sky)]/55 to-transparent"
          />
        )}

        <span
          aria-hidden="true"
          className="relative z-10 h-1.5 w-1.5 shrink-0 rounded-full transition-transform duration-200 group-hover:scale-125"
          style={{ backgroundColor: checkInAccentColor }}
        />

        {checkedIn ? (
          <CheckCircle2
            aria-hidden="true"
            className="relative z-10 h-3.5 w-3.5 shrink-0 text-[var(--accent-primary)] sm:h-4 sm:w-4"
            strokeWidth={1.75}
          />
        ) : (
          <Sparkles
            aria-hidden="true"
            className="relative z-10 h-3.5 w-3.5 shrink-0 text-[var(--accent-primary)] sm:h-4 sm:w-4"
            strokeWidth={1.6}
          />
        )}

        <span className="relative z-10 whitespace-nowrap">
          {lighting ? t.lightButtonBusy : t.lightButton}
        </span>

        <span
          aria-hidden="true"
          className="font-editorial-meta relative z-10 hidden border-l border-[var(--border-hairline)] pl-2 text-[9px] font-medium tracking-[0.16em] text-[var(--ink-muted)] uppercase sm:inline"
        >
          {isCelebration ? 'BOARDING' : 'CHECK-IN'}
        </span>
      </button>

      {/* Starlight Total Counter */}
      <p className="flex items-baseline gap-1.5 whitespace-nowrap text-[11px] leading-none tracking-[0.1em] text-[var(--ink-secondary)] sm:gap-2 sm:text-[12px]">
        <span>{t.lightTotalLabel}</span>
        <span
          id="candles-count-value"
          className="font-editorial-num text-[17px] font-medium leading-none text-[var(--ink-primary)] sm:text-[19px]"
        >
          {candles.toLocaleString()}
        </span>
        <span>{t.lightTotalUnit}</span>
      </p>

      {/* Flight Route Progress Chart (0 -> 515 -> 1,996 -> 5,150) */}
      <div className="w-full pt-0.5">
        <div className="px-2.5">
          <div className="relative flex h-5 items-center">
            {/* Dashed airway base track */}
            <div
              aria-hidden="true"
              className="w-full border-t border-dashed border-[var(--border-perforation)]"
            />

            {/* Solid flown route line */}
            <div
              aria-hidden="true"
              className="absolute left-0 top-1/2 h-[2px] -translate-y-1/2 rounded-full bg-[var(--accent-primary)] transition-[width] duration-500"
              style={{ width: `${progressPct}%` }}
            />

            {/* Origin station node (0) */}
            <span
              aria-hidden="true"
              className="absolute left-0 top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[var(--accent-primary)] bg-[var(--accent-primary)]"
            />

            {/* Waypoint station circles (515, 1996, 5150) */}
            {RAIL_MILESTONES.map((milestone, idx) => {
              const leftPct = idx === 0 ? 33.33 : idx === 1 ? 66.66 : 100;
              const reached = candles >= milestone;
              return (
                <span
                  key={milestone}
                  aria-hidden="true"
                  className={`absolute top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full border transition-colors duration-300 ${
                    reached
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)]'
                      : 'border-[var(--border-perforation)] bg-[var(--surface-card-solid)]'
                  }`}
                  style={{ left: `${leftPct}%` }}
                />
              );
            })}

            {/* Minimalist gliding airplane marker */}
            <svg
              aria-hidden="true"
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              className="pointer-events-none absolute top-1/2 z-10 -translate-x-1/2 -translate-y-1/2 transition-[left] duration-500"
              style={{ left: `${planePct}%` }}
            >
              <path
                d="M21 12L17.4 10.6L11.2 4.1L9.2 4.7L12.6 10.4L7.2 10.8L5.1 8.4L3.5 8.9L4.7 12L3.5 15.1L5.1 15.6L7.2 13.2L12.6 13.6L9.2 19.3L11.2 19.9L17.4 13.4L21 12Z"
                fill={checkInAccentColor}
                stroke="var(--surface-card-solid)"
                strokeWidth="1.2"
                strokeLinejoin="round"
                style={{ paintOrder: 'stroke fill' }}
              />
            </svg>
          </div>
        </div>

        {/* Scale ticks aligned with airway nodes */}
        <div className="px-2.5">
          <div className="font-editorial-num relative mt-0.5 h-3.5 w-full text-[9.5px] leading-none tracking-[0.06em]">
            <span className="absolute left-0 top-0 text-[var(--ink-secondary)]">
              0
            </span>
            <span
              className={`absolute top-0 -translate-x-1/2 ${
                candles >= RAIL_MILESTONES[0]
                  ? 'font-medium text-[var(--ink-primary)]'
                  : 'text-[var(--ink-muted)]'
              }`}
              style={{ left: '33.33%' }}
            >
              {RAIL_MILESTONES[0].toLocaleString()}
            </span>
            <span
              className={`absolute top-0 -translate-x-1/2 ${
                candles >= RAIL_MILESTONES[1]
                  ? 'font-medium text-[var(--ink-primary)]'
                  : 'text-[var(--ink-muted)]'
              }`}
              style={{ left: '66.66%' }}
            >
              {RAIL_MILESTONES[1].toLocaleString()}
            </span>
            <span
              className={`absolute right-0 top-0 ${
                candles >= RAIL_MILESTONES[2]
                  ? 'font-medium text-[var(--ink-primary)]'
                  : 'text-[var(--ink-muted)]'
              }`}
            >
              {RAIL_MILESTONES[2].toLocaleString()}
            </span>
          </div>
        </div>

        <p
          id="hero-milestone-caption"
          className="mt-2 text-center text-[10.5px] leading-snug tracking-[0.06em] text-[var(--ink-secondary)] sm:text-[11px]"
        >
          {nextMilestone
            ? t.milestoneProgressNext(nextMilestone, nextMilestone - candles)
            : t.milestoneProgressAllDone}
        </p>
      </div>
    </div>
  );
}
