import type { CSSProperties, ReactNode } from 'react';
import { useTilt3D } from '../hooks/useTilt3D';

export interface Tilt3DCardProps {
  id?: string;
  children: ReactNode;
  className?: string;
  surfaceClassName?: string;
  style?: CSSProperties;
  perspective?: 'far' | 'mid' | 'near';
  maxTilt?: number;
  touchTilt?: number;
  pressScale?: number;
  showGlare?: boolean;
  glareRoundedClass?: string;
  ambientFloat?: boolean;
  disabled?: boolean;
}

const PERSPECTIVE_CLASS: Record<NonNullable<Tilt3DCardProps['perspective']>, string> = {
  far: 'perspective-far',
  mid: 'perspective-mid',
  near: 'perspective-near',
};

/**
 * Reusable preserve-3d tilt container.
 * IMPORTANT: Never apply overflow-hidden to the inner preserve-3d wrapper,
 * otherwise child translateZ(...) depth layers are flattened. The specular glare
 * overlay sits in its own clipped sibling layer so rounded corners stay crisp.
 */
export function Tilt3DCard({
  id,
  children,
  className = '',
  surfaceClassName = '',
  style,
  perspective = 'mid',
  maxTilt = 7,
  touchTilt = 5,
  pressScale = 0.992,
  showGlare = false,
  glareRoundedClass = 'rounded-[inherit]',
  ambientFloat = false,
  disabled = false,
}: Tilt3DCardProps) {
  const { ref, style: tiltVars, handlers, isInteracting } = useTilt3D<HTMLDivElement>({
    maxTilt,
    touchTilt,
    pressScale,
    disabled,
  });

  const floatClass = ambientFloat && !isInteracting && !disabled ? 'animate-float-3d-subtle' : '';

  return (
    <div id={id} className={`${PERSPECTIVE_CLASS[perspective]} ${className}`}>
      <div
        ref={ref}
        style={{ ...tiltVars, ...style }}
        {...handlers}
        className={`tilt-3d-plane preserve-3d relative ${floatClass} ${surfaceClassName}`}
      >
        {children}

        {showGlare && (
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 overflow-hidden ${glareRoundedClass}`}
            style={{ transform: 'translateZ(2px)' }}
          >
            <div className="surface-glare-3d" />
          </div>
        )}
      </div>
    </div>
  );
}
