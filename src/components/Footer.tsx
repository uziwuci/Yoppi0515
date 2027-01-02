import { useState } from 'react';
import { Eye, FileText, HardDrive } from 'lucide-react';
import type { Lang } from '../types';
import { COPY } from '../data/i18n';
import { DisclaimerModal } from './DisclaimerModal';

interface FooterProps {
  lang: Lang;
  isLocalPreview: boolean;
  onEnterPreview: () => void;
}

export function Footer({ lang, isLocalPreview, onEnterPreview }: FooterProps) {
  const t = COPY[lang];
  const [disclaimerOpen, setDisclaimerOpen] = useState(false);

  return (
    <>
      <footer className="relative bg-[var(--surface-page-alt)]">
        <div aria-hidden="true" className="bp-metallic-rule w-full" />
        <div className="mx-auto max-w-6xl px-4 pt-9 pb-24 sm:px-6 sm:pt-11 sm:pb-20 lg:px-8">
          <div className="flex flex-col items-center justify-between gap-5 text-center sm:flex-row sm:text-left">
            <div>
              <p className="font-editorial-meta hidden text-[9px] font-medium tracking-[0.26em] text-[var(--accent-primary)] uppercase sm:block">
                ARRIVAL TERMINAL
              </p>
              <p className="font-editorial-num text-[13.5px] tracking-[0.18em] text-[var(--ink-primary)] sm:mt-0.5 sm:text-[14px]">
                FLIGHT YP-0515 · yoppi0515.eu.cc
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 sm:justify-end">
              <button
                type="button"
                onClick={onEnterPreview}
                className="inline-flex min-h-[36px] items-center gap-1.5 text-[11px] tracking-[0.08em] text-[var(--ink-secondary)] underline decoration-[var(--border-accent)] underline-offset-4 transition-colors hover:text-[var(--accent-primary)]"
              >
                <Eye className="h-3.5 w-3.5" strokeWidth={1.5} />
                <span>{t.footerPreviewLink}</span>
              </button>

              <button
                id="footer-disclaimer-btn"
                type="button"
                onClick={() => setDisclaimerOpen(true)}
                className="font-system-prose inline-flex min-h-[36px] items-center gap-1.5 text-[11px] tracking-[0.06em] text-[var(--ink-secondary)] underline decoration-[var(--border-accent)] underline-offset-4 transition-colors hover:text-[var(--accent-primary)]"
              >
                <FileText className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
                <span>{t.footerGuideLink}</span>
              </button>

              {isLocalPreview && (
                <span
                  id="local-preview-badge"
                  title={t.footerLocalHint}
                  className="font-editorial-meta inline-flex items-center gap-1.5 rounded-full border border-[var(--border-ticket)] bg-[var(--surface-chip)] px-3 py-1 text-[10px] font-medium tracking-[0.12em] text-[var(--ink-muted)] uppercase"
                >
                  <HardDrive className="h-3 w-3" strokeWidth={1.5} />
                  <span>{t.footerLocalBadge}</span>
                </span>
              )}
            </div>
          </div>

          <p className="mt-6 border-t border-[var(--border-hairline)] pt-5 text-center text-[10.5px] leading-relaxed tracking-[0.05em] text-[var(--ink-muted)]">
            {t.footerDisclaimer}
          </p>
        </div>
      </footer>

      <DisclaimerModal
        open={disclaimerOpen}
        lang={lang}
        onClose={() => setDisclaimerOpen(false)}
      />
    </>
  );
}
