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
      <path d="M0 4.5 H5.5 M4.5 0 V5.5" stroke="currentColor" strokeWidth="0.6" vectorEffect="non-scaling-stroke" />
      <path d="M100 4.5 H94.5 M95.5 0 V5.5" stroke="currentColor" strokeWidth="0.6" vectorEffect="non-scaling-stroke" />
      <path d="M0 95.5 H5.5 M4.5 100 V94.5" stroke="currentColor" strokeWidth="0.6" vectorEffect="non-scaling-stroke" />
      <path d="M100 95.5 H94.5 M95.5 100 V94.5" stroke="currentColor" strokeWidth="0.6" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

function PostmarkSvg() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 118 82"
      className="pointer-events-none absolute right-2 bottom-[66px] h-[56px] w-[80px] -rotate-[11deg] text-[#566472]/20"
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
      <path d="M76 31 C86 28, 96 34, 112 31" stroke="currentColor" strokeWidth="0.85" strokeLinecap="round" />
      <path d="M78 41 C88 38, 98 44, 114 41" stroke="currentColor" strokeWidth="0.85" strokeLinecap="round" />
      <path d="M76 51 C86 48, 96 54, 112 51" stroke="currentColor" strokeWidth="0.85" strokeLinecap="round" />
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
      baseLip: string;
      rim: string;
      innerHighlight: string;
      text: string;
      embossShadow: string;
    }
  > = {
    aqua: {
      outerA: '#E2F7FE',
      outerB: '#6BC0E1',
      outerC: '#1F7094',
      baseLip: '#15506C',
      rim: '#1A5975',
      innerHighlight: 'rgba(255,255,255,0.68)',
      text: '#F7FDFF',
      embossShadow: 'rgba(13, 62, 86, 0.45)',
    },
    lavender: {
      outerA: '#F5F0FC',
      outerB: '#B29FD1',
      outerC: '#6B5890',
      baseLip: '#4F3F6E',
      rim: '#564675',
      innerHighlight: 'rgba(255,255,255,0.65)',
      text: '#FCF9FF',
      embossShadow: 'rgba(54, 42, 78, 0.45)',
    },
    champagne: {
      outerA: '#FCF4E2',
      outerB: '#D6BE8E',
      outerC: '#987E4E',
      baseLip: '#745E36',
      rim: '#7D663D',
      innerHighlight: 'rgba(255,253,245,0.68)',
      text: '#FFFDF6',
      embossShadow: 'rgba(84, 65, 34, 0.44)',
    },
    'midnight-aqua': {
      outerA: '#D9F4FC',
      outerB: '#52A8CE',
      outerC: '#1B5E82',
      baseLip: '#0C354D',
      rim: '#E9D5A1',
      innerHighlight: 'rgba(233, 213, 161, 0.7)',
      text: '#F4FBFE',
      embossShadow: 'rgba(7, 26, 44, 0.58)',
    },
  };

  const c = colors[palette];

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 64 68"
      className="h-[52px] w-[50px]"
      fill="none"
    >
      <defs>
        <radialGradient id={gradId} cx="30%" cy="24%" r="76%">
          <stop offset="0%" stopColor={c.outerA} />
          <stop offset="50%" stopColor={c.outerB} />
          <stop offset="100%" stopColor={c.outerC} />
        </radialGradient>
        <radialGradient id={innerGradId} cx="64%" cy="68%" r="70%">
          <stop offset="0%" stopColor={c.outerA} stopOpacity="0.44" />
          <stop offset="100%" stopColor={c.outerC} stopOpacity="0.34" />
        </radialGradient>
      </defs>

      {/* Soft colored contact shadow on the envelope crease */}
      <ellipse cx="32" cy="40" rx="26" ry="23.5" fill={c.embossShadow} fillOpacity="0.34" />

      {/* Physical 3D extruded bottom wax rim (3px depth) */}
      <path
        d="M32 7.5 C38.5 6.6, 45.2 9.8, 49.8 14.4 C54.8 19.4, 58.6 25.8, 58.8 33.2 C59 40.8, 56 48.5, 50.2 53.8 C44.6 58.8, 37.8 61.6, 30.8 61.2 C23.2 60.8, 16.2 57.4, 11.2 51.6 C6.2 45.6, 4.1 38.2, 5 31 C5.9 23.6, 9.8 16.8, 15.8 12.4 C20.6 8.9, 26.2 8.2, 32 7.5 Z"
        fill={c.baseLip}
      />

      {/* Domed top wax seal body */}
      <path
        d="M32 4.5 C38.5 3.6, 45.2 6.8, 49.8 11.4 C54.8 16.4, 58.6 22.8, 58.8 30.2 C59 37.8, 56 45.5, 50.2 50.8 C44.6 55.8, 37.8 58.6, 30.8 58.2 C23.2 57.8, 16.2 54.4, 11.2 48.6 C6.2 42.6, 4.1 35.2, 5 28 C5.9 20.6, 9.8 13.8, 15.8 9.4 C20.6 5.9, 26.2 5.2, 32 4.5 Z"
        fill={`url(#${gradId})`}
        stroke={c.rim}
        strokeOpacity="0.45"
        strokeWidth="0.9"
      />

      {/* Recessed stamped inner well */}
      <circle
        cx="32"
        cy="31.5"
        r="19.5"
        fill={`url(#${innerGradId})`}
        stroke={c.embossShadow}
        strokeWidth="1.1"
      />
      <circle
        cx="32"
        cy="31.5"
        r="17.8"
        stroke={c.innerHighlight}
        strokeWidth="0.75"
      />

      {/* Upper-left specular dome highlight arc */}
      <path
        d="M18.5 18 A19 19 0 0 1 38.5 12.8"
        stroke="rgba(255,255,255,0.68)"
        strokeWidth="1.2"
        strokeLinecap="round"
      />

      {/* Engraved 05.15 numeral */}
      <text
        x="32"
        y="35"
        textAnchor="middle"
        fill={c.text}
        fontSize="11.4"
        fontWeight="600"
        letterSpacing="0.7"
        fontFamily="'Cormorant Garamond', Georgia, serif"
      >
        05.15
      </text>
      <circle cx="32" cy="21" r="1" fill={c.text} fillOpacity="0.78" />
      <circle cx="32" cy="42.5" r="1" fill={c.text} fillOpacity="0.78" />
    </svg>
  );
}

