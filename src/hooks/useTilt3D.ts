import { useCallback, useEffect, useRef, useState } from 'react';
import type { CSSProperties, PointerEvent as ReactPointerEvent } from 'react';

export interface UseTilt3DOptions {
  /** Maximum desktop hover tilt angle in degrees (default: 7). */
  maxTilt?: number;
  /** Maximum mobile/touch press tilt angle in degrees (default: 5). */
  touchTilt?: number;
  /** Subtle scale applied on pointer press (default: 0.992). */
  pressScale?: number;
  /** Disable tilt & glare interaction completely. */
  disabled?: boolean;
}

export interface Tilt3DHandlers {
  onPointerEnter: (e: ReactPointerEvent<HTMLElement>) => void;
  onPointerMove: (e: ReactPointerEvent<HTMLElement>) => void;
  onPointerLeave: (e: ReactPointerEvent<HTMLElement>) => void;
  onPointerDown: (e: ReactPointerEvent<HTMLElement>) => void;
  onPointerUp: (e: ReactPointerEvent<HTMLElement>) => void;
  onPointerCancel: (e: ReactPointerEvent<HTMLElement>) => void;
}

const DEFAULT_VARS = {
  '--tilt-rx': '0deg',
  '--tilt-ry': '0deg',
  '--tilt-scale': '1',
  '--glare-x': '50%',
  '--glare-y': '50%',
  '--glare-opacity': '0',
} as CSSProperties;

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

/**
 * Zero-dependency 60fps 3D tilt + specular glare hook.
 * Mutates CSS custom properties directly on the ref element inside a single rAF loop
 * to avoid per-frame React re-renders. Automatically disables under prefers-reduced-motion.
 */
export function useTilt3D<T extends HTMLElement = HTMLDivElement>(
  options: UseTilt3DOptions = {},
) {
  const {
    maxTilt = 7,
    touchTilt = 5,
    pressScale = 0.992,
    disabled = false,
  } = options;

  const ref = useRef<T | null>(null);
  const [isInteracting, setIsInteracting] = useState(false);
  const interactingRef = useRef(false);

  const reducedMotionRef = useRef(false);
  const rafRef = useRef<number | null>(null);
  const currentRef = useRef({ rx: 0, ry: 0, scale: 1, gx: 50, gy: 50, go: 0 });
  const targetRef = useRef({ rx: 0, ry: 0, scale: 1, gx: 50, gy: 50, go: 0 });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => {
      reducedMotionRef.current = mq.matches;
      if (mq.matches && ref.current) {
        const el = ref.current;
        el.style.setProperty('--tilt-rx', '0deg');
        el.style.setProperty('--tilt-ry', '0deg');
        el.style.setProperty('--tilt-scale', '1');
        el.style.setProperty('--glare-opacity', '0');
        el.dataset.tiltActive = 'false';
      }
    };
    sync();
    mq.addEventListener?.('change', sync);
    return () => {
      mq.removeEventListener?.('change', sync);
    };
  }, []);

  const stopLoop = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  useEffect(() => stopLoop, [stopLoop]);

  const applyVars = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const c = currentRef.current;
    el.style.setProperty('--tilt-rx', `${c.rx.toFixed(3)}deg`);
    el.style.setProperty('--tilt-ry', `${c.ry.toFixed(3)}deg`);
    el.style.setProperty('--tilt-scale', `${c.scale.toFixed(4)}`);
    el.style.setProperty('--glare-x', `${c.gx.toFixed(2)}%`);
    el.style.setProperty('--glare-y', `${c.gy.toFixed(2)}%`);
    el.style.setProperty('--glare-opacity', `${c.go.toFixed(3)}`);
  }, []);

  const startLoop = useCallback(() => {
    if (rafRef.current !== null) return;
    const tick = () => {
      const c = currentRef.current;
      const t = targetRef.current;
      const ease = 0.16;

      c.rx += (t.rx - c.rx) * ease;
      c.ry += (t.ry - c.ry) * ease;
      c.scale += (t.scale - c.scale) * 0.2;
      c.gx += (t.gx - c.gx) * 0.22;
      c.gy += (t.gy - c.gy) * 0.22;
      c.go += (t.go - c.go) * 0.18;

      applyVars();

      const settled =
        Math.abs(t.rx - c.rx) < 0.02 &&
        Math.abs(t.ry - c.ry) < 0.02 &&
        Math.abs(t.scale - c.scale) < 0.0008 &&
        Math.abs(t.go - c.go) < 0.004;

      if (settled) {
        c.rx = t.rx;
        c.ry = t.ry;
        c.scale = t.scale;
        c.gx = t.gx;
        c.gy = t.gy;
        c.go = t.go;
        applyVars();
        rafRef.current = null;
        return;
      }

      rafRef.current = window.requestAnimationFrame(tick);
    };
    rafRef.current = window.requestAnimationFrame(tick);
  }, [applyVars]);

  const resetTilt = useCallback(() => {
    targetRef.current = { rx: 0, ry: 0, scale: 1, gx: 50, gy: 50, go: 0 };
    if (ref.current) {
      ref.current.dataset.tiltActive = 'false';
    }
    interactingRef.current = false;
    setIsInteracting(false);
    if (!disabled && !reducedMotionRef.current) {
      startLoop();
    }
  }, [disabled, startLoop]);

  const updateFromPointer = useCallback(
    (e: ReactPointerEvent<HTMLElement>, angleLimit: number, scale: number, glareStrength: number) => {
      if (disabled || reducedMotionRef.current) return;
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const nx = clamp((e.clientX - rect.left) / rect.width, 0, 1);
      const ny = clamp((e.clientY - rect.top) / rect.height, 0, 1);

      const rx = (0.5 - ny) * 2 * angleLimit;
      const ry = (nx - 0.5) * 2 * angleLimit;

      targetRef.current = {
        rx,
        ry,
        scale,
        gx: nx * 100,
        gy: ny * 100,
        go: glareStrength,
      };
      el.dataset.tiltActive = 'true';
      startLoop();
    },
    [disabled, startLoop],
  );

  const handlers: Tilt3DHandlers = {
    onPointerEnter: (e) => {
      if (disabled || reducedMotionRef.current || e.pointerType !== 'mouse') return;
      interactingRef.current = true;
      setIsInteracting(true);
      updateFromPointer(e, maxTilt, 1, 0.85);
    },
    onPointerMove: (e) => {
      if (disabled || reducedMotionRef.current) return;
      if (e.pointerType === 'mouse') {
        if (!interactingRef.current) {
          interactingRef.current = true;
          setIsInteracting(true);
        }
        updateFromPointer(e, maxTilt, 1, 0.85);
      } else if (interactingRef.current) {
        updateFromPointer(e, touchTilt, pressScale, 0.72);
      }
    },
    onPointerLeave: () => {
      resetTilt();
    },
    onPointerDown: (e) => {
      if (disabled || reducedMotionRef.current) return;
      interactingRef.current = true;
      setIsInteracting(true);
      if (e.pointerType === 'mouse') {
        updateFromPointer(e, maxTilt, pressScale, 0.92);
      } else {
        updateFromPointer(e, touchTilt, pressScale, 0.78);
      }
    },
    onPointerUp: (e) => {
      if (e.pointerType === 'mouse') {
        updateFromPointer(e, maxTilt, 1, 0.85);
      } else {
        resetTilt();
      }
    },
    onPointerCancel: () => {
      resetTilt();
    },
  };

  return {
    ref,
    style: DEFAULT_VARS,
    handlers,
    isInteracting,
  };
}
