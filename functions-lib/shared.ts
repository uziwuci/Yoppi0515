export interface Env {
  DB: D1Database;
  BLOCKED_WORDS?: string;
  REQUIRE_MODERATION?: string;
  ADMIN_PASSWORD?: string;
}

export const BIRTHDAY_ISO = '2027-05-15T00:00:00+09:00';
export const BIRTHDAY_UTC_MS = Date.parse(BIRTHDAY_ISO);

export const VALID_SKINS = ['fluctus', 'valigia', 'page', 'live'] as const;
export type WishSkin = (typeof VALID_SKINS)[number];

export const VALID_STATUSES = ['approved', 'pending', 'blocked'] as const;
export type WishStatus = (typeof VALID_STATUSES)[number];

export const VALID_BLOCKED_ACTIONS = ['reject', 'block', 'drop'] as const;
export type BlockedAction = (typeof VALID_BLOCKED_ACTIONS)[number];

export const MAX_BLOCKED_WORDS = 500;
export const MAX_BLOCKED_WORD_LENGTH = 60;

export interface ModerationSettings {
  require_moderation: boolean;
  blocked_action: BlockedAction;
  blocked_words: string[];
}

export type WishModerationOutcome =
  | { action: 'reject'; pending: false }
  | { action: 'drop'; pending: true }
  | { action: 'insert'; status: WishStatus; pending: boolean };

/**
 * Legacy-compatible filter: existing rows whose status is NULL or empty string
 * are treated as 'approved' alongside rows explicitly set to 'approved'.
 */
export const PUBLIC_APPROVED_SQL = "(status IS NULL OR status = '' OR status = 'approved')";

export const ADMIN_COOKIE_NAME = 'yoppi_admin_session';
export const ADMIN_SESSION_TTL_SEC = 43200; // 12 hours

export interface WishRow {
  id: number;
  nickname: string;
  message: string;
  skin: WishSkin;
  is_capsule: number;
  likes: number;
  status?: string | null;
  created_at: string;
}

export interface SerializedWish {
  id: number;
  wish_number: number;
  nickname: string;
  message: string;
  skin: WishSkin;
  is_capsule: boolean;
  sealed: boolean;
  likes: number;
  created_at: string;
}

export function isValidSkin(value: unknown): value is WishSkin {
  return typeof value === 'string' && (VALID_SKINS as readonly string[]).includes(value);
}

export function isValidStatus(value: unknown): value is WishStatus {
  return typeof value === 'string' && (VALID_STATUSES as readonly string[]).includes(value);
}

export function isValidBlockedAction(value: unknown): value is BlockedAction {
  return (
    typeof value === 'string' && (VALID_BLOCKED_ACTIONS as readonly string[]).includes(value)
  );
}

export function normalizeEffectiveStatus(value: unknown): WishStatus {
  if (value === 'pending' || value === 'blocked') return value;
  return 'approved';
}

export function isModerationRequired(env: Env): boolean {
  const raw = (env.REQUIRE_MODERATION ?? '').trim().toLowerCase();
  if (raw === 'false' || raw === '0' || raw === 'no') {
    return false;
  }
  return true;
}

export function isBirthdayUnlocked(requestUrl: URL): boolean {
  return Date.now() >= BIRTHDAY_UTC_MS || requestUrl.searchParams.get('preview') === '0515';
}

export function jsonResponse(
  data: unknown,
  status = 200,
  extraHeaders?: Record<string, string>,
): Response {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    ...(extraHeaders ?? {}),
  };
  return new Response(JSON.stringify(data), { status, headers });
}

export function sanitizeText(input: string, maxLines = 6): string {
  const withoutTags = input.replace(/<[^>]*>/g, '');
  const normalizedNewlines = withoutTags.replace(/\r\n?/g, '\n');
  // Strip ASCII control characters except newline (\n) and tab (\t -> space)
  let cleaned = '';
  for (let i = 0; i < normalizedNewlines.length; i += 1) {
    const code = normalizedNewlines.charCodeAt(i);
    if (code === 9) {
      cleaned += ' ';
    } else if (code === 10 || (code >= 32 && code !== 127)) {
      cleaned += normalizedNewlines[i];
    }
  }
  const lines = cleaned.split('\n').map((line) => line.trimEnd());
  const collapsed: string[] = [];
  let emptyRun = 0;
  for (const line of lines) {
    if (line.trim() === '') {
      emptyRun += 1;
      if (emptyRun <= 1) collapsed.push('');
    } else {
      emptyRun = 0;
      collapsed.push(line);
    }
  }
  return collapsed.slice(0, maxLines).join('\n').trim();
}

