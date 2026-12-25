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

interface BokehParticle {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  alpha: number;
  phase: number;
  speed: number;
  kind: 'primary' | 'soft' | 'warm';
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
}

function createParticles(w: number, h: number, count: number): BokehParticle[] {
  const list: BokehParticle[] = [];
  for (let i = 0; i < count; i += 1) {
    const isLarge = i % 5 === 0;
    list.push({
      x: Math.random() * w,
      y: Math.random() * h,
      r: isLarge ? 20 + Math.random() * 34 : 2.5 + Math.random() * 6,
      vx: (Math.random() - 0.5) * (isLarge ? 0.1 : 0.16),
      vy: -(0.07 + Math.random() * (isLarge ? 0.12 : 0.22)),
      alpha: isLarge ? 0.14 + Math.random() * 0.12 : 0.28 + Math.random() * 0.34,
      phase: Math.random() * Math.PI * 2,
      speed: 0.35 + Math.random() * 0.65,
      kind: i % 7 === 0 ? 'warm' : i % 3 === 0 ? 'soft' : 'primary',
    });
  }
  return list;
}

/**
 * Pure 2D radial/linear gradient Canvas layer.
 * Zero ctx.filter, zero shadowBlur, zero backdrop-filter interaction
 * to prevent mobile GPU tile tearing and rectangular clipping artifacts.
 */
