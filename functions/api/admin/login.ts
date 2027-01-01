import {
  type Env,
  ADMIN_SESSION_TTL_SEC,
  buildAdminCookieHeader,
  checkOrigin,
  checkRateLimit,
  createAdminSessionToken,
  jsonResponse,
  loadModerationSettings,
  timingSafePasswordEquals,
} from '../../../functions-lib/shared';

interface LoginBody {
  password?: unknown;
}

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

  const allowed = await checkRateLimit(env.DB, request, 'admin_login', 10, 600, env);
  if (!allowed) {
    return jsonResponse(
      { ok: false, error: 'Too many login attempts. Please wait a moment.' },
      429,
      { 'Retry-After': '60' },
    );
  }

  let body: LoginBody;
  try {
    body = (await request.json()) as LoginBody;
  } catch {
    return jsonResponse({ ok: false, error: 'Invalid JSON request body.' }, 400);
  }

  if (typeof body.password !== 'string' || body.password.length === 0) {
    return jsonResponse({ ok: false, error: 'Password is required.' }, 400);
  }

  const matched = await timingSafePasswordEquals(body.password, env.ADMIN_PASSWORD);
  if (!matched) {
    return jsonResponse({ ok: false, error: 'Invalid password.' }, 401);
  }

  const [token, settings] = await Promise.all([
    createAdminSessionToken(env.ADMIN_PASSWORD),
    loadModerationSettings(env.DB, env),
  ]);
  return jsonResponse(
    {
      ok: true,
      moderation_required: settings.require_moderation,
    },
    200,
    {
      'Set-Cookie': buildAdminCookieHeader(token, request, ADMIN_SESSION_TTL_SEC),
    },
  );
};
