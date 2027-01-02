import {
  forwardRef,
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

interface PulseEffect {
  id: number;
  kind: 'ripple' | 'light' | 'milestone';
  x: string;
  y: string;
}

const CELEBRATION_STARS: ReadonlyArray<{
  cx: number;
  cy: number;
  r: number;
  opacity: number;
  gold?: boolean;
}> = [
  { cx: 8, cy: 14, r: 1.1, opacity: 0.55 },
  { cx: 16, cy: 26, r: 0.85, opacity: 0.4 },
  { cx: 24, cy: 12, r: 1.4, opacity: 0.72, gold: true },
  { cx: 33, cy: 21, r: 0.9, opacity: 0.45 },
  { cx: 42, cy: 9, r: 1.2, opacity: 0.58 },
  { cx: 54, cy: 15, r: 1.5, opacity: 0.76, gold: true },
  { cx: 64, cy: 11, r: 0.95, opacity: 0.48 },
  { cx: 74, cy: 19, r: 1.25, opacity: 0.65 },
  { cx: 84, cy: 13, r: 1.4, opacity: 0.74, gold: true },
  { cx: 92, cy: 24, r: 0.9, opacity: 0.46 },
  { cx: 12, cy: 48, r: 1.0, opacity: 0.36 },
  { cx: 88, cy: 46, r: 1.1, opacity: 0.42 },
  { cx: 18, cy: 76, r: 1.2, opacity: 0.52, gold: true },
  { cx: 30, cy: 84, r: 0.85, opacity: 0.38 },
  { cx: 48, cy: 88, r: 1.15, opacity: 0.48 },
  { cx: 70, cy: 82, r: 1.3, opacity: 0.56, gold: true },
  { cx: 83, cy: 74, r: 0.95, opacity: 0.42 },
  { cx: 94, cy: 64, r: 0.85, opacity: 0.34 },
];

/**
 * Pure CSS + Static SVG atmospheric stage.
 * Zero <canvas>, zero persistent requestAnimationFrame loops — strictly 60fps.
 * Transient interactive pulses mount on-demand and auto-unmount cleanly.
 */
export const HeroCanvas = forwardRef<HeroCanvasHandle, HeroCanvasProps>(
  function HeroCanvas({ theme, isCelebration }, ref) {
    const [pulses, setPulses] = useState<PulseEffect[]>([]);
    const nextIdRef = useRef(1);
    const timersRef = useRef<Set<number>>(new Set());

    const pushPulse = (kind: PulseEffect['kind'], x: string, y: string, ttlMs: number) => {
      if (
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ) {
        return;
      }
      const id = nextIdRef.current++;
      setPulses((prev) => [...prev.slice(-5), { id, kind, x, y }]);
      const timer = window.setTimeout(() => {
        timersRef.current.delete(timer);
        setPulses((prev) => prev.filter((p) => p.id !== id));
      }, ttlMs);
      timersRef.current.add(timer);
    };

    useImperativeHandle(ref, () => ({
      emitLight: () => {
        const offsetPct = 36 + Math.round(Math.random() * 28);
        pushPulse('light', `${offsetPct}%`, '76%', 1140);
      },
      emitMilestone: () => {
        pushPulse('milestone', '50%', '50%', 1020);
      },
      emitRipple: (x: number, y: number) => {
        pushPulse('ripple', `${Math.round(x)}px`, `${Math.round(y)}px`, 960);
      },
    }));

    useEffect(() => {
      const timers = timersRef.current;
      return () => {
        timers.forEach((t) => window.clearTimeout(t));
        timers.clear();
      };
    }, []);

    const ringBorderColor = isCelebration
      ? 'rgba(157, 217, 243, 0.52)'
      : theme === 'valigia'
        ? 'rgba(130, 114, 168, 0.42)'
        : 'rgba(20, 127, 168, 0.36)';

    const orbGradient = isCelebration
      ? 'radial-gradient(circle, rgba(235,249,255,0.95) 0%, rgba(124,200,232,0.58) 38%, rgba(124,200,232,0) 72%)'
      : theme === 'valigia'
        ? 'radial-gradient(circle, rgba(255,253,248,0.96) 0%, rgba(184,168,214,0.62) 40%, rgba(184,168,214,0) 72%)'
        : 'radial-gradient(circle, rgba(255,255,255,0.98) 0%, rgba(124,200,232,0.62) 40%, rgba(124,200,232,0) 72%)';

    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        {/* Static Theme-Specific Atmospheric Layer (ZERO JS loop) */}
        {isCelebration ? (
          <>
            <div
              className="absolute inset-0"
              style={{
                background:
                  'radial-gradient(64% 48% at 50% 44%, rgba(124, 200, 232, 0.22) 0%, rgba(233, 213, 161, 0.06) 45%, transparent 74%)',
              }}
            />
            {CELEBRATION_STARS.map((star, idx) => (
              <span
                key={idx}
                className="absolute rounded-full"
                style={{
                  left: `${star.cx}%`,
                  top: `${star.cy}%`,
                  width: `${Math.round(star.r * 2.4 * 10) / 10}px`,
                  height: `${Math.round(star.r * 2.4 * 10) / 10}px`,
                  backgroundColor: star.gold ? '#F2DFB0' : '#D4EFFB',
                  opacity: star.opacity,
                }}
              />
            ))}
          </>
        ) : theme === 'valigia' ? (
          <>
            {/* Warm lavender top-right sunlit wash & gentle diagonal paper light */}
            <div
              className="absolute inset-0"
              style={{
                background:
                  'radial-gradient(58% 48% at 84% 18%, rgba(214, 204, 232, 0.44) 0%, rgba(214, 204, 232, 0.12) 55%, transparent 78%)',
              }}
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(112deg, transparent 10%, rgba(255, 255, 255, 0.34) 24%, transparent 38%, transparent 58%, rgba(214, 204, 232, 0.18) 72%, transparent 86%)',
              }}
            />
          </>
        ) : (
          <>
            {/* Fluctus Clear Sky zenith light + delicate static aqua-blush silk ribbons */}
            <div
              className="absolute inset-0"
              style={{
                background:
                  'radial-gradient(62% 48% at 18% 14%, rgba(255, 255, 255, 0.66) 0%, rgba(199, 237, 248, 0.2) 52%, transparent 76%)',
              }}
            />
            <svg
              viewBox="0 0 1200 420"
              preserveAspectRatio="none"
              className="absolute inset-x-0 bottom-0 h-[44%] w-full"
              fill="none"
            >
              <defs>
                <linearGradient id="fluctusRibbonA" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.46" />
                  <stop offset="55%" stopColor="#7CC8E8" stopOpacity="0.2" />
                  <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.06" />
                </linearGradient>
                <linearGradient id="fluctusRibbonB" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#7CC8E8" stopOpacity="0.18" />
                  <stop offset="55%" stopColor="#F6D5D8" stopOpacity="0.3" />
                  <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.06" />
                </linearGradient>
              </defs>
              <path
                d="M0 165 C 260 110, 520 225, 820 155 C 980 120, 1100 155, 1200 135 L1200 225 C 980 260, 740 190, 440 245 C 240 280, 110 235, 0 250 Z"
                fill="url(#fluctusRibbonA)"
              />
              <path
                d="M0 245 C 280 205, 560 305, 880 235 C 1020 205, 1120 235, 1200 220 L1200 315 C 960 345, 700 270, 420 325 C 220 365, 95 315, 0 330 Z"
                fill="url(#fluctusRibbonB)"
              />
            </svg>
          </>
        )}

        {/* On-Demand Pure-CSS Interactive Pulses */}
        {pulses.map((p) => {
          if (p.kind === 'light') {
            return (
              <div key={p.id}>
                <span
                  className="hero-orb-rise absolute h-14 w-14 rounded-full"
                  style={{ left: p.x, top: p.y, background: orbGradient }}
                />
                <span
                  className="hero-ring-expand absolute h-28 w-28 rounded-full border"
                  style={{
                    left: '50%',
                    top: '56%',
                    borderColor: ringBorderColor,
                  }}
                />
              </div>
            );
          }

          if (p.kind === 'milestone') {
            return (
              <div key={p.id}>
                <span
                  className="hero-milestone-sweep absolute h-40 w-40 rounded-full border-[1.5px]"
                  style={{
                    left: p.x,
                    top: p.y,
                    borderColor: ringBorderColor,
                  }}
                />
                <span
                  className="hero-milestone-sweep absolute h-56 w-56 rounded-full border"
                  style={{
                    left: p.x,
                    top: p.y,
                    borderColor: isCelebration
                      ? 'rgba(233, 213, 161, 0.45)'
                      : ringBorderColor,
                    animationDelay: '60ms',
                  }}
                />
              </div>
            );
          }

          return (
            <span
              key={p.id}
              className="hero-ring-expand absolute h-24 w-24 rounded-full border"
              style={{
                left: p.x,
                top: p.y,
                borderColor: ringBorderColor,
              }}
            />
          );
        })}
      </div>
    );
  },
);
