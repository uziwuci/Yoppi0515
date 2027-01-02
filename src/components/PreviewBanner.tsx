import { RotateCcw, ArrowLeft, Compass } from 'lucide-react';
import type { Lang } from '../types';
import { COPY } from '../data/i18n';

interface PreviewBannerProps {
  lang: Lang;
  onReplay: () => void;
  onExit: () => void;
}

export function PreviewBanner({ lang, onReplay, onExit }: PreviewBannerProps) {
  const t = COPY[lang];

  return (
    <div
      id="preview-mode-banner"
      role="status"
      className="fixed inset-x-0 top-0 z-50 border-b border-[#7CC8E8]/30 bg-[#091526] px-3 py-1.5 text-[11px] leading-[1.35] tracking-[0.06em] text-[#D7ECF7]"
    >
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-2 gap-y-1">
        <span className="inline-flex items-center gap-1.5 whitespace-nowrap font-medium text-[#9DD9F3]">
          <Compass className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
          {t.previewBadge}
        </span>

        <div className="flex items-center gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={onReplay}
            className="inline-flex min-h-[28px] items-center gap-1 whitespace-nowrap rounded-full border border-[#7CC8E8]/35 px-2.5 text-[11px] text-[#E6F5FC] transition-colors hover:border-[#7CC8E8]/70 hover:bg-[#7CC8E8]/15"
          >
            <RotateCcw className="h-3 w-3 shrink-0" strokeWidth={1.5} />
            <span>{t.previewReplay}</span>
          </button>

          <button
            type="button"
            onClick={onExit}
            className="inline-flex min-h-[28px] items-center gap-1 whitespace-nowrap text-[11px] text-[#A9C9DC] underline decoration-[#7CC8E8]/40 underline-offset-4 transition-colors hover:text-[#EEF6FC]"
          >
            <ArrowLeft className="h-3 w-3 shrink-0" strokeWidth={1.5} />
            <span>{t.previewExit}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
