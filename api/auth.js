// Relays /auth/* to Neon Auth so the session cookie stays on this site's own domain.
export const config = { runtime: 'edge' };
const BASE = 'https://ep-noisy-sound-bhkzq04y.neonauth.c-10.eu-central-1.aws.neon.tech/neondb/auth/';
const DROP = new Set(['host', 'connection', 'content-length', 'accept-encoding', 'x-forwarded-host', 'x-forwarded-for', 'x-forwarded-proto', 'x-forwarded-port', 'x-real-ip', 'forwarded', 'x-vercel-id', 'x-vercel-deployment-url', 'x-vercel-forwarded-for', 'x-vercel-ip-country', 'x-vercel-ip-city', 'x-vercel-ip-country-region', 'x-vercel-ip-latitude', 'x-vercel-ip-longitude', 'x-vercel-ip-timezone', 'x-vercel-proxied-for', 'x-vercel-sc-host', 'x-vercel-internal-ingress-bucket', 'x-matched-path']);

export default async function handler(req) {
  const u = new URL(req.url);
  const path = (u.searchParams.get('p') || '').replace(/^\/+/, '');
  if (!/^[\w\-./]*$/.test(path) || path.includes('..')) return new Response('Bad path', { status: 400 });
  u.searchParams.delete('p');
  const target = BASE + path + (u.searchParams.toString() ? '?' + u.searchParams : '');
  const h = new Headers();
  for (const [k, v] of req.headers) if (!DROP.has(k.toLowerCase()) && !k.toLowerCase().startsWith('x-vercel')) h.set(k, v);
  const init = { method: req.method, headers: h, redirect: 'manual' };
  if (!['GET', 'HEAD'].includes(req.method)) init.body = await req.arrayBuffer();
  const r = await fetch(target, init);
  const out = new Headers();
  for (const [k, v] of r.headers) if (!['set-cookie', 'content-encoding', 'content-length', 'transfer-encoding'].includes(k.toLowerCase())) out.set(k, v);
  const cookies = typeof r.headers.getSetCookie === 'function' ? r.headers.getSetCookie() : (r.headers.get('set-cookie') ? [r.headers.get('set-cookie')] : []);
  for (const c of cookies) out.append('set-cookie', c.replace(/;\s*domain=[^;]*/ig, ''));
  out.set('cache-control', 'no-store');
  return new Response(r.body, { status: r.status, statusText: r.statusText, headers: out });
}
