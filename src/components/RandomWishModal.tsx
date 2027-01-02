import { useEffect } from 'react';
import { Image as ImageIcon, Shuffle, X } from 'lucide-react';
import type { Lang, WishItem } from '../types';
import { COPY } from '../data/i18n';
import { WishCard } from './WishCard';

interface RandomWishModalProps {
  wish: WishItem | null;
  lang: Lang;
  liked: boolean;
  onClose: () => void;
  onDrawAgain: () => void;
  onLike: (id: number) => void;
  onOpenCard: (wish: WishItem) => void;
}

export function RandomWishModal({
  wish,
  lang,
  liked,
  onClose,
  onDrawAgain,
  onLike,
  onOpenCard,
}: RandomWishModalProps) {
  const t = COPY[lang];

  useEffect(() => {
    if (!wish) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [wish, onClose]);

  if (!wish) return null;

  return (
    <div
      id="random-wish-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="random-wish-title"
      className="fixed inset-0 z-[60] flex items-center justify-center p-4"
    >
      <div
        aria-hidden="true"
        onClick={onClose}
        className="absolute inset-0 bg-[#06111F]/62 backdrop-blur-[3px]"
      />

      <div className="animate-fade-up relative z-10 flex max-h-[90svh] w-full max-w-md flex-col overflow-hidden rounded-[12px] border border-[var(--border-ticket)] bg-[var(--surface-card-solid)] shadow-[0_20px_48px_-24px_rgba(6,17,31,0.5)]">
        <div aria-hidden="true" className="bp-airmail-stripe w-full shrink-0" />

        <div className="subtle-scroll min-h-0 flex-1 overflow-y-auto p-6">
          <div className="mb-5 flex items-start justify-between gap-3">
            <div>
              <p className="font-editorial-meta text-[9.5px] font-medium tracking-[0.24em] text-[var(--accent-primary)] uppercase">
                FLIGHT YP-0515 · RANDOM DISPATCH
              </p>
              <h3
                id="random-wish-title"
                className="font-editorial-serif mt-1 text-[18px] font-normal tracking-[0.08em] text-[var(--ink-primary)]"
              >
                {t.randomModalTitle}
              </h3>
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

          <WishCard
            wish={wish}
            lang={lang}
            liked={liked}
            onLike={onLike}
            onOpenCard={onOpenCard}
          />

          <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
            <button
              type="button"
              onClick={onDrawAgain}
              className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-full border border-[var(--border-hairline)] bg-[var(--surface-chip)] text-[12px] font-medium tracking-[0.08em] text-[var(--ink-primary)] transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
            >
              <Shuffle className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>{t.randomDrawAgain}</span>
            </button>

            <button
              type="button"
              onClick={() => onOpenCard(wish)}
              className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-full bg-[var(--btn-primary-bg)] text-[12px] font-medium tracking-[0.08em] text-[var(--btn-primary-ink)] transition-colors hover:bg-[var(--btn-primary-hover)]"
            >
              <ImageIcon className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>{t.randomCreateCard}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
