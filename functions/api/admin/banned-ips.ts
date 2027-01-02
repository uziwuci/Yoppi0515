import {
  type Env,
  checkOrigin,
  deleteBannedIp,
  isAdminAuthenticated,
  jsonResponse,
  listBannedIps,
  sanitizeClientIp,
  sanitizeText,
  unicodeLength,
  updateAdminWishStatus,
  upsertBannedIp,
} from '../../../functions-lib/shared';

interface BanIpBody {
  ip?: unknown;
  reason?: unknown;
  wish_id?: unknown;
  wish_action?: unknown;
}

type WishAction = 'none' | 'hide' | 'delete';

function parseWishAction(raw: unknown): WishAction | null {
  if (raw === undefined || raw === null || raw === '') return 'none';
  if (raw === 'none' || raw === 'hide' || raw === 'delete') return raw;
  return null;
}

function parsePositiveWishId(raw: unknown): number | null {
  if (raw === undefined || raw === null || raw === '') return null;
  if (typeof raw === 'number' && Number.isSafeInteger(raw) && raw > 0) return raw;
  if (typeof raw === 'string' && /^\d+$/.test(raw)) {
    const id = Number.parseInt(raw, 10);
    if (Number.isSafeInteger(id) && id > 0) return id;
  }
  return null;
}

export const onRequestGet: PagesFunction<Env> = async (context) => {
  const { request, env } = context;
  if (!env.DB) {
    return jsonResponse({ ok: false, error: 'Database binding DB is missing.' }, 500);
  }
  if (!env.ADMIN_PASSWORD || env.ADMIN_PASSWORD.trim() === '') {
    return jsonResponse({ ok: false, error: 'ADMIN_PASSWORD is not configured.' }, 503);
  }
  const authed = await isAdminAuthenticated(request, env);
  if (!authed) {
    return jsonResponse({ ok: false, error: 'Unauthorized.' }, 401);
  }

  try {
    const bannedIps = await listBannedIps(env.DB);
    return jsonResponse({
      ok: true,
      banned_ips: bannedIps,
      total: bannedIps.length,
    });
  } catch {
    return jsonResponse({ ok: false, error: 'Failed to load banned IP list.' }, 500);
  }
};

export const onRequestPost: PagesFunction<Env> = async (context) => {
  const { request, env } = context;
  if (!env.DB) {
    return jsonResponse({ ok: false, error: 'Database binding DB is missing.' }, 500);
  }
  if (!checkOrigin(request)) {
    return jsonResponse({ ok: false, error: 'Cross-origin request rejected.' }, 403);
  }
  if (!env.ADMIN_PASSWORD || env.ADMIN_PASSWORD.trim() === '') {
    return jsonResponse({ ok: false, error: 'ADMIN_PASSWORD is not configured.' }, 503);
  }
  const authed = await isAdminAuthenticated(request, env);
  if (!authed) {
    return jsonResponse({ ok: false, error: 'Unauthorized.' }, 401);
  }

  let body: BanIpBody;
  try {
    body = (await request.json()) as BanIpBody;
  } catch {
    return jsonResponse({ ok: false, error: 'Invalid JSON request body.' }, 400);
  }

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return jsonResponse({ ok: false, error: 'Invalid request payload.' }, 400);
  }

  const cleanIp = typeof body.ip === 'string' ? sanitizeClientIp(body.ip) : null;
  if (!cleanIp) {
    return jsonResponse({ ok: false, error: '请输入有效的 IPv4 或 IPv6 地址。' }, 400);
  }

  if (body.reason !== undefined && body.reason !== null && typeof body.reason !== 'string') {
    return jsonResponse({ ok: false, error: '封禁备注格式无效。' }, 400);
  }
  const cleanReason =
    typeof body.reason === 'string' ? sanitizeText(body.reason, 2).replace(/\n/g, ' ') : '';
  if (unicodeLength(cleanReason) > 200) {
    return jsonResponse({ ok: false, error: '封禁备注请勿超过 200 字。' }, 400);
  }

  const wishAction = parseWishAction(body.wish_action);
  if (wishAction === null) {
    return jsonResponse({ ok: false, error: 'Invalid wish_action value.' }, 400);
  }

  const hasWishId = body.wish_id !== undefined && body.wish_id !== null && body.wish_id !== '';
  const wishId = parsePositiveWishId(body.wish_id);
  if (hasWishId && wishId === null) {
    return jsonResponse({ ok: false, error: 'Invalid wish_id value.' }, 400);
  }

  try {
    const banned = await upsertBannedIp(env.DB, cleanIp, cleanReason);

    let wishResult:
      | { action: 'none' }
      | { action: 'hide'; id: number; ok: boolean; code?: string }
      | { action: 'delete'; id: number; ok: boolean } = { action: 'none' };

    if (wishId !== null && wishAction === 'hide') {
      const hideRes = await updateAdminWishStatus(env.DB, wishId, 'hidden');
      wishResult = hideRes.ok
        ? { action: 'hide', id: wishId, ok: true }
        : { action: 'hide', id: wishId, ok: false, code: hideRes.code };
    } else if (wishId !== null && wishAction === 'delete') {
      const deleted = await env.DB.prepare('DELETE FROM wishes WHERE id = ? RETURNING id')
        .bind(wishId)
        .first<{ id: number }>();
      wishResult = { action: 'delete', id: wishId, ok: Boolean(deleted) };
    }

    return jsonResponse(
      {
        ok: true,
        banned,
        wish_result: wishResult,
      },
      201,
    );
  } catch {
    return jsonResponse({ ok: false, error: 'Failed to ban IP.' }, 500);
  }
};

export const onRequestDelete: PagesFunction<Env> = async (context) => {
  const { request, env } = context;
  if (!env.DB) {
    return jsonResponse({ ok: false, error: 'Database binding DB is missing.' }, 500);
  }
  if (!checkOrigin(request)) {
    return jsonResponse({ ok: false, error: 'Cross-origin request rejected.' }, 403);
  }
  if (!env.ADMIN_PASSWORD || env.ADMIN_PASSWORD.trim() === '') {
    return jsonResponse({ ok: false, error: 'ADMIN_PASSWORD is not configured.' }, 503);
  }
  const authed = await isAdminAuthenticated(request, env);
  if (!authed) {
    return jsonResponse({ ok: false, error: 'Unauthorized.' }, 401);
  }

  let rawIp: string | null = null;
  try {
    const url = new URL(request.url);
    rawIp = url.searchParams.get('ip');
  } catch {
    rawIp = null;
  }

  if (!rawIp) {
    try {
      const text = await request.text();
      if (text.trim().length > 0) {
        const parsed = JSON.parse(text) as { ip?: unknown };
        if (typeof parsed?.ip === 'string') {
          rawIp = parsed.ip;
        }
      }
    } catch {
      return jsonResponse({ ok: false, error: 'Invalid JSON request body.' }, 400);
    }
  }

  const cleanIp = sanitizeClientIp(rawIp);
  if (!cleanIp) {
    return jsonResponse({ ok: false, error: '请输入有效的 IPv4 或 IPv6 地址。' }, 400);
  }

  try {
    const removed = await deleteBannedIp(env.DB, cleanIp);
    if (!removed) {
      return jsonResponse({ ok: false, error: '该 IP 不在黑名单中。' }, 404);
    }
    return jsonResponse({
      ok: true,
      ip: cleanIp,
      unbanned: true,
    });
  } catch {
    return jsonResponse({ ok: false, error: 'Failed to unban IP.' }, 500);
  }
};
