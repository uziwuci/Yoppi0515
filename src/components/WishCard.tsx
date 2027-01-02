import { useId } from 'react';
import { Heart, LockOpen, Image as ImageIcon } from 'lucide-react';
import type { Lang, WishItem, WishSkin } from '../types';
import { COPY, isWishAnonymous, resolveWishAuthor } from '../data/i18n';
import { formatShortDate, formatWishNumber } from '../utils/time';

interface WishCardProps {
  wish: WishItem;
  lang: Lang;
  liked: boolean;
  onLike: (id: number) => void;
  onOpenCard: (wish: WishItem) => void;
  disableActions?: boolean;
}

const SKIN_CLASS: Record<WishSkin, string> = {
  fluctus: 'wish-skin-fluctus',
  valigia: 'wish-skin-valigia',
  page: 'wish-skin-page',
  live: 'wish-skin-live',
};

const HEADER_LABEL: Record<WishSkin, string> = {
  fluctus: 'PAR AVION · FLUCTUS',
  valigia: 'AIR LETTER · VALIGIA',
  page: 'IN-FLIGHT FOLIO',
  live: 'BOARDING · GATE 05',
};

const BARCODE_HEIGHTS = [
  1.4, 0.7, 2.1, 0.9, 1.3, 0.7, 2.2, 0.8, 1.0, 1.8, 0.7, 1.2, 0.8, 2.0, 0.7, 1.4, 0.9, 1.7,
];

function ValigiaWatermarkSvg() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 80 80"
      className="pointer-events-none absolute right-3 bottom-[68px] h-[68px] w-[68px] -rotate-[12deg] text-[var(--wish-accent)] opacity-20"
      fill="none"
    >
      <circle cx="40" cy="40" r="35" stroke="currentColor" strokeWidth="1.05" />
      <circle cx="40" cy="40" r="28" stroke="currentColor" strokeWidth="0.7" strokeDasharray="2.4 2.2" />
      <path d="M13.5 40 H17 M63 40 H66.5" stroke="currentColor" strokeWidth="0.75" />
      <text
        x="40"
        y="27"
        textAnchor="middle"
        fill="currentColor"
        fontSize="5.2"
        fontWeight="600"
        letterSpacing="1.2"
        fontFamily="'DM Sans', sans-serif"
      >
        AIR MAIL
      </text>
      <text
        x="40"
        y="45"
        textAnchor="middle"
        fill="currentColor"
        fontSize="16"
        fontWeight="600"
        letterSpacing="0.4"
        fontFamily="'Cormorant Garamond', Georgia, serif"
      >
        05.15
      </text>
      <text
        x="40"
        y="56.5"
        textAnchor="middle"
        fill="currentColor"
        fontSize="6"
        fontWeight="600"
        letterSpacing="1.6"
        fontFamily="'DM Sans', sans-serif"
      >
        TOKYO
      </text>
    </svg>
  );
}

function VerticalBarcodeSvg() {
  let cursor = 2;
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 14 58"
      className="pointer-events-none h-[56px] w-[13px] shrink-0 self-center text-[var(--wish-accent)] opacity-35"
      fill="currentColor"
    >
      {BARCODE_HEIGHTS.map((h, i) => {
        const y = cursor;
        cursor += h + (i % 3 === 0 ? 1.8 : 1.15);
        return (
          <rect
            key={i}
            x={i % 4 === 0 ? 0 : 1}
            y={y}
            width={i % 4 === 0 ? 12 : 10}
            height={h}
            rx="0.2"
          />
        );
      })}
    </svg>
  );
}

