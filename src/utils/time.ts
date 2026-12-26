import type { CountdownParts, Lang } from '../types';

export const BIRTHDAY_ISO = '2027-05-15T00:00:00+09:00';
export const BIRTHDAY_UTC_MS = Date.parse(BIRTHDAY_ISO);

export const MILESTONE_NUMBERS = new Set([515, 1996, 5150, 10000, 15000, 20000]);

export function isPreviewParamActive(): boolean {
  if (typeof window === 'undefined') return false;
  return new URLSearchParams(window.location.search).get('preview') === '0515';
}

export function computeCountdown(targetMs: number, nowMs: number): CountdownParts {
  const diff = Math.max(0, targetMs - nowMs);
  if (diff <= 0) {
    return {
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      completed: true,
    };
  }
  const totalSeconds = Math.ceil(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return {
    days,
    hours,
    minutes,
    seconds,
    completed: false,
  };
}

export function padNumber(n: number, minDigits = 2): string {
  return String(Math.max(0, n)).padStart(minDigits, '0');
}

export function formatWishNumber(num: number): string {
  return String(Math.max(1, num)).padStart(4, '0');
}

export function formatShortDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '2027.05.15';
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${y}.${m}.${day}`;
}

export function isMilestoneCount(count: number, isLocalPreview: boolean): boolean {
  if (MILESTONE_NUMBERS.has(count)) return true;
  if (isLocalPreview && count > 0 && count % 10 === 0) return true;
  return false;
}

export function detectInitialLang(): Lang {
  if (typeof window === 'undefined') return 'ja';
  try {
    const saved = window.localStorage.getItem('yoppi0515_lang');
    if (saved === 'ja' || saved === 'zh') return saved;
  } catch {
    // Ignore storage errors in sandboxed contexts
  }
  const candidates: readonly string[] =
    Array.isArray(window.navigator.languages) && window.navigator.languages.length > 0
      ? window.navigator.languages
      : [window.navigator.language || ''];

  for (const raw of candidates) {
    const code = (raw || '').toLowerCase();
    if (code.startsWith('zh')) return 'zh';
    if (code.startsWith('ja')) return 'ja';
  }
  return 'ja';
}

export function applyDocumentLang(lang: Lang): void {
  if (typeof document === 'undefined') return;
  document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'ja';
}

const JST_OFFSET_MS = 9 * 60 * 60 * 1000;

export function getJstDateString(nowMs = Date.now()): string {
  const jst = new Date(nowMs + JST_OFFSET_MS);
  const year = jst.getUTCFullYear();
  const month = String(jst.getUTCMonth() + 1).padStart(2, '0');
  const day = String(jst.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

