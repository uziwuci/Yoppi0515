import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import type { Lang } from '../types';
import { COPY } from '../data/i18n';

interface DisclaimerModalProps {
  open: boolean;
  lang: Lang;
  onClose: () => void;
}

export function DisclaimerModal({ open, lang, onClose }: DisclaimerModalProps) {
  const t = COPY[lang];

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  if (!open || typeof document === 'undefined') return null;

  return createPortal(
    <div
      id="disclaimer-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="disclaimer-modal-title"
      className="fixed inset-0 z-[60] flex items-center justify-center p-4 sm:p-6"
    >
      <div
        aria-hidden="true"
        onClick={onClose}
        className="absolute inset-0 bg-[#091526]/55 backdrop-blur-[4px]"
      />

      <div className="modal-3d-panel relative z-10 flex max-h-[86svh] w-full max-w-xl flex-col overflow-hidden rounded-[12px]">
        <div className="flex shrink-0 items-start justify-between gap-4 border-b border-[var(--border-hairline)]/80 px-5 py-4 sm:px-7 sm:py-5">
          <div>
            <p className="font-editorial-meta text-[9.5px] font-medium tracking-[0.26em] text-[var(--ink-muted)]">
              NOTICE &amp; GUIDE · 05.15
            </p>
            <h2
              id="disclaimer-modal-title"
              className="font-system-prose mt-1 text-[17px] font-medium tracking-[0.04em] text-[var(--ink-primary)] sm:text-[18px]"
            >
              {t.disclaimerModalTitle}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeAria}
            className="btn-3d-pill inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
          >
            <X className="h-4 w-4" strokeWidth={1.5} />
          </button>
        </div>

        <div className="font-system-prose min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-5 sm:px-7 sm:py-6">
          <div className="divide-y divide-[var(--border-hairline)]/65">
            {t.disclaimerSections.map((section) => (
              <section key={section.heading} className="py-4 first:pt-0 last:pb-0">
                <h3 className="text-[13.5px] font-medium tracking-[0.03em] text-[var(--ink-primary)] sm:text-[14px]">
                  {section.heading}
                </h3>
                <p className="mt-2 text-[12.5px] leading-[1.9] tracking-[0.015em] text-[var(--ink-secondary)] sm:text-[13px]">
                  {section.body}
                </p>
              </section>
            ))}
          </div>
        </div>

        <div className="flex shrink-0 items-center justify-between gap-3 border-t border-[var(--border-hairline)]/80 bg-[var(--surface-soft)]/70 px-5 py-3.5 sm:px-7">
          <span className="font-editorial-num text-[11.5px] tracking-[0.18em] text-[var(--ink-muted)]">
            05.15 · yoppi0515.eu.cc
          </span>
          <button
            type="button"
            onClick={onClose}
            className="btn-3d-pill inline-flex min-h-[36px] cursor-pointer items-center justify-center rounded-full px-5 text-[11.5px] font-medium tracking-[0.08em] text-[var(--ink-primary)] hover:text-[var(--accent-primary)]"
          >
            {t.cardCloseBtn}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
