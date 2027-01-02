import type { CardPreviewTarget, Lang } from '../types';
import { resolveWishAuthor } from '../data/i18n';
import { formatShortDate, formatWishNumber } from './time';

const DISPLAY_FONT =
  '"Cormorant Garamond", "Shippori Mincho", "Noto Serif SC", Georgia, serif';
const ART_FONT =
  '"Kaisei Decol", "Shippori Mincho", "Noto Serif SC", "Yu Mincho", "Hiragino Mincho ProN", "Songti SC", serif';
const SCRIPT_FONT = '"Pinyon Script", Georgia, serif';
const SERIF_FONT_JA =
  '"Shippori Mincho", "Noto Serif SC", "Yu Mincho", "Hiragino Mincho ProN", "Songti SC", "STSong", Georgia, serif';
const SERIF_FONT_ZH =
  '"Noto Serif SC", "Shippori Mincho", "Songti SC", "STSong", "Noto Serif CJK SC", Georgia, serif';
const SANS_FONT =
  '"DM Sans", "Noto Serif SC", "Shippori Mincho", sans-serif';

function getSerifFont(lang: Lang): string {
  return lang === 'zh' ? SERIF_FONT_ZH : SERIF_FONT_JA;
}

type WaxPalette = 'aqua' | 'lavender' | 'champagne' | 'midnight-aqua';

interface SkinPalette {
  bgTop: string;
  bgBottom: string;
  cardBg: string;
  ink: string;
  sub: string;
  muted: string;
  accent: string;
  frame: string;
  hairline: string;
  badgeText: string;
  wax: WaxPalette;
}

const SKIN_PALETTES: Record<CardPreviewTarget['skin'], SkinPalette> = {
  fluctus: {
    bgTop: '#EBF8FC',
    bgBottom: '#FCF3F5',
    cardBg: '#FFFFFF',
    ink: '#0F2638',
    sub: '#3E6275',
    muted: '#6E91A0',
    accent: '#147FA8',
    frame: '#F6D5D8',
    hairline: 'rgba(20, 127, 168, 0.22)',
    badgeText: 'FLUCTUS · FRAME 05.15',
    wax: 'aqua',
  },
  valigia: {
    bgTop: '#F8F4EC',
    bgBottom: '#EFE9DC',
    cardBg: '#FCF9F1',
    ink: '#24292E',
    sub: '#575B61',
    muted: '#868279',
    accent: '#3D6E8F',
    frame: '#D6CCE8',
    hairline: 'rgba(130, 114, 92, 0.26)',
    badgeText: 'FLIGHT 0515 · TYO',
    wax: 'lavender',
  },
  page: {
    bgTop: '#F5F2E9',
    bgBottom: '#EBE6D9',
    cardBg: '#FAF8F1',
    ink: '#23282D',
    sub: '#52585D',
    muted: '#85888A',
    accent: '#3D6E8F',
    frame: '#D8D1C0',
    hairline: 'rgba(72, 102, 122, 0.16)',
    badgeText: 'PAGE · ARCHIVE',
    wax: 'champagne',
  },
  live: {
    bgTop: '#071220',
    bgBottom: '#0E223D',
    cardBg: '#0A1A30',
    ink: '#F0F7FB',
    sub: '#BBDDF0',
    muted: '#7BA7C2',
    accent: '#7CC8E8',
    frame: 'rgba(156, 203, 226, 0.4)',
    hairline: 'rgba(124, 200, 232, 0.28)',
    badgeText: 'SPECIAL LIVE · 05.15',
    wax: 'midnight-aqua',
  },
};

