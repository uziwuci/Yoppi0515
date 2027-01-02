import {
  forwardRef,
  Fragment,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import type { ThemeMode } from '../types';

export interface HeroCanvasHandle {
  emitLight: () => void;
  emitMilestone: () => void;
  emitRipple: (x: number, y: number) => void;
}

interface HeroCanvasProps {
  theme: ThemeMode;
  isCelebration: boolean;
}

type PulseKind = 'ripple' | 'light' | 'milestone';

interface PulseToken {
  id: number;
  kind: PulseKind;
  x: number;
  y: number;
  usePct: boolean;
  night: boolean;
}

interface StarCoord {
  cx: number;
  cy: number;
  r: number;
  opacity: number;
  color: string;
  flare?: boolean;
}

/**
 * 24 crisp static star coordinates distributed across zenith, lower horizon,
 * and outer desktop wings so both 390x844 mobile and wide viewports stay framed.
 */
const NIGHT_STARS: readonly StarCoord[] = [
  // Left wing (desktop)
  { cx: 92, cy: 112, r: 1.45, opacity: 0.78, color: '#E5D1A2', flare: true },
  { cx: 174, cy: 222, r: 0.9, opacity: 0.5, color: '#DCEEFB' },
  { cx: 248, cy: 136, r: 1.15, opacity: 0.64, color: '#A8DDF5' },
  { cx: 68, cy: 332, r: 1.1, opacity: 0.45, color: '#EEF6FC' },
  { cx: 312, cy: 286, r: 0.85, opacity: 0.46, color: '#DCEEFB' },
  { cx: 138, cy: 446, r: 1.5, opacity: 0.7, color: '#A8DDF5' },
  { cx: 226, cy: 536, r: 0.95, opacity: 0.4, color: '#E5D1A2' },
  // Center zenith & lower band (visible on mobile 390x844 and desktop)
  { cx: 432, cy: 84, r: 1.2, opacity: 0.62, color: '#DCEEFB' },
  { cx: 562, cy: 74, r: 1.05, opacity: 0.58, color: '#A8DDF5' },
  { cx: 608, cy: 128, r: 0.85, opacity: 0.48, color: '#EEF6FC' },
  { cx: 668, cy: 58, r: 1.45, opacity: 0.84, color: '#E5D1A2', flare: true },
  { cx: 746, cy: 102, r: 0.9, opacity: 0.54, color: '#DCEEFB' },
  { cx: 814, cy: 66, r: 1.25, opacity: 0.72, color: '#A8DDF5' },
  { cx: 866, cy: 134, r: 0.85, opacity: 0.46, color: '#EEF6FC' },
  { cx: 588, cy: 682, r: 1.0, opacity: 0.46, color: '#A8DDF5' },
  { cx: 716, cy: 718, r: 1.25, opacity: 0.56, color: '#E5D1A2' },
  { cx: 842, cy: 672, r: 0.9, opacity: 0.44, color: '#DCEEFB' },
  // Right wing (desktop)
  { cx: 1012, cy: 96, r: 1.1, opacity: 0.6, color: '#DCEEFB' },
  { cx: 1142, cy: 108, r: 1.5, opacity: 0.8, color: '#E5D1A2', flare: true },
  { cx: 1264, cy: 174, r: 0.95, opacity: 0.54, color: '#DCEEFB' },
  { cx: 1358, cy: 104, r: 1.15, opacity: 0.66, color: '#EEF6FC' },
  { cx: 1206, cy: 292, r: 1.35, opacity: 0.66, color: '#A8DDF5' },
  { cx: 1324, cy: 368, r: 0.85, opacity: 0.46, color: '#E5D1A2' },
  { cx: 1228, cy: 528, r: 1.0, opacity: 0.4, color: '#DCEEFB' },
];

const MAX_PULSES = 6;
const PULSE_LIFETIME_MS = 950;

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/**
 * Pure CSS + static inline SVG sky backdrop for FLIGHT 0515.
 * Zero <canvas>, zero requestAnimationFrame loops, zero continuous pointer listeners.
 * Transient CSS pulse rings and milestone sweep beams spawn strictly on demand.
 */
export const HeroCanvas = forwardRef<HeroCanvasHandle, HeroCanvasProps>(
  function HeroCanvas({ theme, isCelebration }, ref) {
    const isNight = isCelebration || theme === 'valigia';
    const isNightRef = useRef(isNight);
    const nextIdRef = useRef(1);
    const timersRef = useRef<Set<number>>(new Set());
    const [pulses, setPulses] = useState<PulseToken[]>([]);

    useEffect(() => {
      isNightRef.current = isNight;
    }, [isNight]);

    useEffect(() => {
      const timers = timersRef.current;
      return () => {
        timers.forEach((id) => window.clearTimeout(id));
        timers.clear();
      };
    }, []);

    const spawnPulse = (
      kind: PulseKind,
      x: number,
      y: number,
      usePct: boolean,
    ) => {
      if (prefersReducedMotion()) return;

      const id = nextIdRef.current;
      nextIdRef.current += 1;
      const token: PulseToken = {
        id,
        kind,
        x,
        y,
        usePct,
        night: isNightRef.current,
      };

      setPulses((prev) => {
        const next = [...prev, token];
        return next.length > MAX_PULSES ? next.slice(next.length - MAX_PULSES) : next;
      });

      const timerId = window.setTimeout(() => {
        timersRef.current.delete(timerId);
        setPulses((prev) => prev.filter((item) => item.id !== id));
      }, PULSE_LIFETIME_MS);

      timersRef.current.add(timerId);
    };

    useImperativeHandle(ref, () => ({
      emitLight: () => {
        spawnPulse('light', 50, 52, true);
      },
      emitMilestone: () => {
        spawnPulse('milestone', 50, 48, true);
      },
      emitRipple: (x: number, y: number) => {
        spawnPulse('ripple', x, y, false);
      },
    }));

    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        {/* Ambient sunlit zenith wash (Clear Sky) or soft night/runway ambient (Twilight) */}
        {isNight ? (
          <>
            <div
              className="absolute inset-0"
              style={{
                background:
                  'radial-gradient(64% 48% at 50% 8%, rgba(124, 200, 232, 0.14) 0%, rgba(124, 200, 232, 0) 70%), radial-gradient(58% 26% at 50% 80%, rgba(229, 209, 162, 0.10) 0%, rgba(229, 209, 162, 0) 72%)',
              }}
            />
            {/* Static 24-star sky + delicate great-circle night trajectory */}
            <svg
              viewBox="0 0 1440 800"
              preserveAspectRatio="xMidYMid slice"
              className="absolute inset-0 h-full w-full"
              fill="none"
            >
              <path
                d="M -60 500 Q 720 130 1500 500"
                stroke="rgba(168, 221, 245, 0.15)"
                strokeWidth="1"
                strokeDasharray="4 8"
              />
              <path
                d="M -40 584 Q 720 388 1480 584"
                stroke="rgba(229, 209, 162, 0.11)"
                strokeWidth="0.9"
              />
              {/* Subtle zenith waypoint diamond */}
              <path
                d="M 720 310 L 724 314 L 720 318 L 716 314 Z"
                fill="rgba(229, 209, 162, 0.36)"
              />
              {NIGHT_STARS.map((star, idx) => (
                <g key={idx}>
                  {star.flare && (
                    <path
                      d={`M ${star.cx} ${star.cy - 6} L ${star.cx} ${star.cy + 6} M ${star.cx - 6} ${star.cy} L ${star.cx + 6} ${star.cy}`}
                      stroke={star.color}
                      strokeOpacity={star.opacity * 0.45}
                      strokeWidth="0.7"
                    />
                  )}
                  <circle
                    cx={star.cx}
                    cy={star.cy}
                    r={star.r}
                    fill={star.color}
                    fillOpacity={star.opacity}
                  />
                </g>
              ))}
            </svg>

            {/* Fine runway horizon hairline with subtle champagne-gold center glow */}
            <div
              className="absolute inset-x-0 bottom-[22%] h-px"
              style={{
                background:
                  'linear-gradient(90deg, transparent 4%, rgba(168, 221, 245, 0.18) 26%, rgba(229, 209, 162, 0.56) 50%, rgba(168, 221, 245, 0.18) 74%, transparent 96%)',
              }}
            />
            <div className="absolute bottom-[calc(22%-2px)] left-1/2 flex -translate-x-1/2 items-center gap-6 opacity-50 sm:gap-10">
              <span
                className="h-[3px] w-[3px] rounded-full"
                style={{ backgroundColor: 'var(--accent-runway)' }}
              />
              <span
                className="h-[4px] w-[4px] rounded-full"
                style={{ backgroundColor: 'var(--accent-runway)' }}
              />
              <span
                className="h-px w-8 sm:w-14"
                style={{ backgroundColor: 'var(--accent-runway)' }}
              />
              <span
                className="h-[4px] w-[4px] rounded-full"
                style={{ backgroundColor: 'var(--accent-runway)' }}
              />
              <span
                className="h-[3px] w-[3px] rounded-full"
                style={{ backgroundColor: 'var(--accent-runway)' }}
              />
            </div>
          </>
        ) : (
          <>
            <div
              className="absolute inset-0"
              style={{
                background:
                  'radial-gradient(68% 52% at 50% 4%, rgba(255, 255, 255, 0.72) 0%, rgba(255, 255, 255, 0) 68%), radial-gradient(60% 34% at 80% 18%, rgba(106, 193, 230, 0.22) 0%, rgba(106, 193, 230, 0) 70%), radial-gradient(50% 24% at 50% 79%, rgba(14, 120, 163, 0.06) 0%, rgba(14, 120, 163, 0) 70%)',
              }}
            />

            {/* Ultra-delicate static flight-altitude arc SVG */}
            <svg
              viewBox="0 0 1440 800"
              preserveAspectRatio="xMidYMid slice"
              className="absolute inset-0 h-full w-full"
              fill="none"
            >
              <path
                d="M -60 510 Q 720 120 1500 510"
                stroke="rgba(14, 120, 163, 0.18)"
                strokeWidth="1"
                strokeDasharray="4 8"
              />
              <path
                d="M -20 578 Q 720 356 1460 578"
                stroke="rgba(14, 120, 163, 0.10)"
                strokeWidth="0.9"
              />
              {/* Subtle altitude waypoint ticks */}
              <path
                d="M 720 307 L 724 311 L 720 315 L 716 311 Z"
                fill="rgba(14, 120, 163, 0.28)"
              />
              <circle cx="348" cy="366" r="2.2" fill="rgba(14, 120, 163, 0.22)" />
              <circle cx="1092" cy="366" r="2.2" fill="rgba(14, 120, 163, 0.22)" />
              <line
                x1="720"
                y1="296"
                x2="720"
                y2="303"
                stroke="rgba(14, 120, 163, 0.22)"
                strokeWidth="0.9"
              />
            </svg>

            {/* Crisp horizontal horizon hairline */}
            <div
              className="absolute inset-x-0 bottom-[22%] h-px"
              style={{
                background:
                  'linear-gradient(90deg, transparent 4%, rgba(14, 120, 163, 0.12) 24%, rgba(14, 120, 163, 0.26) 50%, rgba(14, 120, 163, 0.12) 76%, transparent 96%)',
              }}
            />
          </>
        )}

        {/* Transient on-demand pulse bursts (zero idle animation) */}
        {pulses.map((pulse) => {
          const left = pulse.usePct ? `${pulse.x}%` : `${pulse.x}px`;
          const top = pulse.usePct ? `${pulse.y}%` : `${pulse.y}px`;
          const skyBorder = pulse.night
            ? 'rgba(168, 221, 245, 0.65)'
            : 'rgba(14, 120, 163, 0.45)';
          const runwayBorder = pulse.night
            ? 'rgba(229, 209, 162, 0.72)'
            : 'rgba(185, 142, 70, 0.52)';

          if (pulse.kind === 'milestone') {
            return (
              <Fragment key={pulse.id}>
                <span
                  className="hero-ring-expand pointer-events-none absolute h-[240px] w-[240px] rounded-full border"
                  style={{ left, top, borderColor: runwayBorder }}
                />
                <span
                  className="hero-ring-expand pointer-events-none absolute h-[380px] w-[380px] rounded-full border"
                  style={{
                    left,
                    top,
                    borderColor: skyBorder,
                    animationDelay: '30ms',
                  }}
                />
                <span
                  className="hero-milestone-beam pointer-events-none absolute inset-x-0 h-[1.5px]"
                  style={{
                    top: '48%',
                    background: pulse.night
                      ? 'linear-gradient(90deg, transparent 0%, rgba(168, 221, 245, 0.42) 30%, rgba(229, 209, 162, 0.92) 50%, rgba(168, 221, 245, 0.42) 70%, transparent 100%)'
                      : 'linear-gradient(90deg, transparent 0%, rgba(106, 193, 230, 0.35) 28%, rgba(14, 120, 163, 0.78) 50%, rgba(106, 193, 230, 0.35) 72%, transparent 100%)',
                  }}
                />
              </Fragment>
            );
          }

          const sizeClass =
            pulse.kind === 'light'
              ? 'h-[260px] w-[260px]'
              : 'h-[120px] w-[120px]';

          return (
            <span
              key={pulse.id}
              className={`hero-ring-expand pointer-events-none absolute rounded-full border ${sizeClass}`}
              style={{ left, top, borderColor: skyBorder }}
            />
          );
        })}
      </div>
    );
  },
);
