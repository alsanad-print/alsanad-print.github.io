// v2 — دائماً يجيب أحدث نسخة من الصفحة. خدمة بسيطة حتى المتصفح يعتبر الصفحة تطبيق قابل للتثبيت
self.addEventListener('install', e => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.mode === 'navigate') {
    e.respondWith(fetch(e.request,{cache:'no-store'}).catch(() => new Response(
      '<!doctype html><meta charset="utf-8"><body style="background:#0f2a2e;color:#fff;font:18px Tahoma;display:grid;place-items:center;height:100vh;margin:0;text-align:center">ماكو نت — شغّل النت وارجع افتح البرنامج</body>',
      { headers: { 'Content-Type': 'text/html; charset=utf-8' } })));
  }
});
