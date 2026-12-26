import {
  type Env,
  PUBLIC_APPROVED_SQL,
  checkOrigin,
  checkRateLimit,
  jsonResponse,
} from '../../../../functions-lib/shared';

export const onRequestPost: PagesFunction<Env> = async (context) => {
  const { request, env, params } = context;
  if (!env.DB) {
    return jsonResponse({ ok: false, error: 'Database binding DB is missing.' }, 500);
  }
  if (!checkOrigin(request)) {
    return jsonResponse({ ok: false, error: 'Cross-origin request rejected.' }, 403);
  }

  const rawId = typeof params.id === 'string' ? params.id : '';
  if (!/^\d+$/.test(rawId)) {
    return jsonResponse({ ok: false, error: 'Invalid wish ID.' }, 400);
  }
  const wishId = Number.parseInt(rawId, 10);
  if (!Number.isSafeInteger(wishId) || wishId <= 0) {
    return jsonResponse({ ok: false, error: 'Invalid wish ID.' }, 400);
  }

  const allowed = await checkRateLimit(env.DB, request, 'wish_like', 40, 60);
  if (!allowed) {
    return jsonResponse(
      { ok: false, error: 'Too many requests. Please try again shortly.' },
      429,
      { 'Retry-After': '30' },
    );
  }

  try {
    const updated = await env.DB.prepare(
      `UPDATE wishes SET likes = likes + 1 WHERE id = ? AND ${PUBLIC_APPROVED_SQL} RETURNING id, likes`,
    )
      .bind(wishId)
      .first<{ id: number; likes: number }>();

    if (!updated) {
      return jsonResponse({ ok: false, error: 'Wish not found.' }, 404);
    }

    return jsonResponse({
      ok: true,
      id: updated.id,
      likes: updated.likes,
    });
  } catch {
    return jsonResponse({ ok: false, error: 'Failed to update resonance count.' }, 500);
  }
};
