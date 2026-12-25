export function CrosshairMark({ className = '' }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 11 11"
      className={`h-[9px] w-[9px] shrink-0 text-[var(--accent-primary)] opacity-55 ${className}`}
      fill="none"
    >
      <path d="M5.5 0V11M0 5.5H11" stroke="currentColor" strokeWidth="1" />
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
        className={`h-px w-6 ${invert ? 'bg-[#7CC8E8]/60' : 'bg-[var(--accent-primary)] opacity-55'}`}
      />
      <p
        className={`font-editorial-meta flex items-center gap-2 text-[10.5px] font-medium tracking-[0.26em] uppercase sm:text-[11px] ${
          invert ? 'text-[#9BC6E0]' : 'text-[var(--accent-primary)]'
        }`}
      >
        <span className="tracking-[0.16em] opacity-90">{index}</span>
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
        <span className="font-editorial-meta shrink-0 px-2 text-[9.5px] tracking-[0.28em] text-[var(--ink-muted)] uppercase">
          {label}
        </span>
      )}
      {label && <span className="h-px flex-1 bg-[var(--border-hairline)]" />}
      <CrosshairMark />
    </div>
  );
}
