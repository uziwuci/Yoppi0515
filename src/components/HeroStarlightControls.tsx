import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Flame } from 'lucide-react';
import type { Lang, ThemeMode } from '../types';
import { COPY } from '../data/i18n';

export interface HeroStarlightControlsProps {
  lang: Lang;
  theme: ThemeMode;
  isCelebration: boolean;
  candles: number;
  lighting: boolean;
  onLightUp: () => void;
}

type CssVarStyle = CSSProperties & {
  '--btn-3d-edge'?: string;
  '--btn-3d-highlight'?: string;
  '--spark-angle'?: string;
};

const RAIL_MILESTONES = [515, 1996, 5150] as const;

const SPARK_RING = [
  { angle: '0deg', color: '#C9EEFA', shape: 'ray' },
  { angle: '45deg', color: '#E9D5A1', shape: 'dot' },
  { angle: '90deg', color: '#7CC8E8', shape: 'ray' },
  { angle: '135deg', color: '#F5E5B8', shape: 'dot' },
  { angle: '180deg', color: '#7CC8E8', shape: 'ray' },
  { angle: '225deg', color: '#E9D5A1', shape: 'dot' },
  { angle: '270deg', color: '#C9EEFA', shape: 'ray' },
  { angle: '315deg', color: '#D8B772', shape: 'dot' },
] as const;

