// 有版本號（?v=）的檔案內容不會變：存過就直接用，很快。其他的先拿最新的，沒網路或太慢才用上次存的，所以更新會馬上生效、離線也能玩
const C = 'shop-v1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => {
  const r = e.request; if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(C), key = r.mode === 'navigate' ? new URL('./', self.registration.scope).href : r.url;
    if (new URL(r.url).searchParams.has('v')) {
      const hit = await c.match(key); if (hit) return hit;
      const q = await fetch(r.url);
      if (q.ok) { const p = new URL(r.url).pathname; await c.put(key, q.clone()); c.keys().then((ks) => ks.forEach((k) => { if (new URL(k.url).pathname === p && k.url !== r.url) c.delete(k); })); }
      return q;
    }
    const net = fetch(r.url, { cache: 'no-cache' }).then((q) => { if (q.ok) c.put(key, q.clone()); return q; });
    const old = await c.match(key); if (!old) return net;
    return Promise.race([net.catch(() => old), new Promise((ok) => setTimeout(() => ok(old), 4000))]);
  })());
});
