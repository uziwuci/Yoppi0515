import type { CountdownParts, Lang } from '../types';

export const BIRTHDAY_ISO = '2027-05-15T00:00:00+09:00';
export const BIRTHDAY_UTC_MS = Date.parse(BIRTHDAY_ISO);

const JST_OFFSET_MS = 9 * 60 * 60 * 1000;

export const MANUAL_LANG_STORAGE_KEY = 'yoppi0515_lang_manual';
export const LEGACY_LANG_STORAGE_KEY = 'yoppi0515_lang';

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

const NAIVE_SQLITE_DATETIME_RE =
  /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})(?::(\d{2})(?:\.(\d+))?)?$/;
const DATE_ONLY_RE = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Parses timestamps from Cloudflare D1 (SQLite `CURRENT_TIMESTAMP` without timezone,
 * e.g. `2026-12-26 16:57:00`) as explicit UTC milliseconds, while also supporting
 * standard ISO strings with `Z` or `±HH:MM` offsets and date-only strings.
 */
export function parseUtcTimestampMs(raw: string): number | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  const naiveMatch = NAIVE_SQLITE_DATETIME_RE.exec(trimmed);
  if (naiveMatch) {
    const [, y, m, d, hh, mm, ss = '00', frac] = naiveMatch;
    const isoUtc = `${y}-${m}-${d}T${hh}:${mm}:${ss}${frac ? `.${frac}` : ''}Z`;
    const ms = Date.parse(isoUtc);
    return Number.isNaN(ms) ? null : ms;
  }

  if (DATE_ONLY_RE.test(trimmed)) {
    const ms = Date.parse(`${trimmed}T00:00:00+09:00`);
    return Number.isNaN(ms) ? null : ms;
  }

  const ms = Date.parse(trimmed);
  return Number.isNaN(ms) ? null : ms;
}

/**
 * Formats a UTC / SQLite / ISO timestamp as Japan Standard Time (UTC+9) `YYYY.MM.DD`.
 */
export function formatShortDate(iso: string): string {
  const utcMs = parseUtcTimestampMs(iso);
  if (utcMs === null) return '2027.05.15';
  const jst = new Date(utcMs + JST_OFFSET_MS);
  const y = jst.getUTCFullYear();
  const m = String(jst.getUTCMonth() + 1).padStart(2, '0');
  const day = String(jst.getUTCDate()).padStart(2, '0');
  return `${y}.${m}.${day}`;
}

/**
 * Formats a UTC / SQLite / ISO timestamp as Japan Standard Time (UTC+9) `YYYY.MM.DD HH:mm`.
 */
export function formatJstDateTime(iso: string): string {
  const utcMs = parseUtcTimestampMs(iso);
  if (utcMs === null) return '2027.05.15';
  const jst = new Date(utcMs + JST_OFFSET_MS);
  const y = jst.getUTCFullYear();
  const m = String(jst.getUTCMonth() + 1).padStart(2, '0');
  const day = String(jst.getUTCDate()).padStart(2, '0');
  const hh = String(jst.getUTCHours()).padStart(2, '0');
  const mm = String(jst.getUTCMinutes()).padStart(2, '0');
  return `${y}.${m}.${day} ${hh}:${mm}`;
}

export function isMilestoneCount(count: number, isLocalPreview: boolean): boolean {
  if (MILESTONE_NUMBERS.has(count)) return true;
  if (isLocalPreview && count > 0 && count % 10 === 0) return true;
  return false;
}

export interface DetectLangOptions {
  storage?: Pick<Storage, 'getItem' | 'removeItem'> | null;
  languages?: readonly string[];
  language?: string;
}

/**
 * Resolves initial UI language:
 * 1. Returns explicit manual preference if saved under `MANUAL_LANG_STORAGE_KEY`.
 * 2. Removes any legacy auto-written `LEGACY_LANG_STORAGE_KEY` so users who visited
 *    an older build follow OS/browser language changes without clearing site data.
 * 3. Falls back dynamically to `navigator.languages` / `navigator.language` WITHOUT
 *    persisting the auto-detected result to `localStorage`.
 */
export function detectInitialLang(options?: DetectLangOptions): Lang {
  const storage =
    options && 'storage' in options
      ? options.storage
      : typeof window !== 'undefined'
        ? (() => {
            try {
              return window.localStorage;
            } catch {
              return null;
            }
          })()
        : null;

  if (storage) {
    try {
      const saved = storage.getItem(MANUAL_LANG_STORAGE_KEY);
      if (saved === 'ja' || saved === 'zh') return saved;
    } catch {
      // Ignore storage read errors in sandboxed contexts
    }
    try {
      if (storage.getItem(LEGACY_LANG_STORAGE_KEY) !== null) {
        storage.removeItem(LEGACY_LANG_STORAGE_KEY);
      }
    } catch {
      // Ignore storage cleanup errors in sandboxed contexts
    }
  }

  let candidates: readonly string[] = [];
  if (options && (options.languages || options.language !== undefined)) {
    candidates =
      Array.isArray(options.languages) && options.languages.length > 0
        ? options.languages
        : [options.language ?? ''];
  } else if (typeof window !== 'undefined') {
    candidates =
      Array.isArray(window.navigator.languages) && window.navigator.languages.length > 0
        ? window.navigator.languages
        : [window.navigator.language || ''];
  }

  for (const raw of candidates) {
    const code = (raw || '').toLowerCase();
    if (code.startsWith('zh')) return 'zh';
    if (code.startsWith('ja')) return 'ja';
  }
  return 'ja';
}

export function saveManualLang(
  lang: Lang,
  storage?: Pick<Storage, 'setItem'> | null,
): void {
  const target =
    storage !== undefined
      ? storage
      : typeof window !== 'undefined'
        ? (() => {
            try {
              return window.localStorage;
            } catch {
              return null;
            }
          })()
        : null;
  if (!target) return;
  try {
    target.setItem(MANUAL_LANG_STORAGE_KEY, lang);
  } catch {
    // Ignore storage quota / privacy-mode errors
  }
}

export function applyDocumentLang(lang: Lang): void {
  if (typeof document === 'undefined') return;
  document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'ja';
}

export function getJstDateString(nowMs = Date.now()): string {
  const jst = new Date(nowMs + JST_OFFSET_MS);
  const year = jst.getUTCFullYear();
  const month = String(jst.getUTCMonth() + 1).padStart(2, '0');
  const day = String(jst.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}
