import { useState } from 'react';
import { ChevronDown, ChevronUp, Disc3, ExternalLink } from 'lucide-react';
import { ALBUMS, type AlbumData } from '../data/albums';
import { COPY } from '../data/i18n';
import type { AlbumMetaEntry, AlbumMetaMap, Lang, ThemeMode } from '../types';
import { AlbumArtwork } from './AlbumArtwork';
import { ChapterEyebrow } from './EditorialChrome';
import { RevealSection } from './RevealSection';
import { useTilt3D } from '../hooks/useTilt3D';

interface DiscographyShowcaseProps {
  lang: Lang;
  theme: ThemeMode;
  albumMeta: AlbumMetaMap;
  onSelectTheme: (mode: ThemeMode) => void;
}

function VinylCenterLabel({ album }: { album: AlbumData }) {
  const isFluctus = album.id === 'fluctus';
  const gradId = isFluctus ? 'fluctusLabelGrad' : 'valigiaLabelGrad';

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 120 120"
      className="h-[40%] w-[40%] select-none"
      fill="none"
    >
      <defs>
        {isFluctus ? (
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#BCE9F7" />
            <stop offset="56%" stopColor="#EFF9FD" />
            <stop offset="100%" stopColor="#FBEBED" />
          </linearGradient>
        ) : (
          <linearGradient id={gradId} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#EAE3F4" />
            <stop offset="44%" stopColor="#FAF5EB" />
            <stop offset="100%" stopColor="#F3ECE0" />
          </linearGradient>
        )}
      </defs>

      {/* Outer paper label disc */}
      <circle cx="60" cy="60" r="59" fill={`url(#${gradId})`} />

      {/* Outer rim & accent hairline */}
      <circle
        cx="60"
        cy="60"
        r="56.5"
        stroke={isFluctus ? '#F6D5D8' : '#D6CCE8'}
        strokeWidth="2.5"
      />
      <circle
        cx="60"
        cy="60"
        r="51.5"
        stroke={isFluctus ? 'rgba(20, 127, 168, 0.36)' : 'rgba(61, 110, 143, 0.35)'}
        strokeWidth="0.7"
      />

      {/* Micro upper arc / label imprint */}
      <text
        x="60"
        y="25"
        textAnchor="middle"
        fill={isFluctus ? '#147FA8' : '#3D6E8F'}
        fontSize="5.2"
        fontWeight="600"
        letterSpacing="1.6"
        fontFamily='"DM Sans", sans-serif'
      >
        IMPERIAL RECORDS
      </text>

      {/* Album serif title */}
      <text
        x="60"
        y="46"
        textAnchor="middle"
        fill={isFluctus ? '#0F2638' : '#24292E'}
        fontSize={isFluctus ? '14.2' : '12.4'}
        fontStyle={isFluctus ? 'italic' : 'normal'}
        letterSpacing="0.8"
        fontFamily='"Cormorant Garamond", Georgia, serif'
      >
        {album.title}
      </text>

      {/* Fine divider ticks left & right of spindle */}
      <line
        x1="20"
        y1="60"
        x2="47"
        y2="60"
        stroke={isFluctus ? 'rgba(20, 127, 168, 0.25)' : 'rgba(61, 110, 143, 0.26)'}
        strokeWidth="0.6"
      />
      <line
        x1="73"
        y1="60"
        x2="100"
        y2="60"
        stroke={isFluctus ? 'rgba(20, 127, 168, 0.25)' : 'rgba(61, 110, 143, 0.26)'}
        strokeWidth="0.6"
      />

      {/* SIDE A · 05.15 */}
      <text
        x="60"
        y="83"
        textAnchor="middle"
        fill={isFluctus ? '#147FA8' : '#3D6E8F'}
        fontSize="5.6"
        fontWeight="500"
        letterSpacing="1.4"
        fontFamily='"DM Sans", sans-serif'
      >
        SIDE A · 05.15
      </text>

      {/* Catalog number */}
      <text
        x="60"
        y="95"
        textAnchor="middle"
        fill={isFluctus ? '#48697B' : '#5E6268'}
        fontSize="5.6"
        letterSpacing="1.1"
        fontFamily='"DM Sans", sans-serif'
      >
        {album.catalogNo}
      </text>

      {/* Subtle spindle ring */}
      <circle
        cx="60"
        cy="60"
        r="6.2"
        stroke="rgba(15, 38, 56, 0.22)"
        strokeWidth="0.8"
      />
    </svg>
  );
}

