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

type WaxPalette = 'aqua' | 'lavender' | 'champagne' | 'midnight-aqua';

function CropMarksSvg() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 100 100"
      className="pointer-events-none absolute inset-[3px] h-[calc(100%-6px)] w-[calc(100%-6px)] text-[#D69BA4]/65"
      preserveAspectRatio="none"
      fill="none"
    >
      {/* Top-left */}
      <path d="M0 4.5 H5.5 M4.5 0 V5.5" stroke="currentColor" strokeWidth="0.6" vectorEffect="non-scaling-stroke" />
      {/* Top-right */}
      <path d="M100 4.5 H94.5 M95.5 0 V5.5" stroke="currentColor" strokeWidth="0.6" vectorEffect="non-scaling-stroke" />
      {/* Bottom-left */}
      <path d="M0 95.5 H5.5 M4.5 100 V94.5" stroke="currentColor" strokeWidth="0.6" vectorEffect="non-scaling-stroke" />
      {/* Bottom-right */}
      <path d="M100 95.5 H94.5 M95.5 100 V94.5" stroke="currentColor" strokeWidth="0.6" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

function PostmarkSvg() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 118 82"
      className="pointer-events-none absolute right-2 bottom-[66px] h-[56px] w-[80px] -rotate-[11deg] text-[#566472]/22"
      fill="none"
    >
      <circle cx="40" cy="41" r="32" stroke="currentColor" strokeWidth="1.05" />
      <circle cx="40" cy="41" r="24.5" stroke="currentColor" strokeWidth="0.7" strokeDasharray="2.5 2" />
      <text
        x="40"
        y="30.5"
        textAnchor="middle"
        fill="currentColor"
        fontSize="5.6"
        letterSpacing="0.9"
        fontFamily="'DM Sans', sans-serif"
      >
        YOSHINO AOYAMA
      </text>
      <text
        x="40"
        y="46"
        textAnchor="middle"
        fill="currentColor"
        fontSize="13.5"
        fontWeight="500"
        fontFamily="'Cormorant Garamond', Georgia, serif"
      >
        05.15
      </text>
      <text
        x="40"
        y="57.5"
        textAnchor="middle"
        fill="currentColor"
        fontSize="5.3"
        letterSpacing="1"
        fontFamily="'DM Sans', sans-serif"
      >
        TYO · 2027
      </text>
      {/* Faded ink cancellation waves */}
      <path
        d="M76 31 C86 28, 96 34, 112 31"
        stroke="currentColor"
        strokeWidth="0.85"
        strokeLinecap="round"
      />
      <path
        d="M78 41 C88 38, 98 44, 114 41"
        stroke="currentColor"
        strokeWidth="0.85"
        strokeLinecap="round"
      />
      <path
        d="M76 51 C86 48, 96 54, 112 51"
        stroke="currentColor"
        strokeWidth="0.85"
        strokeLinecap="round"
      />
    </svg>
  );
}

function VerticalBarcodeSvg() {
  const widths = [1.4, 0.7, 2.1, 0.9, 1.3, 0.7, 2.2, 0.8, 1.0, 1.8, 0.7, 1.2, 0.8, 2.0, 0.7, 1.4, 0.9, 1.7];
  let cursor = 2;
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 14 58"
      className="pointer-events-none absolute right-[14px] bottom-[80px] h-[58px] w-[14px] text-[#8ECEEC]/34"
      fill="currentColor"
    >
      {widths.map((h, i) => {
        const y = cursor;
        cursor += h + (i % 3 === 0 ? 1.8 : 1.15);
        return <rect key={i} x={i % 4 === 0 ? 0 : 1} y={y} width={i % 4 === 0 ? 12 : 10} height={h} rx="0.2" />;
      })}
    </svg>
  );
}

