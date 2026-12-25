import { useEffect, useRef, useState, type ReactNode } from 'react';

interface RevealSectionProps {
  children: ReactNode;
  className?: string;
  delayMs?: number;
}

/**
 * Perceptible, silky IntersectionObserver reveal wrapper (translateY 28px -> 0, 680ms).
 * Clears transform and transition completely after settling so zero compositor layer lingers.
 */
export function RevealSection({
  children,
  className = '',
  delayMs = 0,
}: RevealSectionProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const prefersReduced =
    typeof window !== 'undefined' &&
    (window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      typeof IntersectionObserver === 'undefined');

  const [visible, setVisible] = useState<boolean>(prefersReduced);
  const [settled, setSettled] = useState<boolean>(prefersReduced);

  useEffect(() => {
    if (visible) return;
    const node = ref.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.05, rootMargin: '0px 0px 80px 0px' },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [visible]);

  useEffect(() => {
    if (!visible || settled) return;
    const timer = window.setTimeout(() => {
      setSettled(true);
    }, 760 + delayMs);
    return () => window.clearTimeout(timer);
  }, [visible, settled, delayMs]);

  const style = settled
    ? { opacity: 1 }
    : {
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0px)' : 'translateY(28px)',
        transition:
          'opacity 680ms cubic-bezier(0.22, 1, 0.36, 1), transform 680ms cubic-bezier(0.22, 1, 0.36, 1)',
        transitionDelay: visible && delayMs > 0 ? `${delayMs}ms` : undefined,
      };

  return (
    <div
      ref={ref}
      className={className}
      style={style}
      onTransitionEnd={(e) => {
        if (e.target === ref.current && visible && e.propertyName === 'transform') {
          setSettled(true);
        }
      }}
    >
      {children}
    </div>
  );
}
