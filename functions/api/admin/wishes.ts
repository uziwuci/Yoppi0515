import {
  type Env,
  type WishStatus,
  isAdminAuthenticated,
  isAnonymousNickname,
  isValidSkin,
  isValidStatus,
  jsonResponse,
  loadModerationSettings,
  normalizeEffectiveStatus,
  queryAdminWishes,
} from '../../../functions-lib/shared';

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
    const url = new URL(request.url);
    const rawStatus = url.searchParams.get('status') ?? 'pending';
    const filterStatus: WishStatus = isValidStatus(rawStatus) ? rawStatus : 'pending';

    const rawPage = Number.parseInt(url.searchParams.get('page') ?? '1', 10);
    const page = Number.isFinite(rawPage) && rawPage > 0 ? rawPage : 1;

    const rawLimit = Number.parseInt(url.searchParams.get('limit') ?? '30', 10);
    const limit = Number.isFinite(rawLimit) ? Math.min(Math.max(rawLimit, 1), 100) : 30;
    const offset = (page - 1) * limit;

    const [queryRes, settings] = await Promise.all([
      queryAdminWishes(env.DB, { filterStatus, limit, offset }),
      loadModerationSettings(env.DB, env),
    ]);

    const { rows, counts, hiddenSupported } = queryRes;
    const total = counts[filterStatus];
    // Admin review intentionally returns full raw message (even for time capsules)
    // so reviewers can inspect content before approving or restoring.
    const wishes = rows.map((row) => {
      const isAnonymous = isAnonymousNickname(row.nickname);
      return {
        id: row.id,
        wish_number: row.id,
        nickname: isAnonymous ? '' : row.nickname,
        is_anonymous: isAnonymous,
        message: row.message,
        skin: isValidSkin(row.skin) ? row.skin : 'fluctus',
        is_capsule: row.is_capsule === 1,
        likes: row.likes,
        status: normalizeEffectiveStatus(row.status, row.is_hidden),
        created_at: row.created_at,
      };
    });

    return jsonResponse({
      ok: true,
      wishes,
      counts,
      total,
      page,
      limit,
      has_more: offset + wishes.length < total,
      moderation_required: settings.require_moderation,
      hidden_ready: hiddenSupported,
    });
  } catch {
    return jsonResponse({ ok: false, error: 'Failed to load wishes for moderation.' }, 500);
  }
};