function wrapEditorialText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number,
): string[] {
  const paragraphs = text.replace(/\r\n?/g, '\n').split('\n');
  const lines: string[] = [];

  for (const para of paragraphs) {
    if (para.trim() === '') {
      if (lines.length > 0 && lines.length < maxLines) {
        lines.push('');
      }
      continue;
    }

    let current = '';
    for (const ch of Array.from(para)) {
      const candidate = current + ch;
      if (ctx.measureText(candidate).width > maxWidth && current.length > 0) {
        lines.push(current);
        current = ch;
        if (lines.length >= maxLines) break;
      } else {
        current = candidate;
      }
    }
    if (lines.length >= maxLines) {
      const lastIdx = maxLines - 1;
      const last = lines[lastIdx] ?? '';
      if (last.length > 1) {
        lines[lastIdx] = last.slice(0, -1) + '…';
      }
      return lines;
    }
    if (current.length > 0) {
      lines.push(current);
    }
    if (lines.length >= maxLines) break;
  }

  return lines.slice(0, maxLines);
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

/** Deterministic 128×128 inline cotton/art paper speckle pattern (zero external assets). */
function createPaperGrainPattern(
  ctx: CanvasRenderingContext2D,
  alpha = 0.032,
): CanvasPattern | null {
  const tile = document.createElement('canvas');
  tile.width = 128;
  tile.height = 128;
  const tctx = tile.getContext('2d');
  if (!tctx) return null;

  let seed = 5152027;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  for (let i = 0; i < 620; i += 1) {
    const x = rand() * 128;
    const y = rand() * 128;
    const dark = rand() > 0.35;
    tctx.fillStyle = dark
      ? `rgba(68, 56, 40, ${alpha * (0.4 + rand() * 0.9)})`
      : `rgba(255, 255, 255, ${alpha * 1.1})`;
    tctx.fillRect(x, y, 1.3, 1.3);
  }
  return ctx.createPattern(tile, 'repeat');
}

function drawCropMarks(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
): void {
  const len = 26;
  const offset = 10;
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.6;

  // Top-left
  ctx.beginPath();
  ctx.moveTo(x - offset, y);
  ctx.lineTo(x + len, y);
  ctx.moveTo(x, y - offset);
  ctx.lineTo(x, y + len);
  // Top-right
  ctx.moveTo(x + w + offset, y);
  ctx.lineTo(x + w - len, y);
  ctx.moveTo(x + w, y - offset);
  ctx.lineTo(x + w, y + len);
  // Bottom-left
  ctx.moveTo(x - offset, y + h);
  ctx.lineTo(x + len, y + h);
  ctx.moveTo(x, y + h + offset);
  ctx.lineTo(x, y + h - len);
  // Bottom-right
  ctx.moveTo(x + w + offset, y + h);
  ctx.lineTo(x + w - len, y + h);
  ctx.moveTo(x + w, y + h + offset);
  ctx.lineTo(x + w, y + h - len);
  ctx.stroke();
  ctx.restore();
}

function drawSerratedWashiTape(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.03);
  const tw = 248;
  const th = 50;
  const halfW = tw / 2;
  const halfH = th / 2;

  ctx.beginPath();
  ctx.moveTo(-halfW, -halfH);
  ctx.lineTo(halfW, -halfH);
  // Right serrated edge
  const teeth = 7;
  for (let i = 1; i <= teeth; i += 1) {
    const ty = -halfH + (th * i) / teeth;
    const tx = i % 2 === 1 ? halfW - 7 : halfW;
    ctx.lineTo(tx, ty);
  }
  ctx.lineTo(-halfW, halfH);
  // Left serrated edge
  for (let i = teeth - 1; i >= 0; i -= 1) {
    const ty = -halfH + (th * i) / teeth;
    const tx = i % 2 === 1 ? -halfW + 7 : -halfW;
    ctx.lineTo(tx, ty);
  }
  ctx.closePath();

  const grad = ctx.createLinearGradient(-halfW, 0, halfW, 0);
  grad.addColorStop(0, 'rgba(214, 204, 232, 0.72)');
  grad.addColorStop(0.5, 'rgba(227, 219, 242, 0.88)');
  grad.addColorStop(1, 'rgba(210, 199, 230, 0.74)');
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.strokeStyle = 'rgba(156, 142, 184, 0.28)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();
}