function EmbossedWaxSealSvg({
  idSuffix,
  palette,
}: {
  idSuffix: string;
  palette: WaxPalette;
}) {
  const gradId = `waxSealGrad-${idSuffix}`;
  const innerGradId = `waxSealInner-${idSuffix}`;

  const colors: Record<
    WaxPalette,
    {
      outerA: string;
      outerB: string;
      outerC: string;
      rim: string;
      innerHighlight: string;
      text: string;
      embossShadow: string;
    }
  > = {
    aqua: {
      outerA: '#D2F2FC',
      outerB: '#62B7D9',
      outerC: '#237396',
      rim: '#1A5975',
      innerHighlight: 'rgba(255,255,255,0.52)',
      text: '#F5FCFE',
      embossShadow: 'rgba(13, 62, 86, 0.44)',
    },
    lavender: {
      outerA: '#EFE9FA',
      outerB: '#AD9BCC',
      outerC: '#6D5B92',
      rim: '#564675',
      innerHighlight: 'rgba(255,255,255,0.48)',
      text: '#FAF7FE',
      embossShadow: 'rgba(54, 42, 78, 0.45)',
    },
    champagne: {
      outerA: '#FAF0DA',
      outerB: '#D2BA89',
      outerC: '#987F50',
      rim: '#7D663D',
      innerHighlight: 'rgba(255,253,245,0.5)',
      text: '#FFFDF6',
      embossShadow: 'rgba(84, 65, 34, 0.44)',
    },
    'midnight-aqua': {
      outerA: '#CBEFFA',
      outerB: '#4CA2C7',
      outerC: '#1B5E82',
      rim: '#E9D5A1',
      innerHighlight: 'rgba(233, 213, 161, 0.56)',
      text: '#F1FAFD',
      embossShadow: 'rgba(7, 26, 44, 0.58)',
    },
  };

  const c = colors[palette];

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 64 64"
      className="h-[46px] w-[46px]"
      fill="none"
    >
      <defs>
        <radialGradient id={gradId} cx="32%" cy="28%" r="74%">
          <stop offset="0%" stopColor={c.outerA} />
          <stop offset="52%" stopColor={c.outerB} />
          <stop offset="100%" stopColor={c.outerC} />
        </radialGradient>
        <radialGradient id={innerGradId} cx="64%" cy="68%" r="70%">
          <stop offset="0%" stopColor={c.outerA} stopOpacity="0.38" />
          <stop offset="100%" stopColor={c.outerC} stopOpacity="0.3" />
        </radialGradient>
      </defs>

      {/* Subtle contact shadow circle (pure SVG fill, zero filter blur) */}
      <ellipse cx="32" cy="34.5" rx="26.5" ry="25.5" fill="rgba(16, 30, 44, 0.14)" />

      {/* Organic pressed wax outer contour */}
      <path
        d="M32 4.5 C38.5 3.6, 45.2 6.8, 49.8 11.4 C54.8 16.4, 58.6 22.8, 58.8 30.2 C59 37.8, 56 45.5, 50.2 50.8 C44.6 55.8, 37.8 58.6, 30.8 58.2 C23.2 57.8, 16.2 54.4, 11.2 48.6 C6.2 42.6, 4.1 35.2, 5 28 C5.9 20.6, 9.8 13.8, 15.8 9.4 C20.6 5.9, 26.2 5.2, 32 4.5 Z"
        fill={`url(#${gradId})`}
        stroke={c.rim}
        strokeOpacity="0.4"
        strokeWidth="0.9"
      />

      {/* Recessed stamped inner well */}
      <circle
        cx="32"
        cy="31.5"
        r="19.5"
        fill={`url(#${innerGradId})`}
        stroke={c.embossShadow}
        strokeWidth="1"
      />
      <circle
        cx="32"
        cy="31.5"
        r="17.8"
        stroke={c.innerHighlight}
        strokeWidth="0.65"
      />

      {/* Upper-left metallic bevel glint */}
      <path
        d="M19.5 18.5 A19 19 0 0 1 38 13.2"
        stroke="rgba(255,255,255,0.48)"
        strokeWidth="0.9"
        strokeLinecap="round"
      />

      {/* Engraved 05.15 micro numeral */}
      <text
        x="32"
        y="35"
        textAnchor="middle"
        fill={c.text}
        fontSize="11.2"
        fontWeight="600"
        letterSpacing="0.7"
        fontFamily="'Cormorant Garamond', Georgia, serif"
      >
        05.15
      </text>
      <circle cx="32" cy="21" r="0.95" fill={c.text} fillOpacity="0.72" />
      <circle cx="32" cy="42.5" r="0.95" fill={c.text} fillOpacity="0.72" />
    </svg>
  );
}

