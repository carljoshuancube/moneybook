// Money Book service worker: shows CUBE AI push notifications and opens the inbox when one is tapped.
// It doesn't cache anything, so updates to the app always load straight away.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) { d = {body: e.data ? e.data.text() : ''}; }
  e.waitUntil(self.registration.showNotification(d.title || 'CUBE AI', {
    body: d.body || 'There is news about Money Book.',
    icon: '/cube-ai-192.png', badge: '/cube-ai-badge.png', tag: d.tag || 'cube-ai',
    data: {url: d.url || '/#inbox'},
  }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || '/#inbox', self.location.origin).href;
  e.waitUntil(self.clients.matchAll({type: 'window', includeUncontrolled: true}).then(list => {
    for (const c of list) if (new URL(c.url).origin === self.location.origin) { c.postMessage({open: 'inbox'}); return c.focus(); }
    return self.clients.openWindow(url);
  }));
});
