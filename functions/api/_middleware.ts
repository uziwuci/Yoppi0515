import { type Env, getAllowedCorsOrigin } from '../../functions-lib/shared';

function appendVaryOrigin(headers: Headers): void {
  const existing = headers.get('Vary');
  if (!existing) {
    headers.set('Vary', 'Origin');
    return;
  }
  const values = existing
    .split(',')
    .map((v) => v.trim().toLowerCase())
    .filter(Boolean);
  if (!values.includes('origin')) {
    headers.set('Vary', `${existing}, Origin`);
  }
}

export const onRequest: PagesFunction<Env> = async (context) => {
  const { request } = context;
  const allowedOrigin = getAllowedCorsOrigin(request);

  if (request.method.toUpperCase() === 'OPTIONS') {
    if (!allowedOrigin) {
      return new Response(null, { status: 403 });
    }
    return new Response(null, {
      status: 204,
      headers: {
        'Access-Control-Allow-Origin': allowedOrigin,
        'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
        'Access-Control-Allow-Credentials': 'true',
        'Access-Control-Max-Age': '86400',
        Vary: 'Origin',
      },
    });
  }

  const response = await context.next();
  if (!allowedOrigin) {
    return response;
  }

  const nextRes = new Response(response.body, response);
  nextRes.headers.set('Access-Control-Allow-Origin', allowedOrigin);
  nextRes.headers.set('Access-Control-Allow-Credentials', 'true');
  appendVaryOrigin(nextRes.headers);
  return nextRes;
};
