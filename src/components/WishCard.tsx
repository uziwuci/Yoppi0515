import { useId } from 'react';
import type { CSSProperties } from 'react';
import { Heart, LockOpen, Image as ImageIcon } from 'lucide-react';
import type { Lang, WishItem, WishSkin } from '../types';
import { COPY, isWishAnonymous, resolveWishAuthor } from '../data/i18n';
import { formatShortDate, formatWishNumber } from '../utils/time';
import { useTilt3D } from '../hooks/useTilt3D';
import { Tilt3DCard } from './Tilt3DCard';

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
      className="pointer-events-none absolute inset-[3px] h-[calc(100%-6px)] w-[calc(100%-6px)] text-[#D69BA4]/72"
      preserveAspectRatio="none"
      fill="none"
    >
      {/* Top-left */}
      <path d="M0 4.5 H5.5 M4.5 0 V5.5" stroke="currentColor" strokeWidth="0.7" vectorEffect="non-scaling-stroke" />
      {/* Top-right */}
      <path d="M100 4.5 H94.5 M95.5 0 V5.5" stroke="currentColor" strokeWidth="0.7" vectorEffect="non-scaling-stroke" />
      {/* Bottom-left */}
      <path d="M0 95.5 H5.5 M4.5 100 V94.5" stroke="currentColor" strokeWidth="0.7" vectorEffect="non-scaling-stroke" />
      {/* Bottom-right */}
      <path d="M100 95.5 H94.5 M95.5 100 V94.5" stroke="currentColor" strokeWidth="0.7" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

