// Sends a CUBE AI announcement as a push notification to every approved member who turned notifications on.
// Only admins can use it: the caller's own token must pass the admin-only push_targets() check in the database.
import {sendPush} from './_webpush.js';
export const config = {runtime: 'edge'};
const API = 'https://ep-noisy-sound-bhkzq04y.apirest.c-10.eu-central-1.aws.neon.tech/neondb/rest/v1/';
const PUB = 'BMMARbgO5fe6yFfty3b0-GKoC8U4T5jZ0VbQQav11QIi-A0FsYAKxY2AaJHzI-v5LauarXktN2L6oukoGTnf-P0';
const SUBJECT = 'https://ncube-money-book.vercel.app';
const json = (o, s = 200) => new Response(JSON.stringify(o), {status: s, headers: {'content-type': 'application/json', 'cache-control': 'no-store'}});

export default async function handler(req) {
  if (req.method !== 'POST') return json({message: 'POST only'}, 405);
  const auth = req.headers.get('authorization') || '';
  if (!/^Bearer [\w-]+\.[\w-]+\.[\w-]+$/.test(auth)) return json({message: 'Sign in first'}, 401);
  let jwk; try { jwk = JSON.parse(process.env.VAPID_PRIVATE_JWK || ''); } catch (e) { return json({message: 'Push is not set up on the server'}, 500); }
  let msg; try { msg = await req.json(); } catch (e) { return json({message: 'Bad request'}, 400); }
  const title = String(msg.title || 'CUBE AI').slice(0, 120), body = String(msg.body || '').slice(0, 400), id = String(msg.id || '').slice(0, 60);
  if (!body) return json({message: 'Write a message first'}, 400);
  const call = (fn, args) => fetch(API + 'rpc/' + fn, {method: 'POST', headers: {authorization: auth, 'content-type': 'application/json', accept: 'application/json'}, body: JSON.stringify(args || {})});
  const r = await call('push_targets');
  if (!r.ok) return json({message: 'Admins only'}, 403);
  const subs = await r.json();
  const payload = JSON.stringify({title, body, url: '/#inbox', tag: 'cube-' + (id || Date.now())});
  let sent = 0; const gone = [];
  await Promise.all(subs.map(async s => {
    try {
      const x = await sendPush(s, payload, {jwk, pub: PUB, subject: SUBJECT});
      if (x.status === 404 || x.status === 410) gone.push(s.endpoint); else if (x.ok) sent++;
    } catch (e) {}
  }));
  if (gone.length) await call('drop_push', {p_endpoints: gone}).catch(() => {});
  return json({sent, total: subs.length, removed: gone.length});
}
