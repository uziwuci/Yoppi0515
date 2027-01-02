import { useEffect, useRef } from 'react';
import type { CountdownParts, Lang } from '../types';
import { COPY } from '../data/i18n';
import { padNumber } from '../utils/time';

export interface SplitFlapCountdownProps {
  countdown: CountdownParts;
  lang: Lang;
  isNight: boolean;
}

interface CountdownUnit {
  key: 'days' | 'hours' | 'min' | 'sec';
  value: string;
  label: string;
  digits: string[];
}

export function SplitFlapCountdown({
  countdown,
  lang,
  isNight,
}: SplitFlapCountdownProps) {
  const t = COPY[lang];
  const prevSlotsRef = useRef<Record<string, string>>({});

  const daysText = padNumber(countdown.days, countdown.days >= 100 ? 3 : 2);
  const hoursText = padNumber(countdown.hours, 2);
  const minText = padNumber(countdown.minutes, 2);
  const secText = padNumber(countdown.seconds, 2);

  const units: CountdownUnit[] = [
    { key: 'days', value: daysText, label: t.unitDays, digits: daysText.split('') },
    { key: 'hours', value: hoursText, label: t.unitHours, digits: hoursText.split('') },
    { key: 'min', value: minText, label: t.unitMin, digits: minText.split('') },
    { key: 'sec', value: secText, label: t.unitSec, digits: secText.split('') },
  ];

  useEffect(() => {
    const nextSlots: Record<string, string> = {};
    const entries: Array<[CountdownUnit['key'], string]> = [
      ['days', daysText],
      ['hours', hoursText],
      ['min', minText],
      ['sec', secText],
    ];
    for (const [unitKey, text] of entries) {
      for (let i = 0; i < text.length; i += 1) {
        nextSlots[`${unitKey}-${i}`] = text[i];
      }
    }
    prevSlotsRef.current = nextSlots;
  }, [daysText, hoursText, minText, secText]);

  const prevSlots = prevSlotsRef.current;

  return (
    <div
      className="flex w-full max-w-full flex-col items-center"
      role="timer"
      aria-live="off"
      aria-label={t.heroCountdownLine}
    >
      <div className="flex max-w-full items-start justify-center">
        {units.map((block, unitIdx) => (
          <div key={block.key} className="flex shrink-0 items-start">
            {unitIdx > 0 && (
              <div
                aria-hidden="true"
                className="flex shrink-0 flex-col items-center px-[2.5px] min-[380px]:px-[3px] sm:px-1.5 md:px-2.5 lg:px-3"
              >
                <div className="relative flex items-center justify-center border border-transparent py-[6px] sm:py-2 md:py-2.5 lg:py-3 font-countdown text-[26px] min-[380px]:text-[29px] sm:text-[40px] md:text-[46px] lg:text-[54px] leading-[1.06]">
                  <span className="invisible w-0 overflow-hidden select-none">0</span>
                  <span
                    className={`-translate-y-[0.06em] text-[0.58em] leading-none select-none transition-opacity duration-300 ${
                      isNight ? 'opacity-75' : 'opacity-65'
                    }`}
                    style={{ color: 'var(--flap-sub-ink)' }}
                  >
                    :
                  </span>
                </div>
              </div>
            )}

            <div
              role="group"
              aria-label={`${block.value} ${block.label}`}
              className="flex shrink-0 flex-col items-center"
            >
              <div
                className="flex items-center gap-[2px] min-[380px]:gap-[3px] sm:gap-[4px] md:gap-[5px]"
                aria-hidden="true"
              >
                {block.digits.map((ch, idx) => {
                  const slotKey = `${block.key}-${idx}`;
                  const prevCh = prevSlots[slotKey];
                  const isChanged = prevCh !== undefined && prevCh !== ch;

                  return (
                    <span
                      key={slotKey}
                      className="flap-cell px-[3px] py-[6px] min-[420px]:px-[5px] sm:px-2 sm:py-2 md:px-2.5 md:py-2.5 lg:px-3 lg:py-3 font-countdown text-[26px] min-[380px]:text-[29px] sm:text-[40px] md:text-[46px] lg:text-[54px] leading-[1.06]"
                    >
                      <span className="flap-hinge" aria-hidden="true" />
                      <span
                        key={isChanged ? `${slotKey}-${ch}` : slotKey}
                        className={`relative z-[1] inline-block w-[0.66em] text-center leading-[1.06] select-none${
                          isChanged ? ' flap-digit-tick' : ''
                        }`}
                      >
                        {ch}
                      </span>
                    </span>
                  );
                })}
              </div>

              <span
                aria-hidden="true"
                className="mt-1.5 sm:mt-2 font-editorial-meta text-[9px] min-[380px]:text-[10px] sm:text-[10.5px] leading-none tracking-[0.18em] sm:tracking-[0.22em] text-[var(--flap-sub-ink)] uppercase select-none"
              >
                {block.label}
              </span>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-3 sm:mt-4 flex items-center justify-center gap-2 font-editorial-meta text-[10px] sm:text-[11px] tracking-[0.2em] text-[var(--ink-muted)]">
        <span
          aria-hidden="true"
          className={`h-px w-4 sm:w-6 transition-colors duration-300 ${
            isNight ? 'bg-[var(--border-ticket)]' : 'bg-[var(--border-hairline)]'
          }`}
        />
        <span className="whitespace-nowrap">{t.heroCountdownLine}</span>
        <span
          className={`rounded-[3px] border px-1.5 py-[1px] text-[9px] sm:text-[10px] leading-[1.2] tracking-[0.18em] text-[var(--flap-sub-ink)] transition-colors duration-300 ${
            isNight ? 'border-[var(--flap-border)]' : 'border-[var(--border-ticket)]'
          }`}
        >
          JST
        </span>
        <span
          aria-hidden="true"
          className={`h-px w-4 sm:w-6 transition-colors duration-300 ${
            isNight ? 'bg-[var(--border-ticket)]' : 'bg-[var(--border-hairline)]'
          }`}
        />
      </div>
    </div>
  );
}