function AirMailPostmarkSvg({ wishId }: { wishId: number }) {
  const reactId = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const topArcId = `airmail-stamp-${wishId}-${reactId}-top`;
  const bottomArcId = `airmail-stamp-${wishId}-${reactId}-bottom`;

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 164 66"
      className="pointer-events-none h-[60px] w-[150px] text-[var(--wish-accent)]"
      fill="none"
    >
      <defs>
        <path id={topArcId} d="M 62,33 A 20,20 0 1,1 102,33" />
        <path id={bottomArcId} d="M 58.4,33 A 23.6,23.6 0 0,0 105.6,33" />
      </defs>

      {/* Fine aviation wave cancellation lines */}
      <g stroke="currentColor" strokeOpacity="0.45" strokeWidth="0.85" strokeLinecap="round">
        <path d="M6 24.5 C16 21.5, 26 27.5, 36 24.5 C41 23, 44 23.8, 48 24.5" />
        <path d="M10 33 C20 30, 30 36, 40 33 C43.5 32, 46 32.5, 48 33" />
        <path d="M6 41.5 C16 38.5, 26 44.5, 36 41.5 C41 40, 44 40.8, 48 41.5" />
        <path d="M116 24.5 C120 23.8, 123 23, 128 24.5 C138 27.5, 148 21.5, 158 24.5" />
        <path d="M116 33 C118 32.5, 120.5 32, 124 33 C134 36, 144 30, 154 33" />
        <path d="M116 41.5 C120 40.8, 123 40, 128 41.5 C138 44.5, 148 38.5, 158 41.5" />
      </g>

      {/* Clean backing disc so envelope fold lines break cleanly behind the postmark */}
      <circle cx="82" cy="33" r="28.5" fill="var(--wish-bg)" fillOpacity="0.94" />

      {/* Concentric postmark rings */}
      <circle cx="82" cy="33" r="28.5" stroke="currentColor" strokeWidth="1.1" />
      <circle
        cx="82"
        cy="33"
        r="25.8"
        stroke="currentColor"
        strokeOpacity="0.38"
        strokeWidth="0.55"
        strokeDasharray="1.8 1.8"
      />
      <circle cx="82" cy="33" r="17.2" stroke="currentColor" strokeOpacity="0.72" strokeWidth="0.75" />

      {/* Side separator dots */}
      <circle cx="60.5" cy="33" r="0.85" fill="currentColor" />
      <circle cx="103.5" cy="33" r="0.85" fill="currentColor" />

      {/* Curved postmark labels */}
      <text
        fill="currentColor"
        fontSize="4.6"
        fontWeight="600"
        letterSpacing="0.85"
        fontFamily="'DM Sans', sans-serif"
      >
        <textPath href={`#${topArcId}`} startOffset="50%" textAnchor="middle">
          05.15 TOKYO
        </textPath>
      </text>
      <text
        fill="currentColor"
        fontSize="4.7"
        fontWeight="600"
        letterSpacing="1.2"
        fontFamily="'DM Sans', sans-serif"
      >
        <textPath href={`#${bottomArcId}`} startOffset="50%" textAnchor="middle">
          AIR MAIL
        </textPath>
      </text>

      {/* Centered bold commemoration date */}
      <path d="M74 24.5 H90 M74 41.5 H90" stroke="currentColor" strokeOpacity="0.4" strokeWidth="0.6" />
      <text
        x="82"
        y="36.8"
        textAnchor="middle"
        fill="currentColor"
        fontSize="12.2"
        fontWeight="600"
        letterSpacing="0.5"
        fontFamily="'Cormorant Garamond', Georgia, serif"
      >
        05.15
      </text>
    </svg>
  );
}

function AirMailCapsuleEnvelope({
  wishId,
  title,
  desc,
}: {
  wishId: number;
  title: string;
  desc: string;
}) {
  return (
    <div className="relative flex min-h-[178px] flex-1 flex-col items-center justify-end overflow-hidden rounded-[6px] border border-[var(--wish-divider)] bg-[var(--wish-stamp-bg)] px-4 pt-5 pb-4 text-center">
      {/* Geometric V-fold diagonal envelope lines (flat tonal flap, zero 3D shadow sludge) */}
      <svg
        aria-hidden="true"
        viewBox="0 0 260 180"
        className="pointer-events-none absolute inset-0 h-full w-full"
        preserveAspectRatio="none"
        fill="none"
      >
        <path d="M0 0 L130 76 L260 0 Z" fill="var(--wish-accent)" fillOpacity="0.075" />
        <path
          d="M0 180 L102 68 M260 180 L158 68"
          stroke="var(--wish-accent)"
          strokeOpacity="0.18"
          strokeWidth="0.85"
          vectorEffect="non-scaling-stroke"
        />
        <path
          d="M14 0 L130 68 L246 0"
          stroke="var(--wish-accent)"
          strokeOpacity="0.16"
          strokeWidth="0.75"
          vectorEffect="non-scaling-stroke"
        />
        <path
          d="M0 0 L130 76 L260 0"
          stroke="var(--wish-accent)"
          strokeOpacity="0.38"
          strokeWidth="1"
          vectorEffect="non-scaling-stroke"
        />
      </svg>

      {/* Circular 05.15 TOKYO / AIR MAIL aviation postmark */}
      <div className="relative z-10 mb-2.5 flex w-full justify-center">
        <AirMailPostmarkSvg wishId={wishId} />
      </div>

      {/* Centered horizontal seal band */}
      <div className="relative z-10 mb-3 flex w-full items-center gap-2">
        <span aria-hidden="true" className="h-px flex-1 bg-[var(--wish-divider)]" />
        <span className="font-editorial-meta shrink-0 rounded-[2px] border border-[var(--wish-chip-border)] bg-[var(--wish-bg)] px-2 py-[2px] text-[7.5px] font-medium tracking-[0.2em] text-[var(--wish-accent)] uppercase">
          AIR MAIL CAPSULE
        </span>
        <span aria-hidden="true" className="h-px flex-1 bg-[var(--wish-divider)]" />
      </div>

      <p className="relative z-10 font-editorial-serif text-[13.5px] font-medium tracking-[0.08em] text-[var(--wish-ink)]">
        {title}
      </p>
      <p className="relative z-10 mt-1 text-[10.5px] leading-relaxed tracking-[0.04em] text-[var(--wish-meta)]">
        {desc}
      </p>
    </div>
  );
}

