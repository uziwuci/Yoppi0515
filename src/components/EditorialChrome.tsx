export function CrosshairMark({ className = '' }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 12 12"
      className={`h-[11px] w-[11px] shrink-0 text-[var(--accent-primary)] opacity-65 ${className}`}
      fill="none"
    >
      <path
        d="M6 0.75V3.4M6 8.6V11.25M0.75 6H3.4M8.6 6H11.25"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinecap="round"
      />
      <circle cx="6" cy="6" r="1.7" stroke="currentColor" strokeWidth="0.9" />
    </svg>
  );
}

export function ChapterEyebrow({
  index,
  label,
  invert = false,
  className = '',
}: {
  index: string;
  label: string;
  invert?: boolean;
  className?: string;
}) {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <span
        aria-hidden="true"
        className={`h-px w-5 ${invert ? 'bg-[#7CC8E8]/65' : 'bg-[var(--accent-primary)] opacity-60'}`}
      />
      <p
        className={`font-editorial-meta flex items-center gap-2 text-[10.5px] font-medium tracking-[0.26em] uppercase sm:text-[11px] ${
          invert ? 'text-[#9BC6E0]' : 'text-[var(--accent-primary)]'
        }`}
      >
        <span className="tracking-[0.18em] opacity-90">{index}</span>
        <span aria-hidden="true" className="opacity-45">
          /
        </span>
        <span>{label}</span>
      </p>
    </div>
  );
}

export function EditorialDivider({
  label,
  className = '',
}: {
  label?: string;
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={`mx-auto flex w-full max-w-6xl items-center gap-3 px-4 sm:px-6 lg:px-8 ${className}`}
    >
      <CrosshairMark />
      <span className="h-px flex-1 bg-[var(--border-hairline)]" />
      {label && (
        <>
          <span className="w-5 shrink-0 border-t border-dashed border-[var(--border-accent)] sm:w-9" />
          <span className="font-editorial-meta shrink-0 px-1.5 text-[9.5px] font-medium tracking-[0.28em] text-[var(--ink-muted)] uppercase">
            {label}
          </span>
          <span className="w-5 shrink-0 border-t border-dashed border-[var(--border-accent)] sm:w-9" />
          <span className="h-px flex-1 bg-[var(--border-hairline)]" />
        </>
      )}
      <CrosshairMark />
    </div>
  );
}

