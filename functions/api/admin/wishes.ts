import {
  type Env,
  type WishStatus,
  isAdminAuthenticated,
  isAnonymousNickname,
  isValidSkin,
  isValidStatus,
  jsonResponse,
  listBannedIps,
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

    const [queryRes, settings, bannedIps] = await Promise.all([
      queryAdminWishes(env.DB, { filterStatus, limit, offset }),
      loadModerationSettings(env.DB, env),
      listBannedIps(env.DB).catch(() => []),
    ]);

    const bannedIpSet = new Set(bannedIps.map((item) => item.ip));
    const { rows, counts, hiddenSupported, clientIpSupported } = queryRes;
    const total = counts[filterStatus];
    // Admin review intentionally returns full raw message (even for time capsules)
    // and submitter IP (strictly never exposed via public /api/wishes).
    const wishes = rows.map((row) => {
      const isAnonymous = isAnonymousNickname(row.nickname);
      const cleanIp =
        typeof row.client_ip === 'string' && row.client_ip.trim() && row.client_ip !== 'unknown'
          ? row.client_ip.trim()
          : null;
      const displayNo =
        filterStatus === 'approved' &&
        typeof row.display_no === 'number' &&
        Number.isFinite(row.display_no) &&
        row.display_no > 0
          ? row.display_no
          : null;
      return {
        id: row.id,
        display_no: displayNo,
        wish_number: displayNo ?? row.id,
        nickname: isAnonymous ? '' : row.nickname,
        is_anonymous: isAnonymous,
        message: row.message,
        skin: isValidSkin(row.skin) ? row.skin : 'fluctus',
        is_capsule: row.is_capsule === 1,
        likes: row.likes,
        status: normalizeEffectiveStatus(row.status, row.is_hidden),
        client_ip: cleanIp,
        is_ip_banned: Boolean(cleanIp && bannedIpSet.has(cleanIp)),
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
      client_ip_ready: clientIpSupported,
      banned_ips_count: bannedIps.length,
    });
  } catch {
    return jsonResponse({ ok: false, error: 'Failed to load wishes for moderation.' }, 500);
  }
};
