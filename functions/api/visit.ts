import {
  type Env,
  checkOrigin,
  extractVisitCountry,
  getJstDateString,
  isBotUserAgent,
  jsonResponse,
  normalizeVisitSource,
} from '../../functions-lib/shared';

interface VisitBody {
  referrer?: unknown;
  is_new_uv?: unknown;
}

export const onRequestPost: PagesFunction<Env> = async (context) => {
  const { request, env } = context;
  if (!checkOrigin(request)) {
    return jsonResponse({ ok: false, error: 'Cross-origin request rejected.' }, 403);
  }

  // Silently succeed without DB binding so homepage never errors.
  if (!env.DB) {
    return jsonResponse({ ok: true }, 200);
  }

  // Ignore crawlers, link-preview scrapers (e.g. Twitterbot), and empty/automated UAs.
  if (isBotUserAgent(request.headers.get('User-Agent'))) {
    return jsonResponse({ ok: true }, 200);
  }

  let body: VisitBody = {};
  try {
    const text = await request.text();
    if (text.trim()) {
      const parsed: unknown = JSON.parse(text);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        body = parsed as VisitBody;
      }
    }
  } catch {
    body = {};
  }

  const date = getJstDateString();
  const country = extractVisitCountry(request);
  const requestHost = new URL(request.url).hostname;
  const source = normalizeVisitSource(body.referrer, requestHost);
  const uvInc = body.is_new_uv === true ? 1 : 0;

  try {
    await env.DB.prepare(
      `INSERT INTO visit_daily_stats (date, country, source, pv, uv)
       VALUES (?, ?, ?, 1, ?)
       ON CONFLICT(date, country, source) DO UPDATE SET
         pv = pv + 1,
         uv = uv + ?`,
    )
      .bind(date, country, source, uvInc, uvInc)
      .run();
  } catch {
    // Graceful degradation if visit_daily_stats table is not yet created or D1 fails transiently.
  }

  // Never expose any statistics, country, or source info in public response.
  return jsonResponse({ ok: true }, 200);
};
