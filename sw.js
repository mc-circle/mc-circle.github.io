// マイクラサークル チャット の 通知係 (アプリ版)
// サーバーから「来たよ」が とどいたら、だれの メッセージか 見に いって 通知を 出す
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

async function peek() {
  try {
    const c = await caches.open('mc-push');
    const r = await c.match('mc-push-pass');
    if (!r) return null;
    const { pass, api } = await r.json();
    const s = await self.registration.pushManager.getSubscription().catch(() => null), ep = s ? s.endpoint : ''; // この きかいの 受け取り先 (DM の 通知か わかるように)
    const res = await fetch(api, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ fn: 'pushPeek', args: [pass, ep] }) });
    const j = await res.json();
    return j.ok || null;
  } catch (e) { return null; }
}

self.addEventListener('push', e => {
  e.waitUntil((async () => {
    const m = await peek();
    await self.registration.showNotification(m ? m.n : 'マイクラサークル チャット', {
      body: m ? m.x : '新しい メッセージが あるよ',
      tag: m && m.dm ? 'dm' : 'chat', renotify: true, icon: 'icon-192.png', badge: 'icon-192.png'
    });
  })());
});

// 通知を おしたら チャットを ひらく
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil((async () => {
    const wins = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const w of wins) if ('focus' in w) return w.focus();
    return self.clients.openWindow('./');
  })());
});
