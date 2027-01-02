import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import type { ThemeMode } from '../types';

export interface HeroCanvasHandle {
  emitLight: () => void;
  emitMilestone: () => void;
  emitRipple: (x: number, y: number) => void;
}

interface HeroCanvasProps {
  theme: ThemeMode;
  isCelebration: boolean;
}

type DepthStratum = 'far' | 'mid' | 'near';
type ParticleKind = 'primary' | 'soft' | 'warm';
type ParticleShape = 'bokeh' | 'crystal';

interface DepthParticle {
  stratum: DepthStratum;
  shape: ParticleShape;
  kind: ParticleKind;
  wx: number;
  wy: number;
  zBase: number;
  zAmp: number;
  zSpeed: number;
  zPhase: number;
  worldR: number;
  isLargeBokeh: boolean;
  vwx: number;
  vwy: number;
  alpha: number;
  phase: number;
  speed: number;
  angle: number;
  rotSpeed: number;
  aspect: number;
  tiltPhase: number;
  tiltSpeed: number;
}

interface RisingOrb {
  x: number;
  y: number;
  vy: number;
  r: number;
  alpha: number;
  life: number;
  maxLife: number;
}

interface RippleRing {
  x: number;
  y: number;
  r: number;
  maxR: number;
  alpha: number;
  lineWidth: number;
  color: string;
}

interface MilestoneRay {
  angle: number;
  maxLen: number;
  alpha: number;
  life: number;
  maxLife: number;
  color: string;
}

interface SparkPoint {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  trail: Array<{ x: number; y: number }>;
  gravity: number;
  drag: number;
  isGlint: boolean;
}

interface AmbientColors {
  rgb: string;
  highlightRgb: string;
}

interface StratumConfig {
  stratum: DepthStratum;
  countDesktop: number;
  countMobile: number;
  zMin: number;
  zMax: number;
  zAmp: number;
  crystalMod: number;
  largeBokehMod: number;
  largeRMin: number;
  largeRMax: number;
  smallRMin: number;
  smallRMax: number;
  crystalRMin: number;
  crystalRMax: number;
  vxRange: number;
  vyMin: number;
  vyMax: number;
  alphaLargeMin: number;
  alphaLargeMax: number;
  alphaSmallMin: number;
  alphaSmallMax: number;
  alphaCrystalMin: number;
  alphaCrystalMax: number;
}

const STRATUM_PARALLAX: Record<DepthStratum, number> = {
  far: 0.24,
  mid: 0.09,
  near: -0.14,
};

const STRATUM_CONFIGS: readonly StratumConfig[] = [
  {
    stratum: 'far',
    countDesktop: 22,
    countMobile: 14,
    zMin: 0.35,
    zMax: 0.65,
    zAmp: 0.045,
    crystalMod: 3,
    largeBokehMod: 4,
    largeRMin: 14,
    largeRMax: 26,
    smallRMin: 2.2,
    smallRMax: 4.2,
    crystalRMin: 5.5,
    crystalRMax: 9,
    vxRange: 0.09,
    vyMin: 0.04,
    vyMax: 0.1,
    alphaLargeMin: 0.08,
    alphaLargeMax: 0.15,
    alphaSmallMin: 0.18,
    alphaSmallMax: 0.3,
    alphaCrystalMin: 0.26,
    alphaCrystalMax: 0.44,
  },
  {
    stratum: 'mid',
    countDesktop: 22,
    countMobile: 13,
    zMin: 0.75,
    zMax: 1.15,
    zAmp: 0.07,
    crystalMod: 3,
    largeBokehMod: 5,
    largeRMin: 18,
    largeRMax: 34,
    smallRMin: 2.8,
    smallRMax: 5.4,
    crystalRMin: 7,
    crystalRMax: 12,
    vxRange: 0.15,
    vyMin: 0.08,
    vyMax: 0.19,
    alphaLargeMin: 0.11,
    alphaLargeMax: 0.19,
    alphaSmallMin: 0.26,
    alphaSmallMax: 0.4,
    alphaCrystalMin: 0.38,
    alphaCrystalMax: 0.58,
  },
  {
    stratum: 'near',
    countDesktop: 16,
    countMobile: 9,
    zMin: 1.3,
    zMax: 1.85,
    zAmp: 0.09,
    crystalMod: 2,
    largeBokehMod: 5,
    largeRMin: 20,
    largeRMax: 36,
    smallRMin: 3.2,
    smallRMax: 5.8,
    crystalRMin: 8,
    crystalRMax: 14,
    vxRange: 0.24,
    vyMin: 0.15,
    vyMax: 0.3,
    alphaLargeMin: 0.07,
    alphaLargeMax: 0.13,
    alphaSmallMin: 0.24,
    alphaSmallMax: 0.38,
    alphaCrystalMin: 0.46,
    alphaCrystalMax: 0.7,
  },
];