function PostmarkSvg() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 122 82"
      className="pointer-events-none h-[46px] w-[68px] shrink-0 -rotate-[9deg] text-[#4A5E71]/36 sm:h-[50px] sm:w-[74px]"
      fill="none"
    >
      <circle cx="40" cy="41" r="32.5" stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.9" />
      <circle cx="40" cy="41" r="30.2" stroke="currentColor" strokeWidth="0.45" strokeOpacity="0.45" strokeDasharray="9 2.5 14 2" />
      <circle cx="40" cy="41" r="24.2" stroke="currentColor" strokeWidth="0.75" strokeDasharray="2.8 1.9" />
      <line x1="16.5" y1="33.5" x2="63.5" y2="33.5" stroke="currentColor" strokeWidth="0.55" strokeOpacity="0.65" />
      <line x1="16.5" y1="49.5" x2="63.5" y2="49.5" stroke="currentColor" strokeWidth="0.55" strokeOpacity="0.65" />
      <text
        x="40"
        y="29.5"
        textAnchor="middle"
        fill="currentColor"
        fontSize="5.2"
        letterSpacing="0.85"
        fontFamily="'DM Sans', sans-serif"
      >
        YOSHINO AOYAMA
      </text>
      <text
        x="40"
        y="46.2"
        textAnchor="middle"
        fill="currentColor"
        fontSize="13.5"
        fontWeight="600"
        letterSpacing="0.4"
        fontFamily="'Cormorant Garamond', Georgia, serif"
      >
        05.15
      </text>
      <text
        x="40"
        y="58"
        textAnchor="middle"
        fill="currentColor"
        fontSize="5.1"
        letterSpacing="1.05"
        fontFamily="'DM Sans', sans-serif"
      >
        TYO · 2027
      </text>
      {/* Faded rubber-stamp cancellation waves */}
      <path
        d="M75 30 C85 26.8, 96 33.4, 114 29.8"
        stroke="currentColor"
        strokeWidth="0.95"
        strokeLinecap="round"
        strokeDasharray="18 2 20"
      />
      <path
        d="M77 41 C87 37.8, 98 44.4, 116 40.8"
        stroke="currentColor"
        strokeWidth="0.95"
        strokeLinecap="round"
        strokeDasharray="22 2.5 16"
      />
      <path
        d="M75 52 C85 48.8, 96 55.4, 114 51.8"
        stroke="currentColor"
        strokeWidth="0.95"
        strokeLinecap="round"
        strokeDasharray="14 2 24"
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
  const reactUid = useId().replace(/:/g, '');
  const uid = `${idSuffix}-${reactUid}`;
  const gradId = `waxSealGrad-${uid}`;
  const rimGradId = `waxSealRim-${uid}`;
  const innerGradId = `waxSealInner-${uid}`;
  const glossGradId = `waxSealGloss-${uid}`;

  const colors: Record<
    WaxPalette,
    {
      outerA: string;
      outerMid: string;
      outerB: string;
      outerC: string;
      skirt: string;
      rimLight: string;
      rimDark: string;
      innerHighlight: string;
      text: string;
      embossShadow: string;
      bounceColor: string;
    }
  > = {
    aqua: {
      outerA: '#E8FAFF',
      outerMid: '#8AD0EA',
      outerB: '#48A2C9',
      outerC: '#1B5E80',
      skirt: '#12415A',
      rimLight: 'rgba(255,255,255,0.78)',
      rimDark: 'rgba(13,56,79,0.58)',
      innerHighlight: 'rgba(255,255,255,0.68)',
      text: '#F7FDFF',
      embossShadow: 'rgba(11, 50, 72, 0.56)',
      bounceColor: 'rgba(202, 241, 252, 0.42)',
    },
    lavender: {
      outerA: '#F7F2FE',
      outerMid: '#C6B4E0',
      outerB: '#8E78B3',
      outerC: '#58467A',
      skirt: '#3E3059',
      rimLight: 'rgba(255,252,255,0.74)',
      rimDark: 'rgba(48,36,72,0.6)',
      innerHighlight: 'rgba(255,255,255,0.6)',
      text: '#FBF9FF',
      embossShadow: 'rgba(44, 33, 66, 0.56)',
      bounceColor: 'rgba(232, 220, 249, 0.38)',
    },
    champagne: {
      outerA: '#FFF8E8',
      outerMid: '#E3CFA2',
      outerB: '#B89B67',
      outerC: '#7D653B',
      skirt: '#5B4726',
      rimLight: 'rgba(255,253,244,0.78)',
      rimDark: 'rgba(72,54,24,0.58)',
      innerHighlight: 'rgba(255,252,240,0.64)',
      text: '#FFFDF7',
      embossShadow: 'rgba(68, 51, 24, 0.55)',
      bounceColor: 'rgba(250, 236, 200, 0.42)',
    },
    'midnight-aqua': {
      outerA: '#E2F6FD',
      outerMid: '#72C2E3',
      outerB: '#3383AB',
      outerC: '#134666',
      skirt: '#071E30',
      rimLight: 'rgba(242,226,184,0.82)',
      rimDark: 'rgba(6,22,38,0.7)',
      innerHighlight: 'rgba(233, 213, 161, 0.72)',
      text: '#F4FBFE',
      embossShadow: 'rgba(5, 20, 36, 0.68)',
      bounceColor: 'rgba(233, 213, 161, 0.36)',
    },
  };

  const c = colors[palette];
  const organicPath =
    'M32 4.4 C38.6 3.5, 45.3 6.7, 50 11.4 C55 16.4, 58.7 22.8, 58.9 30.2 C59.1 37.9, 56 45.6, 50.2 50.9 C44.6 56, 37.8 58.7, 30.7 58.3 C23.1 57.9, 16 54.4, 11 48.6 C6 42.6, 4 35.2, 4.9 27.9 C5.8 20.5, 9.7 13.7, 15.8 9.3 C20.6 5.8, 26.2 5.1, 32 4.4 Z';

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 64 64"
      className="h-[48px] w-[48px]"
      fill="none"
    >
      <defs>
        <radialGradient id={gradId} cx="30%" cy="24%" r="76%">
          <stop offset="0%" stopColor={c.outerA} />
          <stop offset="28%" stopColor={c.outerMid} />
          <stop offset="64%" stopColor={c.outerB} />
          <stop offset="100%" stopColor={c.outerC} />
        </radialGradient>
        <linearGradient id={rimGradId} x1="12%" y1="8%" x2="88%" y2="92%">
          <stop offset="0%" stopColor={c.rimLight} />
          <stop offset="48%" stopColor="rgba(255,255,255,0.08)" />
          <stop offset="100%" stopColor={c.rimDark} />
        </linearGradient>
        <radialGradient id={innerGradId} cx="62%" cy="68%" r="72%">
          <stop offset="0%" stopColor={c.outerA} stopOpacity="0.34" />
          <stop offset="55%" stopColor={c.outerB} stopOpacity="0.16" />
          <stop offset="100%" stopColor={c.outerC} stopOpacity="0.46" />
        </radialGradient>
        <radialGradient id={glossGradId} cx="34%" cy="22%" r="48%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.58" />
          <stop offset="52%" stopColor="#FFFFFF" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Immediate micro contact ring right beneath wax edge (pure SVG fill, zero filter blur) */}
      <ellipse cx="32" cy="34.8" rx="26.8" ry="25.6" fill="rgba(10, 22, 34, 0.22)" />

      {/* Extruded bottom wax thickness skirt */}
      <path d={organicPath} transform="translate(0, 1.9)" fill={c.skirt} fillOpacity="0.72" />

      {/* Organic pressed wax outer dome */}
      <path
        d={organicPath}
        fill={`url(#${gradId})`}
        stroke={`url(#${rimGradId})`}
        strokeWidth="1.5"
      />

      {/* Raised outer wax lip highlight ring */}
      <path
        d="M32 6.8 C37.8 6, 43.9 8.9, 48.1 13.1 C52.6 17.6, 56 23.4, 56.2 30.1 C56.4 37, 53.6 43.9, 48.3 48.7 C43.3 53.3, 37.2 55.8, 30.8 55.4 C24 55, 17.6 51.9, 13.1 46.6 C8.6 41.2, 6.7 34.5, 7.6 28 C8.4 21.4, 11.9 15.2, 17.4 11.2 C21.8 8.1, 26.8 7.4, 32 6.8 Z"
        stroke={`url(#${rimGradId})`}
        strokeWidth="1.9"
        strokeOpacity="0.62"
      />

      {/* Soft domed upper-left specular wash */}
      <ellipse cx="26" cy="20" rx="18" ry="11.5" fill={`url(#${glossGradId})`} transform="rotate(-18 26 20)" />

      {/* Recessed stamped inner well + raised inner lip */}
      <circle
        cx="32"
        cy="31.3"
        r="19.6"
        fill={`url(#${innerGradId})`}
        stroke={c.embossShadow}
        strokeWidth="1.35"
      />
      <circle
        cx="32"
        cy="31.3"
        r="17.8"
        stroke={c.innerHighlight}
        strokeWidth="0.75"
      />

      {/* Deeper multi-layered upper-left specular bevel glint */}
      <path
        d="M17.2 21.8 A18.6 18.6 0 0 1 39.2 13.3"
        stroke="rgba(255,255,255,0.68)"
        strokeWidth="1.1"
        strokeLinecap="round"
      />
      <path
        d="M14.2 20 A21 21 0 0 1 28.5 9.8"
        stroke="rgba(255,255,255,0.42)"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <circle cx="21.5" cy="14.5" r="1.25" fill="rgba(255,255,255,0.68)" />

      {/* Subtle lower-right bounce catchlight */}
      <path
        d="M46.5 40.8 A18.4 18.4 0 0 1 31 49.4"
        stroke={c.bounceColor}
        strokeWidth="0.95"
        strokeLinecap="round"
      />

      {/* Engraved debossed 05.15 numeral */}
      <text
        x="32"
        y="35.6"
        textAnchor="middle"
        fill={c.embossShadow}
        fontSize="11.2"
        fontWeight="600"
        letterSpacing="0.7"
        fontFamily="'Cormorant Garamond', Georgia, serif"
      >
        05.15
      </text>
      <text
        x="32"
        y="34.9"
        textAnchor="middle"
        fill={c.text}
        fontSize="11.2"
        fontWeight="600"
        letterSpacing="0.7"
        fontFamily="'Cormorant Garamond', Georgia, serif"
      >
        05.15
      </text>
      <circle cx="32" cy="21.3" r="0.95" fill={c.embossShadow} />
      <circle cx="32" cy="20.7" r="0.9" fill={c.text} fillOpacity="0.86" />
      <circle cx="32" cy="42.9" r="0.95" fill={c.embossShadow} />
      <circle cx="32" cy="42.3" r="0.9" fill={c.text} fillOpacity="0.86" />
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
  const reactUid = useId().replace(/:/g, '');
  const flapGradId = `envFlap-${wishId}-${skin}-${reactUid}`;

  const styles: Record<
    WishSkin,
    {
      shell: string;
      stackMid: string;
      stackBack: string;
      bodyShadow: string;
      flapTop: string;
      flapMid: string;
      flapBottom: string;
      flapShadow: string;
      catchlight: string;
      stroke: string;
      liner: string;
      sealShadow: string;
      wax: WaxPalette;
    }
  > = {
    fluctus: {
      shell: 'bg-[#F5FBFD] border-[#C6E0EC]',
      stackMid: 'bg-[#DFEEF5] border-[#BBD8E6]',
      stackBack: 'bg-[#EEDFE4] border-[#E0C8CE]',
      bodyShadow:
        'shadow-[0_3px_0_0_rgba(164,209,227,0.52),0_14px_26px_-14px_rgba(20,127,168,0.34),0_8px_18px_-12px_rgba(234,184,190,0.36),inset_0_1px_0_rgba(255,255,255,0.92)]',
      flapTop: '#F8FDFF',
      flapMid: '#E9F5FA',
      flapBottom: '#DDF0F7',
      flapShadow: 'rgba(18, 92, 126, 0.16)',
      catchlight: 'rgba(255, 255, 255, 0.9)',
      stroke: '#ADCFE0',
      liner: '#EBBEC4',
      sealShadow: 'rgba(16, 62, 86, 0.28)',
      wax: 'aqua',
    },
    valigia: {
      shell: 'bg-[#FAF6EC] border-[#D6CBB3]',
      stackMid: 'bg-[#ECE4D4] border-[#CBC0A6]',
      stackBack: 'bg-[#E3DBEC] border-[#C8BED8]',
      bodyShadow:
        'shadow-[0_3px_0_0_rgba(184,169,142,0.56),0_14px_26px_-14px_rgba(72,58,42,0.32),0_8px_18px_-12px_rgba(130,114,164,0.22),inset_0_1px_0_rgba(255,255,252,0.9)]',
      flapTop: '#FDFBF5',
      flapMid: '#F3ECE0',
      flapBottom: '#E9E0CF',
      flapShadow: 'rgba(66, 52, 36, 0.18)',
      catchlight: 'rgba(255, 253, 248, 0.88)',
      stroke: '#C4B79E',
      liner: '#BFB0D7',
      sealShadow: 'rgba(54, 42, 74, 0.28)',
      wax: 'lavender',
    },
    page: {
      shell: 'bg-[#F8F5EC] border-[#D2C9B5]',
      stackMid: 'bg-[#EBE4D4] border-[#C6BBA5]',
      stackBack: 'bg-[#E1D8C5] border-[#BBB098]',
      bodyShadow:
        'shadow-[0_3px_0_0_rgba(180,168,146,0.52),0_14px_24px_-14px_rgba(62,50,36,0.28),inset_0_1px_0_rgba(255,255,250,0.88)]',
      flapTop: '#FCFBF6',
      flapMid: '#F1ECE0',
      flapBottom: '#E7E0D0',
      flapShadow: 'rgba(64, 52, 38, 0.16)',
      catchlight: 'rgba(255, 254, 248, 0.88)',
      stroke: '#C0B6A2',
      liner: '#AEBFCA',
      sealShadow: 'rgba(68, 52, 28, 0.28)',
      wax: 'champagne',
    },
    live: {
      shell: 'bg-[#0B192E] border-[#7CC8E8]/36',
      stackMid: 'bg-[#091526] border-[#7CC8E8]/24',
      stackBack: 'bg-[#060E1B] border-[#E9D5A1]/22',
      bodyShadow:
        'shadow-[0_3px_0_0_rgba(124,200,232,0.24),0_16px_30px_-14px_rgba(2,8,20,0.72),0_0_22px_-12px_rgba(124,200,232,0.28),inset_0_1px_0_rgba(214,242,255,0.24)]',
      flapTop: '#1A355B',
      flapMid: '#122746',
      flapBottom: '#0D1D36',
      flapShadow: 'rgba(2, 8, 18, 0.56)',
      catchlight: 'rgba(214, 242, 255, 0.42)',
      stroke: 'rgba(124, 200, 232, 0.42)',
      liner: 'rgba(233, 213, 161, 0.46)',
      sealShadow: 'rgba(1, 6, 16, 0.58)',
      wax: 'midnight-aqua',
    },
  };

  const s = styles[skin];

  return (
    <Tilt3DCard
      perspective="mid"
      maxTilt={6}
      touchTilt={4}
      showGlare
      ambientFloat
      glareRoundedClass="rounded-[6px]"
      className="group/envelope w-full"
      surfaceClassName="rounded-[6px]"
    >
      {/* Stacked 3D envelope paper thickness lips */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-[2px] top-[5px] -bottom-[5px] rounded-[6px] border ${s.stackBack}`}
        style={{ transform: 'translateZ(-4.5px)' }}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-[1px] top-[2.5px] -bottom-[2.5px] rounded-[6px] border ${s.stackMid}`}
        style={{ transform: 'translateZ(-2.2px)' }}
      />

      {/* Main envelope body */}
      <div
        className={`preserve-3d relative flex min-h-[168px] flex-col items-center justify-end rounded-[6px] border px-4 pt-12 pb-4 text-center ${s.shell} ${s.bodyShadow}`}
      >
        {/* Clipped envelope paper face & lower fold geometry (keeps preserve-3d siblings unflattened) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden rounded-[5px]"
        >
          {skin !== 'live' && (
            <span className="paper-grain-overlay absolute inset-0" />
          )}

          {/* Subtle top hinge inner shadow & diagonal lower pocket folds */}
          <svg
            viewBox="0 0 260 168"
            className="absolute inset-0 h-full w-full"
            preserveAspectRatio="none"
            fill="none"
          >
            <path d="M0 168 L108 77" stroke={s.stroke} strokeWidth="0.9" strokeOpacity="0.6" />
            <path d="M260 168 L152 77" stroke={s.stroke} strokeWidth="0.9" strokeOpacity="0.6" />
            <path d="M0 168 L130 92 L260 168" stroke={s.stroke} strokeWidth="0.65" strokeOpacity="0.28" />
          </svg>

          {/* Soft cast crease shadow beneath the raised triangular flap */}
          <svg
            viewBox="0 0 260 94"
            className="absolute inset-x-0 top-0 h-[94px] w-full origin-top transition-all duration-500 ease-[var(--ease-editorial)] motion-reduce:transition-none motion-safe:group-hover/envelope:scale-y-[1.05] motion-safe:group-hover/envelope:opacity-100 motion-safe:group-active/envelope:scale-y-[1.08]"
            preserveAspectRatio="none"
            fill="none"
            style={{ opacity: 0.82 }}
          >
            <path d="M0 4 L130 85 L260 4 L260 0 L0 0 Z" fill={s.flapShadow} />
            <path d="M0 2 L130 82 L260 2" stroke={s.flapShadow} strokeWidth="5.5" />
          </svg>
        </div>

        {/* Raised 3D triangular envelope flap (breathes gently open a few degrees on hover/press) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-[1px] top-[1px] h-[84px] origin-top overflow-hidden rounded-t-[5px] transition-transform duration-500 ease-[var(--ease-editorial)] [transform:translateZ(3px)_rotateX(0deg)] motion-reduce:transition-none motion-safe:group-hover/envelope:[transform:translateZ(3px)_rotateX(6deg)] motion-safe:group-active/envelope:[transform:translateZ(3px)_rotateX(9deg)]"
        >
          <svg
            viewBox="0 0 260 84"
            className="h-full w-full"
            preserveAspectRatio="none"
            fill="none"
          >
            <defs>
              <linearGradient id={flapGradId} x1="50%" y1="0%" x2="50%" y2="100%">
                <stop offset="0%" stopColor={s.flapTop} />
                <stop offset="56%" stopColor={s.flapMid} />
                <stop offset="100%" stopColor={s.flapBottom} />
              </linearGradient>
            </defs>

            {/* Triangular folded flap face */}
            <path d="M0 0 L130 79 L260 0 Z" fill={`url(#${flapGradId})`} />
            {/* Inner liner accent offset inside flap */}
            <path d="M14 0 L130 70.5 L246 0" stroke={s.liner} strokeWidth="1.05" strokeOpacity="0.92" />
            {/* Top hinge catchlight ridge */}
            <path d="M0 0.85 L260 0.85" stroke={s.catchlight} strokeWidth="1.5" />
            {/* Left bevel catchlight & crisp outer flap creases */}
            <path d="M1 0.5 L130 78.2" stroke={s.catchlight} strokeWidth="0.9" strokeOpacity="0.7" />
            <path d="M0 0 L130 79 L260 0" stroke={s.stroke} strokeWidth="1.15" />
          </svg>
        </div>

        {/* Floating translateZ(22px) 3D embossed 05.15 wax seal with parallax contact shadow synced ahead of lifting flap */}
        <div className="preserve-3d relative z-10 mb-2 h-[48px] w-[48px]">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-[2px] rounded-full transition-transform duration-500 ease-[var(--ease-editorial)] [transform:translateZ(5px)_translateY(5px)_scale(1.02)] motion-reduce:transition-none motion-safe:group-hover/envelope:[transform:translateZ(12.5px)_translateY(6px)_scale(1.05)] motion-safe:group-active/envelope:[transform:translateZ(16.5px)_translateY(7px)_scale(1.06)]"
            style={{
              background: `radial-gradient(circle, ${s.sealShadow} 0%, transparent 72%)`,
            }}
          />
          <div className="relative flex h-full w-full items-center justify-center transition-transform duration-500 ease-[var(--ease-editorial)] [transform:translateZ(22px)] motion-reduce:transition-none motion-safe:group-hover/envelope:[transform:translateZ(24px)] motion-safe:group-active/envelope:[transform:translateZ(26px)]">
            <EmbossedWaxSealSvg idSuffix={`${wishId}-${skin}`} palette={s.wax} />
          </div>
        </div>

        <p
          className={`relative z-10 font-editorial-serif text-[13.5px] font-medium tracking-[0.08em] ${titleColorClass}`}
          style={{ transform: 'translateZ(8px)' }}
        >
          {title}
        </p>
        <p
          className={`relative z-10 mt-1 text-[10.5px] leading-relaxed tracking-[0.04em] ${metaColorClass}`}
          style={{ transform: 'translateZ(6px)' }}
        >
          {desc}
        </p>
      </div>
    </Tilt3DCard>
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

  const { ref, style: tiltVars, handlers } = useTilt3D<HTMLElement>({
    maxTilt: 6,
    touchTilt: 4,
    pressScale: 0.992,
    disabled: wish.sealed,
  });

  const skinGlareVars: CSSProperties = (() => {
    switch (wish.skin) {
      case 'fluctus':
        return {
          '--glare-color': 'rgba(255, 255, 255, 0.62)',
          '--glare-tint': 'rgba(124, 200, 232, 0.28)',
        } as CSSProperties;
      case 'valigia':
        return {
          '--glare-color': 'rgba(255, 252, 244, 0.56)',
          '--glare-tint': 'rgba(214, 204, 232, 0.28)',
        } as CSSProperties;
      case 'page':
        return {
          '--glare-color': 'rgba(255, 254, 248, 0.5)',
          '--glare-tint': 'rgba(214, 206, 190, 0.22)',
        } as CSSProperties;
      case 'live':
        return {
          '--glare-color': 'rgba(224, 246, 255, 0.36)',
          '--glare-tint': 'rgba(124, 200, 232, 0.24)',
        } as CSSProperties;
    }
  })();

  const containerSkinClass = (() => {
    switch (wish.skin) {
      case 'fluctus':
        return 'border border-[#E5C0C7] text-[#0F2638] shadow-[0_3px_0_0_rgba(163,209,228,0.52),0_4px_0_0_rgba(235,194,202,0.34),0_18px_34px_-20px_rgba(20,127,168,0.34),0_12px_24px_-16px_rgba(234,184,190,0.38)]';
      case 'valigia':
        return 'border border-[#D8CEB7] text-[#24292E] shadow-[0_3px_0_0_#E7DFCE,0_4px_0_0_rgba(132,114,92,0.28),0_16px_32px_-20px_rgba(72,58,42,0.32),0_10px_22px_-16px_rgba(154,140,184,0.24)]';
      case 'page':
        return 'border border-[#D8CFBC] text-[#23282D] shadow-[0_3px_0_0_#E9E2D2,0_4px_0_0_rgba(120,108,92,0.24),0_16px_30px_-20px_rgba(56,46,36,0.28)]';
      case 'live':
        return 'border-0 text-[#EDF7FC] shadow-[0_3px_0_0_rgba(124,200,232,0.24),0_4px_0_0_rgba(4,12,24,0.78),0_20px_38px_-20px_rgba(4,12,26,0.78),0_12px_28px_-16px_rgba(124,200,232,0.28)]';
    }
  })();

  const cardFaceBgClass = (() => {
    switch (wish.skin) {
      case 'fluctus':
        return 'bg-gradient-to-br from-[#F0FAFD] via-[#FFFFFF] to-[#FEF4F6] shadow-[inset_0_1px_0_rgba(255,255,255,0.95),inset_0_-1px_0_rgba(124,200,232,0.24)]';
      case 'valigia':
        return 'bg-[#FCF9F1] shadow-[inset_0_1px_0_rgba(255,255,252,0.9),inset_0_-1px_0_rgba(176,162,138,0.24)]';
      case 'page':
        return 'bg-[#FAF8F1] shadow-[inset_0_1px_0_rgba(255,255,252,0.92),inset_3px_0_6px_-3px_rgba(64,52,38,0.22),inset_-2px_0_0_rgba(255,255,252,0.68),inset_-1px_0_0_rgba(190,178,156,0.34)]';
      case 'live':
        return 'bg-gradient-to-br from-[#071324] via-[#0C2039] to-[#091A30] shadow-[inset_0_1px_0_rgba(214,242,255,0.26),inset_0_-1px_0_rgba(124,200,232,0.18)]';
    }
  })();

  const stackEdgeClass = (() => {
    switch (wish.skin) {
      case 'fluctus':
        return 'inset-x-[1px] top-[3px] -bottom-[3px] rounded-[6px] border border-[#C6E0EC]/75 bg-[#E6F4FA]';
      case 'valigia':
        return 'inset-x-[1px] top-[3px] -bottom-[3px] rounded-[6px] border border-[#CFC4AD]/80 bg-[#EDE6D6]';
      case 'page':
        return 'top-[2px] -right-[3px] -bottom-[3px] left-[2px] rounded-[6px] border border-[#CEC3AF]/75 bg-[#EFE9DB]';
      case 'live':
        return 'inset-x-[2px] top-[3px] -bottom-[3px] rounded-[6px] border border-[#7CC8E8]/26 bg-[#071222]';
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
    <div className={wish.sealed ? 'h-full' : 'perspective-mid h-full'}>
      <article
        ref={wish.sealed ? undefined : ref}
        style={wish.sealed ? skinGlareVars : { ...tiltVars, ...skinGlareVars }}
        {...(wish.sealed ? {} : handlers)}
        className={`group relative flex h-full flex-col justify-between rounded-[6px] ${
          wish.sealed ? '' : 'tilt-3d-plane preserve-3d'
        } ${containerSkinClass} ${framePaddingClass}`}
      >
        {/* Physical stacked cardstock edge lip (unsealed cards only to avoid nested transform conflicts with sealed envelope) */}
        {!wish.sealed && (
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute ${stackEdgeClass}`}
            style={{ transform: 'translateZ(-2.5px)' }}
          />
        )}

        {/* Dedicated clipped card-face layer: preserves rounded corners & live ticket notches without flattening preserve-3d children */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 z-0 overflow-hidden ${
            isLive ? 'rounded-[6px]' : 'rounded-[5px]'
          } ${cardFaceBgClass}`}
        >
          {/* Fluctus: 35mm fine art frame double blush border with subtle inner bevel */}
          {isFluctus && (
            <>
              <span className="absolute inset-0 bg-[radial-gradient(120%_80%_at_12%_0%,rgba(124,200,232,0.16),transparent_56%),radial-gradient(100%_72%_at_92%_100%,rgba(246,213,216,0.24),transparent_58%)]" />
              <span className="absolute inset-[6px] rounded-[3px] border border-[#F6D5D8] shadow-[inset_0_1px_0_rgba(255,255,255,0.88),inset_0_-1px_0_rgba(234,184,190,0.3)]" />
              <span className="absolute inset-[10px] rounded-[2px] border border-[#F6D5D8]/75 shadow-[inset_0_1px_0_rgba(255,255,255,0.68)]" />
            </>
          )}

          {/* la valigia: cotton grain */}
          {isValigia && <span className="paper-grain-overlay absolute inset-0" />}

          {/* Page: bunko paper grain, 3D book-spine left bevel depression & stitched double hairlines */}
          {isPage && (
            <>
              <span className="paper-grain-overlay absolute inset-0" />
              <span className="bunko-spine-shadow absolute inset-y-0 left-0 w-7" />
              <span className="absolute inset-y-0 left-0 w-[11px] bg-gradient-to-r from-[#5A4A36]/16 via-[#5A4A36]/06 to-transparent" />
              <span className="absolute inset-y-0 left-[14px] w-[4px] bg-gradient-to-r from-white/55 via-white/22 to-transparent" />
              <span className="absolute inset-y-0 left-[14px] w-px bg-[#A99E8B]/32" />
              <span className="absolute inset-y-0 left-[18px] w-px bg-[#A99E8B]/16" />
            </>
          )}

          {/* Live: deep twilight satin sheen, cyan/silver foil borders & vertical barcode */}
          {isLive && (
            <>
              <span className="ticket-satin-sheen absolute inset-0" />
              <span className="absolute inset-0 bg-[linear-gradient(132deg,rgba(124,200,232,0.1)_0%,transparent_34%,rgba(220,242,255,0.06)_52%,transparent_72%,rgba(233,213,161,0.06)_100%)]" />
              <span className="absolute inset-0 rounded-[6px] border border-[#7CC8E8]/34" />
              <span className="absolute inset-[6px] rounded-[4px] border border-[#9CCBE2]/28" />
              <span className="absolute inset-[9px] rounded-[3px] border border-[#9CCBE2]/14" />
              {!wish.sealed && <VerticalBarcodeSvg />}
            </>
          )}

          {/* Live interactive specular glare clipped inside card face */}
          {!wish.sealed && (
            <>
              <div className="surface-glare-3d" />
              {isLive && (
                <div
                  className="pointer-events-none absolute inset-0 transition-opacity duration-300"
                  style={{
                    opacity: 'calc(var(--glare-opacity, 0) * 0.52)',
                    background:
                      'linear-gradient(114deg, transparent 18%, rgba(164, 226, 250, 0.2) 40%, rgba(242, 249, 255, 0.26) 49%, rgba(124, 200, 232, 0.14) 58%, transparent 80%)',
                  }}
                />
              )}
            </>
          )}

          {/* Live circular side notches positioned on exact h-[66px] tear line (outer half clipped cleanly by parent overflow-hidden) */}
          {isLive && <div className="ticket-notch-mask h-full w-full" />}
        </div>

        {/* Fluctus elevated 35mm crop marks (outside clip layer for true translateZ depth) */}
        {isFluctus && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[5]"
            style={wish.sealed ? undefined : { transform: 'translateZ(8px)' }}
          >
            <CropMarksSvg />
          </div>
        )}

        {/* la valigia elevated semi-translucent lavender serrated washi tape corners (clear of FLIGHT 0515 & NO.xxxx) */}
        {isValigia && (
          <>
            {!wish.sealed && (
              <>
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-[5px] left-2.5 z-[4] h-[14px] w-[48px] -rotate-[12deg] rounded-[1px] bg-[#5E4D78]/14"
                  style={{ transform: 'translateZ(1px)' }}
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-[5px] right-2.5 z-[4] h-[14px] w-[44px] rotate-[11deg] rounded-[1px] bg-[#5E4D78]/14"
                  style={{ transform: 'translateZ(1px)' }}
                />
              </>
            )}
            <span
              aria-hidden="true"
              className="washi-tape-serrated pointer-events-none absolute -top-[7px] left-2 z-[5] h-[15px] w-[50px] -rotate-[12deg] opacity-[0.82]"
              style={wish.sealed ? undefined : { transform: 'translateZ(10px)' }}
            />
            <span
              aria-hidden="true"
              className="washi-tape-serrated pointer-events-none absolute -top-[7px] right-2 z-[5] h-[15px] w-[46px] rotate-[11deg] opacity-[0.82]"
              style={wish.sealed ? undefined : { transform: 'translateZ(10px)' }}
            />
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
          } ${isShort && !isValigia ? 'justify-center py-5' : isShort ? 'pt-5 pb-1' : ''}`}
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
            <>
              <div
                className={`flex flex-1 flex-col items-center justify-center text-center ${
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
              {isValigia && (
                <div className="mt-2 -mb-2 flex justify-end">
                  <PostmarkSvg />
                </div>
              )}
            </>
          ) : (
            <>
              <div className={isPage ? 'page-ruled-normal min-h-[90px]' : ''}>
                <p
                  className={`wish-body-text whitespace-pre-line break-words text-[13.5px] tracking-[0.035em] ${
                    isPage ? 'leading-[30px]' : 'leading-[1.92]'
                  } ${wish.is_capsule ? 'animate-capsule-unseal' : ''} ${subTextClass}`}
                >
                  {wish.message}
                </p>
              </div>
              {isValigia && (
                <div className="mt-auto -mb-2 flex justify-end pt-3">
                  <PostmarkSvg />
                </div>
              )}
            </>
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
    </div>
  );
}

