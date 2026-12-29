import {
  type Env,
  extractVisitCountry,
  getJstDateString,
  isAutomatedVisit,
  jsonResponse,
  normalizeVisitSource,
} from '../../functions-lib/shared';

interface VisitBody {
  referrer?: unknown;
  is_new_uv?: unknown;
}

export const onRequestPost: PagesFunction<Env> = async (context) => {
  const { request, env } = context;

  // Skip crawlers, link-preview scrapers, prefetch requests, and cross-origin/direct POSTs.
  if (isAutomatedVisit(request)) {
    return jsonResponse({ ok: true, skipped: true }, 200);
  }

  // Silently succeed without DB binding so homepage never errors.
  if (!env.DB) {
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
