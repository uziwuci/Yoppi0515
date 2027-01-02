export interface Env {
  DB: D1Database;
  BLOCKED_WORDS?: string;
  REQUIRE_MODERATION?: string;
  ADMIN_PASSWORD?: string;
  PROXY_SECRET?: string;
}

export const BIRTHDAY_ISO = '2027-05-15T00:00:00+09:00';
export const BIRTHDAY_UTC_MS = Date.parse(BIRTHDAY_ISO);

export const VALID_SKINS = ['fluctus', 'valigia', 'page', 'live'] as const;
export type WishSkin = (typeof VALID_SKINS)[number];

export const VALID_STATUSES = ['approved', 'pending', 'blocked', 'hidden'] as const;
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

/**
 * Public visibility filter after is_hidden migration: excludes hidden wishes as well as
 * pending/blocked rows while remaining compatible with legacy empty/NULL status.
 */
export const PUBLIC_VISIBLE_SQL =
  "COALESCE(is_hidden, 0) = 0 AND (status IS NULL OR status = '' OR status = 'approved')";

/**
 * Effective status expression for admin grouping/display when is_hidden exists.
 * Hidden always takes precedence over underlying status ('approved' / 'pending' / 'blocked').
 */
export const EFFECTIVE_STATUS_SQL =
  "CASE WHEN COALESCE(is_hidden, 0) = 1 THEN 'hidden' ELSE COALESCE(NULLIF(status, ''), 'approved') END";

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
  is_hidden?: number | null;
  client_ip?: string | null;
  display_no?: number | null;
  created_at: string;
}

export interface BannedIpRow {
  ip: string;
  reason: string;
  created_at: string;
}

export const ANONYMOUS_NICKNAME_SENTINEL = '__ANONYMOUS__';

export function isAnonymousNickname(value: unknown): boolean {
  if (typeof value !== 'string') return true;
  const trimmed = value.trim();
  return trimmed.length === 0 || trimmed === ANONYMOUS_NICKNAME_SENTINEL;
}

