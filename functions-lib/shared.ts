export interface Env {
  DB: D1Database;
}

export const BIRTHDAY_ISO = '2027-05-15T00:00:00+09:00';
export const BIRTHDAY_UTC_MS = Date.parse(BIRTHDAY_ISO);

export const VALID_SKINS = ['fluctus', 'valigia', 'page', 'live'] as const;
export type WishSkin = (typeof VALID_SKINS)[number];

export interface WishRow {
  id: number;
  nickname: string;
  message: string;
  skin: WishSkin;
  is_capsule: number;
  likes: number;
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
