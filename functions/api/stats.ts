import {
  type Env,
  PUBLIC_APPROVED_SQL,
  isBirthdayUnlocked,
  jsonResponse,
} from '../../functions-lib/shared';

export const onRequestGet: PagesFunction<Env> = async (context) => {
  const { request, env } = context;
  if (!env.DB) {
    return jsonResponse({ ok: false, error: 'Database binding DB is missing.' }, 500);
  }

  try {
    await env.DB.prepare('INSERT OR IGNORE INTO site_stats (id, candles) VALUES (1, 0)').run();

    const [statsRow, countRow] = await Promise.all([
      env.DB.prepare('SELECT candles FROM site_stats WHERE id = 1').first<{ candles: number }>(),
      env.DB.prepare(
        `SELECT COUNT(*) AS wishes_count FROM wishes WHERE ${PUBLIC_APPROVED_SQL}`,
      ).first<{ wishes_count: number }>(),
    ]);

    const url = new URL(request.url);
    return jsonResponse({
      ok: true,
      candles: statsRow?.candles ?? 0,
      wishes_count: countRow?.wishes_count ?? 0,
      server_time: new Date().toISOString(),
      unlocked: isBirthdayUnlocked(url),
    });
  } catch {
    return jsonResponse({ ok: false, error: 'Failed to load site statistics.' }, 500);
  }
};