export function HeroStarlightControls({
  lang,
  theme,
  isCelebration,
  candles,
  lighting,
  onLightUp,
}: HeroStarlightControlsProps) {
  const t = COPY[lang];
  const [burstKey, setBurstKey] = useState(0);
  const burstClearTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (burstClearTimerRef.current !== null) {
        window.clearTimeout(burstClearTimerRef.current);
      }
    };
  }, []);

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

  // Strict zero backdrop-blur / backdrop-filter over HeroCanvas.
  const buttonSurfaceClass = isCelebration
    ? 'border-[#A5DCF2]/58 border-t-[#D8F3FF]/78 text-white hover:border-[#D4F2FF]/90'
    : theme === 'valigia'
      ? 'border-[#3D6E8F]/48 border-t-[#FFFDF8] text-[#22272D] hover:border-[#2B4F69]/80'
      : 'border-[#147FA8]/50 border-t-white text-[#0C2A40] hover:border-[#0C5E80]/85';

  const buttonStyle: CssVarStyle = isCelebration
    ? {
        '--btn-3d-edge': '#1E4D7B',
        '--btn-3d-highlight': 'rgba(214, 244, 255, 0.58)',
        backgroundImage:
          'linear-gradient(180deg, rgba(34, 78, 126, 0.94) 0%, rgba(19, 48, 84, 0.93) 52%, rgba(12, 31, 58, 0.95) 100%)',
      }
    : theme === 'valigia'
      ? {
          '--btn-3d-edge': '#2B4F69',
          '--btn-3d-highlight': 'rgba(255, 253, 248, 0.98)',
          backgroundImage:
            'linear-gradient(180deg, rgba(255, 254, 250, 0.98) 0%, rgba(247, 243, 235, 0.95) 54%, rgba(229, 236, 243, 0.94) 100%)',
        }
      : {
          '--btn-3d-edge': '#0C5E80',
          '--btn-3d-highlight': 'rgba(255, 255, 255, 0.98)',
          backgroundImage:
            'linear-gradient(180deg, rgba(255, 255, 255, 0.97) 0%, rgba(235, 248, 253, 0.94) 54%, rgba(206, 236, 248, 0.94) 100%)',
        };

  const troughBorderClass = isCelebration
    ? 'border-[#A5DCF2]/24'
    : theme === 'valigia'
      ? 'border-[#8C7B68]/26'
      : 'border-[#147FA8]/22';

  const orbBorderClass = isCelebration
    ? 'border-[#D2F0FC]/65'
    : theme === 'valigia'
      ? 'border-[#FFFDF8]/92'
      : 'border-white/95';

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

  const beamStyle: CSSProperties = isCelebration
    ? {
        width: `${progressPct}%`,
        backgroundImage:
          'linear-gradient(180deg, #EAF9FF 0%, #89D3F0 40%, #379AC4 100%)',
        boxShadow:
          '0 0 10px rgba(124, 200, 232, 0.65), inset 0 1px 0 rgba(255, 255, 255, 0.85)',
      }
    : theme === 'valigia'
      ? {
          width: `${progressPct}%`,
          backgroundImage:
            'linear-gradient(180deg, #CBDDE9 0%, #6A96B5 42%, #35607E 100%)',
          boxShadow:
            '0 0 6px rgba(61, 110, 143, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.72)',
        }
      : {
          width: `${progressPct}%`,
          backgroundImage:
            'linear-gradient(180deg, #AEE6F9 0%, #2FA0CB 44%, #0E698D 100%)',
          boxShadow:
            '0 0 8px rgba(20, 127, 168, 0.38), inset 0 1px 0 rgba(255, 255, 255, 0.8)',
        };

  const handleLightClick = () => {
    if (lighting) return;
    const reduceMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reduceMotion) {
      setBurstKey((prev) => prev + 1);
      if (burstClearTimerRef.current !== null) {
        window.clearTimeout(burstClearTimerRef.current);
      }
      burstClearTimerRef.current = window.setTimeout(() => {
        setBurstKey(0);
        burstClearTimerRef.current = null;
      }, 680);
    }
    onLightUp();
  };

  return (
    <div
      className={`mt-8 flex w-full max-w-sm flex-col items-center gap-4 sm:mt-10 ${
        isCelebration ? 'theme-twilight-3d' : ''
      }`}
    >
      <div className="relative inline-flex items-center justify-center">
        {isCelebration && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -inset-x-3 -inset-y-2 rounded-full"
            style={{
              background:
                'radial-gradient(ellipse at center, rgba(124, 200, 232, 0.3) 0%, rgba(30, 77, 123, 0.16) 52%, transparent 76%)',
            }}
          />
        )}

        <button
          id="light-candle-btn"
          type="button"
          onClick={handleLightClick}
          disabled={lighting}
          style={buttonStyle}
          className={`extruded-btn-3d group relative inline-flex min-h-[48px] items-center justify-center gap-2.5 overflow-visible rounded-full border px-7 text-[13px] font-medium tracking-[0.12em] disabled:cursor-wait disabled:opacity-80 sm:min-h-[52px] sm:px-9 sm:text-[14px] ${buttonSurfaceClass}`}
        >
          {/* Clipped specular top sheen and subtle hover wash */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden rounded-full"
          >
            <span
              className="absolute inset-x-4 top-[1.5px] h-[1px] rounded-full"
              style={{
                background: isCelebration
                  ? 'linear-gradient(90deg, transparent 0%, rgba(214, 244, 255, 0.78) 50%, transparent 100%)'
                  : 'linear-gradient(90deg, transparent 0%, rgba(255, 255, 255, 0.98) 50%, transparent 100%)',
              }}
            />
            <span
              className="absolute inset-0 opacity-0 transition-opacity duration-200 group-hover:opacity-100"
              style={{
                background: isCelebration
                  ? 'linear-gradient(180deg, rgba(124, 200, 232, 0.18) 0%, rgba(124, 200, 232, 0.04) 100%)'
                  : theme === 'valigia'
                    ? 'linear-gradient(180deg, rgba(61, 110, 143, 0.08) 0%, rgba(61, 110, 143, 0.02) 100%)'
                    : 'linear-gradient(180deg, rgba(20, 127, 168, 0.1) 0%, rgba(20, 127, 168, 0.02) 100%)',
              }}
            />
          </span>

          <span
            aria-hidden="true"
            className="relative z-10 h-2 w-2 rounded-full transition-transform duration-300 group-hover:scale-125"
            style={{
              background: isCelebration
                ? 'radial-gradient(circle at 35% 30%, #FFFFFF 0%, #8FD9F5 48%, #2E8AB6 100%)'
                : theme === 'valigia'
                  ? 'radial-gradient(circle at 35% 30%, #FFFFFF 0%, #BBD5E5 48%, #4F7D9E 100%)'
                  : 'radial-gradient(circle at 35% 30%, #FFFFFF 0%, #7CC8E8 48%, #0C5E80 100%)',
            }}
          />

          <span className="relative z-20 inline-flex items-center justify-center">
            <Flame className="h-4 w-4 opacity-90" strokeWidth={1.6} />
            {burstKey > 0 && (
              <span
                key={burstKey}
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-1/2 h-0 w-0"
              >
                {SPARK_RING.map((spark) => {
                  const sparkStyle: CssVarStyle = {
                    '--spark-angle': spark.angle,
                    backgroundColor: spark.color,
                    boxShadow: `0 0 6px ${spark.color}`,
                  };
                  return (
                    <span
                      key={spark.angle}
                      style={sparkStyle}
                      className={`animate-spark-burst-3d absolute top-0 left-0 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-0 ${
                        spark.shape === 'ray' ? 'h-[7px] w-[2.5px]' : 'h-[4px] w-[4px]'
                      }`}
                    />
                  );
                })}
              </span>
            )}
          </span>

          <span className="relative z-10">
            {lighting ? t.lightButtonBusy : t.lightButton}
          </span>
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

      {/* Mizuiro Starlight Milestone Progress Rail (0 -> 515 -> 1996 -> 5150) */}
      <div className="w-full max-w-[300px] pt-1 sm:max-w-[340px]">
        <div className="relative flex h-4 items-center">
          {/* 3D Recessed Crystal Trough */}
          <div
            className={`recessed-slot-3d relative h-[9px] w-full rounded-full border p-[1.5px] ${troughBorderClass}`}
          >
            <div className="relative h-full w-full overflow-hidden rounded-full">
              <div
                className="relative h-full rounded-full transition-all duration-700"
                style={beamStyle}
              >
                {progressPct > 0 && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0.5 top-[0.5px] h-[38%] rounded-full bg-white/50"
                  />
                )}
              </div>
            </div>
          </div>

          {/* Floating 3D Crystal Sphere Milestone Nodes */}
          {RAIL_MILESTONES.map((m, idx) => {
            const leftPct = idx === 0 ? 33.33 : idx === 1 ? 66.66 : 100;
            const reached = candles >= m;
            return (
              <span
                key={m}
                aria-hidden="true"
                data-lit={reached ? 'true' : 'false'}
                className={`crystal-orb-3d absolute top-1/2 h-[12px] w-[12px] -translate-x-1/2 -translate-y-1/2 rounded-full border transition-transform duration-500 ${orbBorderClass} ${
                  reached ? 'scale-110' : 'scale-100'
                }`}
                style={{ left: `${leftPct}%` }}
              >
                {reached && (
                  <span className="pointer-events-none absolute top-[1.5px] left-[2px] h-[3px] w-[3px] rounded-full bg-white/95" />
                )}
              </span>
            );
          })}
        </div>

        <div className={`relative mt-1.5 h-3.5 w-full text-[9.5px] font-editorial-num tracking-[0.08em] ${labelInkClass}`}>
          <span className="absolute left-0 top-0">0</span>
          <span className="absolute left-[33.33%] top-0 -translate-x-1/2">{RAIL_MILESTONES[0]}</span>
          <span className="absolute left-[66.66%] top-0 -translate-x-1/2">{RAIL_MILESTONES[1]}</span>
          <span className="absolute right-0 top-0">{RAIL_MILESTONES[2]}</span>
        </div>

        <p className={`mt-1.5 text-[10.5px] tracking-[0.06em] ${subInkClass}`}>
          {nextMilestone
            ? t.milestoneProgressNext(nextMilestone, nextMilestone - candles)
            : t.milestoneProgressAllDone}
        </p>
      </div>
    </div>
  );
}
