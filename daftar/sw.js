self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
// always the newest version of the app, never an old cached page
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  e.respondWith(fetch(e.request.url,{cache:'no-store',credentials:'same-origin'}).catch(()=>e.request.mode==='navigate'?new Response('<!doctype html><html dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><body style="background:#0f2a2e;color:#fff;font:18px Tahoma;display:grid;place-items:center;height:100vh;margin:0">ماكو نت. شغّل النت وافتح الدفتر من جديد.',{headers:{'Content-Type':'text/html; charset=utf-8'}}):Response.error()))});
// the push carries no account details; they are only shown inside the book after sign-in
self.addEventListener('push',e=>e.waitUntil(self.registration.showNotification('دفتر السند',{body:'اكو حساب جديد ينتظر موافقتك',icon:'icon-180.png',badge:'icon-180.png',tag:'daftar',renotify:true,dir:'rtl',lang:'ar'})));
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(c=>{const w=c.find(x=>x.url.startsWith(self.registration.scope));return w?w.focus():self.clients.openWindow('./#home')}))});
