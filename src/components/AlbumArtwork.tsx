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
 * aviation-magazine typographic sleeve fallback. If metadata is unavailable or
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
          ? 'bg-gradient-to-br from-[#DDF2FC] via-[#F2F9FD] to-[#F9ECEF]'
          : 'bg-gradient-to-br from-[#0D1E34] via-[#132944] to-[#1D2540]'
      }`}
    >
      {/* Pure-CSS aviation-magazine typographic sleeve fallback */}
      <div aria-hidden={isImageReady} className="absolute inset-0 select-none">
        {/* Crisp inner hairline frame */}
        <span
          className={`pointer-events-none absolute border ${
            isFluctus ? 'border-[#E6C5CB]/80' : 'border-[#C7BBE3]/40'
          } ${size === 'lg' ? 'inset-[10px]' : size === 'md' ? 'inset-[6px]' : 'inset-[4px]'}`}
        />

        {/* Subtle horizon hairline rule on large & medium sleeves */}
        {size !== 'sm' && (
          <span
            className={`pointer-events-none absolute inset-x-[14%] h-px ${
              isFluctus ? 'bg-[#6AC1E6]/40' : 'bg-[#A9C2D8]/24'
            } ${size === 'lg' ? 'bottom-[24%]' : 'bottom-[25%]'}`}
          />
        )}

        <div
          className={`relative z-10 flex h-full flex-col items-center text-center ${
            size === 'lg'
              ? 'justify-between p-6'
              : size === 'md'
                ? 'justify-center p-3'
                : 'justify-center p-1.5'
          }`}
        >
          {size === 'lg' && (
            <span
              className={`font-editorial-meta border-b pb-2 text-[7.5px] font-medium tracking-[0.18em] whitespace-nowrap uppercase ${
                isFluctus
                  ? 'border-[#6AC1E6]/35 text-[#3E6075]'
                  : 'border-[#C7BBE3]/30 text-[#A9C2D8]'
              }`}
            >
              {isFluctus ? 'CHANNEL 02 · CLEAR SKY' : 'CHANNEL 01 · TWILIGHT'}
            </span>
          )}

          <div className="flex flex-col items-center">
            {size !== 'sm' && (
              <span
                className={`font-editorial-meta uppercase ${
                  isFluctus ? 'text-[#4E748B]' : 'text-[#A9C2D8]'
                } ${
                  size === 'lg'
                    ? 'mb-2 text-[8.5px] tracking-[0.2em]'
                    : 'mb-1 text-[6px] tracking-[0.14em]'
                }`}
              >
                {isFluctus ? `2ND · ${year}` : `1ST · ${year}`}
              </span>
            )}

            <span
              className={`font-display-serif leading-none ${
                isFluctus ? 'text-[#0B253A] italic' : 'text-[#EEF6FC]'
              } ${
                size === 'lg'
                  ? isFluctus
                    ? 'text-[32px] tracking-[0.04em] sm:text-[34px]'
                    : 'text-[28px] tracking-[0.03em] sm:text-[30px]'
                  : size === 'md'
                    ? 'text-[16px] tracking-[0.03em]'
                    : 'text-[10.5px] tracking-[0.02em]'
              }`}
            >
              {title}
            </span>
          </div>

          {size === 'lg' && (
            <span
              className={`font-editorial-meta text-[8px] tracking-[0.18em] uppercase ${
                isFluctus ? 'text-[#3E6075]' : 'text-[#A9C2D8]'
              }`}
            >
              {catalogNo} · YOSHINO AOYAMA
            </span>
          )}

          {size === 'md' && (
            <span
              className={`font-editorial-meta mt-2 text-[6.5px] tracking-[0.14em] ${
                isFluctus ? 'text-[#4E748B]' : 'text-[#A9C2D8]'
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