function rand(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

function createParticles(w: number, h: number): DepthParticle[] {
  const isMobile = w < 640;
  const list: DepthParticle[] = [];

  for (const cfg of STRATUM_CONFIGS) {
    const count = isMobile ? cfg.countMobile : cfg.countDesktop;
    for (let i = 0; i < count; i += 1) {
      const zBase = rand(cfg.zMin, cfg.zMax);
      const isCrystal = i % cfg.crystalMod === 1;
      const shape: ParticleShape = isCrystal ? 'crystal' : 'bokeh';
      const isLargeBokeh = !isCrystal && i % cfg.largeBokehMod === 0;

      const worldHalfW = (w * 0.6) / zBase;
      const worldHalfH = (h * 0.72) / zBase;

      const screenR = isCrystal
        ? rand(cfg.crystalRMin, cfg.crystalRMax)
        : isLargeBokeh
          ? rand(cfg.largeRMin, cfg.largeRMax)
          : rand(cfg.smallRMin, cfg.smallRMax);

      const alpha = isCrystal
        ? rand(cfg.alphaCrystalMin, cfg.alphaCrystalMax)
        : isLargeBokeh
          ? rand(cfg.alphaLargeMin, cfg.alphaLargeMax)
          : rand(cfg.alphaSmallMin, cfg.alphaSmallMax);

      const screenVx = (Math.random() - 0.5) * cfg.vxRange * (isLargeBokeh ? 0.7 : 1);
      const screenVy = -rand(cfg.vyMin, cfg.vyMax) * (isLargeBokeh ? 0.68 : 1);

      list.push({
        stratum: cfg.stratum,
        shape,
        kind: i % 5 === 0 ? 'warm' : i % 3 === 0 ? 'soft' : 'primary',
        wx: rand(-worldHalfW, worldHalfW),
        wy: rand(-worldHalfH, worldHalfH),
        zBase,
        zAmp: cfg.zAmp,
        zSpeed: rand(0.18, 0.42),
        zPhase: rand(0, Math.PI * 2),
        worldR: screenR / zBase,
        isLargeBokeh,
        vwx: screenVx / zBase,
        vwy: screenVy / zBase,
        alpha,
        phase: rand(0, Math.PI * 2),
        speed: rand(0.35, 0.85),
        angle: rand(0, Math.PI * 2),
        rotSpeed: (Math.random() > 0.5 ? 1 : -1) * rand(0.06, 0.19),
        aspect: rand(0.62, 0.86),
        tiltPhase: rand(0, Math.PI * 2),
        tiltSpeed: rand(0.45, 1.05),
      });
    }
  }

  // Painter's order: draw far stratum strictly behind mid and near.
  list.sort((a, b) => a.zBase - b.zBase);
  return list;
}

function getParticleColors(
  celebrating: boolean,
  theme: ThemeMode,
  kind: ParticleKind,
  shape: ParticleShape,
): AmbientColors {
  if (celebrating) {
    if (kind === 'warm') {
      return { rgb: '238, 214, 152', highlightRgb: '255, 248, 224' };
    }
    if (kind === 'soft') {
      return { rgb: '220, 243, 255', highlightRgb: '255, 255, 255' };
    }
    return { rgb: '124, 200, 232', highlightRgb: '232, 249, 255' };
  }

  if (theme === 'fluctus') {
    if (kind === 'warm') {
      return {
        rgb: shape === 'crystal' ? '234, 174, 188' : '246, 210, 216',
        highlightRgb: '255, 245, 247',
      };
    }
    if (kind === 'soft') {
      return {
        rgb: shape === 'crystal' ? '148, 212, 238' : '255, 255, 255',
        highlightRgb: '255, 255, 255',
      };
    }
    return {
      rgb: shape === 'crystal' ? '34, 146, 192' : '86, 184, 224',
      highlightRgb: '228, 248, 255',
    };
  }

  if (kind === 'warm') {
    return {
      rgb: shape === 'crystal' ? '164, 138, 204' : '196, 178, 222',
      highlightRgb: '246, 240, 255',
    };
  }
  if (kind === 'soft') {
    return {
      rgb: shape === 'crystal' ? '218, 182, 122' : '255, 250, 238',
      highlightRgb: '255, 252, 242',
    };
  }
  return {
    rgb: shape === 'crystal' ? '118, 158, 186' : '188, 166, 138',
    highlightRgb: '255, 247, 230',
  };
}

function drawCrystalGlint(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  armLen: number,
  aspect: number,
  angle: number,
  tiltScale: number,
  alpha: number,
  rgb: string,
  highlightRgb: string,
  detailed: boolean,
): void {
  if (alpha <= 0.008 || armLen <= 0.5) return;

  const vLen = armLen;
  const hLen = armLen * aspect * tiltScale;
  const waist = Math.max(0.45, Math.min(vLen, Math.max(hLen, vLen * 0.45)) * 0.14);

  const bloomR = vLen * 0.98;
  const bloom = ctx.createRadialGradient(x, y, 0.2, x, y, bloomR);
  bloom.addColorStop(0, `rgba(${highlightRgb}, ${Math.min(0.42, alpha * 0.45)})`);
  bloom.addColorStop(0.42, `rgba(${rgb}, ${alpha * 0.2})`);
  bloom.addColorStop(1, `rgba(${rgb}, 0)`);
  ctx.fillStyle = bloom;
  ctx.beginPath();
  ctx.arc(x, y, bloomR, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);

  const starGrad = ctx.createRadialGradient(0, 0, 0.15, 0, 0, vLen);
  starGrad.addColorStop(0, `rgba(${highlightRgb}, ${Math.min(0.95, alpha * 1.15)})`);
  starGrad.addColorStop(0.32, `rgba(${rgb}, ${Math.min(0.86, alpha * 0.78)})`);
  starGrad.addColorStop(1, `rgba(${rgb}, 0)`);

  ctx.beginPath();
  ctx.moveTo(0, -vLen);
  ctx.lineTo(waist, -waist);
  ctx.lineTo(hLen, 0);
  ctx.lineTo(waist, waist);
  ctx.lineTo(0, vLen);
  ctx.lineTo(-waist, waist);
  ctx.lineTo(-hLen, 0);
  ctx.lineTo(-waist, -waist);
  ctx.closePath();
  ctx.fillStyle = starGrad;
  ctx.fill();

  if (detailed) {
    const coreH = Math.max(0.8, hLen * 0.42);
    const coreV = Math.max(1.2, vLen * 0.42);

    const litGrad = ctx.createLinearGradient(0, -coreV, coreH, 0);
    litGrad.addColorStop(0, `rgba(${highlightRgb}, ${Math.min(0.95, alpha * 0.92)})`);
    litGrad.addColorStop(1, `rgba(${rgb}, ${alpha * 0.34})`);
    ctx.beginPath();
    ctx.moveTo(0, -coreV);
    ctx.lineTo(coreH, 0);
    ctx.lineTo(0, 0);
    ctx.closePath();
    ctx.fillStyle = litGrad;
    ctx.fill();

    const shadeGrad = ctx.createLinearGradient(-coreH, 0, 0, coreV);
    shadeGrad.addColorStop(0, `rgba(${rgb}, ${alpha * 0.46})`);
    shadeGrad.addColorStop(1, `rgba(${highlightRgb}, ${alpha * 0.14})`);
    ctx.beginPath();
    ctx.moveTo(-coreH, 0);
    ctx.lineTo(0, coreV);
    ctx.lineTo(0, 0);
    ctx.closePath();
    ctx.fillStyle = shadeGrad;
    ctx.fill();

    const creaseGrad = ctx.createLinearGradient(0, -vLen * 0.72, 0, vLen * 0.72);
    creaseGrad.addColorStop(0, `rgba(${highlightRgb}, 0)`);
    creaseGrad.addColorStop(0.5, `rgba(${highlightRgb}, ${Math.min(0.92, alpha * 0.95)})`);
    creaseGrad.addColorStop(1, `rgba(${highlightRgb}, 0)`);
    ctx.strokeStyle = creaseGrad;
    ctx.lineWidth = Math.max(0.55, vLen * 0.045);
    ctx.beginPath();
    ctx.moveTo(0, -vLen * 0.72);
    ctx.lineTo(0, vLen * 0.72);
    ctx.stroke();
  }

  const coreR = Math.max(0.65, Math.min(2.1, vLen * 0.11));
  ctx.fillStyle = `rgba(${highlightRgb}, ${Math.min(0.96, alpha * 1.1)})`;
  ctx.beginPath();
  ctx.arc(0, 0, coreR, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawSparkGlint(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  color: string,
  alpha: number,
): void {
  const w = r * 0.28;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.globalAlpha = alpha;
  ctx.beginPath();
  ctx.moveTo(0, -r);
  ctx.lineTo(w, -w);
  ctx.lineTo(r, 0);
  ctx.lineTo(w, w);
  ctx.lineTo(0, r);
  ctx.lineTo(-w, w);
  ctx.lineTo(-r, 0);
  ctx.lineTo(-w, -w);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/**
 * Pure 2D radial/linear gradient Canvas layer with 3D perspective-projected depth strata.
 * Zero ctx.filter, zero shadowBlur, zero backdrop-filter interaction
 * to prevent mobile GPU tile tearing and rectangular clipping artifacts.
 */
export const HeroCanvas = forwardRef<HeroCanvasHandle, HeroCanvasProps>(
  function HeroCanvas({ theme, isCelebration }, ref) {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const themeRef = useRef<ThemeMode>(theme);
    const celebrationRef = useRef<boolean>(isCelebration);
    const scrollYRef = useRef<number>(0);
    const requestFrameRef = useRef<() => void>(() => {});
    const stateRef = useRef<{
      w: number;
      h: number;
      lastSeedW: number;
      lastSeedH: number;
      smoothScrollY: number;
      particles: DepthParticle[];
      orbs: RisingOrb[];
      ripples: RippleRing[];
      rays: MilestoneRay[];
      sparks: SparkPoint[];
      lastFireworkMs: number;
    }>({
      w: 0,
      h: 0,
      lastSeedW: 0,
      lastSeedH: 0,
      smoothScrollY: 0,
      particles: [],
      orbs: [],
      ripples: [],
      rays: [],
      sparks: [],
      lastFireworkMs: 0,
    });

    const spawnSenkoBurst = (cx: number, cy: number, scale = 1) => {
      const s = stateRef.current;
      const palette = ['#7CC8E8', '#C9EEFA', '#E9D5A1', '#F8EBC8'];
      const primaryColor = palette[Math.floor(Math.random() * palette.length)];
      const secondaryColor = Math.random() > 0.45 ? '#C9EEFA' : '#E9D5A1';
      const count = Math.round((32 + Math.random() * 14) * scale);

      for (let i = 0; i < count; i += 1) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.18;
        const speed = (1.1 + Math.random() * 2.3) * scale;
        s.sparks.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.35,
          alpha: 0.92,
          life: 0,
          maxLife: 88 + Math.random() * 44,
          size: 1.15 + Math.random() * 1.1,
          color: i % 3 === 0 ? secondaryColor : primaryColor,
          trail: [{ x: cx, y: cy }],
          gravity: 0.022,
          drag: 0.982,
          isGlint: i % 4 === 0,
        });
      }

      for (let j = 0; j < 10; j += 1) {
        const a = Math.random() * Math.PI * 2;
        const sp = 0.35 + Math.random() * 0.65;
        s.sparks.push({
          x: cx,
          y: cy,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp,
          alpha: 0.85,
          life: 0,
          maxLife: 54 + Math.random() * 26,
          size: 1.35,
          color: '#F8EBC8',
          trail: [{ x: cx, y: cy }],
          gravity: 0.015,
          drag: 0.975,
          isGlint: j % 3 === 0,
        });
      }
    };

    const getPaletteRgb = () => {
      if (celebrationRef.current) {
        return {
          rippleA: '157, 217, 243',
          rippleB: '233, 213, 161',
          orbCore: '235, 249, 255',
          orbMid: '124, 200, 232',
          rayColor: '182, 232, 249',
          sparkColors: ['#A9E2F6', '#F8EBC8', '#7CC8E8'],
        };
      }
      if (themeRef.current === 'valigia') {
        return {
          rippleA: '61, 110, 143',
          rippleB: '150, 134, 184',
          orbCore: '255, 253, 248',
          orbMid: '142, 186, 210',
          rayColor: '112, 144, 174',
          sparkColors: ['#6E9CB8', '#B8A8D6', '#D5B88E'],
        };
      }
      return {
        rippleA: '20, 127, 168',
        rippleB: '124, 200, 232',
        orbCore: '255, 255, 255',
        orbMid: '84, 184, 224',
        rayColor: '20, 127, 168',
        sparkColors: ['#147FA8', '#5BBEE2', '#E8B6C0'],
      };
    };

    useImperativeHandle(ref, () => ({
      emitLight: () => {
        const s = stateRef.current;
        if (s.w <= 0 || s.h <= 0) return;
        const p = getPaletteRgb();
        const spawnX = s.w * (0.28 + Math.random() * 0.44);
        const spawnY = s.h * 0.86;
        s.orbs.push({
          x: spawnX,
          y: spawnY,
          vy: -(2.1 + Math.random() * 0.9),
          r: 4.5 + Math.random() * 2.5,
          alpha: 0.95,
          life: 0,
          maxLife: 112,
        });
        s.ripples.push({
          x: s.w * 0.5,
          y: s.h * 0.54,
          r: 22,
          maxR: Math.min(s.w, s.h) * 0.46,
          alpha: celebrationRef.current ? 0.48 : 0.36,
          lineWidth: 1.1,
          color: p.rippleA,
        });
        requestFrameRef.current();
      },
      emitMilestone: () => {
        const s = stateRef.current;
        if (s.w <= 0 || s.h <= 0) return;
        const p = getPaletteRgb();
        const cx = s.w * 0.5;
        const cy = s.h * 0.48;
        const baseR = Math.min(s.w, s.h);

        for (let r = 0; r < 3; r += 1) {
          s.ripples.push({
            x: cx,
            y: cy,
            r: 18 + r * 26,
            maxR: baseR * (0.42 + r * 0.14),
            alpha: (celebrationRef.current ? 0.52 : 0.38) - r * 0.08,
            lineWidth: r === 0 ? 1.5 : 1,
            color: r === 2 ? p.rippleB : p.rippleA,
          });
        }

        const rayCount = 12;
        for (let i = 0; i < rayCount; i += 1) {
          s.rays.push({
            angle: (Math.PI * 2 * i) / rayCount + 0.12,
            maxLen: baseR * (i % 2 === 0 ? 0.34 : 0.22),
            alpha: celebrationRef.current ? 0.55 : 0.34,
            life: 0,
            maxLife: 86,
            color: p.rayColor,
          });
        }

        for (let k = 0; k < 28; k += 1) {
          const angle = Math.random() * Math.PI * 2;
          const speed = 1.2 + Math.random() * 2.1;
          s.sparks.push({
            x: cx,
            y: cy,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            alpha: celebrationRef.current ? 0.92 : 0.78,
            life: 0,
            maxLife: 72 + Math.random() * 34,
            size: 1.4 + Math.random() * 1.2,
            color: p.sparkColors[k % p.sparkColors.length],
            trail: [{ x: cx, y: cy }],
            gravity: 0.006,
            drag: 0.976,
            isGlint: k % 3 === 0,
          });
        }
        requestFrameRef.current();
      },
      emitRipple: (x: number, y: number) => {
        const s = stateRef.current;
        if (s.w <= 0 || s.h <= 0) return;
        const p = getPaletteRgb();
        if (s.ripples.length > 14) {
          s.ripples.shift();
        }
        s.ripples.push({
          x,
          y,
          r: 8,
          maxR: Math.min(s.w, s.h) * 0.22,
          alpha: celebrationRef.current ? 0.38 : 0.28,
          lineWidth: 1,
          color: Math.random() > 0.35 ? p.rippleA : p.rippleB,
        });
        requestFrameRef.current();
      },
    }));

    useEffect(() => {
      themeRef.current = theme;
      requestFrameRef.current();
    }, [theme]);

    useEffect(() => {
      const wasCelebration = celebrationRef.current;
      celebrationRef.current = isCelebration;
      const timerIds: number[] = [];

      if (isCelebration && !wasCelebration) {
        const prefersReduced =
          typeof window !== 'undefined' &&
          window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const s = stateRef.current;
        if (!prefersReduced && s.w > 0 && s.h > 0) {
          spawnSenkoBurst(s.w * 0.26, s.h * 0.3, 1.04);
          timerIds.push(
            window.setTimeout(() => {
              if (celebrationRef.current) spawnSenkoBurst(s.w * 0.74, s.h * 0.28, 0.98);
            }, 380),
          );
          timerIds.push(
            window.setTimeout(() => {
              if (celebrationRef.current) spawnSenkoBurst(s.w * 0.5, s.h * 0.22, 1.1);
            }, 820),
          );
        }
      }

      requestFrameRef.current();

      return () => {
        for (const id of timerIds) {
          window.clearTimeout(id);
        }
      };
    }, [isCelebration]);

    useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const prefersReduced =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      let rafId = 0;

      const syncScroll = () => {
        scrollYRef.current = window.scrollY || window.pageYOffset || 0;
      };

      const scheduleFrame = () => {
        if (rafId !== 0) return;
        rafId = window.requestAnimationFrame(tick);
      };

      const syncSize = () => {
        const parent = canvas.parentElement;
        if (!parent) return;
        const rect = parent.getBoundingClientRect();
        const width = Math.max(1, Math.round(rect.width));
        const height = Math.max(1, Math.round(rect.height));
        const dpr = Math.min(window.devicePixelRatio || 1, 2);

        if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
          canvas.width = Math.round(width * dpr);
          canvas.height = Math.round(height * dpr);
          canvas.style.width = `${width}px`;
          canvas.style.height = `${height}px`;
        }
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        const s = stateRef.current;
        s.w = width;
        s.h = height;
        if (
          s.particles.length === 0 ||
          Math.abs(width - s.lastSeedW) > 24 ||
          Math.abs(height - s.lastSeedH) > 120
        ) {
          s.lastSeedW = width;
          s.lastSeedH = height;
          s.particles = createParticles(width, height);
        }
        scheduleFrame();
      };

      const drawFluctusRibbons = (w: number, h: number, t: number, scrollY: number) => {
        const layers = [
          {
            baseY: h * 0.72 + scrollY * 0.04,
            amp: Math.min(28, h * 0.036),
            freq: 0.0042,
            speed: 0.42,
            phase: 0,
            thickness: h * 0.095,
            c0: 'rgba(255, 255, 255, 0.36)',
            c1: 'rgba(124, 200, 232, 0.16)',
          },
          {
            baseY: h * 0.8 + scrollY * 0.08,
            amp: Math.min(22, h * 0.028),
            freq: 0.0052,
            speed: -0.32,
            phase: 1.8,
            thickness: h * 0.075,
            c0: 'rgba(124, 200, 232, 0.22)',
            c1: 'rgba(246, 213, 216, 0.24)',
          },
          {
            baseY: h * 0.64 + scrollY * 0.12,
            amp: Math.min(16, h * 0.02),
            freq: 0.0036,
            speed: 0.26,
            phase: 3.1,
            thickness: h * 0.042,
            c0: 'rgba(255, 255, 255, 0.28)',
            c1: 'rgba(20, 127, 168, 0.08)',
          },
        ];

        const steps = w < 640 ? 18 : 28;
        for (const layer of layers) {
          const grad = ctx.createLinearGradient(0, layer.baseY - layer.amp, w, layer.baseY + layer.thickness);
          grad.addColorStop(0, layer.c0);
          grad.addColorStop(0.55, layer.c1);
          grad.addColorStop(1, 'rgba(255, 255, 255, 0.04)');

          ctx.beginPath();
          for (let i = 0; i <= steps; i += 1) {
            const x = (w * i) / steps;
            const wave = Math.sin(x * layer.freq + t * layer.speed + layer.phase) * layer.amp;
            const y = layer.baseY + wave;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          for (let i = steps; i >= 0; i -= 1) {
            const x = (w * i) / steps;
            const wave =
              Math.sin(x * layer.freq * 1.15 + t * layer.speed + layer.phase + 0.9) *
              (layer.amp * 0.72);
            const y = layer.baseY + layer.thickness + wave;
            ctx.lineTo(x, y);
          }
          ctx.closePath();
          ctx.fillStyle = grad;
          ctx.fill();
        }
      };

      const drawValigiaLight = (w: number, h: number, t: number, scrollY: number) => {
        const shift = Math.sin(t * 0.18) * 18 + Math.min(scrollY, h) * 0.04;
        const beams = [
          { x0: w * 0.14 + shift, x1: w * 0.42 + shift, alpha: 0.28 },
          { x0: w * 0.62 - shift * 0.7, x1: w * 0.86 - shift * 0.7, alpha: 0.2 },
        ];
        for (const beam of beams) {
          const g = ctx.createLinearGradient(beam.x0, 0, beam.x1, h);
          g.addColorStop(0, `rgba(255, 248, 228, ${beam.alpha})`);
          g.addColorStop(0.55, 'rgba(214, 204, 232, 0.1)');
          g.addColorStop(1, 'rgba(250, 248, 243, 0)');
          ctx.beginPath();
          ctx.moveTo(beam.x0, 0);
          ctx.lineTo(beam.x0 + w * 0.16, 0);
          ctx.lineTo(beam.x1 + w * 0.12, h);
          ctx.lineTo(beam.x1 - w * 0.1, h);
          ctx.closePath();
          ctx.fillStyle = g;
          ctx.fill();
        }
      };

      const tick = (nowMs: number) => {
        rafId = 0;
        const s = stateRef.current;
        const { w, h } = s;
        if (w <= 0 || h <= 0) {
          if (!prefersReduced) scheduleFrame();
          return;
        }

        ctx.clearRect(0, 0, w, h);
        const t = prefersReduced ? 0 : nowMs * 0.001;
        if (prefersReduced) {
          s.smoothScrollY = 0;
        } else {
          s.smoothScrollY += (scrollYRef.current - s.smoothScrollY) * 0.1;
          if (Math.abs(scrollYRef.current - s.smoothScrollY) < 0.05) {
            s.smoothScrollY = scrollYRef.current;
          }
        }
        const effectiveScrollY = prefersReduced ? 0 : s.smoothScrollY;

        const celebrating = celebrationRef.current;
        const curTheme = themeRef.current;
        const pRgb = getPaletteRgb();

        // 0. Mode-specific ambient light base (strictly radial/linear gradients)
        if (celebrating) {
          const breathe = 0.94 + Math.sin(t * 1.1) * 0.08;
          const halo = ctx.createRadialGradient(
            w * 0.5,
            h * 0.46 + effectiveScrollY * 0.06,
            16,
            w * 0.5,
            h * 0.46 + effectiveScrollY * 0.06,
            Math.max(w, h) * 0.48 * breathe,
          );
          halo.addColorStop(0, 'rgba(124, 200, 232, 0.22)');
          halo.addColorStop(0.45, 'rgba(233, 213, 161, 0.06)');
          halo.addColorStop(1, 'rgba(9, 21, 38, 0)');
          ctx.fillStyle = halo;
          ctx.fillRect(0, 0, w, h);
        } else if (curTheme === 'fluctus') {
          const sunGlow = ctx.createRadialGradient(
            w * 0.2,
            h * 0.16 + effectiveScrollY * 0.08,
            10,
            w * 0.2,
            h * 0.16 + effectiveScrollY * 0.08,
            Math.max(w, h) * 0.58,
          );
          sunGlow.addColorStop(0, 'rgba(255, 255, 255, 0.58)');
          sunGlow.addColorStop(0.55, 'rgba(199, 237, 248, 0.14)');
          sunGlow.addColorStop(1, 'rgba(255, 255, 255, 0)');
          ctx.fillStyle = sunGlow;
          ctx.fillRect(0, 0, w, h);

          drawFluctusRibbons(w, h, t, effectiveScrollY);
        } else {
          const warmSun = ctx.createRadialGradient(
            w * 0.18,
            h * 0.14 + effectiveScrollY * 0.06,
            12,
            w * 0.18,
            h * 0.14 + effectiveScrollY * 0.06,
            Math.max(w, h) * 0.5,
          );
          warmSun.addColorStop(0, 'rgba(255, 244, 214, 0.36)');
          warmSun.addColorStop(0.55, 'rgba(248, 232, 200, 0.12)');
          warmSun.addColorStop(1, 'rgba(250, 248, 243, 0)');
          ctx.fillStyle = warmSun;
          ctx.fillRect(0, 0, w, h);

          const lavenderWash = ctx.createRadialGradient(
            w * 0.82,
            h * 0.22 + effectiveScrollY * 0.08,
            12,
            w * 0.82,
            h * 0.22 + effectiveScrollY * 0.08,
            Math.max(w, h) * 0.52,
          );
          lavenderWash.addColorStop(0, 'rgba(214, 204, 232, 0.44)');
          lavenderWash.addColorStop(0.6, 'rgba(214, 204, 232, 0.12)');
          lavenderWash.addColorStop(1, 'rgba(250, 248, 243, 0)');
          ctx.fillStyle = lavenderWash;
          ctx.fillRect(0, 0, w, h);

          drawValigiaLight(w, h, t, effectiveScrollY);
        }

        // 1. 3D perspective-projected bokeh & diamond crystal dust (far -> mid -> near)
        const focalLength = Math.max(460, Math.min(920, Math.max(w, h) * 0.68));
        const cx = w * 0.5;
        const cy = h * 0.5;
        const scrollProgress = Math.min(Math.max(effectiveScrollY / Math.max(h, 520), 0), 1.35);
        const scrollZPush = scrollProgress * focalLength * 0.16;

        for (const p of s.particles) {
          if (!prefersReduced) {
            const worldHalfW = (w * 0.6) / p.zBase;
            const worldHalfH = (h * 0.72) / p.zBase;
            p.wx += p.vwx + (Math.sin(t * p.speed + p.phase) * 0.08) / p.zBase;
            p.wy += p.vwy;
            if (p.wy < -worldHalfH) {
              p.wy = worldHalfH;
              p.wx = rand(-worldHalfW, worldHalfW);
            }
            if (p.wx < -worldHalfW) p.wx = worldHalfW;
            if (p.wx > worldHalfW) p.wx = -worldHalfW;
          }

          const dynamicZ = prefersReduced
            ? p.zBase
            : p.zBase + Math.sin(t * p.zSpeed + p.zPhase) * p.zAmp;
          const zBaseOffset = focalLength * (1 - 1 / dynamicZ);
          const zOffset = zBaseOffset + scrollZPush;
          const persp = focalLength / Math.max(focalLength * 0.28, focalLength - zOffset);

          const parallaxY = effectiveScrollY * STRATUM_PARALLAX[p.stratum];
          const px = cx + p.wx * persp;
          const py = cy + p.wy * persp + parallaxY;
          const projectedR = p.worldR * persp;
          const cullMargin = p.shape === 'crystal' ? projectedR * 1.6 : projectedR * 2.4;

          if (
            px < -cullMargin ||
            px > w + cullMargin ||
            py < -cullMargin ||
            py > h + cullMargin
          ) {
            continue;
          }

          const nearFade = persp > 2.2 ? Math.max(0, 1 - (persp - 2.2) / 1.4) : 1;
          const twinkle = prefersReduced
            ? 0.88
            : 0.72 + 0.28 * Math.sin(t * p.speed * 1.3 + p.phase);
          const { rgb, highlightRgb } = getParticleColors(celebrating, curTheme, p.kind, p.shape);

          if (p.shape === 'crystal') {
            const angle = prefersReduced ? p.angle : p.angle + t * p.rotSpeed;
            const tiltScale = prefersReduced
              ? 0.82
              : 0.44 + 0.56 * Math.abs(Math.cos(t * p.tiltSpeed + p.tiltPhase));
            const a = p.alpha * twinkle * (0.65 + 0.35 * tiltScale) * nearFade;
            drawCrystalGlint(
              ctx,
              px,
              py,
              projectedR,
              p.aspect,
              angle,
              tiltScale,
              a,
              rgb,
              highlightRgb,
              p.stratum !== 'far',
            );
          } else {
            const a = p.alpha * twinkle * nearFade;
            if (a <= 0.008) continue;
            const radius = p.isLargeBokeh ? projectedR : projectedR * 2.2;
            const g = ctx.createRadialGradient(px, py, 0.2, px, py, radius);
            g.addColorStop(0, `rgba(${rgb}, ${Math.min(0.85, a)})`);
            g.addColorStop(0.55, `rgba(${rgb}, ${a * 0.32})`);
            g.addColorStop(1, `rgba(${rgb}, 0)`);
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(px, py, radius, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        // 2. Expanding hairline water ripples
        for (let i = s.ripples.length - 1; i >= 0; i -= 1) {
          const rp = s.ripples[i];
          rp.r += 2.1;
          rp.alpha *= 0.968;
          if (rp.r >= rp.maxR || rp.alpha <= 0.01) {
            s.ripples.splice(i, 1);
            continue;
          }
          ctx.save();
          ctx.strokeStyle = `rgba(${rp.color}, ${rp.alpha})`;
          ctx.lineWidth = rp.lineWidth;
          ctx.beginPath();
          ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        // 3. Milestone radial starlight rays
        if (s.rays.length > 0) {
          const rayCx = w * 0.5;
          const rayCy = h * 0.48;
          for (let i = s.rays.length - 1; i >= 0; i -= 1) {
            const ray = s.rays[i];
            ray.life += 1;
            const p = ray.life / ray.maxLife;
            if (p >= 1) {
              s.rays.splice(i, 1);
              continue;
            }
            const curLen = ray.maxLen * (1 - Math.pow(1 - p, 3));
            const inner = 26 + p * 42;
            const alpha = ray.alpha * (1 - p);
            ctx.save();
            ctx.strokeStyle = `rgba(${ray.color}, ${alpha})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(rayCx + Math.cos(ray.angle) * inner, rayCy + Math.sin(ray.angle) * inner);
            ctx.lineTo(
              rayCx + Math.cos(ray.angle) * (inner + curLen),
              rayCy + Math.sin(ray.angle) * (inner + curLen),
            );
            ctx.stroke();
            ctx.restore();
          }
        }

        // 4. Rising luminous orbs (radial gradients only)
        for (let i = s.orbs.length - 1; i >= 0; i -= 1) {
          const orb = s.orbs[i];
          orb.life += 1;
          orb.y += orb.vy;
          orb.x += Math.sin(orb.life * 0.08) * 0.5;
          const p = orb.life / orb.maxLife;
          const a = orb.alpha * (1 - p * p);
          if (p >= 1 || a <= 0.01) {
            s.orbs.splice(i, 1);
            continue;
          }
          const outer = orb.r * 5.2;
          const g = ctx.createRadialGradient(orb.x, orb.y, 0.5, orb.x, orb.y, outer);
          g.addColorStop(0, `rgba(${pRgb.orbCore}, ${a})`);
          g.addColorStop(0.28, `rgba(${pRgb.orbMid}, ${a * 0.65})`);
          g.addColorStop(1, `rgba(${pRgb.orbMid}, 0)`);
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(orb.x, orb.y, outer, 0, Math.PI * 2);
          ctx.fill();
        }

        // 5. Periodic calm senko-hanabi bursts in celebration mode
        if (celebrating && !prefersReduced && nowMs - s.lastFireworkMs > 1900) {
          s.lastFireworkMs = nowMs;
          const bx = w * (0.14 + Math.random() * 0.72);
          const by = h * (0.14 + Math.random() * 0.34);
          spawnSenkoBurst(bx, by, w < 640 ? 0.75 : 0.96);
        }

        // 6. Slender trailing sparks & pinpoint diamond glints
        for (let i = s.sparks.length - 1; i >= 0; i -= 1) {
          const sp = s.sparks[i];
          sp.life += 1;
          if (sp.life >= sp.maxLife) {
            s.sparks.splice(i, 1);
            continue;
          }
          sp.vx *= sp.drag;
          sp.vy = sp.vy * sp.drag + sp.gravity;
          sp.x += sp.vx;
          sp.y += sp.vy;
          sp.trail.push({ x: sp.x, y: sp.y });
          if (sp.trail.length > 9) sp.trail.shift();

          const p = sp.life / sp.maxLife;
          const alpha = sp.alpha * Math.pow(1 - p, 1.35);

          if (sp.trail.length > 1) {
            ctx.save();
            ctx.strokeStyle = sp.color;
            ctx.globalAlpha = alpha * 0.55;
            ctx.lineWidth = Math.max(0.65, sp.size * 0.7);
            ctx.beginPath();
            ctx.moveTo(sp.trail[0].x, sp.trail[0].y);
            for (let j = 1; j < sp.trail.length; j += 1) {
              ctx.lineTo(sp.trail[j].x, sp.trail[j].y);
            }
            ctx.stroke();
            ctx.restore();
          }

          if (sp.isGlint) {
            drawSparkGlint(ctx, sp.x, sp.y, sp.size * 2.5, sp.color, alpha);
          } else {
            ctx.save();
            ctx.fillStyle = sp.color;
            ctx.globalAlpha = alpha;
            ctx.beginPath();
            ctx.arc(sp.x, sp.y, sp.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
        }

        const hasTransientEffects =
          s.orbs.length > 0 || s.ripples.length > 0 || s.rays.length > 0 || s.sparks.length > 0;
        if (!prefersReduced || hasTransientEffects) {
          scheduleFrame();
        }
      };

      requestFrameRef.current = scheduleFrame;

      if (!prefersReduced) {
        syncScroll();
        stateRef.current.smoothScrollY = scrollYRef.current;
        window.addEventListener('scroll', syncScroll, { passive: true });
      }

      syncSize();

      let ro: ResizeObserver | null = null;
      if (typeof ResizeObserver !== 'undefined' && canvas.parentElement) {
        ro = new ResizeObserver(syncSize);
        ro.observe(canvas.parentElement);
      } else {
        window.addEventListener('resize', syncSize, { passive: true });
      }

      return () => {
        requestFrameRef.current = () => {};
        if (!prefersReduced) {
          window.removeEventListener('scroll', syncScroll);
        }
        if (ro) ro.disconnect();
        else window.removeEventListener('resize', syncSize);
        if (rafId !== 0) window.cancelAnimationFrame(rafId);
      };
    }, []);

    return (
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      />
    );
  },
);
