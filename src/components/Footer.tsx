import { Eye, HardDrive } from 'lucide-react';
import type { Lang } from '../types';
import { COPY } from '../data/i18n';

interface FooterProps {
  lang: Lang;
  isLocalPreview: boolean;
  onEnterPreview: () => void;
}

export function Footer({ lang, isLocalPreview, onEnterPreview }: FooterProps) {
  const t = COPY[lang];

  return (
    <footer className="relative border-t border-[var(--border-hairline)] bg-[var(--surface-page-alt)]/55">
      <div className="mx-auto max-w-6xl px-4 pt-10 pb-24 sm:px-6 sm:pt-12 sm:pb-20 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-5 text-center sm:flex-row sm:text-left">
          <p className="font-editorial-num text-[14px] tracking-[0.2em] text-[var(--ink-primary)]">
            05.15 · yoppi0515.eu.cc
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 sm:justify-end">
            <button
              type="button"
              onClick={onEnterPreview}
              className="inline-flex min-h-[36px] items-center gap-1.5 text-[11px] tracking-[0.08em] text-[var(--ink-secondary)] underline decoration-[var(--border-accent)] underline-offset-4 transition-colors hover:text-[var(--accent-primary)]"
            >
              <Eye className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>{t.footerPreviewLink}</span>
            </button>

            {isLocalPreview && (
              <span
                id="local-preview-badge"
                title={t.footerLocalHint}
                className="font-editorial-meta inline-flex items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-[var(--surface-card-solid)] px-3 py-1 text-[10px] font-medium tracking-[0.12em] text-[var(--ink-muted)] uppercase"
              >
                <HardDrive className="h-3 w-3" strokeWidth={1.5} />
                <span>{t.footerLocalBadge}</span>
              </span>
            )}
          </div>
        </div>

        <p className="mt-7 border-t border-[var(--border-hairline)]/60 pt-5 text-center text-[10.5px] leading-relaxed tracking-[0.05em] text-[var(--ink-muted)]/85">
          {t.footerDisclaimer}
        </p>
      </div>
    </footer>
  );
}