function drawPostmark(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  color: string,
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.18);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.globalAlpha = 0.44;

  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 56, 0, Math.PI * 2);
  ctx.stroke();

  ctx.lineWidth = 1.1;
  ctx.setLineDash([4, 3]);
  ctx.beginPath();
  ctx.arc(0, 0, 44, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.font = `500 9.5px ${SANS_FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('YOSHINO AOYAMA', 0, -19);

  ctx.font = `500 26px ${DISPLAY_FONT}`;
  ctx.fillText('05.15', 0, 9);

  ctx.font = `400 9.5px ${SANS_FONT}`;
  ctx.fillText('TYO · 2027', 0, 27);

  // Delicate cancellation wave lines
  ctx.lineWidth = 1.3;
  for (let row = -1; row <= 1; row += 1) {
    ctx.beginPath();
    const yOff = row * 14;
    ctx.moveTo(64, yOff);
    ctx.bezierCurveTo(84, yOff - 5, 102, yOff + 5, 122, yOff);
    ctx.stroke();
  }

  ctx.restore();
}

function drawVerticalBarcode(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
): void {
  const heights = [4, 2, 7, 3, 4, 2, 8, 3, 3, 6, 2, 4, 3, 7, 2, 5, 3, 6, 2, 4];
  let cursor = y;
  ctx.save();
  ctx.fillStyle = 'rgba(142, 206, 236, 0.38)';
  for (let i = 0; i < heights.length; i += 1) {
    const h = heights[i];
    const barW = i % 4 === 0 ? width : width * 0.82;
    ctx.fillRect(x + (i % 4 === 0 ? 0 : width * 0.1), cursor, barW, h);
    cursor += h + (i % 3 === 0 ? 6 : 4);
  }
  ctx.restore();
}

function drawWaxSeal(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  palette: WaxPalette,
): void {
  const colors: Record<
    WaxPalette,
    {
      outerA: string;
      outerB: string;
      outerC: string;
      rim: string;
      highlight: string;
      text: string;
      shadow: string;
    }
  > = {
    aqua: {
      outerA: '#D2F2FC',
      outerB: '#62B7D9',
      outerC: '#237396',
      rim: '#1A5975',
      highlight: 'rgba(255,255,255,0.52)',
      text: '#F5FCFE',
      shadow: 'rgba(13, 62, 86, 0.44)',
    },
    lavender: {
      outerA: '#EFE9FA',
      outerB: '#AD9BCC',
      outerC: '#6D5B92',
      rim: '#564675',
      highlight: 'rgba(255,255,255,0.48)',
      text: '#FAF7FE',
      shadow: 'rgba(54, 42, 78, 0.45)',
    },
    champagne: {
      outerA: '#FAF0DA',
      outerB: '#D2BA89',
      outerC: '#987F50',
      rim: '#7D663D',
      highlight: 'rgba(255,253,245,0.5)',
      text: '#FFFDF6',
      shadow: 'rgba(84, 65, 34, 0.44)',
    },
    'midnight-aqua': {
      outerA: '#CBEFFA',
      outerB: '#4CA2C7',
      outerC: '#1B5E82',
      rim: '#E9D5A1',
      highlight: 'rgba(233, 213, 161, 0.56)',
      text: '#F1FAFD',
      shadow: 'rgba(7, 26, 44, 0.58)',
    },
  };

  const c = colors[palette];
  ctx.save();
  ctx.translate(cx, cy);

  // Subtle contact shadow ellipse
  ctx.fillStyle = 'rgba(16, 30, 44, 0.16)';
  ctx.beginPath();
  ctx.ellipse(0, 6, 48, 46, 0, 0, Math.PI * 2);
  ctx.fill();

  // Slightly organic wax disc perimeter
  const g = ctx.createRadialGradient(-16, -18, 6, 0, 0, 52);
  g.addColorStop(0, c.outerA);
  g.addColorStop(0.55, c.outerB);
  g.addColorStop(1, c.outerC);

  ctx.beginPath();
  for (let i = 0; i <= 32; i += 1) {
    const a = (Math.PI * 2 * i) / 32;
    const wobble = 1 + Math.sin(a * 5 + 0.4) * 0.025 + Math.cos(a * 3 - 0.7) * 0.022;
    const r = 48 * wobble;
    const px = Math.cos(a) * r;
    const py = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = c.rim;
  ctx.globalAlpha = 0.42;
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.globalAlpha = 1;

  // Recessed inner well
  ctx.beginPath();
  ctx.arc(0, 0, 34, 0, Math.PI * 2);
  ctx.strokeStyle = c.shadow;
  ctx.lineWidth = 1.8;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, 0, 31, 0, Math.PI * 2);
  ctx.strokeStyle = c.highlight;
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // Upper-left metallic bevel glint
  ctx.beginPath();
  ctx.arc(0, 0, 38, Math.PI * 1.15, Math.PI * 1.55);
  ctx.strokeStyle = 'rgba(255,255,255,0.46)';
  ctx.lineWidth = 1.8;
  ctx.lineCap = 'round';
  ctx.stroke();

  ctx.fillStyle = c.text;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `600 20px ${DISPLAY_FONT}`;
  ctx.fillText('05.15', 0, 1);

  ctx.beginPath();
  ctx.arc(0, -18, 1.8, 0, Math.PI * 2);
  ctx.arc(0, 19, 1.8, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

export function renderCommemorativeCard(
  target: CardPreviewTarget,
  lang: Lang,
  overrideMessage?: string,
): string {
  const W = 1080;
  const H = 1620;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const palette = SKIN_PALETTES[target.skin];
  const displayNo = formatWishNumber(target.display_no ?? target.wish_number);
  const effectiveMessage =
    typeof overrideMessage === 'string' && overrideMessage.trim().length > 0
      ? overrideMessage.trim()
      : target.message;
  const showSealedContent = target.sealed && effectiveMessage.length === 0;

  // Outer background gradient
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, palette.bgTop);
  bg.addColorStop(1, palette.bgBottom);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Subtle decorative atmosphere per skin
  if (target.skin === 'fluctus') {
    const glow = ctx.createRadialGradient(W * 0.2, H * 0.14, 20, W * 0.2, H * 0.14, 540);
    glow.addColorStop(0, 'rgba(124, 200, 232, 0.26)');
    glow.addColorStop(1, 'rgba(124, 200, 232, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);
  } else if (target.skin === 'live') {
    const bokehPoints = [
      [180, 240, 130, 0.14],
      [900, 320, 160, 0.11],
      [240, 1280, 190, 0.1],
      [880, 1340, 140, 0.13],
      [540, 740, 280, 0.06],
    ];
    for (const [bx, by, br, alpha] of bokehPoints) {
      const g = ctx.createRadialGradient(bx, by, 4, bx, by, br);
      g.addColorStop(0, `rgba(124, 200, 232, ${alpha})`);
      g.addColorStop(1, 'rgba(124, 200, 232, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(bx, by, br, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Outer gallery border frame
  const outerPad = 56;
  ctx.save();
  ctx.strokeStyle = palette.frame;
  ctx.lineWidth = target.skin === 'fluctus' ? 2.5 : 1.8;
  ctx.strokeRect(outerPad, outerPad, W - outerPad * 2, H - outerPad * 2);
  ctx.restore();

  // Inner editorial card sheet
  const cx = 92;
  const cy = 112;
  const cw = W - cx * 2;
  const ch = H - cy * 2;
  const cardRadius = target.skin === 'live' ? 14 : 6;

  // Fill card surface
  ctx.save();
  drawRoundedRect(ctx, cx, cy, cw, ch, cardRadius);
  if (target.skin === 'fluctus') {
    const sg = ctx.createLinearGradient(cx, cy, cx + cw, cy + ch);
    sg.addColorStop(0, '#F0FAFD');
    sg.addColorStop(0.45, '#FFFFFF');
    sg.addColorStop(1, '#FDF4F6');
    ctx.fillStyle = sg;
  } else if (target.skin === 'live') {
    const lg = ctx.createLinearGradient(cx, cy, cx + cw, cy + ch);
    lg.addColorStop(0, '#081527');
    lg.addColorStop(0.5, '#0D213B');
    lg.addColorStop(1, '#0B1B31');
    ctx.fillStyle = lg;
  } else {
    ctx.fillStyle = palette.cardBg;
  }
  ctx.fill();

  // Clip interior textures inside card boundary
  ctx.clip();

  if (target.skin === 'valigia' || target.skin === 'page') {
    const grain = createPaperGrainPattern(ctx, target.skin === 'valigia' ? 0.042 : 0.036);
    if (grain) {
      ctx.fillStyle = grain;
      ctx.fillRect(cx, cy, cw, ch);
    }
  }

  if (target.skin === 'page') {
    // Bunko book-spine gutter & vertical stitched hairlines
    const spine = ctx.createLinearGradient(cx, 0, cx + 64, 0);
    spine.addColorStop(0, 'rgba(64, 52, 38, 0.095)');
    spine.addColorStop(0.42, 'rgba(64, 52, 38, 0.03)');
    spine.addColorStop(1, 'rgba(64, 52, 38, 0)');
    ctx.fillStyle = spine;
    ctx.fillRect(cx, cy, 64, ch);

    ctx.strokeStyle = 'rgba(169, 158, 139, 0.34)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(cx + 34, cy);
    ctx.lineTo(cx + 34, cy + ch);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(169, 158, 139, 0.16)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cx + 42, cy);
    ctx.lineTo(cx + 42, cy + ch);
    ctx.stroke();
  }

  if (target.skin === 'live') {
    // Diagonal satin ticket sheen
    const sheen = ctx.createLinearGradient(cx, cy, cx + cw, cy + ch);
    sheen.addColorStop(0, 'rgba(255, 255, 255, 0)');
    sheen.addColorStop(0.28, 'rgba(162, 218, 244, 0.07)');
    sheen.addColorStop(0.5, 'rgba(255, 255, 255, 0)');
    sheen.addColorStop(0.75, 'rgba(233, 213, 161, 0.05)');
    sheen.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = sheen;
    ctx.fillRect(cx, cy, cw, ch);
  }
  ctx.restore();

  // Inner card hairline outline
  ctx.save();
  drawRoundedRect(ctx, cx, cy, cw, ch, cardRadius);
  ctx.strokeStyle = target.skin === 'fluctus' ? '#E8C5CB' : palette.hairline;
  ctx.lineWidth = target.skin === 'fluctus' ? 2.5 : 1.6;
  ctx.stroke();
  ctx.restore();

  // Skin-specific inner frames & physical craft markers
  if (target.skin === 'fluctus') {
    ctx.save();
    ctx.strokeStyle = '#F6D5D8';
    ctx.lineWidth = 2;
    drawRoundedRect(ctx, cx + 16, cy + 16, cw - 32, ch - 32, 3);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(246, 213, 216, 0.72)';
    ctx.lineWidth = 1.2;
    drawRoundedRect(ctx, cx + 26, cy + 26, cw - 52, ch - 52, 2);
    ctx.stroke();
    ctx.restore();

    drawCropMarks(ctx, cx + 6, cy + 6, cw - 12, ch - 12, 'rgba(214, 155, 164, 0.72)');
  } else if (target.skin === 'valigia') {
    drawSerratedWashiTape(ctx, W / 2, cy - 6);
  } else if (target.skin === 'live') {
    ctx.save();
    ctx.strokeStyle = 'rgba(156, 203, 226, 0.28)';
    ctx.lineWidth = 1.5;
    drawRoundedRect(ctx, cx + 16, cy + 16, cw - 32, ch - 32, 8);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(156, 203, 226, 0.14)';
    ctx.lineWidth = 1;
    drawRoundedRect(ctx, cx + 24, cy + 24, cw - 48, ch - 48, 6);
    ctx.stroke();
    ctx.restore();
  }

  // Horizontal layout anchors
  const innerX = target.skin === 'page' ? cx + 104 : cx + 84;
  const innerRight = cx + cw - 84;

  // Top header row inside card
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';
  ctx.fillStyle = palette.muted;
  ctx.font = `500 17px ${SANS_FONT}`;
  ctx.fillText(palette.badgeText, innerX, cy + 98);
  if (target.skin === 'live') {
    ctx.fillStyle = 'rgba(124, 200, 232, 0.68)';
    ctx.font = `500 14px ${SANS_FONT}`;
    ctx.fillText('GATE A · ROW 05', innerX, cy + 122);
  }

  ctx.textAlign = 'right';
  ctx.fillStyle = palette.accent;
  ctx.font = `500 26px ${DISPLAY_FONT}`;
  const folioLabel = target.skin === 'page' ? `P.${displayNo}` : `NO.${displayNo}`;
  ctx.fillText(folioLabel, innerRight, cy + 102);

  if (target.skin === 'page') {
    const fw = ctx.measureText(folioLabel).width;
    ctx.save();
    ctx.strokeStyle = 'rgba(61, 110, 143, 0.45)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(innerRight - fw - 38, cy + 94);
    ctx.lineTo(innerRight - fw - 12, cy + 94);
    ctx.stroke();
    ctx.restore();
  }

  // Header divider (dashed for valigia & live)
  ctx.save();
  ctx.strokeStyle = palette.hairline;
  ctx.lineWidth = 1.3;
  if (target.skin === 'valigia' || target.skin === 'live') {
    ctx.setLineDash([7, 6]);
  }
  ctx.beginPath();
  ctx.moveTo(innerX, cy + (target.skin === 'live' ? 142 : 132));
  ctx.lineTo(innerRight, cy + (target.skin === 'live' ? 142 : 132));
  ctx.stroke();
  ctx.restore();

  // Delicate translucent Pinyon Script signature flourish behind masthead
  ctx.save();
  ctx.translate(innerX + 18, cy + 210);
  ctx.rotate(-0.045);
  ctx.textAlign = 'left';
  ctx.fillStyle = palette.accent;
  ctx.globalAlpha = target.skin === 'live' ? 0.24 : 0.16;
  ctx.font = `400 72px ${SCRIPT_FONT}`;
  ctx.fillText('Yoshino Aoyama', 0, 0);
  ctx.restore();

  // Event editorial masthead
  ctx.textAlign = 'left';
  ctx.fillStyle = palette.ink;
  ctx.font = `400 72px ${DISPLAY_FONT}`;
  ctx.fillText('05.15', innerX, cy + 244);

  ctx.fillStyle = palette.sub;
  ctx.font = `400 26px ${ART_FONT}`;
  ctx.fillText('青山吉能 2027 生誕祭', innerX, cy + 290);

  if (target.is_capsule) {
    ctx.save();
    const pillText = target.sealed ? '05.15 TIME CAPSULE · SEALED' : '05.15 TIME CAPSULE';
    ctx.font = `500 15px ${SANS_FONT}`;
    const tw = ctx.measureText(pillText).width + 32;
    drawRoundedRect(ctx, innerX, cy + 312, tw, 36, 18);
    ctx.strokeStyle = palette.accent;
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.fillStyle = palette.accent;
    ctx.fillText(pillText, innerX + 16, cy + 336);
    ctx.restore();
  }

  // Subtle decorative circle seal on right of masthead (clear of NO.xxxx)
  ctx.save();
  ctx.strokeStyle = palette.frame;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(innerRight - 18, cy + 248, 14, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = palette.accent;
  ctx.globalAlpha = 0.72;
  ctx.beginPath();
  ctx.arc(innerRight - 18, cy + 248, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Vertical baselines
  const sigY = target.skin === 'live' ? cy + ch - 365 : cy + ch - 328;
  const zoneTop = target.is_capsule ? cy + 382 : cy + 348;
  const zoneBottom = sigY - 82;
  const msgMaxWidth = innerRight - innerX - (target.skin === 'live' && !showSealedContent ? 56 : 0);

  // Decorative vertical barcode on Live ticket
  if (target.skin === 'live' && !showSealedContent) {
    drawVerticalBarcode(ctx, innerRight - 28, sigY - 196, 26);
  }

  if (showSealedContent) {
    const envW = innerRight - innerX;
    const envH = 408;
    const envTop = Math.round((zoneTop + zoneBottom - envH) / 2);

    const envStyles: Record<
      CardPreviewTarget['skin'],
      { shell: string; flap: string; stroke: string; liner: string; shadow: string }
    > = {
      fluctus: {
        shell: '#F5FBFD',
        flap: '#EBF6FA',
        stroke: '#B5D6E4',
        liner: '#F2C6CB',
        shadow: 'rgba(20, 127, 168, 0.08)',
      },
      valigia: {
        shell: '#FAF6EC',
        flap: '#F2ECE0',
        stroke: '#CCC0A8',
        liner: '#C6B9DC',
        shadow: 'rgba(72, 58, 42, 0.09)',
      },
      page: {
        shell: '#F8F5EC',
        flap: '#F0ECE0',
        stroke: '#C8BFAE',
        liner: '#B6C5CF',
        shadow: 'rgba(72, 58, 42, 0.08)',
      },
      live: {
        shell: '#0B192E',
        flap: '#112543',
        stroke: 'rgba(124, 200, 232, 0.36)',
        liner: 'rgba(233, 213, 161, 0.44)',
        shadow: 'rgba(3, 10, 20, 0.44)',
      },
    };
    const es = envStyles[target.skin];

    ctx.save();
    drawRoundedRect(ctx, innerX, envTop, envW, envH, 8);
    ctx.fillStyle = es.shell;
    ctx.fill();
    ctx.strokeStyle = es.stroke;
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Lower diagonal side folds
    ctx.beginPath();
    ctx.moveTo(innerX, envTop + envH);
    ctx.lineTo(innerX + envW * 0.4, envTop + envH * 0.45);
    ctx.moveTo(innerRight, envTop + envH);
    ctx.lineTo(innerRight - envW * 0.4, envTop + envH * 0.45);
    ctx.strokeStyle = es.stroke;
    ctx.globalAlpha = 0.56;
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.globalAlpha = 1;

    // Flap underside crease shadow
    ctx.beginPath();
    ctx.moveTo(innerX, envTop + 6);
    ctx.lineTo(innerX + envW / 2, envTop + 190);
    ctx.lineTo(innerRight, envTop + 6);
    ctx.strokeStyle = es.shadow;
    ctx.lineWidth = 8;
    ctx.stroke();

    // Upper triangular flap
    ctx.beginPath();
    ctx.moveTo(innerX, envTop);
    ctx.lineTo(innerX + envW / 2, envTop + 182);
    ctx.lineTo(innerRight, envTop);
    ctx.closePath();
    ctx.fillStyle = es.flap;
    ctx.fill();
    ctx.strokeStyle = es.stroke;
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Inner liner trim
    ctx.beginPath();
    ctx.moveTo(innerX + 24, envTop);
    ctx.lineTo(innerX + envW / 2, envTop + 164);
    ctx.lineTo(innerRight - 24, envTop);
    ctx.strokeStyle = es.liner;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Embossed 05.15 wax seal seated over flap apex
    drawWaxSeal(ctx, innerX + envW / 2, envTop + 182, palette.wax);

    ctx.textAlign = 'center';
    ctx.fillStyle = palette.ink;
    ctx.font = `500 30px ${getSerifFont(lang)}`;
    ctx.fillText(
      lang === 'ja' ? '05.15 タイムカプセル' : '05.15 时间胶囊',
      innerX + envW / 2,
      envTop + 292,
    );

    ctx.fillStyle = palette.muted;
    ctx.font = `400 20px ${getSerifFont(lang)}`;
    ctx.fillText(
      lang === 'ja'
        ? '2027.05.15 00:00 自動開封'
        : '将于 2027.05.15 00:00 自动拆封',
      innerX + envW / 2,
      envTop + 340,
    );
    ctx.restore();
  } else {
    const charLen = Array.from(effectiveMessage).length;
    const isShort = charLen < 30;
    const isMedium = charLen <= 90;

    if (isShort) {
      const fontSize = charLen <= 16 ? 52 : 44;
      const lineHeight = charLen <= 16 ? 82 : 72;
      ctx.save();
      ctx.font = `400 ${fontSize}px ${getSerifFont(lang)}`;
      const lines = wrapEditorialText(ctx, effectiveMessage, msgMaxWidth - 40, 4);
      const blockHeight = (lines.length - 1) * lineHeight;
      const centerX = innerX + msgMaxWidth / 2;
      const centerY = (zoneTop + zoneBottom) / 2;
      const startY = centerY - blockHeight / 2;

      if (target.skin === 'page') {
        ctx.strokeStyle = 'rgba(72, 102, 122, 0.14)';
        ctx.lineWidth = 1.2;
        for (let r = 0; r < lines.length; r += 1) {
          const ly = startY + r * lineHeight + fontSize * 0.56;
          ctx.beginPath();
          ctx.moveTo(innerX, ly);
          ctx.lineTo(innerRight, ly);
          ctx.stroke();
        }
      }

      // Delicate editorial quote framing rules
      ctx.strokeStyle = palette.frame;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(centerX - 24, startY - fontSize * 0.96 - 16);
      ctx.lineTo(centerX + 24, startY - fontSize * 0.96 - 16);
      ctx.moveTo(centerX - 24, startY + blockHeight + fontSize * 0.96 + 16);
      ctx.lineTo(centerX + 24, startY + blockHeight + fontSize * 0.96 + 16);
      ctx.stroke();

      ctx.fillStyle = palette.ink;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      lines.forEach((line, idx) => {
        ctx.fillText(line, centerX, startY + idx * lineHeight);
      });
      ctx.restore();
    } else {
      const fontSize = isMedium ? 38 : 34;
      const lineHeight = isMedium ? 64 : 58;
      ctx.save();
      ctx.font = `400 ${fontSize}px ${getSerifFont(lang)}`;
      const lines = wrapEditorialText(ctx, effectiveMessage, msgMaxWidth, 9);
      const blockHeight = lines.length * lineHeight;
      const startY = isMedium
        ? Math.max(zoneTop + 56, Math.round((zoneTop + zoneBottom - blockHeight) / 2) + 28)
        : zoneTop + 56;

      if (target.skin === 'page') {
        ctx.strokeStyle = 'rgba(72, 102, 122, 0.14)';
        ctx.lineWidth = 1.2;
        for (let ly = startY + 14; ly < zoneBottom + 10; ly += lineHeight) {
          ctx.beginPath();
          ctx.moveTo(innerX, ly);
          ctx.lineTo(innerRight, ly);
          ctx.stroke();
        }
      }

      ctx.fillStyle = palette.ink;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      lines.forEach((line, idx) => {
        ctx.fillText(line, innerX, startY + idx * lineHeight);
      });
      ctx.restore();
    }
  }

  // Signature block & valigia postmark placed in clear lower-right whitespace
  ctx.save();
  ctx.strokeStyle = palette.accent;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(innerX, sigY - 38);
  ctx.lineTo(innerX + 46, sigY - 38);
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = palette.muted;
  ctx.font = `400 17px ${SANS_FONT}`;
  ctx.fillText('FROM', innerX, sigY);

  ctx.fillStyle = palette.ink;
  ctx.font = `500 34px ${getSerifFont(lang)}`;
  ctx.fillText(resolveWishAuthor(target, lang), innerX, sigY + 46);

  if (target.skin === 'valigia') {
    ctx.textAlign = 'left';
    ctx.fillStyle = palette.muted;
    ctx.font = `400 17px ${SANS_FONT}`;
    ctx.fillText(formatShortDate(target.created_at), innerX, sigY + 78);
  } else {
    ctx.textAlign = 'right';
    ctx.fillStyle = palette.muted;
    ctx.font = `400 18px ${SANS_FONT}`;
    ctx.fillText(formatShortDate(target.created_at), innerRight, sigY + 46);
  }
  ctx.restore();

  if (target.skin === 'valigia') {
    drawPostmark(ctx, cx + cw - 208, sigY + 18, '#5E6E7C');
  }

  // Footer section & Live ticket perforation cutouts aligned exactly on tear line
  const footerLineY = target.skin === 'live' ? cy + ch - 230 : cy + ch - 210;
  if (target.skin === 'live') {
    ctx.save();
    ctx.fillStyle = palette.bgBottom;
    ctx.beginPath();
    ctx.arc(cx, footerLineY, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx + cw, footerLineY, 24, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(124, 200, 232, 0.36)';
    ctx.lineWidth = 1.6;
    ctx.setLineDash([8, 8]);
    ctx.beginPath();
    ctx.moveTo(cx + 38, footerLineY);
    ctx.lineTo(cx + cw - 38, footerLineY);
    ctx.stroke();
    ctx.restore();
  } else {
    ctx.save();
    ctx.strokeStyle = palette.hairline;
    ctx.lineWidth = 1.2;
    if (target.skin === 'valigia') {
      ctx.setLineDash([6, 5]);
    }
    ctx.beginPath();
    ctx.moveTo(innerX, footerLineY);
    ctx.lineTo(innerRight, footerLineY);
    ctx.stroke();
    ctx.restore();
  }

  ctx.save();
  ctx.textAlign = 'left';
  ctx.fillStyle = palette.accent;
  ctx.font = `500 26px ${getSerifFont(lang)}`;
  ctx.fillText('#青山吉能生誕祭2027', innerX, footerLineY + 76);

  ctx.fillStyle = palette.muted;
  ctx.font = `400 20px ${SANS_FONT}`;
  ctx.fillText('yoppi0515.eu.cc', innerX, footerLineY + 116);

  ctx.textAlign = 'right';
  ctx.fillStyle = palette.muted;
  ctx.font = `400 16px ${SANS_FONT}`;
  ctx.fillText('2027.05.15 00:00', innerRight, footerLineY + 76);
  ctx.font = `400 16px ${getSerifFont(lang)}`;
  ctx.fillText(
    lang === 'ja' ? '非公式ファン記念カード' : '非官方粉丝纪念卡',
    innerRight,
    footerLineY + 116,
  );
  ctx.restore();

  return canvas.toDataURL('image/png');
}
