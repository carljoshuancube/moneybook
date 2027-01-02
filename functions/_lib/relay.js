// Cloudflare Pages: shared helper that passes a request on to an upstream address.
const DROP = /^(host|connection|content-length|accept-encoding|forwarded|x-forwarded-.*|x-real-ip|cf-.*|cdn-loop)$/i;
export async function relay(request, target) {
  const h = new Headers();
  for (const [k, v] of request.headers) if (!DROP.test(k)) h.set(k, v);
  const ip = request.headers.get('cf-connecting-ip');
  if (ip) { h.set('x-real-ip', ip); h.set('x-forwarded-for', ip); }
  const init = { method: request.method, headers: h, redirect: 'manual' };
  if (!['GET', 'HEAD'].includes(request.method)) init.body = await request.arrayBuffer();
  return fetch(target, init);
}
export const tail = p => [].concat(p || []).map(encodeURIComponent).join('/');
