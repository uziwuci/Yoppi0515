import { useEffect, useState } from 'react';
import { Download, Loader2, Share2, X } from 'lucide-react';
import type { CardPreviewTarget, Lang } from '../types';
import { COPY } from '../data/i18n';
import { renderCommemorativeCard } from '../utils/cardRenderer';
import { formatWishNumber } from '../utils/time';

interface CommemorativeCardModalProps {
  target: CardPreviewTarget | null;
  overrideMessage?: string;
  lang: Lang;
  onClose: () => void;
}

export function CommemorativeCardModal({
  target,
  overrideMessage,
  lang,
  onClose,
}: CommemorativeCardModalProps) {
  const [dataUrl, setDataUrl] = useState<string>('');
  const [rendering, setRendering] = useState(false);
  const t = COPY[lang];

  useEffect(() => {
    if (!target) {
      setDataUrl('');
      return;
    }
    let cancelled = false;
    setRendering(true);

    const runRender = async () => {
      if (typeof document !== 'undefined' && document.fonts) {
        try {
          await Promise.allSettled([
            document.fonts.load('400 54px "Kaisei Decol"'),
            document.fonts.load('400 72px "Cormorant Garamond"'),
            document.fonts.load('400 44px "Pinyon Script"'),
            document.fonts.load('400 36px "Shippori Mincho"'),
            document.fonts.load('500 36px "Shippori Mincho"'),
            document.fonts.load('400 36px "Noto Serif SC"'),
            document.fonts.load('500 36px "Noto Serif SC"'),
            document.fonts.load('500 20px "DM Sans"'),
            document.fonts.ready,
          ]);
        } catch {
          // Proceed gracefully with fallback stacks if Font Loading API fails
        }
      }
      if (cancelled) return;
      try {
        const url = renderCommemorativeCard(target, lang, overrideMessage);
        if (!cancelled) setDataUrl(url);
      } finally {
        if (!cancelled) setRendering(false);
      }
    };

    void runRender();
    return () => {
      cancelled = true;
    };
  }, [target, lang, overrideMessage]);

  useEffect(() => {
    if (!target) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [target, onClose]);

  if (!target) return null;

  const no = formatWishNumber(target.wish_number);
  const shareUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
    t.cardShareText(no),
  )}`;

  const handleDownload = () => {
    if (!dataUrl) return;
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `yoppi-0515-NO${no}.png`;
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  return (
    <div
      id="commemorative-card-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="commemorative-card-title"
      className="fixed inset-0 z-[60] flex items-center justify-center p-4"
    >
      <div
        aria-hidden="true"
        onClick={onClose}
        className="absolute inset-0 bg-[#06111F]/62 backdrop-blur-[3px]"
      />

      <div className="animate-fade-up relative z-10 flex max-h-[92svh] w-full max-w-md flex-col overflow-hidden rounded-[12px] border border-[var(--border-ticket)] bg-[var(--surface-card-solid)] shadow-[0_20px_48px_-24px_rgba(6,17,31,0.5)]">
        <div aria-hidden="true" className="bp-airmail-stripe w-full shrink-0" />

        <div className="subtle-scroll min-h-0 flex-1 overflow-y-auto p-5 sm:p-6">
          <div className="mb-4 flex items-start justify-between gap-3">
            <div>
              <p className="font-editorial-meta text-[9.5px] font-medium tracking-[0.24em] text-[var(--accent-primary)] uppercase">
                FLIGHT YP-0515 · BOARDING KEEPSAKE
              </p>
              <h3
                id="commemorative-card-title"
                className="font-editorial-serif mt-1 text-[19px] font-normal tracking-[0.08em] text-[var(--ink-primary)]"
              >
                {t.cardModalTitle}
              </h3>
              <p className="mt-0.5 text-[11.5px] tracking-[0.04em] text-[var(--ink-muted)]">
                {t.cardModalSub}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label={t.closeAria}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--border-hairline)] bg-[var(--surface-chip)] text-[var(--ink-secondary)] transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--ink-primary)]"
            >
              <X className="h-4 w-4" strokeWidth={1.5} />
            </button>
          </div>

          {/* Rendered Portrait Poster Preview */}
          <div className="relative mx-auto flex aspect-[2/3] w-full max-w-[300px] items-center justify-center overflow-hidden rounded-[8px] border border-[var(--border-ticket)] bg-[var(--surface-soft)]">
            {rendering || !dataUrl ? (
              <div className="flex items-center gap-2 text-[12px] tracking-[0.1em] text-[var(--ink-muted)]">
                <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.5} />
                <span>{t.cardGenerating}</span>
              </div>
            ) : (
              <img
                id="commemorative-card-img"
                src={dataUrl}
                alt={`NO.${no} commemorative card`}
                className="h-full w-full object-contain"
              />
            )}
          </div>

          {target.sealed && overrideMessage && (
            <p className="mt-3 text-center text-[11px] leading-relaxed text-[var(--ink-muted)]">
              {t.cardSealedNotice}
            </p>
          )}

          <div className="mt-5 flex flex-col gap-2.5">
            <button
              id="download-card-btn"
              type="button"
              onClick={handleDownload}
              disabled={!dataUrl || rendering}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[var(--btn-primary-bg)] px-6 text-[12.5px] font-medium tracking-[0.08em] text-[var(--btn-primary-ink)] transition-colors hover:bg-[var(--btn-primary-hover)] disabled:opacity-50"
            >
              <Download className="h-4 w-4" strokeWidth={1.5} />
              <span>{t.cardDownloadBtn}</span>
            </button>

            <a
              href={shareUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full border border-[var(--border-hairline)] bg-[var(--surface-chip)] px-6 text-[12.5px] font-medium tracking-[0.08em] text-[var(--ink-primary)] transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
            >
              <Share2 className="h-4 w-4" strokeWidth={1.5} />
              <span>{t.cardShareXBtn}</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