export interface SerializedWish {
  id: number;
  display_no: number;
  wish_number: number;
  nickname: string;
  is_anonymous: boolean;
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

export function normalizeEffectiveStatus(value: unknown, isHidden?: unknown): WishStatus {
  if (isHidden === 1 || isHidden === true || value === 'hidden') return 'hidden';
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

export const ALLOWED_SITE_ORIGINS = new Set([
  'https://yoppi0515.eu.cc',
  'https://yoppi0515.pages.dev',
]);

export function isAllowedOriginUrl(
  candidate: string | null | undefined,
  requestUrl: string,
): boolean {
  if (!candidate) return false;
  const trimmed = candidate.trim();
  if (!trimmed || trimmed.toLowerCase() === 'null') return false;
  try {
    const candidateOrigin = new URL(trimmed).origin;
    const requestOrigin = new URL(requestUrl).origin;
    return candidateOrigin === requestOrigin || ALLOWED_SITE_ORIGINS.has(candidateOrigin);
  } catch {
    return false;
  }
}

export function getAllowedCorsOrigin(request: Request): string | null {
  const origin = request.headers.get('Origin')?.trim();
  if (!origin || !isAllowedOriginUrl(origin, request.url)) {
    return null;
  }
  try {
    return new URL(origin).origin;
  } catch {
    return null;
  }
}

export function checkOrigin(request: Request): boolean {
  const origin = request.headers.get('Origin');
  if (!origin) return true;
  return isAllowedOriginUrl(origin, request.url);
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
  const forwardedProto = request.headers.get('X-Forwarded-Proto')?.split(',')[0]?.trim().toLowerCase();
  const isHttps = request.url.startsWith('https://') || forwardedProto === 'https';
  const secureFlag = isHttps ? '; Secure' : '';
  return `${ADMIN_COOKIE_NAME}=${encodeURIComponent(token)}; Path=/api/admin; HttpOnly; SameSite=Strict; Max-Age=${maxAgeSec}${secureFlag}`;
}

function isValidIpv4(value: string): boolean {
  const parts = value.split('.');
  if (parts.length !== 4) return false;
  for (const part of parts) {
    if (!/^\d{1,3}$/.test(part)) return false;
    const num = Number.parseInt(part, 10);
    if (num < 0 || num > 255) return false;
  }
  return true;
}

function isValidIpv6(value: string): boolean {
  if (!value.includes(':') || value.length > 45) return false;
  if (!/^[0-9a-fA-F:.]+$/.test(value)) return false;
  const doubleColonParts = value.split('::');
  if (doubleColonParts.length > 2) return false;
  if (value.includes('::')) {
    return value.length >= 2;
  }
  const segments = value.split(':');
  return segments.length >= 3 && segments.length <= 8;
}

/**
 * Extracts and strictly validates a single IPv4/IPv6 literal (stripping optional port or
 * comma-separated forwarding chain), preventing URL/path injection into upstream lookups.
 */
export function sanitizeClientIp(raw: string | null | undefined): string | null {
  if (typeof raw !== 'string') return null;
  const first = raw.split(',')[0]?.trim();
  if (!first) return null;

  let candidate = first;
  if (candidate.startsWith('[')) {
    const closeIdx = candidate.indexOf(']');
    if (closeIdx === -1) return null;
    candidate = candidate.slice(1, closeIdx);
  } else {
    const ipv4Port = candidate.match(/^(\d{1,3}(?:\.\d{1,3}){3}):\d+$/);
    if (ipv4Port) {
      candidate = ipv4Port[1];
    }
  }

  if (isValidIpv4(candidate)) return candidate;
  if (isValidIpv6(candidate)) return candidate.toLowerCase();
  return null;
}

export function isPublicClientIp(ip: string): boolean {
  if (!ip || ip === 'unknown') return false;
  if (isValidIpv4(ip)) {
    const [a, b] = ip.split('.').map((n) => Number.parseInt(n, 10));
    if (a === 0 || a === 10 || a === 127) return false;
    if (a === 169 && b === 254) return false;
    if (a === 172 && b >= 16 && b <= 31) return false;
    if (a === 192 && b === 168) return false;
    if (a === 100 && b >= 64 && b <= 127) return false;
    return true;
  }
  const lower = ip.toLowerCase();
  if (lower === '::' || lower === '::1') return false;
  if (lower.startsWith('fe80:')) return false;
  if (lower.startsWith('fc') || lower.startsWith('fd')) return false;
  return isValidIpv6(lower);
}

/**
 * Trusts `X-Origin-Client-IP` ONLY when `X-Proxy-Secret` matches `env.PROXY_SECRET`
 * using constant-time comparison; otherwise falls back to `CF-Connecting-IP` / `X-Forwarded-For`.
 */
export async function getClientIpInfo(
  request: Request,
  env?: Pick<Env, 'PROXY_SECRET'>,
): Promise<{ ip: string; fromTrustedProxy: boolean }> {
  const expectedSecret = env?.PROXY_SECRET?.trim() ?? '';
  const providedSecret = request.headers.get('X-Proxy-Secret')?.trim() ?? '';

  if (
    expectedSecret.length > 0 &&
    providedSecret.length > 0 &&
    (await timingSafePasswordEquals(providedSecret, expectedSecret))
  ) {
    const proxyIp = sanitizeClientIp(request.headers.get('X-Origin-Client-IP'));
    if (proxyIp) {
      return { ip: proxyIp, fromTrustedProxy: true };
    }
  }

  const cfIp = sanitizeClientIp(request.headers.get('CF-Connecting-IP'));
  if (cfIp) {
    return { ip: cfIp, fromTrustedProxy: false };
  }

  const xffIp = sanitizeClientIp(request.headers.get('X-Forwarded-For'));
  if (xffIp) {
    return { ip: xffIp, fromTrustedProxy: false };
  }

  return { ip: 'unknown', fromTrustedProxy: false };
}

export async function getClientIp(
  request: Request,
  env?: Pick<Env, 'PROXY_SECRET'>,
): Promise<string> {
  return (await getClientIpInfo(request, env)).ip;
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
  env?: Pick<Env, 'PROXY_SECRET'>,
): Promise<boolean> {
  try {
    const ip = await getClientIp(request, env);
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

export function getJstDayEndEpochSec(jstDate: string): number {
  const parsedMs = Date.parse(`${jstDate}T23:59:59+09:00`);
  if (Number.isFinite(parsedMs)) {
    return Math.floor(parsedMs / 1000);
  }
  return Math.floor(Date.now() / 1000) + 86400;
}

/**
 * Records a hashed IP-based daily UV bucket in `rate_limits` (no raw IP persisted).
 * Returns true on the first visit for that IP on the given JST day, false on repeat visits.
 */
export async function recordDailyVisitUv(
  db: D1Database,
  jstDate: string,
  clientIp: string,
): Promise<boolean> {
  if (!clientIp || clientIp === 'unknown') return true;
  try {
    const ipHash = await hashClientKey(`visit_uv:${jstDate}:${clientIp}`);
    const bucketKey = `visit_uv:${jstDate}:${ipHash}`;
    const expiresAtSec = getJstDayEndEpochSec(jstDate);
    const row = await db
      .prepare(
        `INSERT INTO rate_limits (bucket_key, count, window_start)
         VALUES (?, 1, ?)
         ON CONFLICT(bucket_key) DO UPDATE SET count = count + 1
         RETURNING count`,
      )
      .bind(bucketKey, expiresAtSec)
      .first<{ count: number }>();
    return (row?.count ?? 1) === 1;
  } catch {
    return true;
  }
}

export function serializeWishRow(row: WishRow, unlocked: boolean): SerializedWish {
  const isCapsule = row.is_capsule === 1;
  const sealed = isCapsule && !unlocked;
  const isAnonymous = isAnonymousNickname(row.nickname);
  const displayNo =
    typeof row.display_no === 'number' && Number.isFinite(row.display_no) && row.display_no > 0
      ? row.display_no
      : row.id;
  return {
    id: row.id,
    display_no: displayNo,
    wish_number: displayNo,
    nickname: isAnonymous ? '' : row.nickname,
    is_anonymous: isAnonymous,
    message: sealed ? '' : row.message,
    skin: isValidSkin(row.skin) ? row.skin : 'fluctus',
    is_capsule: isCapsule,
    sealed,
    likes: row.likes,
    created_at: row.created_at,
  };
}

const JST_OFFSET_MS = 9 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Formats a UTC millisecond timestamp as a Japan Standard Time (UTC+9) date string `YYYY-MM-DD`.
 */
export function getJstDateString(nowMs = Date.now()): string {
  const jst = new Date(nowMs + JST_OFFSET_MS);
  const year = jst.getUTCFullYear();
  const month = String(jst.getUTCMonth() + 1).padStart(2, '0');
  const day = String(jst.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Returns `days` consecutive JST date strings ending with today (oldest -> newest).
 */
export function getRecentJstDates(days: number, nowMs = Date.now()): string[] {
  const safeDays = Math.max(1, Math.floor(days));
  const out: string[] = [];
  for (let i = safeDays - 1; i >= 0; i -= 1) {
    out.push(getJstDateString(nowMs - i * DAY_MS));
  }
  return out;
}

const MIN_VALID_UA_LENGTH = 15;

const BOT_UA_PATTERN =
  /twitterbot|facebookexternalhit|facebot|slackbot|discordbot|telegrambot|whatsapp|line-poker|linedeveloper|linkedinbot|pinterestbot|embedly|quora link preview|vkshare|applebot|googlebot|bingbot|bingpreview|baiduspider|yandex|duckduckbot|sogou|360spider|yisouspider|bytespider|petalbot|gptbot|claudebot|oai-searchbot|anthropic-ai|ccbot|amazonbot|meta-externalagent|semrush|ahrefs|mj12bot|dotbot|censys|shodan|zgrab|masscan|nmap|nuclei|lighthouse|pagespeed|gtmetrix|pingdom|uptimerobot|statuscake|\bbot|bot\b|bot(?=\d)|crawler|spider|slurp|archiver|scraper|headless|phantomjs|playwright|puppeteer|selenium|webdriver|curl\/|wget\/|python-requests|python-urllib|aiohttp|httpx|go-http-client|java\/|okhttp|axios\/|node-fetch|undici|libwww|postman|insomnia|httpclient/i;

const PREFETCH_PURPOSE_PATTERN = /prefetch|preview/i;

/**
 * Filters automated crawlers, link-preview fetchers (e.g. Twitterbot), scanners, and CLI clients.
 * Intentionally avoids matching plain "twitter", "line", "pinterest", "java", or "monitor"
 * so real visitors using X, LINE, WeChat, or QQ in-app browsers are still counted accurately.
 */
export function isBotUserAgent(userAgent: string | null | undefined): boolean {
  if (!userAgent) return true;
  const trimmed = userAgent.trim();
  if (trimmed.length < MIN_VALID_UA_LENGTH) return true;
  return BOT_UA_PATTERN.test(trimmed);
}

/**
 * Detects browser/proxy prefetch or link-preview requests via Sec-Purpose / Purpose headers.
 */
export function isPrefetchOrPreviewRequest(request: Request): boolean {
  const secPurpose = request.headers.get('Sec-Purpose') ?? '';
  const purpose = request.headers.get('Purpose') ?? '';
  return PREFETCH_PURPOSE_PATTERN.test(secPurpose) || PREFETCH_PURPOSE_PATTERN.test(purpose);
}

/**
 * Strictly requires an allowed Origin (or Referer fallback only when Origin is absent)
 * on POST visit reports to block cross-site or blind script requests while supporting
 * the custom reverse-proxy domain (`https://yoppi0515.eu.cc`).
 */
function isSameOriginPostRequest(request: Request): boolean {
  const originHeader = request.headers.get('Origin')?.trim();
  if (originHeader) {
    return isAllowedOriginUrl(originHeader, request.url);
  }

  const refererHeader = request.headers.get('Referer')?.trim();
  if (!refererHeader) return false;
  return isAllowedOriginUrl(refererHeader, request.url);
}

/**
 * Unified visit filter combining UA checks, prefetch/preview headers, and strict same-origin
 * validation for POST beacons. Never filters by datacenter IP, ASN, or country so proxy users
 * remain counted accurately.
 */
export function isAutomatedVisit(request: Request): boolean {
  if (isBotUserAgent(request.headers.get('User-Agent'))) return true;
  if (isPrefetchOrPreviewRequest(request)) return true;
  if (request.method.toUpperCase() === 'POST' && !isSameOriginPostRequest(request)) return true;
  return false;
}

/**
 * Reads two-letter ISO country code from Cloudflare request metadata or header.
 * Returns `'UNKNOWN'` when missing, `'XX'`, or malformed.
 */
export function extractVisitCountry(request: Request): string {
  const cfCountry = (request as Request & { cf?: { country?: unknown } }).cf?.country;
  const raw =
    typeof cfCountry === 'string' && cfCountry.trim()
      ? cfCountry
      : request.headers.get('cf-ipcountry') ?? '';
  const code = raw.trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(code) || code === 'XX') {
    return 'UNKNOWN';
  }
  return code;
}

const COUNTRY_CACHE_TTL_SEC = 86400; // 24 hours
const COUNTRY_LOOKUP_TIMEOUT_MS = 2000;

export interface CountryLookupOptions {
  fetchFn?: typeof fetch;
  cache?: Cache;
  waitUntil?: (promise: Promise<unknown>) => void;
  timeoutMs?: number;
}

/**
 * Resolves a two-letter country code for a real public client IP using
 * `https://api.country.is/${realIp}` with a 2-second timeout and 24-hour Cache API caching.
 * Degrades cleanly to `'UNKNOWN'` on any error, timeout, or non-public IP without caching failures.
 */
export async function lookupCountryByIp(
  realIp: string,
  requestUrl: string,
  options?: CountryLookupOptions,
): Promise<string> {
  const cleanIp = sanitizeClientIp(realIp);
  if (!cleanIp || !isPublicClientIp(cleanIp)) {
    return 'UNKNOWN';
  }

  const cfCache =
    options?.cache ??
    (typeof caches !== 'undefined' ? (caches as unknown as { default?: Cache }).default : undefined);

  let cacheKey: Request | null = null;
  if (cfCache) {
    try {
      const ipHash = await hashClientKey(`ip_country_v1:${cleanIp}`);
      cacheKey = new Request(new URL(`/__cache/ip-country/${ipHash}`, requestUrl).toString(), {
        method: 'GET',
      });
      const cached = await cfCache.match(cacheKey);
      if (cached) {
        const cachedBody = (await cached.json()) as { country?: unknown };
        const cachedCode =
          typeof cachedBody?.country === 'string' ? cachedBody.country.trim().toUpperCase() : '';
        if (/^[A-Z]{2}$/.test(cachedCode) && cachedCode !== 'XX') {
          return cachedCode;
        }
      }
    } catch {
      // Ignore cache read failures and fall through to live lookup
    }
  }

  const controller = new AbortController();
  const timeoutMs = options?.timeoutMs ?? COUNTRY_LOOKUP_TIMEOUT_MS;
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const doFetch = options?.fetchFn ?? fetch;

  try {
    const res = await doFetch(`https://api.country.is/${encodeURIComponent(cleanIp)}`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
    if (!res.ok) return 'UNKNOWN';
    const data = (await res.json()) as { country?: unknown };
    const code = typeof data?.country === 'string' ? data.country.trim().toUpperCase() : '';
    if (!/^[A-Z]{2}$/.test(code) || code === 'XX') {
      return 'UNKNOWN';
    }

    if (cfCache && cacheKey) {
      const cacheResponse = new Response(JSON.stringify({ country: code }), {
        status: 200,
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Cache-Control': `public, max-age=${COUNTRY_CACHE_TTL_SEC}`,
        },
      });
      const putPromise = cfCache.put(cacheKey, cacheResponse).catch(() => {
        // Ignore cache write errors
      });
      if (typeof options?.waitUntil === 'function') {
        options.waitUntil(putPromise);
      } else {
        await putPromise;
      }
    }

    return code;
  } catch {
    return 'UNKNOWN';
  } finally {
    clearTimeout(timer);
  }
}

export async function resolveVisitCountry(
  request: Request,
  env?: Pick<Env, 'PROXY_SECRET'>,
  options?: CountryLookupOptions & {
    clientIpInfo?: { ip: string; fromTrustedProxy: boolean };
  },
): Promise<string> {
  const ipInfo = options?.clientIpInfo ?? (await getClientIpInfo(request, env));
  if (ipInfo.fromTrustedProxy) {
    return lookupCountryByIp(ipInfo.ip, request.url, options);
  }
  return extractVisitCountry(request);
}

const INTERNAL_HOSTNAMES = new Set([
  'yoppi0515.eu.cc',
  'yoppi0515.pages.dev',
  'localhost',
  '127.0.0.1',
]);

/**
 * Normalizes a document referrer string into `'x'`, `'direct'`, or a sanitized hostname.
 */
export function normalizeVisitSource(rawReferrer: unknown, requestHostname: string): string {
  if (typeof rawReferrer !== 'string') return 'direct';
  const trimmed = rawReferrer.trim();
  if (!trimmed) return 'direct';

  if (trimmed.toLowerCase().startsWith('android-app://com.twitter.android')) {
    return 'x';
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return 'direct';
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return 'direct';
  }

  const host = parsed.hostname.toLowerCase().replace(/^www\./, '');
  if (!host) return 'direct';

  if (
    host === 't.co' ||
    host === 'x.com' ||
    host.endsWith('.x.com') ||
    host === 'twitter.com' ||
    host.endsWith('.twitter.com')
  ) {
    return 'x';
  }

  const normalizedReqHost = requestHostname.toLowerCase().replace(/^www\./, '');
  if (host === normalizedReqHost || INTERNAL_HOSTNAMES.has(host)) {
    return 'direct';
  }

  if (!/^[a-z0-9.-]+$/.test(host)) {
    return 'direct';
  }

  return host.slice(0, 80);
}

function extractSqliteErrorText(err: unknown): string {
  const parts: string[] = [];
  if (err instanceof Error) {
    parts.push(err.message);
    const cause = (err as Error & { cause?: unknown }).cause;
    if (cause instanceof Error) parts.push(cause.message);
    else if (typeof cause === 'string') parts.push(cause);
  } else {
    parts.push(String(err ?? ''));
  }
  return parts.join(' ').toLowerCase();
}

export function isMissingColumnError(err: unknown, columnName: string): boolean {
  const combined = extractSqliteErrorText(err);
  const target = columnName.toLowerCase();
  return (
    combined.includes(target) &&
    (combined.includes('no such column') || combined.includes('has no column named'))
  );
}

export function isMissingTableError(err: unknown, tableName: string): boolean {
  const combined = extractSqliteErrorText(err);
  return combined.includes('no such table') && combined.includes(tableName.toLowerCase());
}

/**
 * Detects SQLite / D1 errors caused by `wishes.is_hidden` not yet being added
 * to an existing live database.
 */
export function isMissingHiddenColumnError(err: unknown): boolean {
  return isMissingColumnError(err, 'is_hidden');
}

export const BANNED_IPS_TABLE_DDL = `
CREATE TABLE IF NOT EXISTS banned_ips (
  ip TEXT PRIMARY KEY,
  reason TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
)`;

export const BANNED_IPS_INDEX_DDL =
  'CREATE INDEX IF NOT EXISTS idx_banned_ips_created_at ON banned_ips (created_at DESC)';

export async function ensureBannedIpsTable(db: D1Database): Promise<void> {
  await db.prepare(BANNED_IPS_TABLE_DDL).run();
  await db.prepare(BANNED_IPS_INDEX_DDL).run();
}

export async function isIpBanned(db: D1Database, ip: string): Promise<boolean> {
  const cleanIp = sanitizeClientIp(ip);
  if (!cleanIp) return false;
  try {
    const row = await db
      .prepare('SELECT 1 AS hit FROM banned_ips WHERE ip = ? LIMIT 1')
      .bind(cleanIp)
      .first<{ hit: number }>();
    return Boolean(row);
  } catch (err) {
    if (isMissingTableError(err, 'banned_ips')) {
      try {
        await ensureBannedIpsTable(db);
      } catch {
        // Fail open cleanly if DDL fails in a read-only/transient state
      }
      return false;
    }
    return false;
  }
}

export async function listBannedIps(db: D1Database): Promise<BannedIpRow[]> {
  try {
    const res = await db
      .prepare(
        "SELECT ip, COALESCE(reason, '') AS reason, created_at FROM banned_ips ORDER BY created_at DESC, ip ASC",
      )
      .all<BannedIpRow>();
    return res.results ?? [];
  } catch (err) {
    if (isMissingTableError(err, 'banned_ips')) {
      await ensureBannedIpsTable(db);
      return [];
    }
    throw err;
  }
}

export async function upsertBannedIp(
  db: D1Database,
  ip: string,
  reason: string,
): Promise<BannedIpRow> {
  const cleanIp = sanitizeClientIp(ip);
  if (!cleanIp) {
    throw new Error('INVALID_IP');
  }
  const cleanReason = reason.trim();
  const createdAt = new Date().toISOString();
  const sql = `INSERT INTO banned_ips (ip, reason, created_at)
     VALUES (?, ?, ?)
     ON CONFLICT(ip) DO UPDATE SET
       reason = CASE WHEN excluded.reason != '' THEN excluded.reason ELSE banned_ips.reason END,
       created_at = excluded.created_at
     RETURNING ip, COALESCE(reason, '') AS reason, created_at`;

  const runUpsert = async () => {
    const row = await db
      .prepare(sql)
      .bind(cleanIp, cleanReason, createdAt)
      .first<BannedIpRow>();
    return row ?? { ip: cleanIp, reason: cleanReason, created_at: createdAt };
  };

  try {
    return await runUpsert();
  } catch (err) {
    if (isMissingTableError(err, 'banned_ips')) {
      await ensureBannedIpsTable(db);
      return runUpsert();
    }
    throw err;
  }
}

export async function deleteBannedIp(db: D1Database, ip: string): Promise<boolean> {
  const cleanIp = sanitizeClientIp(ip);
  if (!cleanIp) return false;
  try {
    const deleted = await db
      .prepare('DELETE FROM banned_ips WHERE ip = ? RETURNING ip')
      .bind(cleanIp)
      .first<{ ip: string }>();
    return Boolean(deleted);
  } catch (err) {
    if (isMissingTableError(err, 'banned_ips')) {
      await ensureBannedIpsTable(db);
      return false;
    }
    throw err;
  }
}

/**
 * Guarantees administrators can never lock themselves out even if their own IP
 * is added to `banned_ips`.
 */
export function isAdminExemptPath(pathname: string): boolean {
  const normalized = pathname.replace(/\/{2,}/g, '/').toLowerCase();
  return (
    normalized === '/admin' ||
    normalized === '/admin/' ||
    normalized === '/admin.html' ||
    normalized.startsWith('/admin/') ||
    normalized === '/api/admin' ||
    normalized.startsWith('/api/admin/')
  );
}

const IP_BANNED_HTML = `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="robots" content="noindex, nofollow" />
  <title>403 - 您的访问已被限制</title>
  <style>
    body {
      margin: 0;
      min-height: 100svh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 24px;
      background: #F4FAFC;
      color: #0F2638;
      font-family: "Hiragino Kaku Gothic ProN", "PingFang SC", "Microsoft YaHei", system-ui, sans-serif;
    }
    main {
      max-width: 420px;
      width: 100%;
      padding: 32px 28px;
      border-radius: 10px;
      background: #FFFFFF;
      border: 1px solid rgba(20, 127, 168, 0.2);
      text-align: center;
      box-shadow: 0 12px 30px -20px rgba(15, 38, 56, 0.25);
    }
    .code {
      font-size: 13px;
      letter-spacing: 0.18em;
      color: #147FA8;
      margin: 0 0 10px;
    }
    h1 {
      font-size: 20px;
      font-weight: 500;
      margin: 0 0 10px;
    }
    p {
      font-size: 13.5px;
      line-height: 1.7;
      color: #48697B;
      margin: 0;
    }
  </style>
</head>
<body>
  <main>
    <p class="code">HTTP 403</p>
    <h1>403 - 您的访问已被限制</h1>
    <p>Access Restricted. 如系误封，请联系站点管理员处理。</p>
  </main>
</body>
</html>`;

export function buildIpBannedHtmlResponse(): Response {
  return new Response(IP_BANNED_HTML, {
    status: 403,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Robots-Tag': 'noindex, nofollow',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}

export function buildIpBannedApiResponse(request: Request): Response {
  const extraHeaders: Record<string, string> = {};
  const allowedOrigin = getAllowedCorsOrigin(request);
  if (allowedOrigin) {
    extraHeaders['Access-Control-Allow-Origin'] = allowedOrigin;
    extraHeaders['Access-Control-Allow-Credentials'] = 'true';
    extraHeaders.Vary = 'Origin';
  }
  return jsonResponse(
    {
      ok: false,
      code: 'IP_BANNED',
      error: '您的访问已被限制。',
    },
    403,
    extraHeaders,
  );
}

export async function handleIpBanMiddleware(
  request: Request,
  env: Env,
  next: () => Promise<Response>,
): Promise<Response> {
  let pathname: string;
  try {
    pathname = new URL(request.url).pathname;
  } catch {
    return next();
  }

  if (isAdminExemptPath(pathname)) {
    return next();
  }

  if (!env.DB) {
    return next();
  }

  const clientIp = await getClientIp(request, env);
  if (!clientIp || clientIp === 'unknown') {
    return next();
  }

  if (await isIpBanned(env.DB, clientIp)) {
    const normalizedPath = pathname.replace(/\/{2,}/g, '/').toLowerCase();
    if (normalizedPath === '/api' || normalizedPath.startsWith('/api/')) {
      return buildIpBannedApiResponse(request);
    }
    return buildIpBannedHtmlResponse();
  }

  return next();
}

export async function insertWishWithOptionalIp(
  db: D1Database,
  params: {
    nickname: string;
    message: string;
    skin: WishSkin;
    isCapsule: boolean;
    status: WishStatus;
    clientIp: string | null;
  },
): Promise<WishRow | null> {
  try {
    return await db
      .prepare(
        `INSERT INTO wishes (nickname, message, skin, is_capsule, likes, status, client_ip)
         VALUES (?, ?, ?, ?, 0, ?, ?)
         RETURNING id, nickname, message, skin, is_capsule, likes, status, client_ip, created_at`,
      )
      .bind(
        params.nickname,
        params.message,
        params.skin,
        params.isCapsule ? 1 : 0,
        params.status,
        params.clientIp,
      )
      .first<WishRow>();
  } catch (err) {
    if (!isMissingColumnError(err, 'client_ip')) {
      throw err;
    }
    return db
      .prepare(
        `INSERT INTO wishes (nickname, message, skin, is_capsule, likes, status)
         VALUES (?, ?, ?, ?, 0, ?)
         RETURNING id, nickname, message, skin, is_capsule, likes, status, created_at`,
      )
      .bind(
        params.nickname,
        params.message,
        params.skin,
        params.isCapsule ? 1 : 0,
        params.status,
      )
      .first<WishRow>();
  }
}

/**
 * Parses PATCH body for `/api/admin/wishes/:id`. Supports explicit `action`
 * (`hide` / `restore` / `approve`) as well as `status` (`approved` / `pending` / `blocked` / `hidden`),
 * preserving legacy empty-body default (`approved`).
 */
export function parseAdminWishPatchTarget(parsed: {
  status?: unknown;
  action?: unknown;
}): WishStatus | null {
  if (parsed.action !== undefined) {
    if (parsed.action === 'hide') return 'hidden';
    if (parsed.action === 'restore' || parsed.action === 'approve') return 'approved';
    return null;
  }
  if (parsed.status !== undefined) {
    return isValidStatus(parsed.status) ? parsed.status : null;
  }
  return 'approved';
}

export async function queryPublicWishes(
  db: D1Database,
  opts: { skinFilter: WishSkin | null; limit: number; offset: number },
): Promise<{ rows: WishRow[]; total: number }> {
  const { skinFilter, limit, offset } = opts;
  const runWithFilter = async (whereSql: string) => {
    if (skinFilter) {
      const [rowsResult, totalRow] = await Promise.all([
        db
          .prepare(
            `WITH ranked AS (
               SELECT
                 id, nickname, message, skin, is_capsule, likes, status, created_at,
                 ROW_NUMBER() OVER (ORDER BY created_at ASC, id ASC) AS display_no
               FROM wishes
               WHERE ${whereSql}
             )
             SELECT id, nickname, message, skin, is_capsule, likes, status, created_at, display_no
             FROM ranked
             WHERE skin = ?
             ORDER BY display_no DESC
             LIMIT ? OFFSET ?`,
          )
          .bind(skinFilter, limit, offset)
          .all<WishRow>(),
        db
          .prepare(`SELECT COUNT(*) AS total FROM wishes WHERE skin = ? AND ${whereSql}`)
          .bind(skinFilter)
          .first<{ total: number }>(),
      ]);
      return { rows: rowsResult.results ?? [], total: totalRow?.total ?? 0 };
    }
    const [rowsResult, totalRow] = await Promise.all([
      db
        .prepare(
          `WITH ranked AS (
             SELECT
               id, nickname, message, skin, is_capsule, likes, status, created_at,
               ROW_NUMBER() OVER (ORDER BY created_at ASC, id ASC) AS display_no
             FROM wishes
             WHERE ${whereSql}
           )
           SELECT id, nickname, message, skin, is_capsule, likes, status, created_at, display_no
           FROM ranked
           ORDER BY display_no DESC
           LIMIT ? OFFSET ?`,
        )
        .bind(limit, offset)
        .all<WishRow>(),
      db
        .prepare(`SELECT COUNT(*) AS total FROM wishes WHERE ${whereSql}`)
        .first<{ total: number }>(),
    ]);
    return { rows: rowsResult.results ?? [], total: totalRow?.total ?? 0 };
  };

  try {
    return await runWithFilter(PUBLIC_VISIBLE_SQL);
  } catch (err) {
    if (isMissingHiddenColumnError(err)) {
      return runWithFilter(PUBLIC_APPROVED_SQL);
    }
    throw err;
  }
}

export async function resolvePublicWishDisplayNo(
  db: D1Database,
  wishId: number,
): Promise<number> {
  const runQuery = async (whereSql: string) =>
    db
      .prepare(
        `WITH ranked AS (
           SELECT id, ROW_NUMBER() OVER (ORDER BY created_at ASC, id ASC) AS display_no
           FROM wishes
           WHERE ${whereSql}
         )
         SELECT display_no FROM ranked WHERE id = ? LIMIT 1`,
      )
      .bind(wishId)
      .first<{ display_no: number }>();

  try {
    const row = await runQuery(PUBLIC_VISIBLE_SQL);
    if (row && Number.isFinite(row.display_no) && row.display_no > 0) {
      return row.display_no;
    }
  } catch (err) {
    if (isMissingHiddenColumnError(err)) {
      const row = await runQuery(PUBLIC_APPROVED_SQL);
      if (row && Number.isFinite(row.display_no) && row.display_no > 0) {
        return row.display_no;
      }
    }
  }

  try {
    const total = await countPublicWishes(db);
    return Math.max(1, total);
  } catch {
    return 1;
  }
}

export async function countPublicWishes(db: D1Database): Promise<number> {
  try {
    const row = await db
      .prepare(`SELECT COUNT(*) AS wishes_count FROM wishes WHERE ${PUBLIC_VISIBLE_SQL}`)
      .first<{ wishes_count: number }>();
    return row?.wishes_count ?? 0;
  } catch (err) {
    if (isMissingHiddenColumnError(err)) {
      const row = await db
        .prepare(`SELECT COUNT(*) AS wishes_count FROM wishes WHERE ${PUBLIC_APPROVED_SQL}`)
        .first<{ wishes_count: number }>();
      return row?.wishes_count ?? 0;
    }
    throw err;
  }
}

export async function incrementPublicWishLikes(
  db: D1Database,
  wishId: number,
): Promise<{ id: number; likes: number } | null> {
  try {
    return await db
      .prepare(
        `UPDATE wishes SET likes = likes + 1 WHERE id = ? AND ${PUBLIC_VISIBLE_SQL} RETURNING id, likes`,
      )
      .bind(wishId)
      .first<{ id: number; likes: number }>();
  } catch (err) {
    if (isMissingHiddenColumnError(err)) {
      return db
        .prepare(
          `UPDATE wishes SET likes = likes + 1 WHERE id = ? AND ${PUBLIC_APPROVED_SQL} RETURNING id, likes`,
        )
        .bind(wishId)
        .first<{ id: number; likes: number }>();
    }
    throw err;
  }
}

interface AdminCountRow {
  effective_status: string;
  cnt: number;
}

export async function queryAdminWishes(
  db: D1Database,
  opts: { filterStatus: WishStatus; limit: number; offset: number },
): Promise<{
  rows: WishRow[];
  counts: Record<WishStatus, number>;
  hiddenSupported: boolean;
  clientIpSupported: boolean;
}> {
  const { filterStatus, limit, offset } = opts;

  const emptyCounts = (): Record<WishStatus, number> => ({
    pending: 0,
    approved: 0,
    hidden: 0,
    blocked: 0,
  });

  const tallyCounts = (rows: AdminCountRow[] | undefined): Record<WishStatus, number> => {
    const counts = emptyCounts();
    for (const row of rows ?? []) {
      const key = normalizeEffectiveStatus(row.effective_status);
      counts[key] += Number(row.cnt) || 0;
    }
    return counts;
  };

  const selectWithOptions = async (withHidden: boolean, withClientIp: boolean) => {
    const hiddenExpr = withHidden ? 'is_hidden' : '0 AS is_hidden';
    const ipExpr = withClientIp ? 'client_ip' : 'NULL AS client_ip';
    const statusExpr = withHidden ? 'status' : "COALESCE(NULLIF(status, ''), 'approved') AS status";

    const countsResult = await db
      .prepare(
        `SELECT ${
          withHidden ? EFFECTIVE_STATUS_SQL : "COALESCE(NULLIF(status, ''), 'approved')"
        } AS effective_status,
                COUNT(*) AS cnt
         FROM wishes
         GROUP BY effective_status`,
      )
      .all<AdminCountRow>();

    const counts = tallyCounts(countsResult.results);

    if (!withHidden && filterStatus === 'hidden') {
      return {
        rows: [] as WishRow[],
        counts,
        hiddenSupported: false,
        clientIpSupported: withClientIp,
      };
    }

    const whereClause = withHidden
      ? filterStatus === 'hidden'
        ? 'COALESCE(is_hidden, 0) = 1'
        : filterStatus === 'approved'
          ? PUBLIC_VISIBLE_SQL
          : filterStatus === 'pending'
            ? "COALESCE(is_hidden, 0) = 0 AND status = 'pending'"
            : "COALESCE(is_hidden, 0) = 0 AND status = 'blocked'"
      : filterStatus === 'approved'
        ? PUBLIC_APPROVED_SQL
        : filterStatus === 'pending'
          ? "status = 'pending'"
          : "status = 'blocked'";

    const rowsSql =
      filterStatus === 'approved'
        ? `WITH ranked AS (
             SELECT
               id, nickname, message, skin, is_capsule, likes, ${statusExpr}, ${hiddenExpr}, ${ipExpr}, created_at,
               ROW_NUMBER() OVER (ORDER BY created_at ASC, id ASC) AS display_no
             FROM wishes
             WHERE ${whereClause}
           )
           SELECT id, nickname, message, skin, is_capsule, likes, status, is_hidden, client_ip, display_no, created_at
           FROM ranked
           ORDER BY display_no DESC
           LIMIT ? OFFSET ?`
        : `SELECT id, nickname, message, skin, is_capsule, likes, ${statusExpr}, ${hiddenExpr}, ${ipExpr}, NULL AS display_no, created_at
           FROM wishes
           WHERE ${whereClause}
           ORDER BY id DESC
           LIMIT ? OFFSET ?`;

    const rowsResult = await db.prepare(rowsSql).bind(limit, offset).all<WishRow>();

    return {
      rows: rowsResult.results ?? [],
      counts,
      hiddenSupported: withHidden,
      clientIpSupported: withClientIp,
    };
  };

  let withHidden = true;
  let withClientIp = true;

  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      return await selectWithOptions(withHidden, withClientIp);
    } catch (err) {
      if (withHidden && isMissingHiddenColumnError(err)) {
        withHidden = false;
        continue;
      }
      if (withClientIp && isMissingColumnError(err, 'client_ip')) {
        withClientIp = false;
        continue;
      }
      throw err;
    }
  }

  return selectWithOptions(false, false);
}

export async function updateAdminWishStatus(
  db: D1Database,
  wishId: number,
  nextStatus: WishStatus,
): Promise<
  | { ok: true; id: number; status: WishStatus }
  | { ok: false; code: 'NOT_FOUND' | 'MIGRATION_REQUIRED' }
> {
  if (nextStatus === 'hidden') {
    try {
      const updated = await db
        .prepare('UPDATE wishes SET is_hidden = 1 WHERE id = ? RETURNING id')
        .bind(wishId)
        .first<{ id: number }>();
      if (!updated) {
        return { ok: false, code: 'NOT_FOUND' };
      }
      return { ok: true, id: updated.id, status: 'hidden' };
    } catch (err) {
      if (isMissingHiddenColumnError(err)) {
        return { ok: false, code: 'MIGRATION_REQUIRED' };
      }
      throw err;
    }
  }

  try {
    const updated = await db
      .prepare('UPDATE wishes SET status = ?, is_hidden = 0 WHERE id = ? RETURNING id, status')
      .bind(nextStatus, wishId)
      .first<{ id: number; status: WishStatus }>();
    if (!updated) {
      return { ok: false, code: 'NOT_FOUND' };
    }
    return { ok: true, id: updated.id, status: normalizeEffectiveStatus(updated.status) };
  } catch (err) {
    if (!isMissingHiddenColumnError(err)) {
      throw err;
    }
    const updated = await db
      .prepare('UPDATE wishes SET status = ? WHERE id = ? RETURNING id, status')
      .bind(nextStatus, wishId)
      .first<{ id: number; status: WishStatus }>();
    if (!updated) {
      return { ok: false, code: 'NOT_FOUND' };
    }
    return { ok: true, id: updated.id, status: normalizeEffectiveStatus(updated.status) };
  }
}