/**
 * Normalizes text before blocked-word matching:
 * - NFKC converts full-width alphanumerics and symbols to half-width
 * - Lowercases Latin characters
 * - Strips all whitespace, zero-width/format chars, CN/JP/EN punctuation, hyphens, and symbols
 */
export function normalizeForModeration(input: string): string {
  return input
    .normalize('NFKC')
    .toLowerCase()
    .replace(
      /[\s\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF\u00AD\p{P}\p{S}\p{Z}\p{Cf}]+/gu,
      '',
    );
}

export function parseBlockedWords(raw?: string): string[] {
  if (!raw) return [];
  return raw
    .split(/[,，\n]/)
    .map((token) => normalizeForModeration(token))
    .filter((token) => token.length > 0);
}

/**
 * Cleans and deduplicates raw blocked word entries while preserving the first
 * readable display form. Deduplication is performed on the normalized form so
 * visually/functionally equivalent duplicates are collapsed.
 */
export function sanitizeBlockedWordList(items: readonly unknown[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of items) {
    if (typeof item !== 'string') continue;
    const trimmed = item.trim();
    if (!trimmed) continue;
    if (unicodeLength(trimmed) > MAX_BLOCKED_WORD_LENGTH) continue;
    const normalized = normalizeForModeration(trimmed);
    if (!normalized || seen.has(normalized)) continue;
    seen.add(normalized);
    out.push(trimmed);
  }
  return out;
}

export function parseRawBlockedWordsEnv(raw?: string): string[] {
  if (!raw) return [];
  return sanitizeBlockedWordList(raw.split(/[,，\n]/));
}

export function containsBlockedWordFromList(
  nickname: string,
  message: string,
  blockedWords: readonly string[],
): boolean {
  if (blockedWords.length === 0) return false;
  const cleanNick = normalizeForModeration(nickname);
  const cleanMsg = normalizeForModeration(message);
  for (const rawWord of blockedWords) {
    const cleanWord = normalizeForModeration(rawWord);
    if (cleanWord.length > 0 && (cleanNick.includes(cleanWord) || cleanMsg.includes(cleanWord))) {
      return true;
    }
  }
  return false;
}

export function containsBlockedWord(
  nickname: string,
  message: string,
  rawBlockedWords?: string,
): boolean {
  const words = parseBlockedWords(rawBlockedWords);
  if (words.length === 0) return false;
  const cleanNick = normalizeForModeration(nickname);
  const cleanMsg = normalizeForModeration(message);
  return words.some((word) => cleanNick.includes(word) || cleanMsg.includes(word));
}

/**
 * Loads live moderation settings with strict D1-over-env priority per key:
 * - Only when a key is absent from `app_settings` does it fall back to env vars.
 * - An explicit empty JSON array `[]` stored in D1 overrides `env.BLOCKED_WORDS`.
 * - If `app_settings` has not been created yet, gracefully falls back to env vars
 *   so existing deployments never fail with HTTP 500 prior to running migration SQL.
 */
export async function loadModerationSettings(
  db: D1Database,
  env: Env,
): Promise<ModerationSettings> {
  const rowMap = new Map<string, string>();
  try {
    const res = await db
      .prepare(
        "SELECT key, value FROM app_settings WHERE key IN ('require_moderation', 'blocked_action', 'blocked_words')",
      )
      .all<{ key: string; value: string }>();
    for (const row of res.results ?? []) {
      if (typeof row.key === 'string' && typeof row.value === 'string') {
        rowMap.set(row.key, row.value);
      }
    }
  } catch {
    // Graceful fallback when app_settings table is not yet created
  }

  let requireModeration: boolean;
  if (rowMap.has('require_moderation')) {
    const raw = rowMap.get('require_moderation')!.trim().toLowerCase();
    requireModeration = raw !== 'false' && raw !== '0' && raw !== 'no';
  } else {
    requireModeration = isModerationRequired(env);
  }

  let blockedAction: BlockedAction = 'block';
  if (rowMap.has('blocked_action')) {
    const candidate = rowMap.get('blocked_action')!.trim();
    if (isValidBlockedAction(candidate)) {
      blockedAction = candidate;
    }
  }

  let blockedWords: string[];
  if (rowMap.has('blocked_words')) {
    try {
      const parsed: unknown = JSON.parse(rowMap.get('blocked_words')!);
      if (Array.isArray(parsed)) {
        blockedWords = sanitizeBlockedWordList(parsed);
      } else {
        blockedWords = parseRawBlockedWordsEnv(env.BLOCKED_WORDS);
      }
    } catch {
      blockedWords = parseRawBlockedWordsEnv(env.BLOCKED_WORDS);
    }
  } else {
    blockedWords = parseRawBlockedWordsEnv(env.BLOCKED_WORDS);
  }

  return {
    require_moderation: requireModeration,
    blocked_action: blockedAction,
    blocked_words: blockedWords,
  };
}

