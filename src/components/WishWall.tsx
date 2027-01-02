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
          <ChapterEyebrow index="05" label="AIR MAIL WALL" />
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="font-editorial-serif text-[28px] font-normal tracking-[0.08em] text-[var(--ink-primary)] sm:text-[38px]">
              {t.wishesTitle}
            </h2>
            <span className="font-editorial-num inline-flex items-center rounded-full border border-[var(--border-ticket)] bg-[var(--surface-chip)] px-3 py-0.5 text-[11.5px] font-medium tracking-[0.12em] text-[var(--ink-secondary)]">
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
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[var(--border-hairline)] bg-[var(--surface-card-solid)] px-5 text-[12px] font-medium tracking-[0.08em] text-[var(--ink-primary)] transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-[var(--border-hairline)] disabled:hover:text-[var(--ink-primary)]"
          >
            <Shuffle className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span>{t.randomWishBtn}</span>
          </button>

          <button
            id="write-wish-btn"
            type="button"
            onClick={onOpenWrite}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[var(--btn-primary-bg)] px-6 text-[12px] font-medium tracking-[0.1em] text-[var(--btn-primary-ink)] transition-colors hover:bg-[var(--btn-primary-hover)] active:scale-[0.99]"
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
        className="no-scrollbar mb-8 flex gap-1.5 overflow-x-auto pb-1 sm:gap-2"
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
              className={`min-h-[36px] shrink-0 rounded-full border px-3 text-[11.5px] font-medium tracking-[0.05em] transition-colors sm:min-h-[40px] sm:px-4 sm:text-[12px] sm:tracking-[0.08em] ${
                active
                  ? 'border-[var(--accent-primary)] bg-[var(--accent-sky-soft)] text-[var(--ink-primary)]'
                  : 'border-[var(--border-hairline)] bg-[var(--surface-chip)] text-[var(--ink-secondary)] hover:border-[var(--border-accent)] hover:text-[var(--ink-primary)]'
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
        <div className="flex min-h-[220px] flex-col items-center justify-center rounded-[10px] border border-dashed border-[var(--border-ticket)] bg-[var(--surface-soft)] px-6 py-12 text-center">
          <span className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border-hairline)] bg-[var(--surface-card-solid)] text-[var(--accent-primary)]">
            <Mail className="h-4 w-4" strokeWidth={1.5} />
          </span>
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
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[var(--border-hairline)] bg-[var(--surface-card-solid)] px-8 text-[12px] font-medium tracking-[0.12em] text-[var(--ink-primary)] transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)] disabled:opacity-60"
          >
            {loadingMore && <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={1.5} />}
            <span>{t.loadMoreBtn}</span>
          </button>
        </div>
      )}
    </section>
  );
}
