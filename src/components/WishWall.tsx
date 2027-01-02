import { Loader2, PenLine, Shuffle, Mail } from 'lucide-react';
import type { Lang, WishItem, WishSkin } from '../types';
import { COPY, SKIN_META } from '../data/i18n';
import { WishCard } from './WishCard';
import { ChapterEyebrow } from './EditorialChrome';

interface WishWallProps {
  lang: Lang;
  wishes: WishItem[];
  totalCount: number;
  selectedSkin: WishSkin | 'all';
  loading: boolean;
  loadingMore: boolean;
  hasMore: boolean;
  likedIds: Set<number>;
  onSelectSkin: (skin: WishSkin | 'all') => void;
  onOpenWrite: () => void;
  onOpenRandom: () => void;
  onLoadMore: () => void;
  onLike: (id: number) => void;
  onOpenCard: (wish: WishItem) => void;
}

const FILTER_OPTIONS: Array<WishSkin | 'all'> = ['all', 'fluctus', 'valigia', 'page', 'live'];

export function WishWall({
  lang,
  wishes,
  totalCount,
  selectedSkin,
  loading,
  loadingMore,
  hasMore,
  likedIds,
  onSelectSkin,
  onOpenWrite,
  onOpenRandom,
  onLoadMore,
  onLike,
  onOpenCard,
}: WishWallProps) {
  const t = COPY[lang];
  const hasUnlockedWishes = wishes.some((w) => !w.sealed);

  return (
    <section
      id="wishes"
      className="relative mx-auto w-full max-w-6xl scroll-mt-20 px-4 py-20 sm:px-6 sm:py-28 lg:px-8"
    >
      {/* Subtle desktop vertical-rl editorial anchor */}
      <span
        aria-hidden="true"
        className="vertical-marginalia font-editorial-serif pointer-events-none absolute top-28 -left-8 hidden text-[10px] tracking-[0.42em] text-[var(--ink-muted)] opacity-60 xl:block"
      >
        祝辞・時限書簡
      </span>

      {/* Header row */}
      <div className="mb-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <div className="flex flex-col gap-3">
          <ChapterEyebrow index="05" label="MESSAGES" />
          <div className="flex flex-wrap items-baseline gap-3">
            <h2 className="font-editorial-serif text-[28px] font-normal tracking-[0.08em] text-[var(--ink-primary)] sm:text-[38px]">
              {t.wishesTitle}
            </h2>
            <span className="font-editorial-num text-[12px] tracking-[0.12em] text-[var(--ink-muted)]">
              {totalCount} {t.wishesCountSuffix}
            </span>
          </div>
          <p className="max-w-2xl text-[13px] leading-[1.85] tracking-[0.04em] text-[var(--ink-secondary)] sm:text-[14px]">
            {t.wishesLead}
          </p>
        </div>

        {/* Action buttons */}
        <div className="flex flex-wrap items-center gap-3">
          <button
            id="random-wish-btn"
            type="button"
            onClick={onOpenRandom}
            disabled={!hasUnlockedWishes}
            className="extruded-btn-3d inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[var(--border-accent)]/55 bg-[var(--surface-card-solid)]/92 px-5 text-[12px] font-medium tracking-[0.08em] text-[var(--ink-primary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-[var(--border-accent)]/55 disabled:hover:text-[var(--ink-primary)]"
          >
            <Shuffle className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span>{t.randomWishBtn}</span>
          </button>

          <button
            id="write-wish-btn"
            type="button"
            onClick={onOpenWrite}
            className="extruded-btn-3d inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/15 bg-[var(--ink-primary)] px-6 text-[12px] font-medium tracking-[0.1em] text-white [--btn-3d-edge:rgba(8,20,32,0.58)] [--btn-3d-highlight:rgba(255,255,255,0.26)] hover:brightness-110"
          >
            <PenLine className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span>{t.writeWishBtn}</span>
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div
        role="tablist"
        aria-label="Filter wishes by card design"
        className="no-scrollbar mb-7 flex gap-2.5 overflow-x-auto px-0.5 pt-1 pb-3"
      >
        {FILTER_OPTIONS.map((opt) => {
          const active = selectedSkin === opt;
          const label = opt === 'all' ? t.filterAll : SKIN_META[opt].shortLabel[lang];
          return (
            <button
              key={opt}
              role="tab"
              type="button"
              aria-selected={active}
              onClick={() => onSelectSkin(opt)}
              className={`extruded-btn-3d min-h-[40px] shrink-0 rounded-full border px-4 text-[12px] font-medium tracking-[0.08em] ${
                active
                  ? 'border-[var(--accent-primary)] bg-[var(--accent-sky-soft)] text-[var(--ink-primary)] ring-1 ring-[var(--accent-primary)]/18'
                  : 'border-[var(--border-hairline)] bg-[var(--surface-card-solid)]/80 text-[var(--ink-secondary)] [--btn-3d-edge:var(--card-3d-edge)] hover:border-[var(--border-accent)] hover:bg-[var(--surface-card-solid)] hover:text-[var(--ink-primary)]'
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      {/* Wishes Responsive Grid (1 -> 2 -> 3 -> 4 cols) */}
      {loading ? (
        <div className="flex min-h-[220px] items-center justify-center gap-2 text-[13px] tracking-[0.1em] text-[var(--ink-muted)]">
          <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.5} />
          <span>{t.loadingText}</span>
        </div>
      ) : wishes.length === 0 ? (
        <div className="flex min-h-[220px] flex-col items-center justify-center rounded-[6px] border border-dashed border-[var(--border-hairline)] bg-[var(--surface-card)]/60 px-6 py-12 text-center">
          <Mail className="mb-3 h-5 w-5 text-[var(--ink-muted)]" strokeWidth={1.5} />
          <p className="font-editorial-serif text-[16px] tracking-[0.06em] text-[var(--ink-primary)]">
            {t.emptyWishesTitle}
          </p>
          <p className="mt-1.5 text-[12px] tracking-[0.04em] text-[var(--ink-muted)]">
            {t.emptyWishesDesc}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {wishes.map((wish) => (
            <WishCard
              key={wish.id}
              wish={wish}
              lang={lang}
              liked={likedIds.has(wish.id)}
              onLike={onLike}
              onOpenCard={onOpenCard}
            />
          ))}
        </div>
      )}

      {/* Load More Pagination */}
      {hasMore && !loading && (
        <div className="mt-12 flex justify-center">
          <button
            type="button"
            onClick={onLoadMore}
            disabled={loadingMore}
            className="extruded-btn-3d inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[var(--border-accent)]/55 bg-[var(--surface-card-solid)]/92 px-8 text-[12px] font-medium tracking-[0.12em] text-[var(--ink-primary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)] disabled:opacity-60"
          >
            {loadingMore && <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={1.5} />}
            <span>{t.loadMoreBtn}</span>
          </button>
        </div>
      )}
    </section>
  );
}
