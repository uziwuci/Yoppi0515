import { useEffect, useState } from 'react';
import type { CountdownParts, Lang, ThemeMode } from '../types';
import { COPY } from '../data/i18n';
import { padNumber } from '../utils/time';

export interface Countdown3DProps {
  countdown: CountdownParts;
  lang: Lang;
  theme: ThemeMode;
}

interface DigitSlot3DProps {
  char: string;
  mode: ThemeMode;
}

interface SlotState {
  mode: ThemeMode;
  curr: string;
  prev: string;
  seq: number;
  animating: boolean;
}

/**
 * Isolated per-digit pure-CSS 3D counter slot.
 * - Idle digits render static DOM with zero animations and zero repaints.
 * - Only when `char` changes does a ~400ms GPU transform/opacity animation run:
 *   - `valigia` (1st Album): 4-layer true rotateX Split-Flap mechanical flip.
 *   - `fluctus` (2nd Album / Clear Sky default): 3D sculpted cylindrical drum roll.
 */
function DigitSlot3D({ char, mode }: DigitSlot3DProps) {
  const [slot, setSlot] = useState<SlotState>({
    mode,
    curr: char,
    prev: char,
    seq: 0,
    animating: false,
  });

  if (slot.mode !== mode) {
    setSlot({
      mode,
      curr: char,
      prev: char,
      seq: slot.seq + 1,
      animating: false,
    });
  } else if (slot.curr !== char) {
    setSlot({
      mode,
      curr: char,
      prev: slot.curr,
      seq: slot.seq + 1,
      animating: true,
    });
  }

  useEffect(() => {
    if (!slot.animating) return;
    const timer = window.setTimeout(() => {
      setSlot((s) => (s.animating ? { ...s, prev: s.curr, animating: false } : s));
    }, 430);
    return () => window.clearTimeout(timer);
  }, [slot.seq, slot.animating]);

  const sizeClass =
    'h-[44px] w-[26px] min-[375px]:h-[48px] min-[375px]:w-[29px] sm:h-[76px] sm:w-[48px] lg:h-[88px] lg:w-[56px]';
  const glyphTextClass =
    'font-countdown text-[28px] min-[375px]:text-[32px] sm:text-[52px] lg:text-[62px] font-normal select-none';

  if (mode === 'valigia') {
    const staticBottomChar = slot.animating ? slot.prev : slot.curr;

    return (
      <span aria-hidden="true" className={`splitflap-cell inline-block shrink-0 ${sizeClass}`}>
        {/* Layer 1: Static top half showing incoming/current digit */}
        <span className="splitflap-half splitflap-top">
          <span className={`splitflap-glyph ${glyphTextClass}`}>{slot.curr}</span>
        </span>

        {/* Layer 2: Static bottom half holding previous digit until bottom flap lands */}
        <span className="splitflap-half splitflap-bottom">
          <span className={`splitflap-glyph ${glyphTextClass}`}>{staticBottomChar}</span>
        </span>

        {/* Layers 3 & 4: Animated 3D flaps mounted ONLY during the 400ms flip */}
        {slot.animating && (
          <>
            <span
              key={`top-${slot.seq}`}
              className="splitflap-half splitflap-top splitflap-flap-top"
            >
              <span className={`splitflap-glyph ${glyphTextClass}`}>{slot.prev}</span>
            </span>
            <span
              key={`bot-${slot.seq}`}
              className="splitflap-half splitflap-bottom splitflap-flap-bottom"
            >
              <span className={`splitflap-glyph ${glyphTextClass}`}>{slot.curr}</span>
            </span>
          </>
        )}

        {/* Center mechanical hinge axis + side pins */}
        <span className="splitflap-hinge" />
      </span>
    );
  }

  // Fluctus (2nd Album / Clear Sky default): 3D Sculpted Cylindrical Drum Odometer
  return (
    <span aria-hidden="true" className={`drum3d-cell inline-block shrink-0 ${sizeClass}`}>
      <span className="drum3d-window block">
        {slot.animating ? (
          <>
            <span
              key={`out-${slot.seq}`}
              className={`drum3d-digit drum3d-out ${glyphTextClass}`}
            >
              {slot.prev}
            </span>
            <span
              key={`in-${slot.seq}`}
              className={`drum3d-digit drum3d-in ${glyphTextClass}`}
            >
              {slot.curr}
            </span>
          </>
        ) : (
          <span className={`drum3d-digit ${glyphTextClass}`}>{slot.curr}</span>
        )}
        {/* Curved cylindrical light/depth glaze */}
        <span className="drum3d-arc-glaze" />
      </span>
    </span>
  );
}

export function Countdown3D({ countdown, lang, theme }: Countdown3DProps) {
  const t = COPY[lang];

  const blocks = [
    {
      key: 'days',
      value: padNumber(countdown.days, countdown.days >= 100 ? 3 : 2),
      label: t.unitDays,
    },
    { key: 'hours', value: padNumber(countdown.hours), label: t.unitHours },
    { key: 'min', value: padNumber(countdown.minutes), label: t.unitMin },
    { key: 'sec', value: padNumber(countdown.seconds), label: t.unitSec },
  ];

  const labelInkClass =
    theme === 'valigia' ? 'text-[#766D64]' : 'text-[#3D728C]';
  const sepClass =
    theme === 'valigia' ? 'text-[#8C7B68]/55' : 'text-[#147FA8]/45';

  return (
    <div
      role="timer"
      aria-live="off"
      className="mt-6 flex w-full items-start justify-center gap-1.5 min-[375px]:gap-2 sm:mt-8 sm:gap-4"
    >
      {blocks.map((block, blockIdx) => (
        <div key={block.key} className="flex items-start gap-1.5 min-[375px]:gap-2 sm:gap-4">
          {blockIdx > 0 && (
            <span
              aria-hidden="true"
              className={`font-countdown flex h-[44px] items-center text-[20px] min-[375px]:h-[48px] min-[375px]:text-[22px] sm:h-[76px] sm:text-[34px] lg:h-[88px] lg:text-[40px] ${sepClass}`}
            >
              :
            </span>
          )}

          <div
            role="group"
            aria-label={`${block.value} ${block.label}`}
            className="flex flex-col items-center"
          >
            <div className="flex items-center gap-[2.5px] sm:gap-[6px]">
              {block.value.split('').map((ch, digitIdx) => (
                <DigitSlot3D
                  key={`${block.key}-${digitIdx}`}
                  char={ch}
                  mode={theme}
                />
              ))}
            </div>
            <span
              className={`font-editorial-meta mt-2.5 text-[8.5px] font-medium tracking-[0.22em] sm:mt-3.5 sm:text-[10.5px] sm:tracking-[0.26em] ${labelInkClass}`}
            >
              {block.label}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}