export async function saveModerationSettings(
  db: D1Database,
  settings: ModerationSettings,
): Promise<ModerationSettings> {
  const cleanedWords = sanitizeBlockedWordList(settings.blocked_words);
  const normalized: ModerationSettings = {
    require_moderation: Boolean(settings.require_moderation),
    blocked_action: isValidBlockedAction(settings.blocked_action)
      ? settings.blocked_action
      : 'block',
    blocked_words: cleanedWords,
  };

  const upsertSql = `INSERT INTO app_settings (key, value, updated_at)
     VALUES (?, ?, strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
     ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`;

  await db.batch([
    db.prepare(upsertSql).bind('require_moderation', normalized.require_moderation ? 'true' : 'false'),
    db.prepare(upsertSql).bind('blocked_action', normalized.blocked_action),
    db.prepare(upsertSql).bind('blocked_words', JSON.stringify(normalized.blocked_words)),
  ]);

  return normalized;
}

export function resolveWishModerationOutcome(
  nickname: string,
  message: string,
  settings: ModerationSettings,
): WishModerationOutcome {
  if (containsBlockedWordFromList(nickname, message, settings.blocked_words)) {
    if (settings.blocked_action === 'reject') {
      return { action: 'reject', pending: false };
    }
    if (settings.blocked_action === 'drop') {
      return { action: 'drop', pending: true };
    }
    return { action: 'insert', status: 'blocked', pending: true };
  }

  if (settings.require_moderation) {
    return { action: 'insert', status: 'pending', pending: true };
  }
  return { action: 'insert', status: 'approved', pending: false };
}

export function unicodeLength(str: string): number {
  return Array.from(str).length;
}

export function checkOrigin(request: Request): boolean {
  const origin = request.headers.get('Origin');
  if (!origin) return true;
  try {
    const originUrl = new URL(origin);
    const requestUrl = new URL(request.url);
    return originUrl.host === requestUrl.host;
  } catch {
    return false;
  }
}

async function hashClientKey(raw: string): Promise<string> {
  const bytes = new TextEncoder().encode(raw);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest))
    .slice(0, 12)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function hexToBytes(hex: string): Uint8Array | null {
  if (hex.length === 0 || hex.length % 2 !== 0 || !/^[0-9a-f]+$/i.test(hex)) {
    return null;
  }
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i += 1) {
    out[i] = Number.parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

export async function timingSafePasswordEquals(
  provided: string,
  expected: string,
): Promise<boolean> {
  const encoder = new TextEncoder();
  const [aBuf, bBuf] = await Promise.all([
    crypto.subtle.digest('SHA-256', encoder.encode(provided)),
    crypto.subtle.digest('SHA-256', encoder.encode(expected)),
  ]);
  const a = new Uint8Array(aBuf);
  const b = new Uint8Array(bBuf);
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a[i] ^ b[i];
  }
  return diff === 0;
}

async function importAdminHmacKey(secret: string): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify'],
  );
}

export async function createAdminSessionToken(secret: string): Promise<string> {
  const expMs = Date.now() + ADMIN_SESSION_TTL_SEC * 1000;
  const payload = `yoppi-admin-v1:${expMs}`;
  const key = await importAdminHmacKey(secret);
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(payload));
  return `${expMs}.${bytesToHex(new Uint8Array(sig))}`;
}

