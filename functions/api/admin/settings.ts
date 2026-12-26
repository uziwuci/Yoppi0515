import {
  type Env,
  type ModerationSettings,
  MAX_BLOCKED_WORDS,
  checkOrigin,
  isAdminAuthenticated,
  isValidBlockedAction,
  jsonResponse,
  loadModerationSettings,
  sanitizeBlockedWordList,
  saveModerationSettings,
} from '../../../functions-lib/shared';

interface UpdateSettingsBody {
  require_moderation?: unknown;
  blocked_action?: unknown;
  blocked_words?: unknown;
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
    const settings = await loadModerationSettings(env.DB, env);
    return jsonResponse({ ok: true, settings });
  } catch {
    return jsonResponse({ ok: false, error: 'Failed to load settings.' }, 500);
  }
};

export const onRequestPut: PagesFunction<Env> = async (context) => {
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

  let body: UpdateSettingsBody;
  try {
    body = (await request.json()) as UpdateSettingsBody;
  } catch {
    return jsonResponse({ ok: false, error: 'Invalid JSON request body.' }, 400);
  }

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return jsonResponse({ ok: false, error: 'Invalid settings payload.' }, 400);
  }

  const current = await loadModerationSettings(env.DB, env);

  let requireModeration = current.require_moderation;
  if (body.require_moderation !== undefined) {
    if (typeof body.require_moderation !== 'boolean') {
      return jsonResponse({ ok: false, error: 'require_moderation must be a boolean.' }, 400);
    }
    requireModeration = body.require_moderation;
  }

  let blockedAction = current.blocked_action;
  if (body.blocked_action !== undefined) {
    if (!isValidBlockedAction(body.blocked_action)) {
      return jsonResponse(
        { ok: false, error: "blocked_action must be 'reject', 'block', or 'drop'." },
        400,
      );
    }
    blockedAction = body.blocked_action;
  }

  let blockedWords = current.blocked_words;
  if (body.blocked_words !== undefined) {
    if (
      !Array.isArray(body.blocked_words) ||
      !body.blocked_words.every((item) => typeof item === 'string')
    ) {
      return jsonResponse(
        { ok: false, error: 'blocked_words must be an array of strings.' },
        400,
      );
    }
    const cleaned = sanitizeBlockedWordList(body.blocked_words);
    if (cleaned.length > MAX_BLOCKED_WORDS) {
      return jsonResponse(
        { ok: false, error: `Too many blocked words (max ${MAX_BLOCKED_WORDS}).` },
        400,
      );
    }
    blockedWords = cleaned;
  }

  const nextSettings: ModerationSettings = {
    require_moderation: requireModeration,
    blocked_action: blockedAction,
    blocked_words: blockedWords,
  };

  try {
    const saved = await saveModerationSettings(env.DB, nextSettings);
    return jsonResponse({ ok: true, settings: saved });
  } catch {
    return jsonResponse(
      { ok: false, error: 'Failed to persist settings. Ensure app_settings table exists in D1.' },
      500,
    );
  }
};
