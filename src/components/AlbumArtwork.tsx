import { useState } from 'react';
import type { ThemeMode } from '../types';

interface AlbumArtworkProps {
  albumId: ThemeMode;
  title: string;
  catalogNo: string;
  year: string;
  artworkUrl: string | null;
  size: 'sm' | 'md' | 'lg';
  imgClassName?: string;
}

/**
 * Displays the official Apple Music artwork (`mzstatic.com`) over a pure-CSS
 * album-matched minimalist typographic fallback. If metadata is unavailable or
 * the remote image fails to load, the broken `<img>` is unmounted cleanly so a
 * broken image icon never appears.
 */
export function AlbumArtwork({
  albumId,
  title,
  catalogNo,
  year,
  artworkUrl,
  size,
  imgClassName = '',
}: AlbumArtworkProps) {
  const [loadedUrl, setLoadedUrl] = useState<string | null>(null);
  const [failedUrl, setFailedUrl] = useState<string | null>(null);

  const isFluctus = albumId === 'fluctus';
  const showImage = Boolean(artworkUrl && failedUrl !== artworkUrl);
  const isImageReady = Boolean(artworkUrl && loadedUrl === artworkUrl && showImage);

  return (
    <div
      className={`relative h-full w-full overflow-hidden ${
        isFluctus
          ? 'bg-gradient-to-br from-[#DDF3FC] via-[#EFF9FD] to-[#FBECEF]'
          : 'bg-gradient-to-br from-[#FBF8F1] via-[#F7F1E6] to-[#EFE8F6]'
      }`}
    >
      {/* Pure-CSS minimalist typographic fallback cover */}
      <div
        aria-hidden={isImageReady}
        className="absolute inset-0 flex flex-col justify-between select-none"
      >
        {isFluctus ? (
          <>
            {/* Blush fine-art frame echoing Fluctus jacket border */}
            <span
              className={`pointer-events-none absolute border border-[#F6D5D8] ${
                size === 'lg' ? 'inset-[10px]' : size === 'md' ? 'inset-[6px]' : 'inset-[4px]'
              }`}
            />
            {/* Delicate sky-aqua wave hairlines */}
            <span className="pointer-events-none absolute inset-x-0 bottom-[26%] h-px bg-[#7CC8E8]/45" />
            <span className="pointer-events-none absolute inset-x-[12%] bottom-[22%] h-px bg-[#7CC8E8]/28" />
          </>
        ) : (
          <>
            {/* Subtle lavender washi tape accent echoing la valigia */}
            <span
              className={`pointer-events-none absolute left-1/2 -translate-x-1/2 -rotate-[2deg] bg-[#D6CCE8]/78 ${
                size === 'lg'
                  ? '-top-[5px] h-[16px] w-[72px]'
                  : size === 'md'
                    ? '-top-[3px] h-[10px] w-[38px]'
                    : '-top-[2px] h-[6px] w-[22px]'
              }`}
            />
            <span
              className={`pointer-events-none absolute border border-dashed border-[#D3C7B2]/80 ${
                size === 'lg' ? 'inset-[10px]' : size === 'md' ? 'inset-[6px]' : 'inset-[4px]'
              }`}
            />
          </>
        )}

        <div
          className={`relative z-10 flex h-full flex-col items-center justify-center text-center ${
            size === 'lg' ? 'p-6' : size === 'md' ? 'p-3' : 'p-1.5'
          }`}
        >
          {size !== 'sm' && (
            <span
              className={`font-editorial-meta uppercase ${
                isFluctus ? 'text-[#5C899E]' : 'text-[#847869]'
              } ${
                size === 'lg'
                  ? 'mb-2 text-[9px] tracking-[0.22em]'
                  : 'mb-1 text-[6.5px] tracking-[0.16em]'
              }`}
            >
              {isFluctus ? `2ND · ${year}` : `1ST · ${year}`}
            </span>
          )}

          <span
            className={`font-display-serif leading-none ${
              isFluctus
                ? 'text-[#0F2638] italic'
                : 'text-[#2B2D31]'
            } ${
              size === 'lg'
                ? isFluctus
                  ? 'text-[36px] tracking-[0.04em]'
                  : 'text-[32px] tracking-[0.03em]'
                : size === 'md'
                  ? 'text-[17px] tracking-[0.03em]'
                  : 'text-[10.5px] tracking-[0.02em]'
            }`}
          >
            {title}
          </span>

          {size === 'lg' && (
            <span
              className={`font-editorial-meta mt-3 border-t pt-2.5 text-[8.5px] tracking-[0.2em] ${
                isFluctus
                  ? 'border-[#7CC8E8]/40 text-[#5C899E]'
                  : 'border-[#CFC3AF] text-[#847869]'
              }`}
            >
              {catalogNo} · YOSHINO AOYAMA
            </span>
          )}

          {size === 'md' && (
            <span
              className={`font-editorial-meta mt-1.5 text-[7px] tracking-[0.14em] ${
                isFluctus ? 'text-[#5C899E]' : 'text-[#847869]'
              }`}
            >
              {catalogNo}
            </span>
          )}
        </div>
      </div>

      {/* Dynamic Apple official artwork overlay */}
      {showImage && artworkUrl && (
        <img
          src={artworkUrl}
          alt={`${title} cover`}
          referrerPolicy="no-referrer"
          loading="lazy"
          decoding="async"
          onLoad={() => setLoadedUrl(artworkUrl)}
          onError={() => setFailedUrl(artworkUrl)}
          className={`relative z-10 h-full w-full object-cover transition-opacity duration-500 ${
            isImageReady ? 'opacity-100' : 'opacity-0'
          } ${imgClassName}`}
        />
      )}
    </div>
  );
}