export async function verifyAdminSessionToken(token: string, secret: string): Promise<boolean> {
  const dotIdx = token.indexOf('.');
  if (dotIdx <= 0) return false;
  const expRaw = token.slice(0, dotIdx);
  const sigHex = token.slice(dotIdx + 1);
  if (!/^\d+$/.test(expRaw)) return false;
  const expMs = Number.parseInt(expRaw, 10);
  if (!Number.isSafeInteger(expMs) || expMs <= Date.now()) return false;
  const sigBytes = hexToBytes(sigHex);
  if (!sigBytes) return false;
  try {
    const key = await importAdminHmacKey(secret);
    const payload = `yoppi-admin-v1:${expMs}`;
    return await crypto.subtle.verify(
      'HMAC',
      key,
      sigBytes,
      new TextEncoder().encode(payload),
    );
  } catch {
    return false;
  }
}

export function extractCookie(request: Request, name: string): string | null {
  const header = request.headers.get('Cookie');
  if (!header) return null;
  const parts = header.split(';');
  for (const part of parts) {
    const eqIdx = part.indexOf('=');
    if (eqIdx === -1) continue;
    const key = part.slice(0, eqIdx).trim();
    if (key === name) {
      return decodeURIComponent(part.slice(eqIdx + 1).trim());
    }
  }
  return null;
}

export async function isAdminAuthenticated(request: Request, env: Env): Promise<boolean> {
  const secret = env.ADMIN_PASSWORD;
  if (!secret || secret.trim() === '') return false;

  const cookieToken = extractCookie(request, ADMIN_COOKIE_NAME);
  if (cookieToken && (await verifyAdminSessionToken(cookieToken, secret))) {
    return true;
  }

  const authHeader = request.headers.get('Authorization') ?? '';
  if (authHeader.startsWith('Bearer ')) {
    const bearer = authHeader.slice(7).trim();
    if (bearer && (await verifyAdminSessionToken(bearer, secret))) {
      return true;
    }
  }

  return false;
}

export function buildAdminCookieHeader(
  token: string,
  request: Request,
  maxAgeSec: number,
): string {
  const isHttps = request.url.startsWith('https://');
  const secureFlag = isHttps ? '; Secure' : '';
  return `${ADMIN_COOKIE_NAME}=${encodeURIComponent(token)}; Path=/api/admin; HttpOnly; SameSite=Strict; Max-Age=${maxAgeSec}${secureFlag}`;
}

/**
 * Basic D1-backed sliding/fixed window rate limiter.
 * Stores only a truncated SHA-256 hash of the IP so raw IPs are never persisted.
 * Fails open gracefully if the rate_limits table encounters a transient error.
 */
export async function checkRateLimit(
  db: D1Database,
  request: Request,
  action: string,
  limit: number,
  windowSeconds: number,
): Promise<boolean> {
  try {
    const ip =
      request.headers.get('CF-Connecting-IP') ??
      request.headers.get('X-Forwarded-For')?.split(',')[0]?.trim() ??
      'unknown';
    const nowSec = Math.floor(Date.now() / 1000);
    const windowStart = Math.floor(nowSec / windowSeconds) * windowSeconds;
    const ipHash = await hashClientKey(`${action}:${ip}`);
    const bucketKey = `${action}:${ipHash}:${windowStart}`;

    const row = await db
      .prepare(
        `INSERT INTO rate_limits (bucket_key, count, window_start)
         VALUES (?, 1, ?)
         ON CONFLICT(bucket_key) DO UPDATE SET count = count + 1
         RETURNING count`,
      )
      .bind(bucketKey, windowStart)
      .first<{ count: number }>();

    // Opportunistically purge expired buckets (~3% of writes)
    if (Math.random() < 0.03) {
      await db
        .prepare('DELETE FROM rate_limits WHERE window_start < ?')
        .bind(nowSec - 3600)
        .run();
    }

    return (row?.count ?? 1) <= limit;
  } catch {
    return true;
  }
}

export function serializeWishRow(row: WishRow, unlocked: boolean): SerializedWish {
  const isCapsule = row.is_capsule === 1;
  const sealed = isCapsule && !unlocked;
  return {
    id: row.id,
    wish_number: row.id,
    nickname: row.nickname,
    message: sealed ? '' : row.message,
    skin: isValidSkin(row.skin) ? row.skin : 'fluctus',
    is_capsule: isCapsule,
    sealed,
    likes: row.likes,
    created_at: row.created_at,
  };
}
