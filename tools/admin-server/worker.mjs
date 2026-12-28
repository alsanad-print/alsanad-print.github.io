// Source of the Cloudflare Pages worker behind https://alsanad-print.pages.dev (login + safe publishing).
// Bindings: DB (D1 "alsanad-admin"), BOX_KEY (secret). No secrets live in this file.
const ORIGIN='https://alsanad-print.github.io', REPO='https://api.github.com/repos/alsanad-print/alsanad-print.github.io';
const te=new TextEncoder(), hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
const sha=async s=>hex(await crypto.subtle.digest('SHA-256',te.encode(s)));
const rnd=n=>hex(crypto.getRandomValues(new Uint8Array(n)));
const same=(a,b)=>{if(typeof a!=='string'||typeof b!=='string'||a.length!==b.length)return false;let d=0;for(let i=0;i<a.length;i++)d|=a.charCodeAt(i)^b.charCodeAt(i);return d===0};
const J=(o,s=200,h={})=>new Response(JSON.stringify(o),{status:s,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff',...h}});
const WEEK=7*864e5, HEX64=/^[0-9a-f]{64}$/;
const aes=async env=>crypto.subtle.importKey('raw',await crypto.subtle.digest('SHA-256',te.encode(env.BOX_KEY)),'AES-GCM',false,['encrypt','decrypt']);
const b64=u=>btoa(String.fromCharCode(...new Uint8Array(u))), ub=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function setToken(env,t){const iv=crypto.getRandomValues(new Uint8Array(12));const ct=await crypto.subtle.encrypt({name:'AES-GCM',iv},await aes(env),te.encode(t));await env.DB.prepare('INSERT OR REPLACE INTO settings VALUES(?,?)').bind('gh',b64(iv)+'.'+b64(ct)).run()}
async function getToken(env){const r=await env.DB.prepare('SELECT v FROM settings WHERE k=?').bind('gh').first();if(!r)return null;const [i,c]=r.v.split('.');return new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:ub(i)},await aes(env),ub(c)))}
const ghH=t=>({Authorization:'Bearer '+t,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28','User-Agent':'alsanad-admin'});
const log=(env,u,a)=>env.DB.prepare('INSERT INTO log VALUES(?,?,?)').bind(Date.now(),u,a.slice(0,200)).run();
async function me(req,env){const m=(req.headers.get('Cookie')||'').match(/__Host-s=([0-9a-f]{64})/);if(!m)return null;return env.DB.prepare('SELECT u.id,u.name,u.role,s.h FROM sessions s JOIN users u ON u.id=s.uid WHERE s.h=? AND s.exp>?').bind(await sha(m[1]),Date.now()).first()}
async function open(env,u){const s=rnd(32);await env.DB.prepare('INSERT INTO sessions VALUES(?,?,?)').bind(await sha(s),u.id,Date.now()+WEEK).run();return J({ok:1,id:u.id,name:u.name,role:u.role},200,{'Set-Cookie':'__Host-s='+s+'; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=604800'})}
async function limited(env,ip,max=8){const now=Date.now();await env.DB.prepare('DELETE FROM tries WHERE t<?').bind(now-9e5).run();const r=await env.DB.prepare('SELECT COUNT(*) n FROM tries WHERE k=?').bind(ip).first();return r.n>=max}
async function api(req,env,url){
  const p=url.pathname.slice(4), post=req.method!=='GET';
  if(post&&req.headers.get('Origin')!==url.origin)return J({message:'origin'},403);
  const ip=req.headers.get('CF-Connecting-IP')||'x';
  if(p==='/login'&&post||p==='/accept'&&post){
    if(await limited(env,ip))return J({message:'محاولات كثيرة. حاول مرة أخرى بعد ربع ساعة.'},429);
    const b=await req.json().catch(()=>({})); const fail=async m=>{await env.DB.prepare('INSERT INTO tries VALUES(?,?)').bind(ip,Date.now()).run();return J({message:m},401)};
    if(!HEX64.test(b.pass||''))return fail('بيانات غير صحيحة.');
    if(p==='/login'){const u=await env.DB.prepare('SELECT * FROM users WHERE id=?').bind(String(b.id||'')).first();
      if(!u||!same(u.hash,await sha(u.salt+b.pass)))return fail('اسم المستخدم أو كلمة المرور غير صحيحة.');
      await log(env,u.id,'login');return open(env,u)}
    const h=await sha(String(b.code||'')); const i=await env.DB.prepare('SELECT * FROM invites WHERE code=? AND used=0 AND exp>?').bind(h,Date.now()).first();
    if(!i)return fail('رابط الدعوة غير صالح أو منتهي.');
    const c=await env.DB.prepare('UPDATE invites SET used=1 WHERE code=? AND used=0').bind(h).run(); if(!c.meta.changes)return fail('رابط الدعوة مستخدم.');
    const salt=rnd(16); await env.DB.prepare('DELETE FROM sessions WHERE uid=?').bind(i.uid).run();
    await env.DB.prepare('INSERT OR REPLACE INTO users VALUES(?,?,?,?,?,?)').bind(i.uid,i.name,i.role,salt,await sha(salt+b.pass),Date.now()).run();
    await log(env,i.uid,'password set');return open(env,{id:i.uid,name:i.name,role:i.role})}
  if(p==='/invite'&&post){const b=await req.json().catch(()=>({}));if(await limited(env,ip))return J({message:'limit'},429);const i=await env.DB.prepare('SELECT uid,name FROM invites WHERE code=? AND used=0 AND exp>?').bind(await sha(String(b.code||'')),Date.now()).first();if(!i){await env.DB.prepare('INSERT INTO tries VALUES(?,?)').bind(ip,Date.now()).run();return J({message:'رابط الدعوة غير صالح أو مستخدم سابقاً.'},401)}return J(i)}
  if(p==='/track'){const cors={'Access-Control-Allow-Origin':'*'};if(await limited(env,'t'+ip,40))return J({message:'limit'},429,cors);
    const c=(url.searchParams.get('code')||'').toUpperCase();await env.DB.prepare('INSERT INTO tries VALUES(?,?)').bind('t'+ip,Date.now()).run();
    const r=/^[A-Z0-9]{8}$/.test(c)?await env.DB.prepare('SELECT data FROM orders WHERE code=?').bind(c).first():null;if(!r)return J({message:'not found'},404,cors);const o=JSON.parse(r.data);
    return J({code:o.code,t:{ar:o.title||'',en:'',ku:''},s:o.stage,skip:o.skip||[],d:o.dates||{},n:{ar:o.note||'',en:'',ku:''},u:o.updated||''},200,cors)}
  const u=await me(req,env); if(!u)return J({message:'login'},401);
  if(p==='/orders'){
    if(!post){const r=await env.DB.prepare('SELECT data,rev FROM orders ORDER BY t DESC LIMIT 500').all();return J(r.results.map(x=>({...JSON.parse(x.data),rev:x.rev})))}
    const b=await req.json().catch(()=>null);const c=b&&String(b.code||'').toUpperCase().replace(/^AS-/,'').replace('-','');
    if(!b||!/^[A-Z0-9]{8}$/.test(c)||!String(b.title||'').trim()||JSON.stringify(b).length>6000)return J({message:'بيانات الطلب غير مكتملة.'},400);
    if(req.method==='DELETE'){await env.DB.prepare('DELETE FROM orders WHERE code=?').bind(c).run();await log(env,u.id,'order del '+b.title);return J({ok:1})}
    const rev=Number(b.rev)||0;delete b.rev;b.by=u.name;const d=JSON.stringify(b);
    const r=rev?await env.DB.prepare('UPDATE orders SET data=?,rev=rev+1 WHERE code=? AND rev=?').bind(d,c,rev).run():await env.DB.prepare('INSERT OR IGNORE INTO orders VALUES(?,?,1,?)').bind(c,d,Date.now()).run();
    if(!r.meta.changes)return J({message:'عُدّل هذا الطلب من جهاز آخر. حُدّثت القائمة، أعد التعديل.'},409);
    await log(env,u.id,(rev?'order edit ':'order new ')+b.title);return J({ok:1,rev:rev+1})}
  if(p==='/me'){const t=await env.DB.prepare('SELECT 1 x FROM settings WHERE k=?').bind('gh').first();return J({id:u.id,name:u.name,role:u.role,token:!!t})}
  if(p==='/logout'&&post){await env.DB.prepare('DELETE FROM sessions WHERE h=?').bind(u.h).run();return J({ok:1},200,{'Set-Cookie':'__Host-s=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0'})}
  if(p==='/log'){const r=await env.DB.prepare('SELECT l.t,l.act,COALESCE(u.name,l.uid) name FROM log l LEFT JOIN users u ON u.id=l.uid ORDER BY l.t DESC LIMIT 40').all();return J(r.results)}
  if(p==='/token'&&post){if(u.role!=='owner')return J({message:'غير مسموح'},403);const b=await req.json().catch(()=>({}));const t=String(b.token||'').trim();
    const r=await fetch(REPO,{headers:ghH(t)});if(!r.ok)return J({message:'المفتاح غير صحيح أو لا يصل إلى مستودع الموقع.'},400);const g=await r.json();if(!g.permissions||!g.permissions.push)return J({message:'المفتاح لا يملك صلاحية الكتابة.'},400);
    await setToken(env,t);await log(env,u.id,'token updated');return J({ok:1})}
  if(p==='/newinvite'&&post){if(u.role!=='owner')return J({message:'غير مسموح'},403);const b=await req.json().catch(()=>({}));const x=await env.DB.prepare('SELECT uid,name,role FROM invites WHERE uid=? LIMIT 1').bind(String(b.id||'')).first();if(!x)return J({message:'مستخدم غير معروف'},404);
    const c=rnd(16);await env.DB.prepare('DELETE FROM invites WHERE uid=? AND used=0').bind(x.uid).run();await env.DB.prepare('INSERT INTO invites VALUES(?,?,?,?,?,0)').bind(await sha(c),x.uid,x.name,x.role,Date.now()+WEEK).run();await log(env,u.id,'invite '+x.uid);return J({code:c})}
  if(p==='/gh'||p.startsWith('/gh/')){
    const sub=p.slice(3); let dec;try{dec=decodeURIComponent(sub)}catch(e){return J({message:'path'},400)}
    if(dec.includes('..')||dec.includes('//'))return J({message:'path'},400);
    if(req.method==='GET'?!(sub===''||dec.startsWith('/contents/')):!(['PUT','DELETE'].includes(req.method)&&/^\/contents\/(works|data)\/.+/.test(dec)))return J({message:'غير مسموح'},403);
    const t=await getToken(env); if(!t)return J({message:'لم يُربط مفتاح GitHub بعد.'},409);
    const r=await fetch(REPO+sub+(req.method==='GET'?url.search:''),{method:req.method,headers:{...ghH(t),'Content-Type':'application/json'},body:post?req.body:undefined,...(post?{duplex:'half'}:{})});
    if(post&&r.ok)await log(env,u.id,req.method+' '+dec.slice(10));
    return new Response(r.body,{status:r.status===401?502:r.status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'}})}
  return J({message:'not found'},404)}
export default{async fetch(req,env){
  const url=new URL(req.url);
  try{if(url.pathname.startsWith('/api/'))return await api(req,env,url)}catch(e){console.log(String(e&&e.stack||e));return J({message:'خطأ في الخادم'},500)}
  if(req.method!=='GET'&&req.method!=='HEAD')return new Response('',{status:405});
  if(/^\/(ops-|aziz)/.test(url.pathname))return Response.redirect(ORIGIN+url.pathname,302);
  const r=await fetch(ORIGIN+url.pathname+url.search,{method:req.method,redirect:'manual',headers:{Accept:req.headers.get('Accept')||'*/*','User-Agent':'alsanad-edge'}});
  const h=new Headers();for(const k of['content-type','cache-control','etag','last-modified'])if(r.headers.get(k))h.set(k,r.headers.get(k));
  const l=r.headers.get('location');if(l)h.set('location',l.replace(ORIGIN,url.origin));
  h.set('X-Content-Type-Options','nosniff');h.set('X-Frame-Options','SAMEORIGIN');h.set('Referrer-Policy','strict-origin-when-cross-origin');h.set('Permissions-Policy','camera=(), microphone=(), geolocation=()');h.set('Strict-Transport-Security','max-age=31536000');h.set('X-Robots-Tag','noindex');
  if(/^\/(manage|admin|works-admin)/.test(url.pathname))h.set('Cache-Control','no-store');
  return new Response(r.body,{status:r.status,headers:h})}}
