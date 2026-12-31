import {
  type Env,
  type WishStatus,
  checkOrigin,
  isAdminAuthenticated,
  jsonResponse,
  parseAdminWishPatchTarget,
  updateAdminWishStatus,
} from '../../../../functions-lib/shared';

function parseWishId(raw: unknown): number | null {
  const str = typeof raw === 'string' ? raw : '';
  if (!/^\d+$/.test(str)) return null;
  const id = Number.parseInt(str, 10);
  if (!Number.isSafeInteger(id) || id <= 0) return null;
  return id;
}

export const onRequestPatch: PagesFunction<Env> = async (context) => {
  const { request, env, params } = context;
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

  const wishId = parseWishId(params.id);
  if (wishId === null) {
    return jsonResponse({ ok: false, error: 'Invalid wish ID.' }, 400);
  }

  let nextStatus: WishStatus = 'approved';
  try {
    const text = await request.text();
    if (text.trim().length > 0) {
      const parsed = JSON.parse(text) as { status?: unknown; action?: unknown };
      const target = parseAdminWishPatchTarget(parsed);
      if (target === null) {
        return jsonResponse({ ok: false, error: 'Invalid status or action value.' }, 400);
      }
      nextStatus = target;
    }
  } catch {
    return jsonResponse({ ok: false, error: 'Invalid JSON request body.' }, 400);
  }

  try {
    const result = await updateAdminWishStatus(env.DB, wishId, nextStatus);
    if (!result.ok) {
      if (result.code === 'MIGRATION_REQUIRED') {
        return jsonResponse(
          {
            ok: false,
            code: 'MIGRATION_REQUIRED',
            error: '请先在 Cloudflare D1 控制台为 wishes 表执行 is_hidden 字段迁移 SQL 后再使用隐藏功能。',
          },
          503,
        );
      }
      return jsonResponse({ ok: false, error: 'Wish not found.' }, 404);
    }

    return jsonResponse({
      ok: true,
      id: result.id,
      status: result.status,
    });
  } catch {
    return jsonResponse({ ok: false, error: 'Failed to update wish status.' }, 500);
  }
};

export const onRequestDelete: PagesFunction<Env> = async (context) => {
  const { request, env, params } = context;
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

  const wishId = parseWishId(params.id);
  if (wishId === null) {
    return jsonResponse({ ok: false, error: 'Invalid wish ID.' }, 400);
  }

  try {
    const deleted = await env.DB.prepare(
      'DELETE FROM wishes WHERE id = ? RETURNING id',
    )
      .bind(wishId)
      .first<{ id: number }>();

    if (!deleted) {
      return jsonResponse({ ok: false, error: 'Wish not found.' }, 404);
    }

    return jsonResponse({
      ok: true,
      id: deleted.id,
      deleted: true,
    });
  } catch {
    return jsonResponse({ ok: false, error: 'Failed to delete wish.' }, 500);
  }
};