function AlbumCard({
  album,
  lang,
  isActiveTheme,
  meta,
  onSelectTheme,
}: {
  album: AlbumData;
  lang: Lang;
  isActiveTheme: boolean;
  meta: AlbumMetaEntry;
  onSelectTheme: (mode: ThemeMode) => void;
}) {
  const [discOut, setDiscOut] = useState(false);
  const [tracksOpen, setTracksOpen] = useState(false);
  const [hoverSuppressed, setHoverSuppressed] = useState(false);
  const tilt = useTilt3D<HTMLDivElement>({
    maxTilt: 8,
    touchTilt: 5,
    pressScale: 0.99,
  });
  const t = COPY[lang];
  const isFluctus = album.id === 'fluctus';

  const spineGradient = isFluctus
    ? 'linear-gradient(90deg, rgba(208, 236, 248, 0.86) 0%, rgba(255, 255, 255, 0.95) 26%, rgba(196, 229, 244, 0.74) 56%, rgba(246, 213, 216, 0.68) 84%, rgba(255, 255, 255, 0.92) 100%)'
    : 'linear-gradient(90deg, rgba(224, 218, 236, 0.86) 0%, rgba(255, 253, 248, 0.96) 26%, rgba(220, 212, 200, 0.76) 56%, rgba(214, 204, 232, 0.72) 84%, rgba(255, 253, 248, 0.93) 100%)';

  const topEdgeGradient = isFluctus
    ? 'linear-gradient(180deg, rgba(255, 255, 255, 0.96) 0%, rgba(218, 240, 250, 0.82) 55%, rgba(246, 213, 216, 0.56) 100%)'
    : 'linear-gradient(180deg, rgba(255, 253, 248, 0.96) 0%, rgba(232, 224, 242, 0.8) 55%, rgba(218, 208, 194, 0.6) 100%)';

  const bottomEdgeGradient = isFluctus
    ? 'linear-gradient(180deg, rgba(255, 255, 255, 0.88) 0%, rgba(198, 230, 244, 0.78) 48%, rgba(154, 196, 216, 0.64) 100%)'
    : 'linear-gradient(180deg, rgba(255, 253, 248, 0.9) 0%, rgba(218, 210, 232, 0.78) 48%, rgba(182, 172, 194, 0.64) 100%)';

  const trayGradient = isFluctus
    ? 'linear-gradient(138deg, rgba(255, 255, 255, 0.88) 0%, rgba(226, 244, 251, 0.78) 52%, rgba(249, 232, 236, 0.76) 100%)'
    : 'linear-gradient(138deg, rgba(255, 253, 248, 0.9) 0%, rgba(241, 236, 228, 0.8) 52%, rgba(230, 222, 240, 0.78) 100%)';

  const handleCoverClick = () => {
    setDiscOut((prev) => {
      const next = !prev;
      setHoverSuppressed(!next);
      return next;
    });
    onSelectTheme(album.id);
  };

  return (
    <article
      className="relative flex h-full flex-col justify-between rounded-[5px] border bg-[var(--surface-card)] p-6 transition-colors duration-300 sm:p-8 lg:p-9"
      style={{
        borderColor: isActiveTheme ? album.accentHex : 'var(--border-hairline)',
        boxShadow: 'var(--shadow-card)',
      }}
    >
      {/* Subtle top accent frame line */}
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-[2px] rounded-t-[5px] transition-opacity duration-300"
        style={{
          backgroundColor: album.frameHex,
          opacity: isActiveTheme ? 1 : 0.72,
        }}
      />

      <div>
        {/* Edition & catalog metadata */}
        <div className="font-editorial-meta mb-6 flex items-center justify-between gap-2 text-[10.5px] tracking-[0.18em] text-[var(--ink-muted)] uppercase">
          <span>{album.editionLabel[lang]}</span>
          <span className="tracking-[0.14em]">{album.catalogNo}</span>
        </div>

        {/* 3D Physical CD Jewel Case Stage (explicit React toggle + @media (hover: hover)) */}
        <div className="perspective-mid mx-auto mb-5 w-full max-w-[360px] pt-2 pb-1 sm:mx-0">
          <div
            ref={tilt.ref}
            style={tilt.style}
            {...tilt.handlers}
            className={`tilt-3d-plane preserve-3d ${tilt.isInteracting ? '' : 'animate-float-3d-subtle'}`}
          >
            <div
              className="preserve-3d"
              style={{ transform: 'rotateY(6deg) rotateX(1.5deg)' }}
            >
              <button
                id={`album-cover-${album.id}`}
                type="button"
                onClick={handleCoverClick}
                onPointerLeave={() => setHoverSuppressed(false)}
                data-disc-out={discOut ? 'true' : 'false'}
                data-hover-suppressed={hoverSuppressed ? 'true' : 'false'}
                aria-expanded={discOut}
                aria-label={`${album.title} — ${t.albumThemeHint}`}
                className="album-stage preserve-3d relative flex w-full cursor-pointer items-center justify-start text-left focus-visible:outline-offset-4"
              >
                <div className="preserve-3d relative ml-[14px] aspect-square w-[64%] sm:ml-[18px] sm:w-[68%]">
                  {/* Soft ambient contact shadow beneath floating jewel case */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-[8%] -bottom-[9%] left-[-6%] z-0 h-[22%] rounded-full"
                    style={{
                      transform: 'translateZ(-24px) rotateX(74deg)',
                      background: isFluctus
                        ? 'radial-gradient(ellipse at center, rgba(15, 56, 82, 0.24) 0%, rgba(20, 127, 168, 0.08) 48%, transparent 74%)'
                        : 'radial-gradient(ellipse at center, rgba(48, 36, 28, 0.22) 0%, rgba(109, 91, 151, 0.08) 48%, transparent 74%)',
                      filter: 'blur(9px)',
                    }}
                  />

                  {/* Back Translucent Acrylic Jewel Case Tray (depth Z = -15px) */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-0"
                    style={{ transform: 'translateZ(-15px)' }}
                  >
                    <div
                      className="album-jacket relative h-full w-full overflow-hidden rounded-[3px] border"
                      style={{
                        background: trayGradient,
                        borderColor: isFluctus
                          ? 'rgba(180, 218, 236, 0.72)'
                          : 'rgba(198, 188, 212, 0.72)',
                        boxShadow:
                          'var(--shadow-record), inset 0 1px 0 rgba(255, 255, 255, 0.85)',
                      }}
                    >
                      {/* Molded left tray grip ribs visible behind acrylic */}
                      <span
                        className="absolute inset-y-0 left-0 w-[12px] border-r"
                        style={{
                          borderColor: isFluctus
                            ? 'rgba(20, 127, 168, 0.14)'
                            : 'rgba(96, 82, 128, 0.16)',
                          background: isFluctus
                            ? 'repeating-linear-gradient(180deg, rgba(255,255,255,0.5) 0px, rgba(255,255,255,0.5) 2px, rgba(20,127,168,0.06) 2px, rgba(20,127,168,0.06) 4px)'
                            : 'repeating-linear-gradient(180deg, rgba(255,253,248,0.55) 0px, rgba(255,253,248,0.55) 2px, rgba(96,82,128,0.07) 2px, rgba(96,82,128,0.07) 4px)',
                        }}
                      />
                      {/* Subtle recessed disc hub ring */}
                      <span
                        className="absolute top-1/2 left-[52%] h-[42%] w-[42%] -translate-x-1/2 -translate-y-1/2 rounded-full border"
                        style={{
                          borderColor: isFluctus
                            ? 'rgba(20, 127, 168, 0.14)'
                            : 'rgba(96, 82, 128, 0.14)',
                        }}
                      />
                    </div>
                  </div>

                  {/* Sliding 3D Vinyl/CD Disc recessed behind front acrylic lid (depth Z = -8px) */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-10"
                    style={{ transform: 'translateZ(-8px)' }}
                  >
                    <div
                      className={`album-vinyl absolute top-1/2 left-[18%] aspect-square w-[94%] overflow-hidden rounded-full ${
                        isFluctus ? 'vinyl-disc' : 'vinyl-disc-valigia'
                      }`}
                    >
                      {/* Spinning grooves + printed center label */}
                      <div className="album-vinyl-spin flex h-full w-full items-center justify-center rounded-full">
                        <VinylCenterLabel album={album} />
                      </div>

                      {/* Anchored non-rotating diagonal light reflection */}
                      <div className="vinyl-specular-sheen pointer-events-none absolute inset-0 rounded-full" />

                      {/* Subtle iridescent metallic conic sheen */}
                      <div
                        className="pointer-events-none absolute inset-0 rounded-full opacity-55 mix-blend-screen"
                        style={{
                          background: isFluctus
                            ? 'conic-gradient(from 142deg at 50% 50%, transparent 0deg, rgba(168, 228, 250, 0.34) 22deg, rgba(255, 255, 255, 0.22) 38deg, rgba(246, 213, 216, 0.26) 54deg, transparent 84deg, transparent 188deg, rgba(168, 228, 250, 0.26) 216deg, rgba(255, 255, 255, 0.18) 232deg, transparent 262deg)'
                            : 'conic-gradient(from 138deg at 50% 50%, transparent 0deg, rgba(214, 204, 232, 0.34) 22deg, rgba(255, 250, 240, 0.24) 38deg, rgba(168, 204, 226, 0.22) 54deg, transparent 84deg, transparent 188deg, rgba(214, 204, 232, 0.26) 216deg, rgba(255, 250, 240, 0.18) 232deg, transparent 262deg)',
                        }}
                      />

                      {/* Crisp outer polycarbonate rim highlight */}
                      <span className="pointer-events-none absolute inset-0 rounded-full ring-1 ring-white/25 ring-inset" />

                      {/* Physical spindle hole */}
                      <span className="absolute top-1/2 left-1/2 h-[9px] w-[9px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-black/20 bg-[var(--surface-page)] shadow-[inset_0_1px_2px_rgba(0,0,0,0.3)]" />
                    </div>
                  </div>

                  {/* Front 3D Acrylic Lid + Extruded Left Spine + Top/Bottom Edge Lips (depth Z = 0) */}
                  <div className="album-jacket preserve-3d relative z-20 h-full w-full">
                    {/* Left 3D transparent acrylic spine face */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute top-0 right-full bottom-0 flex w-[16px] flex-col items-center justify-between overflow-hidden rounded-l-[2px] border-y border-l sm:w-[18px]"
                      style={{
                        transformOrigin: 'right center',
                        transform: 'rotateY(-68deg)',
                        background: spineGradient,
                        borderColor: isFluctus
                          ? 'rgba(255, 255, 255, 0.86)'
                          : 'rgba(232, 224, 242, 0.88)',
                        boxShadow: isFluctus
                          ? 'inset -1px 0 0 rgba(20, 127, 168, 0.2), inset 1px 0 0 rgba(255, 255, 255, 0.92), -3px 0 10px -4px rgba(15, 38, 56, 0.22)'
                          : 'inset -1px 0 0 rgba(96, 82, 128, 0.2), inset 1px 0 0 rgba(255, 253, 248, 0.94), -3px 0 10px -4px rgba(48, 38, 28, 0.2)',
                      }}
                    >
                      {/* Subtle vertical polycarbonate plastic ribs */}
                      <span
                        className="pointer-events-none absolute inset-0"
                        style={{
                          background:
                            'repeating-linear-gradient(90deg, rgba(255,255,255,0.42) 0px, rgba(255,255,255,0.42) 1px, transparent 1px, transparent 3px, rgba(15,38,56,0.06) 3px, rgba(15,38,56,0.06) 4px)',
                        }}
                      />
                      {/* Top molded acrylic hinge ticks */}
                      <span className="relative z-10 mt-1.5 flex w-full flex-col items-center gap-[2px] px-[2px]">
                        <span className="h-[1.5px] w-full rounded-full bg-white/90 shadow-[0_1px_0_rgba(15,38,56,0.14)]" />
                        <span className="h-[1.5px] w-[78%] rounded-full bg-white/70 shadow-[0_1px_0_rgba(15,38,56,0.12)]" />
                        <span className="h-[1px] w-full bg-[rgba(15,38,56,0.12)]" />
                      </span>
                      {/* Micro rotated catalogNo along the spine */}
                      <span
                        className="font-editorial-meta relative z-10 rotate-180 text-[7px] font-medium tracking-[0.22em] whitespace-nowrap opacity-85 select-none sm:text-[7.5px]"
                        style={{
                          writingMode: 'vertical-rl',
                          color: isFluctus ? '#1D526B' : '#4E4759',
                        }}
                      >
                        {album.catalogNo}
                      </span>
                      {/* Bottom molded acrylic hinge ticks */}
                      <span className="relative z-10 mb-1.5 flex w-full flex-col items-center gap-[2px] px-[2px]">
                        <span className="h-[1px] w-full bg-[rgba(15,38,56,0.12)]" />
                        <span className="h-[1.5px] w-[78%] rounded-full bg-white/70 shadow-[0_1px_0_rgba(15,38,56,0.12)]" />
                        <span className="h-[1.5px] w-full rounded-full bg-white/90 shadow-[0_1px_0_rgba(15,38,56,0.14)]" />
                      </span>
                    </span>

                    {/* Subtle extruded top acrylic edge lip */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute right-0 bottom-full left-0 h-[15px] rounded-t-[2px] border-x border-t"
                      style={{
                        transformOrigin: 'bottom center',
                        transform: 'rotateX(76deg)',
                        background: topEdgeGradient,
                        borderColor: isFluctus
                          ? 'rgba(255, 255, 255, 0.88)'
                          : 'rgba(235, 228, 244, 0.88)',
                        boxShadow:
                          'inset 0 -1px 0 rgba(15,38,56,0.12), inset 0 1px 0 rgba(255,255,255,0.95)',
                      }}
                    />

                    {/* Subtle extruded bottom acrylic edge lip */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute top-full right-0 left-0 h-[15px] rounded-b-[2px] border-x border-b"
                      style={{
                        transformOrigin: 'top center',
                        transform: 'rotateX(-74deg)',
                        background: bottomEdgeGradient,
                        borderColor: isFluctus
                          ? 'rgba(192, 224, 240, 0.82)'
                          : 'rgba(206, 198, 222, 0.82)',
                        boxShadow: isFluctus
                          ? 'inset 0 1px 0 rgba(255,255,255,0.88), inset 0 -1px 0 rgba(20,127,168,0.2)'
                          : 'inset 0 1px 0 rgba(255,253,248,0.9), inset 0 -1px 0 rgba(96,82,128,0.22)',
                      }}
                    />

                    {/* Rounded front acrylic cover lid (clips artwork + sheen + live glare) */}
                    <div
                      className="relative h-full w-full overflow-hidden rounded-[3px] border bg-white/95"
                      style={{
                        borderColor: isFluctus
                          ? 'rgba(246, 213, 216, 0.94)'
                          : 'rgba(198, 186, 218, 0.72)',
                        boxShadow: isFluctus
                          ? 'inset 0 1px 0 rgba(255,255,255,0.95), inset 1.5px 0 0 rgba(255,255,255,0.88), inset -1px 0 0 rgba(255,255,255,0.68), inset 0 -1px 0 rgba(20,127,168,0.16), 0 10px 26px -14px rgba(15,38,56,0.28)'
                          : 'inset 0 1px 0 rgba(255,253,248,0.96), inset 1.5px 0 0 rgba(255,253,248,0.9), inset -1px 0 0 rgba(255,253,248,0.7), inset 0 -1px 0 rgba(96,82,128,0.16), 0 10px 26px -14px rgba(48,38,28,0.26)',
                      }}
                    >
                      <AlbumArtwork
                        albumId={album.id}
                        title={album.title}
                        catalogNo={album.catalogNo}
                        year={album.year}
                        artworkUrl={meta.artworkUrl}
                        size="lg"
                        imgClassName="album-cover-img transition-transform duration-700"
                      />

                      {/* Spine fold shadow & clear hinge ridge */}
                      <span
                        aria-hidden="true"
                        className="sleeve-spine-crease pointer-events-none absolute inset-0 z-20"
                      />
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-y-0 left-[6px] z-20 w-px bg-white/55 sm:left-[7px]"
                      />

                      {/* Glossy diagonal polycarbonate lid specular sheen */}
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 z-20"
                        style={{
                          background:
                            'linear-gradient(124deg, rgba(255,255,255,0.34) 0%, rgba(255,255,255,0.11) 18%, rgba(255,255,255,0) 36%, rgba(255,255,255,0.03) 56%, rgba(255,255,255,0.16) 72%, rgba(255,255,255,0.02) 86%, rgba(255,255,255,0) 100%)',
                        }}
                      />

                      {/* Live pointer/touch 3D specular glare */}
                      <span
                        aria-hidden="true"
                        className="surface-glare-3d z-20"
                      />

                      {/* Crisp molded acrylic top/bottom tray clasp ticks */}
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute top-0 left-[24%] z-30 h-[5px] w-[15px] rounded-b-[2px] border-x border-b border-white/80 bg-gradient-to-b from-white/80 to-white/35 shadow-[0_1px_1.5px_rgba(15,38,56,0.18)]"
                      />
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute top-0 right-[20%] z-30 h-[5px] w-[15px] rounded-b-[2px] border-x border-b border-white/80 bg-gradient-to-b from-white/80 to-white/35 shadow-[0_1px_1.5px_rgba(15,38,56,0.18)]"
                      />
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute bottom-0 left-[24%] z-30 h-[5px] w-[15px] rounded-t-[2px] border-x border-t border-white/80 bg-gradient-to-t from-white/80 to-white/35 shadow-[0_-1px_1.5px_rgba(15,38,56,0.18)]"
                      />
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute right-[20%] bottom-0 z-30 h-[5px] w-[15px] rounded-t-[2px] border-x border-t border-white/80 bg-gradient-to-t from-white/80 to-white/35 shadow-[0_-1px_1.5px_rgba(15,38,56,0.18)]"
                      />

                      {/* Right-edge molded clear tray latch nubs */}
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute top-[20%] right-0 z-30 h-[14px] w-[3px] rounded-l-[1.5px] border-y border-l border-white/70 bg-white/40 shadow-[-1px_0_1.5px_rgba(15,38,56,0.14)]"
                      />
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute right-0 bottom-[20%] z-30 h-[14px] w-[3px] rounded-l-[1.5px] border-y border-l border-white/70 bg-white/40 shadow-[-1px_0_1.5px_rgba(15,38,56,0.14)]"
                      />
                    </div>
                  </div>
                </div>
              </button>
            </div>
          </div>
        </div>

        <p className="mb-6 text-center text-[11px] tracking-[0.06em] text-[var(--ink-muted)] sm:text-left">
          {t.albumThemeHint}
        </p>

        {/* Title & Concept */}
        <div className="flex items-baseline justify-between gap-3">
          <h3
            className={`font-display-serif font-normal tracking-[0.04em] text-[var(--ink-primary)] ${
              album.id === 'fluctus'
                ? 'text-[34px] italic sm:text-[40px]'
                : 'text-[32px] sm:text-[38px]'
            }`}
          >
            {album.title}
          </h3>
          <span className="font-editorial-num shrink-0 text-[13px] tracking-[0.14em] text-[var(--ink-muted)]">
            {album.releaseDate}
          </span>
        </div>

        <p className="mt-1.5 text-[12px] font-medium tracking-[0.08em] text-[var(--ink-secondary)] sm:text-[13px]">
          {album.conceptTitle[lang]}
        </p>

        <p className="mt-3 text-[13px] leading-[1.85] tracking-[0.03em] text-[var(--ink-secondary)]">
          {album.conceptBody[lang]}
        </p>

        {/* Expandable Tracklist Panel */}
        <div className="mt-5 border-t border-[var(--border-hairline)] pt-4">
          <button
            type="button"
            onClick={() => setTracksOpen((prev) => !prev)}
            aria-expanded={tracksOpen}
            className="inline-flex min-h-[40px] w-full items-center justify-between text-[12px] font-medium tracking-[0.08em] text-[var(--ink-primary)] transition-colors hover:text-[var(--accent-primary)]"
          >
            <span className="inline-flex items-center gap-2">
              <Disc3 className="h-4 w-4 opacity-75" strokeWidth={1.5} />
              <span>{tracksOpen ? t.albumTracksToggleClose : t.albumTracksToggleOpen}</span>
            </span>
            {tracksOpen ? (
              <ChevronUp className="h-4 w-4 opacity-70" strokeWidth={1.5} />
            ) : (
              <ChevronDown className="h-4 w-4 opacity-70" strokeWidth={1.5} />
            )}
          </button>

          {tracksOpen && (
            <div className="animate-fade-up mt-3">
              <div className="flex flex-wrap gap-2">
                {album.tracks.map((track) => (
                  <span
                    key={track.no}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[12px] tracking-[0.03em] transition-colors ${
                      track.highlight
                        ? 'border-[var(--border-accent)] bg-[var(--accent-sky-soft)] text-[var(--ink-primary)]'
                        : 'border-[var(--border-hairline)] bg-white/60 text-[var(--ink-secondary)]'
                    }`}
                  >
                    <span className="font-editorial-num text-[10px] opacity-65">
                      {track.no}
                    </span>
                    <span>{track.title}</span>
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Catalog Metadata & Official Apple Music Link */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-hairline)]/70 pt-3.5">
        <span className="font-editorial-meta text-[10.5px] tracking-[0.12em] text-[var(--ink-muted)]">
          {album.label} · {album.catalogNo}
        </span>

        {meta.appleMusicUrl && (
          <a
            href={meta.appleMusicUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[28px] items-center gap-1.5 text-[11px] font-medium tracking-[0.05em] text-[var(--ink-secondary)] underline decoration-[var(--border-hairline)] underline-offset-4 transition-colors hover:text-[var(--accent-primary)] hover:decoration-[var(--accent-primary)]"
          >
            <span>{t.albumListenAppleMusic}</span>
            <ExternalLink className="h-3 w-3 shrink-0 opacity-80" strokeWidth={1.5} />
          </a>
        )}
      </div>
    </article>
  );
}

export function DiscographyShowcase({
  lang,
  theme,
  albumMeta,
  onSelectTheme,
}: DiscographyShowcaseProps) {
  const t = COPY[lang];

  return (
    <section
      id="discography"
      className="relative mx-auto w-full max-w-6xl scroll-mt-20 px-4 py-20 sm:px-6 sm:py-28 lg:px-8"
    >
      {/* Subtle desktop vertical-rl editorial anchor */}
      <span
        aria-hidden="true"
        className="vertical-marginalia font-editorial-serif pointer-events-none absolute top-28 -right-8 hidden text-[10px] tracking-[0.42em] text-[var(--ink-muted)] opacity-60 xl:block"
      >
        第一・第二作品集
      </span>

      {/* Minimal Editorial Section Header with Chapter Index */}
      <div className="mb-10 flex flex-col gap-3 sm:mb-14">
        <ChapterEyebrow index="02" label={t.discographyEyebrow} />
        <h2 className="font-editorial-serif text-[28px] font-normal tracking-[0.08em] text-[var(--ink-primary)] sm:text-[38px]">
          {t.discographyTitle}
        </h2>
      </div>

      {/* Side-by-side on desktop, stacked on mobile with subtle stagger */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-10">
        {ALBUMS.map((album, idx) => (
          <RevealSection key={album.id} delayMs={idx * 75} className="h-full">
            <AlbumCard
              album={album}
              lang={lang}
              isActiveTheme={theme === album.id}
              meta={album.id === 'valigia' ? albumMeta.laValigia : albumMeta.fluctus}
              onSelectTheme={onSelectTheme}
            />
          </RevealSection>
        ))}
      </div>
    </section>
  );
}
