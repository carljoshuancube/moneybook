// /auth/* -> the same sign-in relay that Vercel uses (api/auth.js)
import handler from '../../api/auth.js';
export const onRequest = ({ request, params }) => {
  const u = new URL(request.url); u.searchParams.set('p', [].concat(params.path || []).join('/'));
  const h = new Headers(); for (const [k, v] of request.headers) if (!/^(cf-|cdn-loop)/i.test(k)) h.set(k, v);
  return handler(new Request(u, { method: request.method, headers: h, body: ['GET', 'HEAD'].includes(request.method) ? undefined : request.body, redirect: 'manual' }));
};