function SealedCapsuleEnvelope({
  wishId,
  skin,
  title,
  desc,
  titleColorClass,
  metaColorClass,
}: {
  wishId: number;
  skin: WishSkin;
  title: string;
  desc: string;
  titleColorClass: string;
  metaColorClass: string;
}) {
  const styles: Record<
    WishSkin,
    {
      shell: string;
      flapFill: string;
      flapShadow: string;
      stroke: string;
      liner: string;
      wax: WaxPalette;
    }
  > = {
    fluctus: {
      shell: 'bg-[#F5FBFD] border-[#CBE3EE]',
      flapFill: '#EBF6FA',
      flapShadow: 'rgba(20, 127, 168, 0.08)',
      stroke: '#B5D6E4',
      liner: '#F2C6CB',
      wax: 'aqua',
    },
    valigia: {
      shell: 'bg-[#FAF6EC] border-[#DAD0BA]',
      flapFill: '#F2ECE0',
      flapShadow: 'rgba(72, 58, 42, 0.09)',
      stroke: '#CCC0A8',
      liner: '#C6B9DC',
      wax: 'lavender',
    },
    page: {
      shell: 'bg-[#F8F5EC] border-[#D6CEBC]',
      flapFill: '#F0ECE0',
      flapShadow: 'rgba(72, 58, 42, 0.08)',
      stroke: '#C8BFAE',
      liner: '#B6C5CF',
      wax: 'champagne',
    },
    live: {
      shell: 'bg-[#0B192E] border-[#7CC8E8]/34',
      flapFill: '#112543',
      flapShadow: 'rgba(3, 10, 20, 0.42)',
      stroke: 'rgba(124, 200, 232, 0.36)',
      liner: 'rgba(233, 213, 161, 0.42)',
      wax: 'midnight-aqua',
    },
  };

  const s = styles[skin];

  return (
    <div
      className={`relative flex min-h-[164px] flex-col items-center justify-end overflow-hidden rounded-[4px] border px-4 pt-12 pb-4 text-center shadow-[inset_0_1px_0_rgba(255,255,255,0.45)] ${s.shell}`}
    >
      {skin !== 'live' && (
        <span aria-hidden="true" className="paper-grain-overlay pointer-events-none absolute inset-0" />
      )}

      {/* Precision stationery fold lines & triangular top flap */}
      <svg
        aria-hidden="true"
        viewBox="0 0 260 164"
        className="pointer-events-none absolute inset-0 h-full w-full"
        preserveAspectRatio="none"
        fill="none"
      >
        {/* Lower diagonal side folds */}
        <path d="M0 164 L106 76" stroke={s.stroke} strokeWidth="0.85" strokeOpacity="0.56" />
        <path d="M260 164 L154 76" stroke={s.stroke} strokeWidth="0.85" strokeOpacity="0.56" />

        {/* Flap underside shadow line */}
        <path d="M0 3 L130 80 L260 3" stroke={s.flapShadow} strokeWidth="4" />

        {/* Upper triangular flap fill */}
        <path d="M0 0 L130 76 L260 0 Z" fill={s.flapFill} />
        {/* Inner liner accent offset 6px inside flap */}
        <path d="M13 0 L130 68.5 L247 0" stroke={s.liner} strokeWidth="1" strokeOpacity="0.9" />
        {/* Crisp outer flap crease */}
        <path d="M0 0 L130 76 L260 0" stroke={s.stroke} strokeWidth="1" />
      </svg>

      {/* Subtle embossed 05.15 wax seal seated over the flap apex */}
      <div className="relative z-10 mb-2">
        <EmbossedWaxSealSvg idSuffix={`${wishId}-${skin}`} palette={s.wax} />
      </div>

      <p className={`relative z-10 font-handwriting text-[16px] font-normal tracking-[0.07em] ${titleColorClass}`}>
        {title}
      </p>
      <p className={`relative z-10 font-handwriting mt-1 text-[12.5px] leading-relaxed tracking-[0.04em] ${metaColorClass}`}>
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

  const containerSkinClass = (() => {
    switch (wish.skin) {
      case 'fluctus':
        return 'border-[#E8C5CB] bg-gradient-to-br from-[#EEF9FD] via-[#FFFFFF] to-[#FDF4F6] text-[#0F2638] shadow-[inset_0_1px_0_rgba(255,255,255,0.85),0_14px_30px_-22px_rgba(20,127,168,0.28)]';
      case 'valigia':
        return 'border-[#DDD3BE] bg-[#FCF9F1] text-[#24292E] shadow-[inset_0_1px_0_rgba(255,255,255,0.75),0_12px_26px_-20px_rgba(48,38,28,0.26)]';
      case 'page':
        return 'border-[#DDD5C4] bg-[#FAF8F1] text-[#23282D] shadow-[inset_0_1px_0_rgba(255,255,255,0.72),0_12px_26px_-20px_rgba(48,38,28,0.22)]';
      case 'live':
        return 'ticket-notch-mask border-[#7CC8E8]/32 bg-gradient-to-br from-[#081527] via-[#0D213B] to-[#0B1B31] text-[#EDF7FC] shadow-[0_18px_36px_-22px_rgba(7,18,34,0.72)]';
    }
  })();

  const metaTextClass = isLive ? 'text-[#8EC4DF]' : isFluctus ? 'text-[#6A8E9E]' : 'text-[#7B7A74]';
  const subTextClass = isLive ? 'text-[#DCEEF9]' : isFluctus ? 'text-[#28485C]' : 'text-[#31373C]';
  const accentTextClass = isLive ? 'text-[#85D0EE]' : isFluctus ? 'text-[#147FA8]' : 'text-[#3D6E8F]';
  const dividerClass = isLive
    ? 'border-[#7CC8E8]/26 border-dashed'
    : isValigia
      ? 'border-[#CEC2AC] border-dashed'
      : isFluctus
        ? 'border-[#F2CFD4]'
        : 'border-[#D9D1C0]';

  const headerMetaLabel = (() => {
    switch (wish.skin) {
      case 'fluctus':
        return 'FLUCTUS · FRAME 05.15';
      case 'valigia':
        return 'FLIGHT 0515 · TYO';
      case 'page':
        return 'PAGE · ARCHIVE';
      case 'live':
        return 'SPECIAL LIVE · 05.15';
    }
  })();

  const framePaddingClass = isLive
    ? 'p-5 pb-0 sm:p-6 sm:pb-0'
    : isPage
      ? 'py-5 pr-5 pl-8 sm:py-6 sm:pr-6 sm:pl-9'
      : 'p-5 sm:p-6';

  const ruleColor = isLive ? 'bg-[#7CC8E8]/40' : isFluctus ? 'bg-[#F0BFC7]' : 'bg-[#BFC8CF]';

  const actionBtnClass = isLive
    ? 'border-[#8ECEEC]/26 bg-[#0F2746]/55 text-[#A7D8EF] hover:border-[#8ECEEC]/65 hover:bg-[#7CC8E8]/15'
    : isFluctus
      ? 'border-[#E8CFD4] bg-white/80 text-[#587A8A] hover:border-[#147FA8]/50 hover:text-[#147FA8]'
      : isValigia
        ? 'border-[#D8CEBC] bg-[#FFFDF8]/85 text-[#69635B] hover:border-[#3D6E8F]/55 hover:text-[#3D6E8F]'
        : 'border-[#D8D0BF] bg-[#FCFBF7]/85 text-[#676B6D] hover:border-[#3D6E8F]/55 hover:text-[#3D6E8F]';

  const likedBtnClass = isLive
    ? 'border-[#8ECEEC]/60 bg-[#7CC8E8]/22 text-[#E5F6FE]'
    : isFluctus
      ? 'border-[#E8B2BA] bg-[#FDF1F3] text-[#9E5360]'
      : 'border-[#C8B9DF] bg-[#F4F0FA] text-[#645184]';

  return (
    <article
      className={`group relative flex h-full flex-col justify-between overflow-hidden rounded-[6px] border transition-transform duration-300 hover:-translate-y-0.5 ${containerSkinClass} ${framePaddingClass}`}
    >
      {/* Fluctus: 35mm fine art frame double blush border + crop marks */}
      {isFluctus && (
        <>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-[6px] rounded-[3px] border border-[#F6D5D8]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-[10px] rounded-[2px] border border-[#F6D5D8]/70"
          />
          <CropMarksSvg />
        </>
      )}

      {/* la valigia: cotton grain, serrated lavender washi tape & faded ink postmark */}
      {isValigia && (
        <>
          <span
            aria-hidden="true"
            className="paper-grain-overlay pointer-events-none absolute inset-0"
          />
          <span
            aria-hidden="true"
            className="washi-tape-serrated pointer-events-none absolute -top-[7px] left-5 h-[18px] w-[64px] -rotate-[2.5deg]"
          />
          {!wish.sealed && <PostmarkSvg />}
        </>
      )}

      {/* Page: bunko paper grain, spine gutter & stitched double hairlines */}
      {isPage && (
        <>
          <span
            aria-hidden="true"
            className="paper-grain-overlay pointer-events-none absolute inset-0"
          />
          <span
            aria-hidden="true"
            className="bunko-spine-shadow pointer-events-none absolute inset-y-0 left-0 w-7"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-[14px] w-px bg-[#A99E8B]/28"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-[18px] w-px bg-[#A99E8B]/14"
          />
        </>
      )}

      {/* Live: diagonal satin sheen, double silver-aqua inner border & vertical barcode */}
      {isLive && (
        <>
          <span
            aria-hidden="true"
            className="ticket-satin-sheen pointer-events-none absolute inset-0"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-[6px] rounded-[4px] border border-[#9CCBE2]/26"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-[9px] rounded-[3px] border border-[#9CCBE2]/12"
          />
          {!wish.sealed && <VerticalBarcodeSvg />}
        </>
      )}

      {/* Top row: micro print metadata & folio/ticket number */}
      <div className="relative z-10 flex items-start justify-between gap-2 pb-3">
        <div className="min-w-0">
          <span className={`font-editorial-meta block text-[9px] font-medium tracking-[0.17em] uppercase ${metaTextClass}`}>
            {headerMetaLabel}
          </span>
          {isLive && (
            <span className="font-editorial-meta mt-0.5 block text-[8.5px] tracking-[0.18em] text-[#7CC8E8]/68 uppercase">
              GATE A · ROW 05
            </span>
          )}
        </div>

        <span className={`font-editorial-num inline-flex shrink-0 items-center gap-1.5 text-[11px] tracking-[0.12em] ${accentTextClass}`}>
          {isPage && (
            <span aria-hidden="true" className="inline-block h-px w-2.5 bg-[#3D6E8F]/40" />
          )}
          <span>{isPage ? `P.${no}` : `NO.${no}`}</span>
        </span>
      </div>

      {/* Main content area */}
      <div
        className={`relative z-10 flex flex-1 flex-col border-t pt-4 ${dividerClass} ${
          isLive && !wish.sealed ? 'pr-6 pb-5' : isLive ? 'pb-5' : ''
        } ${isShort ? 'justify-center py-5' : ''}`}
      >
        {wish.is_capsule && !wish.sealed && (
          <div className="mb-2.5 inline-flex w-fit items-center gap-1 rounded-full border border-current/20 px-2.5 py-0.5 text-[9.5px] font-medium tracking-[0.1em] opacity-80">
            <LockOpen className="h-3 w-3" strokeWidth={1.5} />
            <span>{t.capsuleUnsealedBadge}</span>
          </div>
        )}

        {wish.sealed ? (
          <SealedCapsuleEnvelope
            wishId={wish.id}
            skin={wish.skin}
            title={t.capsuleSealedTitle}
            desc={t.capsuleSealedDesc}
            titleColorClass={isLive ? 'text-[#EDF7FC]' : 'text-[var(--ink-primary)]'}
            metaColorClass={metaTextClass}
          />
        ) : isShort ? (
          <div
            className={`flex flex-col items-center justify-center text-center ${
              isPage ? 'page-ruled-short min-h-[102px] px-1' : 'min-h-[96px] px-2'
            }`}
          >
            <span aria-hidden="true" className={`mb-3 h-px w-5 opacity-55 ${ruleColor}`} />
            <p
              className={`font-editorial-serif whitespace-pre-line break-words text-[16.5px] font-normal tracking-[0.06em] ${
                isPage ? 'leading-[34px]' : 'leading-[1.9]'
              } ${wish.is_capsule ? 'animate-capsule-unseal' : ''} ${subTextClass}`}
            >
              {wish.message}
            </p>
            <span aria-hidden="true" className={`mt-3 h-px w-5 opacity-55 ${ruleColor}`} />
          </div>
        ) : (
          <div className={isPage ? 'page-ruled-normal min-h-[90px]' : ''}>
            <p
              className={`wish-body-text whitespace-pre-line break-words text-[13.5px] tracking-[0.035em] ${
                isPage ? 'leading-[30px]' : 'leading-[1.92]'
              } ${wish.is_capsule ? 'animate-capsule-unseal' : ''} ${subTextClass}`}
            >
              {wish.message}
            </p>
          </div>
        )}
      </div>

      {/* Footer row (fixed h-[66px] for Live so ticket semicircular notches align precisely on the dashed tear line) */}
      <div
        className={`relative z-10 flex items-center justify-between gap-2 border-t ${dividerClass} ${
          isLive ? 'h-[66px] shrink-0' : 'mt-5 pt-3.5'
        }`}
      >
        <div className="min-w-0">
          <p
            className={`truncate font-editorial-serif text-[13px] font-medium tracking-[0.04em] ${
              isWishAnonymous(wish) ? 'opacity-80' : ''
            }`}
          >
            {resolveWishAuthor(wish, lang)}
          </p>
          <p className={`font-editorial-num mt-0.5 text-[10px] tracking-[0.1em] ${metaTextClass}`}>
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
              className={`inline-flex h-8 w-8 items-center justify-center rounded-full border transition-colors ${actionBtnClass}`}
            >
              <ImageIcon className="h-3.5 w-3.5" strokeWidth={1.45} />
            </button>

            <button
              type="button"
              onClick={() => onLike(wish.id)}
              disabled={liked}
              aria-label={t.likeAria}
              aria-pressed={liked}
              className={`inline-flex h-8 items-center gap-1.5 rounded-full border px-2.5 text-[11px] font-medium transition-all ${
                liked ? likedBtnClass : actionBtnClass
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
      </div>
    </article>
  );
}
