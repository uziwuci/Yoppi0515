import {
  type Env,
  checkOrigin,
  checkRateLimit,
  jsonResponse,
} from '../../functions-lib/shared';

export const onRequestPost: PagesFunction<Env> = async (context) => {
  const { request, env } = context;
  if (!env.DB) {
    return jsonResponse({ ok: false, error: 'Database binding DB is missing.' }, 500);
  }
  if (!checkOrigin(request)) {
    return jsonResponse({ ok: false, error: 'Cross-origin request rejected.' }, 403);
  }

  const allowed = await checkRateLimit(env.DB, request, 'candle', 25, 60, env);
  if (!allowed) {
    return jsonResponse(
      { ok: false, error: 'Too many requests. Please try again shortly.' },
      429,
      { 'Retry-After': '30' },
    );
  }

  try {
    await env.DB.prepare('INSERT OR IGNORE INTO site_stats (id, candles) VALUES (1, 0)').run();

    const updated = await env.DB.prepare(
      `UPDATE site_stats
       SET candles = candles + 1,
           updated_at = strftime('%Y-%m-%dT%H:%M:%SZ', 'now')
       WHERE id = 1
       RETURNING candles`,
    ).first<{ candles: number }>();

    const candles = updated?.candles ?? 1;
    return jsonResponse({
      ok: true,
      candles,
      sequence: candles,
    });
  } catch {
    return jsonResponse({ ok: false, error: 'Failed to record light.' }, 500);
  }
};