export function WishCard({
  wish,
  lang,
  liked,
  onLike,
  onOpenCard,
  disableActions = false,
}: WishCardProps) {
  const t = COPY[lang];
  const no = formatWishNumber(wish.wish_number);
  const isLive = wish.skin === 'live';
  const isFluctus = wish.skin === 'fluctus';
  const isValigia = wish.skin === 'valigia';
  const isPage = wish.skin === 'page';
  const isShort = !wish.sealed && Array.from(wish.message.trim()).length <= 24;

  const headerContent = (
    <div className="relative z-10 flex items-center justify-between gap-2 pb-3">
      <span className="font-editorial-meta min-w-0 truncate text-[9px] font-medium tracking-[0.17em] text-[var(--wish-meta)] uppercase">
        {HEADER_LABEL[wish.skin]}
      </span>
      <span className="font-editorial-num inline-flex shrink-0 items-center gap-1.5 text-[11px] tracking-[0.12em] text-[var(--wish-accent)]">
        {isPage && (
          <span aria-hidden="true" className="inline-block h-px w-2.5 bg-[var(--wish-accent)] opacity-45" />
        )}
        <span>{isPage ? `P.${no}` : `NO.${no}`}</span>
      </span>
    </div>
  );

  const bodyContent = (
    <div
      className={`relative z-10 flex flex-1 flex-col border-t border-[var(--wish-divider)] pt-4 ${
        isShort ? 'justify-center py-5' : ''
      }`}
    >
      {wish.is_capsule && !wish.sealed && (
        <div className="mb-2.5 inline-flex w-fit items-center gap-1 rounded-full border border-[var(--wish-chip-border)] bg-[var(--wish-stamp-bg)] px-2.5 py-0.5 text-[9.5px] font-medium tracking-[0.1em] text-[var(--wish-accent)]">
          <LockOpen className="h-3 w-3" strokeWidth={1.5} />
          <span>{t.capsuleUnsealedBadge}</span>
        </div>
      )}

      {wish.sealed ? (
        <AirMailCapsuleEnvelope
          wishId={wish.id}
          title={t.capsuleSealedTitle}
          desc={t.capsuleSealedDesc}
        />
      ) : (
        <div className={`flex flex-1 ${isLive ? 'items-center gap-3' : 'flex-col'} ${isShort ? 'justify-center' : ''}`}>
          <div className="flex min-w-0 flex-1 flex-col justify-center">
            {isShort ? (
              <div
                className={`flex flex-col items-center justify-center text-center ${
                  isPage ? 'page-ruled-short min-h-[102px] px-1' : 'min-h-[96px] px-2'
                }`}
              >
                <span aria-hidden="true" className="mb-3 h-px w-5 bg-[var(--wish-accent)] opacity-45" />
                <p
                  className={`font-editorial-serif whitespace-pre-line break-words text-[16.5px] font-normal tracking-[0.06em] text-[var(--wish-body)] ${
                    isPage ? 'leading-[34px]' : 'leading-[1.9]'
                  } ${wish.is_capsule ? 'animate-capsule-unseal' : ''}`}
                >
                  {wish.message}
                </p>
                <span aria-hidden="true" className="mt-3 h-px w-5 bg-[var(--wish-accent)] opacity-45" />
              </div>
            ) : (
              <div className={isPage ? 'page-ruled-normal min-h-[90px]' : ''}>
                <p
                  className={`wish-body-text whitespace-pre-line break-words text-[13.5px] tracking-[0.035em] text-[var(--wish-body)] ${
                    isPage ? 'leading-[30px]' : 'leading-[1.92]'
                  } ${wish.is_capsule ? 'animate-capsule-unseal' : ''}`}
                >
                  {wish.message}
                </p>
              </div>
            )}
          </div>

          {isLive && <VerticalBarcodeSvg />}
        </div>
      )}
    </div>
  );

  const footerContent = (
    <>
      <div className="min-w-0">
        <p
          className={`truncate font-editorial-serif text-[13px] font-medium tracking-[0.04em] text-[var(--wish-ink)] ${
            isWishAnonymous(wish) ? 'opacity-80' : ''
          }`}
        >
          {resolveWishAuthor(wish, lang)}
        </p>
        <p className="font-editorial-num mt-0.5 text-[10px] tracking-[0.1em] text-[var(--wish-meta)]">
          {formatShortDate(wish.created_at)}
        </p>
      </div>

      {!disableActions && (
        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={() => onOpenCard(wish)}
            title={t.cardOpenTooltip}
            aria-label={t.cardOpenTooltip}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--wish-chip-border)] bg-[var(--wish-chip-bg)] text-[var(--wish-meta)] transition-colors hover:border-[var(--wish-accent)] hover:text-[var(--wish-accent)]"
          >
            <ImageIcon className="h-3.5 w-3.5" strokeWidth={1.45} />
          </button>

          <button
            type="button"
            onClick={() => onLike(wish.id)}
            disabled={liked}
            aria-label={t.likeAria}
            aria-pressed={liked}
            className={`inline-flex h-8 items-center gap-1.5 rounded-full border px-2.5 text-[11px] font-medium transition-colors ${
              liked
                ? 'cursor-default border-[var(--wish-liked-border)] bg-[var(--wish-liked-bg)] text-[var(--wish-liked-ink)]'
                : 'border-[var(--wish-chip-border)] bg-[var(--wish-chip-bg)] text-[var(--wish-meta)] hover:border-[var(--wish-accent)] hover:text-[var(--wish-accent)]'
            }`}
          >
            <Heart
              className="h-3 w-3 shrink-0"
              strokeWidth={1.5}
              fill={liked ? 'currentColor' : 'none'}
            />
            <span className="font-editorial-num">{wish.likes}</span>
          </button>
        </div>
      )}
    </>
  );

  if (isLive) {
    return (
      <article className={`bp-ticket ${SKIN_CLASS.live} group h-full transition-transform duration-300 hover:-translate-y-0.5`}>
        <div className="bp-upper flex flex-1 flex-col px-5 pt-5 pb-4 sm:px-6 sm:pt-6 sm:pb-4">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-[var(--wish-accent)] opacity-65"
          />
          {headerContent}
          {bodyContent}
        </div>

        <div aria-hidden="true" className="bp-perforation-sm shrink-0">
          <span className="bp-perforation-line mx-[10px]" />
        </div>

        <div className="bp-lower flex min-h-[62px] shrink-0 items-center justify-between gap-2 px-5 py-3.5 sm:px-6">
          {footerContent}
        </div>
      </article>
    );
  }

  const cardPaddingClass = isPage
    ? 'py-5 pr-5 pl-7 sm:py-6 sm:pr-6 sm:pl-8'
    : isFluctus
      ? 'px-5 pt-[22px] pb-5 sm:px-6 sm:pt-6 sm:pb-6'
      : 'p-5 sm:p-6';

  return (
    <article
      className={`${SKIN_CLASS[wish.skin]} group relative flex h-full flex-col justify-between overflow-hidden rounded-[10px] border border-[var(--wish-border)] bg-[var(--wish-bg)] text-[var(--wish-ink)] shadow-[var(--shadow-card)] transition-transform duration-300 hover:-translate-y-0.5 ${cardPaddingClass}`}
    >
      {/* Fluctus: thin Air Mail stripe top edge + restrained inner hairline frame */}
      {isFluctus && (
        <>
          <span
            aria-hidden="true"
            className="bp-airmail-stripe pointer-events-none absolute inset-x-0 top-0"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-[7px] top-[10px] bottom-[7px] rounded-[6px] border border-[var(--wish-frame)]"
          />
        </>
      )}

      {/* Valigia: crisp 05.15 TOKYO faint aviation ink watermark (unlocked only) */}
      {isValigia && !wish.sealed && <ValigiaWatermarkSvg />}

      {/* Page: delicate double vertical left margin hairlines */}
      {isPage && (
        <>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-[12px] w-px bg-[var(--wish-frame)]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-[15px] w-px bg-[var(--wish-frame)] opacity-60"
          />
        </>
      )}

      {headerContent}
      {bodyContent}

      <div className="relative z-10 mt-5 flex items-center justify-between gap-2 border-t border-[var(--wish-divider)] pt-3.5">
        {footerContent}
      </div>
    </article>
  );
}
