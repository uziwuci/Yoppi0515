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
        className="absolute inset-0 bg-[#091526]/55 backdrop-blur-sm"
      />

      <div className="modal-3d-enter modal-3d-shell relative z-10 max-h-[92svh] w-full max-w-md overflow-y-auto overscroll-contain rounded-[12px] border border-[var(--acrylic-border)] p-5 ring-1 ring-[var(--border-hairline)] sm:p-6">
        <div className="mb-5 flex items-center justify-between gap-3">
          <h3
            id="random-wish-title"
            className="font-editorial-serif text-[18px] font-normal tracking-[0.08em] text-[var(--ink-primary)]"
          >
            {t.randomModalTitle}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeAria}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-hairline)] bg-[var(--surface-card-solid)]/75 text-[var(--ink-secondary)] shadow-[0_1px_0_rgba(255,255,255,0.9)_inset] transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--ink-primary)]"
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
            className="extruded-btn-3d inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-full border border-[var(--border-accent)]/55 bg-[var(--surface-card-solid)]/92 px-4 text-[12px] font-medium tracking-[0.08em] text-[var(--ink-primary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
          >
            <Shuffle className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span>{t.randomDrawAgain}</span>
          </button>

          <button
            type="button"
            onClick={() => onOpenCard(wish)}
            className="extruded-btn-3d inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-full border border-white/15 bg-[var(--ink-primary)] px-4 text-[12px] font-medium tracking-[0.08em] text-white [--btn-3d-edge:rgba(8,20,32,0.58)] [--btn-3d-highlight:rgba(255,255,255,0.26)] hover:brightness-110"
          >
            <ImageIcon className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span>{t.randomCreateCard}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