export const HeroCanvas = forwardRef<HeroCanvasHandle, HeroCanvasProps>(
  function HeroCanvas({ theme, isCelebration }, ref) {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const themeRef = useRef<ThemeMode>(theme);
    const celebrationRef = useRef<boolean>(isCelebration);
    const stateRef = useRef<{
      w: number;
      h: number;
      lastSeedW: number;
      bokeh: BokehParticle[];
      orbs: RisingOrb[];
      ripples: RippleRing[];
      rays: MilestoneRay[];
      sparks: SparkPoint[];
      lastFireworkMs: number;
    }>({
      w: 0,
      h: 0,
      lastSeedW: 0,
      bokeh: [],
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
          });
        }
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
      },
    }));

    useEffect(() => {
      themeRef.current = theme;
    }, [theme]);

    useEffect(() => {
      const wasCelebration = celebrationRef.current;
      celebrationRef.current = isCelebration;
      if (isCelebration && !wasCelebration) {
        const s = stateRef.current;
        if (s.w > 0 && s.h > 0) {
          spawnSenkoBurst(s.w * 0.26, s.h * 0.3, 1.04);
          window.setTimeout(() => {
            if (celebrationRef.current) spawnSenkoBurst(s.w * 0.74, s.h * 0.28, 0.98);
          }, 380);
          window.setTimeout(() => {
            if (celebrationRef.current) spawnSenkoBurst(s.w * 0.5, s.h * 0.22, 1.1);
          }, 820);
        }
      }
    }, [isCelebration]);

    useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const prefersReduced =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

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
        if (s.bokeh.length === 0 || Math.abs(width - s.lastSeedW) > 24) {
          s.lastSeedW = width;
          s.bokeh = createParticles(width, height, width < 640 ? 28 : 48);
        }
      };

      syncSize();

      let ro: ResizeObserver | null = null;
      if (typeof ResizeObserver !== 'undefined' && canvas.parentElement) {
        ro = new ResizeObserver(syncSize);
        ro.observe(canvas.parentElement);
      } else {
        window.addEventListener('resize', syncSize, { passive: true });
      }

      const drawFluctusRibbons = (w: number, h: number, t: number) => {
        const layers = [
          {
            baseY: h * 0.72,
            amp: Math.min(28, h * 0.036),
            freq: 0.0042,
            speed: 0.42,
            phase: 0,
            thickness: h * 0.095,
            c0: 'rgba(255, 255, 255, 0.36)',
            c1: 'rgba(124, 200, 232, 0.16)',
          },
          {
            baseY: h * 0.8,
            amp: Math.min(22, h * 0.028),
            freq: 0.0052,
            speed: -0.32,
            phase: 1.8,
            thickness: h * 0.075,
            c0: 'rgba(124, 200, 232, 0.22)',
            c1: 'rgba(246, 213, 216, 0.24)',
          },
          {
            baseY: h * 0.64,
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

      const drawValigiaLight = (w: number, h: number, t: number) => {
        // Two gentle diagonal afternoon sunbeams using linear gradients only
        const shift = Math.sin(t * 0.18) * 18;
        const beams = [
          { x0: w * 0.14 + shift, x1: w * 0.42 + shift, alpha: 0.28 },
          { x0: w * 0.62 - shift * 0.7, x1: w * 0.86 - shift * 0.7, alpha: 0.2 },
        ];
        for (const beam of beams) {
          const g = ctx.createLinearGradient(beam.x0, 0, beam.x1, h);
          g.addColorStop(0, `rgba(255, 255, 255, ${beam.alpha})`);
          g.addColorStop(0.55, 'rgba(214, 204, 232, 0.09)');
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

      let rafId = 0;

      const tick = (nowMs: number) => {
        const s = stateRef.current;
        const { w, h } = s;
        if (w <= 0 || h <= 0) {
          rafId = window.requestAnimationFrame(tick);
          return;
        }
        ctx.clearRect(0, 0, w, h);
        const t = prefersReduced ? 0 : nowMs * 0.001;
        const celebrating = celebrationRef.current;
        const curTheme = themeRef.current;
        const pRgb = getPaletteRgb();

        // 0. Mode-specific ambient light base (strictly radial/linear gradients)
        if (celebrating) {
          const breathe = 0.94 + Math.sin(t * 1.1) * 0.08;
          const halo = ctx.createRadialGradient(
            w * 0.5,
            h * 0.46,
            16,
            w * 0.5,
            h * 0.46,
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
            h * 0.16,
            10,
            w * 0.2,
            h * 0.16,
            Math.max(w, h) * 0.58,
          );
          sunGlow.addColorStop(0, 'rgba(255, 255, 255, 0.58)');
          sunGlow.addColorStop(0.55, 'rgba(199, 237, 248, 0.14)');
          sunGlow.addColorStop(1, 'rgba(255, 255, 255, 0)');
          ctx.fillStyle = sunGlow;
          ctx.fillRect(0, 0, w, h);

          drawFluctusRibbons(w, h, t);
        } else {
          const lavenderWash = ctx.createRadialGradient(
            w * 0.82,
            h * 0.22,
            12,
            w * 0.82,
            h * 0.22,
            Math.max(w, h) * 0.52,
          );
          lavenderWash.addColorStop(0, 'rgba(214, 204, 232, 0.44)');
          lavenderWash.addColorStop(0.6, 'rgba(214, 204, 232, 0.12)');
          lavenderWash.addColorStop(1, 'rgba(250, 248, 243, 0)');
          ctx.fillStyle = lavenderWash;
          ctx.fillRect(0, 0, w, h);

          drawValigiaLight(w, h, t);
        }

        // 1. Floating sunlit dust / bokeh particles (100% radial gradients)
        for (const p of s.bokeh) {
          if (!prefersReduced) {
            p.x += p.vx + Math.sin(t * p.speed + p.phase) * 0.08;
            p.y += p.vy;
            if (p.y < -p.r * 2) {
              p.y = h + p.r * 2;
              p.x = Math.random() * w;
            }
            if (p.x < -p.r * 2) p.x = w + p.r;
            if (p.x > w + p.r * 2) p.x = -p.r;
          }
          const twinkle = 0.72 + 0.28 * Math.sin(t * p.speed * 1.3 + p.phase);
          const a = p.alpha * twinkle;

          let rgb = '124, 200, 232';
          if (celebrating) {
            rgb =
              p.kind === 'warm'
                ? '233, 213, 161'
                : p.kind === 'soft'
                  ? '216, 241, 252'
                  : '124, 200, 232';
          } else if (curTheme === 'fluctus') {
            rgb =
              p.kind === 'warm'
                ? '246, 213, 216'
                : p.kind === 'soft'
                  ? '255, 255, 255'
                  : '92, 186, 224';
          } else {
            rgb =
              p.kind === 'warm'
                ? '196, 178, 222'
                : p.kind === 'soft'
                  ? '255, 255, 255'
                  : '116, 160, 188';
          }

          const radius = p.r > 10 ? p.r : p.r * 2.2;
          const g = ctx.createRadialGradient(p.x, p.y, 0.2, p.x, p.y, radius);
          g.addColorStop(0, `rgba(${rgb}, ${Math.min(0.85, a)})`);
          g.addColorStop(0.55, `rgba(${rgb}, ${a * 0.32})`);
          g.addColorStop(1, `rgba(${rgb}, 0)`);
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
          ctx.fill();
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
          const cx = w * 0.5;
          const cy = h * 0.48;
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
            ctx.moveTo(cx + Math.cos(ray.angle) * inner, cy + Math.sin(ray.angle) * inner);
            ctx.lineTo(
              cx + Math.cos(ray.angle) * (inner + curLen),
              cy + Math.sin(ray.angle) * (inner + curLen),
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

        // 6. Slender trailing sparks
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

          ctx.save();
          ctx.fillStyle = sp.color;
          ctx.globalAlpha = alpha;
          ctx.beginPath();
          ctx.arc(sp.x, sp.y, sp.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        rafId = window.requestAnimationFrame(tick);
      };

      rafId = window.requestAnimationFrame(tick);

      return () => {
        if (ro) ro.disconnect();
        else window.removeEventListener('resize', syncSize);
        window.cancelAnimationFrame(rafId);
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