/**
 * Pure-CSS 3D Origami Envelope Time Capsule:
 * - Physical 3D bottom & side cardstock thickness
 * - Shaded geometric side/bottom paper-fold facets
 * - Floating tilted 3D triangular top flap (rotateX) casting depth crease shadow
 * - Raised 3D domed 05.15 wax seal medallion over flap apex
 */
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
  const reactId = useId();
  const styles: Record<
    WishSkin,
    {
      shellBg: string;
      borderColor: string;
      bottomEdge: string;
      rightEdge: string;
      ambientShadow: string;
      leftFacet: string;
      rightFacet: string;
      bottomFacet: string;
      flapTop: string;
      flapBottom: string;
      flapShadow: string;
      stroke: string;
      liner: string;
      wax: WaxPalette;
    }
  > = {
    fluctus: {
      shellBg: '#F4FBFD',
      borderColor: '#B8DAE9',
      bottomEdge: '#A3D2E6',
      rightEdge: '#C7E6F3',
      ambientShadow: 'rgba(20, 127, 168, 0.22)',
      leftFacet: '#E8F6FB',
      rightFacet: '#E2F2F9',
      bottomFacet: '#F9FDFF',
      flapTop: '#FFFFFF',
      flapBottom: '#E6F5FB',
      flapShadow: 'rgba(20, 127, 168, 0.16)',
      stroke: '#9ECAE0',
      liner: '#F2C6CB',
      wax: 'aqua',
    },
    valigia: {
      shellBg: '#FBF7EE',
      borderColor: '#CFC2DC',
      bottomEdge: '#BEB0D1',
      rightEdge: '#DDD3E8',
      ambientShadow: 'rgba(96, 82, 122, 0.2)',
      leftFacet: '#F3ECE2',
      rightFacet: '#EDE4EE',
      bottomFacet: '#FFFDF8',
      flapTop: '#FFFDF9',
      flapBottom: '#F1EBF6',
      flapShadow: 'rgba(96, 82, 122, 0.16)',
      stroke: '#C0B3CE',
      liner: '#C6B9DC',
      wax: 'lavender',
    },
    page: {
      shellBg: '#F9F6EE',
      borderColor: '#CFC6B3',
      bottomEdge: '#C1B7A2',
      rightEdge: '#DFD8C8',
      ambientShadow: 'rgba(84, 72, 56, 0.18)',
      leftFacet: '#F1ECE0',
      rightFacet: '#EBE5D8',
      bottomFacet: '#FDFBF5',
      flapTop: '#FFFDF8',
      flapBottom: '#EFEAE0',
      flapShadow: 'rgba(84, 72, 56, 0.15)',
      stroke: '#BEB49F',
      liner: '#A7BAC8',
      wax: 'champagne',
    },
    live: {
      shellBg: '#0C1C34',
      borderColor: 'rgba(124, 200, 232, 0.4)',
      bottomEdge: '#1B4B74',
      rightEdge: '#173E62',
      ambientShadow: 'rgba(2, 10, 24, 0.56)',
      leftFacet: '#102544',
      rightFacet: '#0D203C',
      bottomFacet: '#132B4E',
      flapTop: '#1A3963',
      flapBottom: '#112848',
      flapShadow: 'rgba(2, 8, 18, 0.56)',
      stroke: 'rgba(124, 200, 232, 0.45)',
      liner: 'rgba(233, 213, 161, 0.52)',
      wax: 'midnight-aqua',
    },
  };

  const s = styles[skin];
  const flapGradId = `flap3d-${wishId}-${reactId.replace(/:/g, '')}`;

  return (
    <div className="envelope-3d-stage py-1">
      <div
        className="relative flex min-h-[172px] flex-col items-center justify-end overflow-hidden rounded-[6px] border px-4 pt-12 pb-4 text-center"
        style={{
          backgroundColor: s.shellBg,
          borderColor: s.borderColor,
          boxShadow: `inset 0 1px 0 rgba(255,255,255,0.5), 2px 1px 0 ${s.rightEdge}, 0 4px 0 ${s.bottomEdge}, 0 14px 22px -12px ${s.ambientShadow}`,
        }}
      >
        {skin !== 'live' && (
          <span aria-hidden="true" className="paper-grain-overlay pointer-events-none absolute inset-0" />
        )}

        {/* Back & Side 3D Faceted Origami Envelope Pocket */}
        <svg
          aria-hidden="true"
          viewBox="0 0 260 172"
          className="pointer-events-none absolute inset-0 h-full w-full"
          preserveAspectRatio="none"
          fill="none"
        >
          {/* Left & Right shaded triangular paper side-folds */}
          <polygon points="0,0 112,86 0,172" fill={s.leftFacet} />
          <polygon points="260,0 148,86 260,172" fill={s.rightFacet} />
          {/* Lower pocket fold facet */}
          <polygon points="0,172 112,84 148,84 260,172" fill={s.bottomFacet} />

          {/* Crisp fold seam hairlines */}
          <path d="M0 172 L112 84 L148 84 L260 172" stroke={s.stroke} strokeWidth="0.9" strokeOpacity="0.65" />

          {/* Floating top flap cast shadow on the lower pocket */}
          <path d="M0 5 L130 90 L260 5 L260 0 L0 0 Z" fill={s.flapShadow} />
        </svg>

        {/* Floating Tilted 3D Triangular Top Flap (pure CSS rotateX) */}
        <div
          aria-hidden="true"
          className="envelope-3d-flap pointer-events-none absolute inset-x-0 top-0 h-[52%] w-full"
        >
          <svg
            viewBox="0 0 260 90"
            className="h-full w-full"
            preserveAspectRatio="none"
            fill="none"
          >
            <defs>
              <linearGradient id={flapGradId} x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor={s.flapTop} />
                <stop offset="100%" stopColor={s.flapBottom} />
              </linearGradient>
            </defs>
            <path d="M0 0 L130 84 L260 0 Z" fill={`url(#${flapGradId})`} />
            <path d="M14 0 L130 75.5 L246 0" stroke={s.liner} strokeWidth="1.15" strokeOpacity="0.92" />
            <path d="M0 0 L130 84 L260 0" stroke={s.stroke} strokeWidth="1.1" />
          </svg>
        </div>

        {/* Raised 3D Embossed 05.15 Wax Seal Medallion over Flap Apex */}
        <div className="relative z-10 mb-1.5">
          <EmbossedWaxSealSvg idSuffix={`${wishId}-${skin}-${reactId.replace(/:/g, '')}`} palette={s.wax} />
        </div>

        <p className={`relative z-10 font-editorial-serif text-[13.5px] font-medium tracking-[0.08em] ${titleColorClass}`}>
          {title}
        </p>
        <p className={`relative z-10 mt-1 text-[10.5px] leading-relaxed tracking-[0.04em] ${metaColorClass}`}>
          {desc}
        </p>
      </div>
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
  const no = formatWishNumber(wish.display_no ?? wish.wish_number);
  const isLive = wish.skin === 'live';
  const isFluctus = wish.skin === 'fluctus';
  const isValigia = wish.skin === 'valigia';
  const isPage = wish.skin === 'page';
  const isShort = !wish.sealed && Array.from(wish.message.trim()).length <= 24;

  // Skin-matched 3D physical thickness slabs (zero muddy gray shadow, zero animated box-shadow)
  const containerSkinClass = (() => {
    switch (wish.skin) {
      case 'fluctus':
        return 'border-[#E8C5CB] bg-gradient-to-br from-[#EFFAFE] via-[#FFFFFF] to-[#FDF4F6] text-[#0F2638] shadow-[inset_0_1px_0_rgba(255,255,255,0.96),1.5px_1px_0_#F2D8DD,0_4px_0_#E6B9C2,0_16px_26px_-16px_rgba(20,127,168,0.24)]';
      case 'valigia':
        return 'border-[#D7CBE2] bg-gradient-to-b from-[#FFFDF9] to-[#FAF5EC] text-[#24292E] shadow-[inset_0_1px_0_rgba(255,254,250,0.94),1.5px_1px_0_#E0D6EB,0_4px_0_#C9BDDA,0_16px_26px_-16px_rgba(96,82,122,0.22)]';
      case 'page':
        return 'border-[#D6CEBC] bg-gradient-to-b from-[#FCFBF6] to-[#F7F4EB] text-[#23282D] shadow-[inset_0_1px_0_rgba(255,254,250,0.92),2px_1px_0_#E5DEC9,0_4px_0_#C9C0AC,0_16px_26px_-16px_rgba(84,72,56,0.2)]';
      case 'live':
        return 'ticket-notch-mask border-[#7CC8E8]/36 bg-gradient-to-br from-[#09182D] via-[#0E2440] to-[#0B1D35] text-[#EDF7FC] shadow-[inset_0_1px_0_rgba(186,232,250,0.28),1.5px_1px_0_#1D4E7A,0_4px_0_#163F64,0_18px_32px_-16px_rgba(7,26,48,0.52)]';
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
    ? 'border-[#8ECEEC]/30 bg-[#112C4E] text-[#A7D8EF] shadow-[inset_0_1px_0_rgba(186,232,250,0.22),0_2px_0_#0A1C33] hover:border-[#8ECEEC]/70'
    : isFluctus
      ? 'border-[#E6C5CC] bg-white text-[#587A8A] shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_2px_0_#ECD2D7] hover:border-[#147FA8]/55 hover:text-[#147FA8]'
      : isValigia
        ? 'border-[#D4C7E0] bg-[#FFFDF9] text-[#69635B] shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_2px_0_#DDD3E8] hover:border-[#3D6E8F]/55 hover:text-[#3D6E8F]'
        : 'border-[#D5CDBB] bg-[#FCFBF7] text-[#676B6D] shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_2px_0_#DCD4C3] hover:border-[#3D6E8F]/55 hover:text-[#3D6E8F]';

  const likedBtnClass = isLive
    ? 'border-[#8ECEEC]/65 bg-[#7CC8E8]/24 text-[#E5F6FE] shadow-[inset_0_1.5px_3px_rgba(4,12,24,0.35)]'
    : isFluctus
      ? 'border-[#E8B2BA] bg-[#FDF1F3] text-[#9E5360] shadow-[inset_0_1.5px_3px_rgba(158,83,96,0.14)]'
      : 'border-[#C8B9DF] bg-[#F4F0FA] text-[#645184] shadow-[inset_0_1.5px_3px_rgba(100,81,132,0.14)]';

  return (
    <article
      className={`card-3d-lift group relative flex h-full flex-col justify-between overflow-hidden rounded-[8px] border transition-transform duration-200 ${containerSkinClass} ${framePaddingClass}`}
    >
      {/* Subtle upper specular sheen */}
      <span
        aria-hidden="true"
        className="card-3d-sheen pointer-events-none absolute inset-0 opacity-65"
      />

      {/* Fluctus: 35mm fine art frame double blush border + crop marks */}
      {isFluctus && (
        <>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-[6px] rounded-[4px] border border-[#F6D5D8]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-[10px] rounded-[3px] border border-[#F6D5D8]/70"
          />
          <CropMarksSvg />
        </>
      )}

      {/* la valigia: clean lavender-foil top archival trim + faded ink postmark (NO washi tape) */}
      {isValigia && (
        <>
          <span
            aria-hidden="true"
            className="paper-grain-overlay pointer-events-none absolute inset-0"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-[#D6CCE8]/70 via-[#B6A5CE] to-[#D6CCE8]/70"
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
            className="pointer-events-none absolute inset-[6px] rounded-[5px] border border-[#9CCBE2]/26"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-[9px] rounded-[4px] border border-[#9CCBE2]/12"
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
              className={`inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border transition-transform duration-150 active:translate-y-[1.5px] ${actionBtnClass}`}
            >
              <ImageIcon className="h-3.5 w-3.5" strokeWidth={1.45} />
            </button>

            <button
              type="button"
              onClick={() => onLike(wish.id)}
              disabled={liked}
              aria-label={t.likeAria}
              aria-pressed={liked}
              className={`inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border px-2.5 text-[11px] font-medium transition-transform duration-150 active:translate-y-[1.5px] disabled:cursor-default ${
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
