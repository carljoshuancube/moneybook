// /api/push -> same code as Vercel. Needs the secret VAPID_PRIVATE_JWK in Cloudflare settings.
import handler from '../../api/push.js';
export const onRequest = ({ request }) => handler(request);
