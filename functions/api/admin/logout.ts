import {
  type Env,
  buildAdminCookieHeader,
  checkOrigin,
  jsonResponse,
} from '../../../functions-lib/shared';

export const onRequestPost: PagesFunction<Env> = async (context) => {
  const { request } = context;
  if (!checkOrigin(request)) {
    return jsonResponse({ ok: false, error: 'Cross-origin request rejected.' }, 403);
  }
  return jsonResponse(
    { ok: true },
    200,
    {
      'Set-Cookie': buildAdminCookieHeader('', request, 0),
    },
  );
};
