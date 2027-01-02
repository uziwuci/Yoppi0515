import { type Env, handleIpBanMiddleware } from '../functions-lib/shared';

export const onRequest: PagesFunction<Env> = async (context) => {
  return handleIpBanMiddleware(context.request, context.env, () => context.next());
};
