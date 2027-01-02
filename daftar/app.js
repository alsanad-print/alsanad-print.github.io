'use strict';
const API=location.hostname==='localhost'?'http://localhost:8787':'https://alsanad-daftar.nous-gate.workers.dev';
const AZ='p:عزيز',ME_NAME={ahmed:'أحمد',aziz:'عزيز'};
const CATS=['غداء وريوك','مواد','شراء بضاعة للبيع','صيانة','تكسي','مولدة','رواتب','متفرقات'];
const ITEMS=['حديد وتركيب','حديد','تركيب','بوكس','دنك','اليكوبوند','بلاستك','فوم'];
const DN=['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=n=>Math.round(n).toLocaleString('en-US'),N=n=>`<span class="n">${fmt(n)}</span>`;
const pad=n=>String(n).padStart(2,'0'),iso=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`,today=()=>iso(new Date());
const dmy=k=>{const[y,m,d]=k.split('-').map(Number);return `${DN[new Date(y,m-1,d).getDay()]} ${d}/${m}`};
const uid=()=>crypto.randomUUID();
const norm=s=>String(s||'').trim().replace(/\s+/g,' ');
const latin=s=>String(s??'').replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/٫/g,'.').replace(/[,،٬\s]/g,'');
const code=s=>s.trim().replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632);
const latin0=s=>String(s??'').replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632);
const num=s=>{s=latin(s);return s===''?null:Number(s)};
let S={entries:[],hints:{},ver:null,user:null},tok='';
try{tok=localStorage.getItem('daftar-tok')||''}catch{}
const keep=t=>{tok=t;try{t?localStorage.setItem('daftar-tok',t):(localStorage.removeItem('daftar-tok'),localStorage.removeItem('daftar-cache'))}catch{}};
const me=()=>S.user;
const dlg=$('#dlg');

async function api(op,b={}){
  let r,j;
  try{r=await fetch(API,{method:'POST',credentials:'omit',headers:{'content-type':'application/json',...(tok?{authorization:'Bearer '+tok}:{})},body:JSON.stringify({op,...b})});j=await r.json()}
  catch{throw Object.assign(new Error('ما وصل للخادم. تأكد من النت وجرّب مرة ثانية'),{code:'net'})}
  if(!j.ok){if(j.code==='login'&&tok){keep('');closeDlg();gate()}throw Object.assign(new Error(j.error),j)}
  return j.data;
}
const toast=t=>{const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove('on'),2600)};
const sync=t=>{$('#sync').textContent=t};

/* ---------- money logic ---------- */
function shares(j){let factory=0,missing=false;
  if(j.mode==='lines')for(const l of j.lines||[]){if(l.price==null)missing=true;else factory+=Math.round(l.qty*l.price)}
  if(j.mode==='pct'){const rest=j.total-j.print;factory=rest-Math.round(rest*j.pct/100)}
  return{factory,press:j.total-factory,missing}}
const custAcc=c=>c==='عزيز'?AZ:'c:'+c;
// every entry becomes [from, to, amount]; a balance is what came in minus what went out
function posts(e){if(e.kind==='move')return[[e.f,e.t,e.amt]];const s=shares(e.data),c=custAcc(e.data.cust);return[['press',c,s.press],[AZ,c,s.factory]]}
function balances(upto){const b={};for(const e of S.entries){if(upto&&e.date>upto)continue;for(const[f,t,a]of posts(e)){b[f]=(b[f]||0)-a;b[t]=(b[t]||0)+a}}return b}
const nm=a=>a==='box'?'الصندوق':a==='open'?'رصيد سابق':a.slice(2);
const names=p=>[...new Set(S.entries.flatMap(e=>posts(e).flatMap(x=>[x[0],x[1]])).filter(a=>a.startsWith(p)))].map(a=>a.slice(2));
const people=()=>[...new Set(['عزيز','احمد المصمم','احمد محمد','أبو احمد',...names('p:')])];
const customers=()=>[...new Set(['عزيز',...names('c:')])].sort((a,b)=>a.localeCompare(b,'ar'));
const missing=e=>e.kind==='job'&&shares(e.data).missing;
const other=()=>me()==='aziz'?'ahmed':'aziz';
const mine=e=>{if(!e.need||e['ok_'+me()])return false;if(e.dispute&&JSON.parse(e.dispute).by===me())return false;return!(missing(e)&&me()==='ahmed')};
const theirs=e=>e.need&&!e['ok_'+other()]&&!mine(e);
function title(e){const d=e.data;if(e.kind==='job')return d.cust;
  return({in:'دفعة من '+nm(e.f),exp:nm(e.t),take:nm(e.t)+' أخذ فلوس',share:'حصة '+nm(e.t)+' من مصروف',ret:nm(e.f)+' رجّع فلوس',adj:'تسوية '+nm(/^[pc]:/.test(e.f)?e.f:e.t),diff:'فرق صندوق',open:'رصيد سابق: '+nm(e.f==='open'?e.t:e.f)})[d.type]||nm(e.f)+' ← '+nm(e.t)}
function sub(e){const d=e.data;if(e.kind==='job')return d.title;
  const x=({in:e.t==='box'?'دخلت الصندوق':nm(e.t)+' استلمها',exp:e.f==='box'?'من الصندوق':'دفعها '+nm(e.f),adj:'بدون فلوس'})[d.type];return[x,d.note].filter(Boolean).join(' · ')}
function tag(e){if(!e.need)return'';if(e.dispute)return'<span class="tag no">عليها ملاحظة</span>';if(missing(e))return'<span class="tag">تنتظر سعر المعمل</span>';
  if(e.ok_ahmed&&e.ok_aziz)return'<span class="tag ok">مثبتة ✓</span>';return`<span class="tag">تنتظر ${ME_NAME[e.ok_ahmed?'aziz':'ahmed']}</span>`}
const days=k=>Math.round((Date.parse(today())-Date.parse(k))/864e5);
const age=a=>{const e=S.entries.filter(x=>posts(x).some(p=>p[0]===a||p[1]===a)).at(-1),n=days(e.date);if(e.data.type==='open')return'<small>رصيد من قبل بداية الدفتر</small>';return`<small class="${n>=30?'old':''}">آخر حركة ${n<1?'اليوم':n===1?'البارحة':`قبل ${n} يوم`}</small>`};
const PG=['home','log','acc','rep'];
const row=e=>{const sg=e.kind==='job'?'':e.t==='box'?'pos':e.f==='box'?'neg':'';
  return`<button class="row" data-open="${esc(e.id)}"><span><b>${esc(title(e))}</b><small>${esc(sub(e))}</small>${tag(e)}</span><span class="amt"><span class="n ${sg}">${sg==='neg'?'−':sg==='pos'?'+':''}${fmt(e.amt)}</span><small>${dmy(e.date)}</small></span></button>`};
// wording of Aziz's balance flips with the reader
const azLine=v=>v===0?'الحساب صافي':me()==='aziz'?(v>0?'عليك للمطبعة':'إلك على المطبعة'):(v>0?'عزيز عليه للمطبعة':'عزيز إله على المطبعة');
const owes=v=>v===0?'صافي':v>0?'عليه':'إله';

/* ---------- views ---------- */
const V={
home(){const b=balances(),az=b[AZ]||0,debt=Object.entries(b).filter(([a,v])=>a.startsWith('c:')&&v>0).reduce((s,x)=>s+x[1],0);
  const w=S.entries.filter(mine),t=S.entries.filter(theirs),can=w.filter(e=>!missing(e));
  let h=`<div class="bal"><button class="az" data-acc="${AZ}"><small>${azLine(az)}</small><b class="n">${fmt(Math.abs(az))}</b>${S.entries.some(missing)?'<small>الرقم راح يتغير: اكو شغلة بعدها بدون سعر المعمل</small>':''}</button>
  <button data-count><small>الصندوق هسه</small><b class="n ${b.box<0?'neg':''}">${fmt(b.box||0)}</b><small>اضغط حتى تعدّه</small></button>
  <button data-go="acc"><small>ديون الزبائن</small><b class="n">${fmt(debt)}</b><small>شوف الأسماء</small></button></div>`;
  const M=today().slice(0,7),E=S.entries.filter(e=>e.date.startsWith(M)&&e.data.type!=='open'),J=E.filter(e=>e.kind==='job'),wk=J.reduce((s,e)=>s+e.amt,0),pr=J.reduce((s,e)=>s+shares(e.data).press,0),xp=E.reduce((s,e)=>s+(e.t?.startsWith('x:')?e.amt:0)-(e.f?.startsWith('x:')?e.amt:0),0);
  h+=`<div class="mon" aria-label="هذا الشهر"><div><small>شغل هالشهر</small><b class="n">${fmt(wk)}</b></div><div><small>حصة المطبعة</small><b class="n">${fmt(pr)}</b></div><div><small>المصروفات</small><b class="n">${fmt(xp)}</b></div></div>`;
  if(w.length)h+=`<section class="wait"><h2>تنتظر منك (${w.length})</h2>${w.slice().reverse().map(row).join('')}${can.length>1?`<button class="btn main" data-okall>موافق على الكل (${can.length})</button>`:''}</section>`;
  if(t.length)h+=`<section class="wait"><h2>تنتظر ${ME_NAME[other()]} (${t.length})</h2>${t.slice(-4).reverse().map(row).join('')}<button class="btn" data-remind>ذكّره بالواتساب</button></section>`;
  const last=S.entries.slice().sort((a,c)=>c.at-a.at).slice(0,6);
  return h+`<h2 class="s">آخر التسجيلات</h2>${last.map(row).join('')||'<p class="empty">بعد ما اكو تسجيلات.</p>'}<button class="btn" data-go="log">شوف كل السجل</button><h2 class="s">الأدوات</h2><p class="hint" id="nh">${notifyHint()}</p><div class="tools"><button class="btn" data-notify>${V.sub?'جرّب الإشعار':'فعّل الإشعارات'}</button><button class="btn" data-backup>نسخة احتياطية (إكسل)</button><button class="btn" data-logout>تسجيل خروج</button></div>`},
log(){return`<div class="find"><input id="q" type="search" placeholder="دوّر باسم، شغل، أو مبلغ" aria-label="بحث بالسجل" value="${esc(V.q)}"></div><div class="chips" role="group" aria-label="فلتر">${[['all','الكل'],['job','الشغلات'],['move','الفلوس'],['box','الصندوق'],['wait','بعدها ما مثبتة']].map(([k,t])=>`<button data-flt="${k}"${k===V.f?' class="on" aria-pressed="true"':' aria-pressed="false"'}>${t}</button>`).join('')}</div><div id="ls">${V.list()}</div>`},q:'',f:'all',
list(){const f=V.f,q=norm(latin0(V.q)).toLowerCase(),qn=q.replace(/[,،]/g,'');
  const L=S.entries.filter(e=>(f==='all'||f===e.kind||(f==='box'&&(e.f==='box'||e.t==='box'))||(f==='wait'&&e.need&&!(e.ok_ahmed&&e.ok_aziz)))&&(!q||[title(e),sub(e),e.data.note].join(' ').toLowerCase().includes(q)||String(e.amt).includes(qn))).sort((a,b)=>b.date.localeCompare(a.date)||b.at-a.at);
  let h='',k='';for(const e of L.slice(0,300)){if(e.date!==k){k=e.date;h+=`<h2 class="s">${dmy(k)}</h2>`}h+=row(e)}
  return h||`<p class="empty">${q||f!=='all'?'ماكو شي يطابق البحث.':'بعد ما اكو تسجيلات. ابدأ بـ «+ شغلة».'}</p>`},
acc(){const b=balances(),line=(a,v)=>`<button class="row" data-acc="${esc(a)}"><span><b>${esc(nm(a))}</b>${a.startsWith('c:')&&v>0?age(a):''}</span><span class="amt"><span class="n ${v>0?'':v<0?'neg':''}">${fmt(Math.abs(v))}</span><small>${owes(v)}</small></span></button>`;
  const P=people().map(p=>['p:'+p,b['p:'+p]||0]),C=Object.entries(b).filter(([a])=>a.startsWith('c:')).sort((x,y)=>y[1]-x[1]);
  const live=C.filter(x=>x[1]!==0),zero=C.filter(x=>x[1]===0);
  return`<h2 class="s">الأشخاص</h2>${P.map(x=>line(...x)).join('')}<h2 class="s">الزبائن اللي بينا حساب</h2>${live.map(x=>line(...x)).join('')||'<p class="empty">كل الزبائن صافين.</p>'}${zero.length?`<h2 class="s">زبائن صافين</h2>${zero.map(x=>line(...x)).join('')}`:''}`},
rep(){const ms=[...new Set([today().slice(0,7),...S.entries.filter(e=>e.data.type!=='open').map(e=>e.date.slice(0,7))])].sort().reverse();
  if(!ms.includes(V.m))V.m=ms[0];const M=V.m,[y,mo]=M.split('-').map(Number),end=iso(new Date(y,mo,0)),E=S.entries.filter(e=>e.date.startsWith(M)),b=balances(end);
  const J=E.filter(e=>e.kind==='job'),sum=(a,f)=>a.reduce((s,e)=>s+f(e),0),work=sum(J,e=>e.amt),press=sum(J,e=>shares(e.data).press),fac=work-press;
  const got=sum(E.filter(e=>e.kind==='move'&&e.data.type==='in'),e=>e.amt),x={};
  for(const e of E)if(e.kind==='move'){if(e.t.startsWith('x:'))x[nm(e.t)]=(x[nm(e.t)]||0)+e.amt;if(e.f.startsWith('x:'))x[nm(e.f)]=(x[nm(e.f)]||0)-e.amt}
  const X=Object.entries(x).filter(v=>v[1]).sort((a,c)=>c[1]-a[1]),xs=X.reduce((s,v)=>s+v[1],0);
  const D=Object.entries(b).filter(([a,v])=>/^[cp]:/.test(a)&&v).sort((a,c)=>c[1]-a[1]);
  const tr=(a,v)=>`<tr><td>${a}</td><td class="n">${fmt(v)}</td></tr>`;
  const un=J.filter(e=>e.need&&!(e.ok_ahmed&&e.ok_aziz)).length;
  return`<div class="bar noprint"><label class="f">الشهر<select id="month">${ms.map(k=>`<option value="${k}"${k===M?' selected':''}>شهر ${+k.slice(5)} — ${k.slice(0,4)}</option>`).join('')}</select></label><button class="btn main" data-print>طباعة / PDF</button></div>
  <div id="ph"><img src="icon-180.png" alt=""><div><h1>تقرير حسابات شهر ${mo} — ${y}</h1>مطبعة السند للدعاية والإعلان</div></div>
  <div class="split"><div><small>ربح المطبعة بعد المصروفات</small><b class="n">${fmt(press-xs)}</b></div><div><small>الصندوق آخر الشهر</small><b class="n">${fmt(b.box||0)}</b></div>${un?`<p>${un} شغلة بعدها ما مثبتة بين أحمد وعزيز، فالأرقام ممكن تتغير.</p>`:''}</div>
  <h2 class="s">الشغل</h2><div class="scroll"><table><tbody>${tr('قيمة الشغل ('+J.length+' شغلة)',work)}${tr('حصة المعمل',fac)}${tr('حصة المطبعة',press)}${tr('المستلم من الزبائن',got)}</tbody></table></div>
  <h2 class="s">المصروفات</h2><div class="scroll"><table><tbody>${X.map(v=>tr(esc(v[0]),v[1])).join('')||'<tr><td>ماكو مصروفات</td></tr>'}</tbody><tfoot>${tr('المجموع',xs)}</tfoot></table></div>
  <h2 class="s">الأرصدة آخر الشهر</h2><div class="scroll"><table><tbody>${D.map(([a,v])=>`<tr><td>${esc(nm(a))}</td><td>${owes(v)}</td><td class="n">${fmt(Math.abs(v))}</td></tr>`).join('')}</tbody></table></div>
  <h2 class="s">شغلات الشهر</h2><div class="scroll"><table><thead><tr><th>الشغلة</th><th class="n">السعر</th><th class="n">المعمل</th><th class="n">المطبعة</th></tr></thead><tbody>${J.map(e=>{const s=shares(e.data);return`<tr><td><b>${esc(e.data.cust)}</b><br>${esc(e.data.title)} · ${dmy(e.date)}</td><td class="n">${fmt(e.amt)}</td><td class="n">${s.missing?'؟':fmt(s.factory)}</td><td class="n">${s.missing?'؟':fmt(s.press)}</td></tr>`}).join('')||'<tr><td colspan="4">ماكو شغلات بهالشهر</td></tr>'}</tbody></table></div>`}
};
function render(){if(!S.user)return;const v=PG.includes(location.hash.slice(1))?location.hash.slice(1):'home';const q=document.activeElement?.id==='q';$('#view').innerHTML=V[v]();if(q){const i=$('#q');i?.focus();i?.setSelectionRange(i.value.length,i.value.length)}
  $$('#nav a').forEach(a=>a.classList.toggle('on',a.hash==='#'+v));$('#who').textContent=ME_NAME[S.user];$('#nav').hidden=$('#fab').hidden=false;
  $('#custs').innerHTML=customers().map(c=>`<option value="${esc(c)}">`).join('');
  const n=S.entries.filter(mine).length;try{n?navigator.setAppBadge?.(n):navigator.clearAppBadge?.()}catch{}}
// last copy on this phone, so the book opens at once; removed on logout
const CK='daftar-cache',cache=()=>{try{localStorage.setItem(CK,JSON.stringify(S))}catch{}};
const warm=()=>{try{const c=JSON.parse(localStorage.getItem(CK)||'null');if(tok&&c?.user){S=c;render()}}catch{}};
async function load(quiet){if(!tok)return gate();
  try{if(!quiet)sync('· يحدّث…');const d=await api('state',{ver:S.ver});if(!d.same){S={...S,...d};cache();render()}sync('· متصل')}
  catch(e){if(e.code!=='login')sync(e.code==='net'?'· ماكو نت، المعروض آخر نسخة':'· خطأ')}}

/* ---------- gate ---------- */
function gate(){S={entries:[],hints:{},ver:null,user:null};$('#nav').hidden=$('#fab').hidden=true;sync('');$('#who').textContent='';
  const inv=new URLSearchParams(location.hash.slice(1)).get('i');
  $('#view').innerHTML=inv?`<form class="gate" id="g"><h2>اختار رمزك</h2><p class="hint">رمز إلك بس، 6 أو أكثر، أحرف إنكليزية أو أرقام أو الثنين. لا تنطيه لأحد، لأن موافقتك على الحسابات تتثبت بيه.</p><label class="f">الرمز<input id="p1" type="password" autocapitalize="none" autocorrect="off" spellcheck="false" maxlength="64" autocomplete="new-password" required></label><label class="f">عيد الرمز<input id="p2" type="password" autocapitalize="none" autocorrect="off" spellcheck="false" maxlength="64" autocomplete="new-password" required></label><label class="f sh"><input type="checkbox" id="shw"> شوف الرمز</label><p class="err" id="ge"></p><button class="btn main">حفظ ودخول</button></form>`
  :`<form class="gate" id="g"><h2>دخول</h2><fieldset><legend>منو انت؟</legend><div class="seg"><label><input type="radio" name="u" value="ahmed" required><span>أحمد</span></label><label><input type="radio" name="u" value="aziz"><span>عزيز</span></label></div></fieldset><label class="f">الرمز<input id="p1" type="password" autocapitalize="none" autocorrect="off" spellcheck="false" maxlength="64" autocomplete="current-password" required></label><label class="f sh"><input type="checkbox" id="shw"> شوف الرمز</label><p class="err" id="ge"></p><button class="btn main">دخول</button></form>`;
  $('#shw').onchange=e=>$$('#p1,#p2').forEach(i=>i.type=e.target.checked?'text':'password');
  $('#g').onsubmit=async ev=>{ev.preventDefault();const bt=$('#g button'),er=$('#ge'),p=code($('#p1').value);er.textContent='';
    if(inv&&p!==code($('#p2').value)){er.textContent='الرمزين مو نفس الشي';return}
    bt.disabled=true;try{const d=inv?await api('setpin',{invite:inv,pin:p}):await api('login',{user:new FormData(ev.target).get('u'),pin:p});keep(d.token);history.replaceState(null,'',location.pathname+'#home');await load()}
    catch(x){er.textContent=x.message;bt.disabled=false}}}

/* ---------- dialogs ---------- */

function closeDlg(){if(dlg.open)dlg.close()}
function show(t,h){dlg.innerHTML=`<div class="in"><div class="dh"><h2>${t}</h2><button type="button" data-close aria-label="إغلاق">×</button></div>${h}</div>`;if(!dlg.open)dlg.showModal();dlg.scrollTop=0;dlg.onclick=null}
const moneyF=(id,l,v,req=true)=>`<div class="money"><label class="f">${l}<input id="${id}" inputmode="numeric" class="m" autocomplete="off" value="${v==null||v===''?'':fmt(v)}"${req?' required':''}></label><button type="button" data-k="${id}" aria-label="ضيف ثلاث أصفار">000</button></div>`;
const seg=(name,l,opts,v)=>`<fieldset><legend>${l}</legend><div class="seg">${opts.map(([k,t])=>`<label><input type="radio" name="${name}" value="${esc(k)}"${k===v?' checked':''}><span>${esc(t)}</span></label>`).join('')}</div></fieldset>`;
const opt=(a,v)=>a.map(x=>`<option${x===v?' selected':''}>${esc(x)}</option>`).join('');
const dateF=v=>`<label class="f">التاريخ<input type="date" id="date" value="${v}" max="${today()}" required></label>`;
const noteF=v=>`<label class="f">ملاحظة (اختياري)<input id="note" maxlength="500" value="${esc(v||'')}"></label>`;
const foot=t=>`<p class="err" id="er"></p><div class="btns"><button class="btn main" id="sv">${t}</button></div>`;
const val=n=>dlg.querySelector(`[name=${n}]:checked`)?.value;
const receivers=()=>[['box','الصندوق'],...people().map(p=>['p:'+p,p])];
const knownCust=c=>!c||customers().includes(c);
dlg.addEventListener('input',e=>{if(e.target.classList.contains('m')){const v=num(e.target.value);if(v!=null&&!isNaN(v)){e.target.value=fmt(v)}}});
async function commit(body,msg){const er=$('#er'),b=$('#sv');er.textContent='';b.disabled=true;
  try{await api('save',body);closeDlg();toast(msg);await load(true)}
  catch(x){b.disabled=false;if(x.code==='neg'){if(confirm(x.message+'. معناها اكو فلوس دخلت وما تسجلت، أو المبلغ غلط.\n\nتسجلها رغم هذا؟'))return commit({...body,force:true},msg)}else if(x.code==='stale')load(true);er.textContent=x.message}}

function jobForm(e){const id=e?.id||uid(),pid=uid(),d=e?.data||{mode:'print',lines:[]};let lines=structuredClone(d.lines||[]);
  const last=it=>{for(const x of S.entries.slice().reverse())if(x.data.mode==='lines')for(const l of x.data.lines)if(l.item===it&&l.price!=null)return l.price;return S.hints[it]??null};
  show(e?'تعديل الشغلة':'شغلة جديدة',`<form id="jf"><label class="f">الزبون<input id="cust" list="custs" maxlength="60" autocomplete="off" required value="${esc(d.cust||'')}"></label><p class="hint" id="nc"></p>
  <label class="f">الشغل<input id="ttl" maxlength="200" required placeholder="مثلاً: فلكس + حديد 12 م" value="${esc(d.title||'')}"></label>${moneyF('total','السعر الكلي على الزبون',d.total)}
  ${seg('mode','شلون تنقسم؟',[['print','طبع بس'],['lines','بيها شغل معمل'],['pct','نسبة']],d.mode)}<div id="md"></div><div class="split" id="sp"></div>
  ${e?'':seg('paid','الزبون دفع؟',[['no','بعد ما دفع'],['all','دفع كله'],['part','دفع جزء']],'no')+'<div id="pd"></div>'}${dateF(e?.date||today())}${noteF(d.note)}${foot('حفظ')}</form>`);
  const read=()=>{const mode=val('mode'),j={cust:norm($('#cust').value),title:norm($('#ttl').value),total:num($('#total').value)||0,mode,note:norm($('#note').value)};
    if(mode==='lines')j.lines=lines;if(mode==='pct'){j.print=num($('#print').value)||0;j.pct=num($('#pct').value)||0}return j};
  const split=()=>{const j=read(),s=shares(j);$('#sp').innerHTML=`<div><small>للمطبعة</small><b class="n">${s.missing?'؟':fmt(s.press)}</b></div><div><small>للمعمل (عزيز)</small><b class="n">${s.missing&&!s.factory?'؟':fmt(s.factory)}</b></div>${s.missing?'<p>عزيز يكتب السعر الناقص من موبايله، وبعدها تتعدل القسمة وحدها.</p>':''}${s.press<0?'<p>حصة المعمل أكبر من سعر الشغلة! راجع الأرقام.</p>':''}`;$('#nc').textContent=knownCust(j.cust)?'':'اسم جديد. إذا الزبون موجود اختاره من القائمة حتى ما ينقسم حسابه.'};
  const mode=()=>{const m=val('mode'),b=$('#md');
    if(m==='lines'){if(!lines.length)lines=[{item:'حديد وتركيب',qty:1,unit:'م',price:null}];
      b.innerHTML=lines.map((l,i)=>{const p=last(l.item);return`<div class="line" data-i="${i}"><div class="w"><label>نوع شغل المعمل<input data-l="item" list="items" maxlength="60" value="${esc(l.item)}"></label><button type="button" data-rm aria-label="حذف السطر">×</button></div><label>العدد<input data-l="qty" inputmode="decimal" value="${esc(l.qty)}"></label><label>الوحدة<select data-l="unit">${opt(['م','قطعة','مقطوع'],l.unit)}</select></label><label>السعر<input data-l="price" inputmode="numeric" placeholder="عزيز يكتبه" value="${l.price==null?'':fmt(l.price)}"></label>${p!=null&&l.price==null?`<div class="w"><button type="button" class="btn" style="width:auto;color:inherit;font-size:15px" data-use="${p}">آخر سعر: ${fmt(p)}</button></div>`:''}</div>`}).join('')+`<datalist id="items">${ITEMS.map(x=>`<option value="${x}">`).join('')}</datalist><div class="btns"><button type="button" class="btn" data-add>+ سطر ثاني (بلاستك، فوم…)</button></div>`}
    else if(m==='pct')b.innerHTML=moneyF('print','شكد الطبع من السعر؟ (كله إلنا)',d.print??0,false)+`<label class="f">نسبتنا من الباقي %<input id="pct" inputmode="decimal" required value="${esc(d.pct??'')}"></label><p class="hint">مثل إعلان ضوئي إحنا جبنا زبونه: الطبع إلنا، وناخذ نسبة من الباقي، والزايد للمعمل.</p>`;
    else b.innerHTML='';split()};
  const paid=()=>{const p=val('paid'),b=$('#pd');if(!b)return;b.innerHTML=p==='no'?'':(p==='part'?moneyF('pamt','شكد دفع؟',''):'')+seg('rc','منو استلم الفلوس؟',receivers(),'box')};
  mode();dlg.onclick=ev=>{const t=ev.target.closest('button');if(!t)return;const i=t.closest('.line')?.dataset.i;
    if('add'in t.dataset){lines.push({item:'',qty:1,unit:'م',price:null});mode()}if('rm'in t.dataset){lines.splice(i,1);mode()}if(t.dataset.use){lines[i].price=+t.dataset.use;mode()}};
  $('#jf').oninput=ev=>{const k=ev.target.dataset.l;if(k){const l=lines[ev.target.closest('.line').dataset.i],v=ev.target.value;l[k]=k==='item'?v:k==='unit'?v:num(v);if(k==='price'&&l.price!=null&&!isNaN(l.price))ev.target.value=fmt(l.price)}
    if(ev.target.name==='mode')return mode();if(ev.target.name==='paid')return paid();split()};
  $('#jf').addEventListener('change',ev=>{if(ev.target.dataset.l==='item')mode()});
  $('#jf').onsubmit=ev=>{ev.preventDefault();const j=read(),er=$('#er');if(j.lines){j.lines=j.lines.map(l=>({...l,item:norm(l.item)}));if(j.lines.some(l=>!l.item||!(l.qty>0)||Number.isNaN(l.price))){er.textContent='كمّل نوع شغل المعمل والعدد';return}}
    const body={entry:{id,kind:'job',date:$('#date').value,data:j,rev:e?.rev}},p=val('paid');
    if(!e&&p!=='no'){const amt=p==='all'?j.total:num($('#pamt').value),t=val('rc'),f=custAcc(j.cust);if(f===t){er.textContent='الزبون هو نفسه اللي استلم. اختار «بعد ما دفع».';return}body.pay={id:pid,f,t,amt}}
    commit(body,'انحفظت الشغلة')}}

function moveForm(type,pre={},e){const id=e?.id||uid(),aid=uid();const T=[['in','زبون دفع'],['exp','مصروف'],['take','شخص أخذ'],['ret','شخص رجّع'],['adj','بدون فلوس']];
  show(e?'تعديل الحركة':'حركة فلوس',`<form id="mf">${e||pre.job?'':seg('ty','شنو صار؟',T,type)}<div id="bd"></div>${dateF(e?.date||today())}${noteF(pre.note)}${foot('حفظ')}</form>`);
  const ty=()=>val('ty')||type,ps=people();
  const pick=(l,v)=>`<label class="f">${l}<input id="who1" list="plist" autocomplete="off" maxlength="60" required value="${esc(v||'')}"></label><datalist id="plist">${ps.map(p=>`<option value="${esc(p)}">`).join('')}</datalist>`;
  const body=()=>{const t=ty(),a=moneyF('amt','المبلغ',pre.amt);$('#bd').innerHTML=
    t==='in'?`<label class="f">الزبون<input id="who1" list="custs" autocomplete="off" maxlength="60" required value="${esc(pre.who||'')}"${pre.job?' readonly':''}></label><p class="hint" id="nc"></p>${a}${seg('side','منو استلم الفلوس؟',receivers(),pre.side||'box')}`
    :t==='exp'?`<label class="f">على شنو؟<select id="cat">${opt([...new Set([...CATS,...(pre.cat?[pre.cat]:[])])],pre.cat)}</select></label>${a}${seg('side','منو دفعها؟',receivers(),pre.side||'box')}<p class="hint">إذا دفعها شخص من جيبه، تنكتب إله بحسابه والصندوق ما يتغير.</p>${e?'':seg('sh','اكو شخص عليه حصة منها؟ (مثل غداء بالنص)',[['','لا'],...ps.map(p=>['p:'+p,p])],'')+'<div id="shd"></div>'}`
    :t==='take'?pick('منو أخذ من الصندوق؟',pre.who)+a:t==='ret'?pick('منو رجّع للصندوق؟',pre.who)+a
    :`<label class="f">حساب منو؟<input id="who1" list="both" autocomplete="off" required value="${esc(pre.who||'')}"></label><datalist id="both">${[...new Set([...ps,...customers()])].map(p=>`<option value="${esc(p)}">`).join('')}</datalist>${a}${seg('side','المبلغ ينكتب…',[['for','إله (راتب، خصم، تنازلنا)'],['on','عليه (غرامة، تنازل إلنا)']],pre.side||'for')}<label class="f">السبب<select id="cat">${opt([...new Set(['رواتب','خصومات','غرامات','مولدة','متفرقات',...(pre.cat?[pre.cat]:[])])],pre.cat)}</select></label><p class="hint">هاي تعدّل الحساب بس. الصندوق ما يتحرك منها أبداً.</p>`};
  body();$('#mf').oninput=ev=>{if(ev.target.name==='ty'){pre={amt:num($('#amt')?.value)};body()}if($('#shd')){const w=val('sh'),a=num($('#amt').value)||0;if(ev.target.name==='sh')$('#shd').innerHTML=w?moneyF('sam','شكد حصته؟',Math.round(a/2)||'')+'<p class="hint" id="shn"></p>':'';if(ev.target.id==='amt'&&$('#sam')&&!$('#sam').dataset.own)$('#sam').value=fmt(Math.round(a/2));if(ev.target.id==='sam')ev.target.dataset.own=1;if($('#shn')){const s=num($('#sam').value)||0;$('#shn').textContent=`ينكتب ${fmt(s)} على ${nm(w)}، والمصروف على المطبعة ${fmt(a-s)}`}}if(ev.target.id==='who1'&&$('#nc'))$('#nc').textContent=knownCust(norm(ev.target.value))?'':'اسم جديد. إذا الزبون موجود اختاره من القائمة.'};
  $('#mf').onsubmit=ev=>{ev.preventDefault();const t=ty(),w=norm($('#who1')?.value),amt=num($('#amt').value),side=val('side'),cat=$('#cat')?.value;let f,to;
    if(t==='in'){f=custAcc(w);to=side}else if(t==='exp'){f=side;to='x:'+cat}else if(t==='take'){f='box';to='p:'+w}else if(t==='ret'){f='p:'+w;to='box'}
    else{const a=ps.includes(w)?'p:'+w:custAcc(w);if(!ps.includes(w)&&!knownCust(w)){$('#er').textContent='اختار الاسم من القائمة';return}[f,to]=side==='for'?[a,'x:'+cat]:['x:'+cat,a]}
    if(f===to){$('#er').textContent='نفس الشخص دفع واستلم. غيّر واحد منهم.';return}
    const sw=t==='exp'&&val('sh'),s=sw?num($('#sam').value):0;let also,net=amt;if(sw){if(!(s>0&&s<amt)){$('#er').textContent='الحصة لازم تكون أقل من المبلغ';return}net=amt-s;if(sw!==f)also={id:aid,t:sw,amt:s,note:cat+' '+fmt(amt)+(norm($('#note').value)?' — '+norm($('#note').value):'')}}
    commit({entry:{id,kind:'move',date:$('#date').value,f,t:to,amt:net,data:{type:t,note:norm($('#note').value),job:pre.job},rev:e?.rev},also},'انسجلت الحركة')}}
function fixForm(e){show('تعديل '+esc(title(e)),`<form id="xf">${moneyF('amt','المبلغ',e.amt)}${dateF(e.date)}${noteF(e.data.note)}${foot('حفظ')}</form>`);
  $('#xf').onsubmit=ev=>{ev.preventDefault();commit({entry:{id:e.id,kind:'move',date:$('#date').value,f:e.f,t:e.t,amt:num($('#amt').value),data:{...e.data,note:norm($('#note').value)},rev:e.rev}},'انحفظ التعديل')}}
function edit(e){if(e.kind==='job')return jobForm(e);const d=e.data,t=d.type,p={amt:e.amt,note:d.note,job:d.job};
  if(t==='in')return moveForm(t,{...p,who:nm(e.f),side:e.t},e);if(t==='exp')return moveForm(t,{...p,cat:nm(e.t),side:e.f},e);if(t==='take'&&e.f==='box')return moveForm(t,{...p,who:nm(e.t)},e);if(t==='ret')return moveForm(t,{...p,who:nm(e.f)},e);
  if(t==='adj'){const on=e.f.startsWith('x:');return moveForm(t,{...p,who:nm(on?e.t:e.f),side:on?'on':'for',cat:nm(on?e.f:e.t)},e)}fixForm(e)}

function detail(id){const e=S.entries.find(x=>x.id===id);if(!e)return;const d=e.data,pr=(a,v)=>`<div class="pair"><span>${a}</span><span>${v}</span></div>`;let h='';
  if(e.dispute){const x=JSON.parse(e.dispute);h+=`<div class="note"><b>ملاحظة ${ME_NAME[x.by]}:</b> ${esc(x.text)}</div>`}
  if(e.kind==='job'){const s=shares(d),pay=S.entries.filter(x=>x.data.job===id),got=pay.reduce((a,x)=>a+x.amt,0);
    h+=pr('الشغل',esc(d.title))+pr('السعر الكلي',N(d.total));
    if(d.mode==='lines')h+=d.lines.map(l=>pr(esc(l.item),l.price==null?`${esc(l.qty)} ${esc(l.unit)} × ؟`:`${esc(l.qty)} ${esc(l.unit)} × ${N(l.price)} = ${N(l.qty*l.price)}`)).join('');
    if(d.mode==='pct')h+=pr('الطبع',N(d.print))+pr('نسبتنا من الباقي',`<span class="n">${esc(d.pct)}%</span>`);
    h+=`<div class="split"><div><small>للمطبعة</small><b class="n">${s.missing?'؟':fmt(s.press)}</b></div><div><small>للمعمل (عزيز)</small><b class="n">${s.missing?'؟':fmt(s.factory)}</b></div></div>`;
    h+=pr('دفعات هالشغلة',pay.length?pay.map(x=>`${N(x.amt)} ${x.t==='box'?'للصندوق':'استلمها '+esc(nm(x.t))}`).join('<br>'):'ماكو');if(got<d.total&&d.cust!=='عزيز')h+=pr('الباقي منها',N(d.total-got))}
  else h+=pr('المبلغ',N(e.amt))+pr('من',esc(nm(e.f)))+pr('إلى',esc(nm(e.t)));
  h+=pr('التاريخ',dmy(e.date))+(d.note?pr('ملاحظة',esc(d.note)):'')+pr('سجّلها',ME_NAME[e.by])+(e.need?pr('الحالة',tag(e)):'');
  h+='<p class="err" id="er"></p><div class="btns">';
  if(mine(e)&&missing(e))h+='<button class="btn main" data-a="edit">اكتب سعر المعمل</button>';else if(mine(e))h+='<button class="btn main" data-a="ok">موافق ✓</button>';
  if(e.need&&!e.dispute)h+='<button class="btn" data-a="note">عندي ملاحظة</button>';
  if(e.kind==='job'&&d.cust!=='عزيز')h+='<button class="btn" data-a="pay">سجّل دفعة</button>';
  if(d.type==='in'&&e.f.startsWith('c:'))h+='<button class="btn" data-a="rcp">دز وصل للزبون</button>';
  h+='<button class="btn" data-a="edit">تعديل</button><button class="btn" data-a="log">منو غيّر شنو؟</button><button class="btn red" data-a="del">حذف</button></div><div id="lg"></div>';
  show(esc(title(e)),h);
  const go=async(f,m)=>{try{await f();closeDlg();toast(m);await load(true)}catch(x){if(x.code==='stale')load(true);$('#er').textContent=x.message;return x}};
  dlg.onclick=async ev=>{const a=ev.target.closest('[data-a]')?.dataset.a;
    if(a==='rcp'){const left=balances()[e.f]||0;wa(`السيد/ ${nm(e.f)} المحترم\n\nنؤيد استلام مبلغ ${fmt(e.amt)} دينار بتاريخ ${e.date.split('-').reverse().join('/')}${d.note?'، عن: '+d.note:''}.\nالرصيد المتبقي: ${fmt(Math.max(0,left))} دينار.\n\nمع الشكر والتقدير\nمطبعة السند للدعاية والإعلان`)}
    if(a==='edit')edit(e);if(a==='ok')go(async()=>{const r=await api('approve',{items:[{id,rev:e.rev}]});if(!r.done)throw Object.assign(new Error('تغيّرت قبل شوية، افتحها من جديد'),{code:'stale'})},'تثبتت ✓');
    if(a==='note'){const t=prompt('شنو الملاحظة؟ راح تطلع يم '+ME_NAME[other()]);if(t&&t.trim())go(()=>api('dispute',{id,text:t}),'وصلت الملاحظة')}
    if(a==='pay'){const got=S.entries.filter(x=>x.data.job===id).reduce((s,x)=>s+x.amt,0);moveForm('in',{who:d.cust,amt:Math.max(0,d.total-got)||'',note:d.title,job:id})}
    if(a==='del'&&confirm('تحذف «'+title(e)+'» '+fmt(e.amt)+'؟')){const x=await go(()=>api('del',{id,rev:e.rev}),'انحذفت');if(x?.code==='neg'&&confirm(x.message+'. تحذفها رغم هذا؟'))go(()=>api('del',{id,rev:e.rev,force:true}),'انحذفت')}
    if(a==='log'){const r=await api('history',{id}).catch(x=>({err:x.message}));if(r.err){$('#er').textContent=r.err;return}
      const A={add:'سجّلها',edit:'عدّلها',ok:'وافق عليها',note:'كتب ملاحظة',del:'حذفها'};
      $('#lg').innerHTML='<h2 class="s">التغييرات</h2>'+r.log.map(l=>{let x='';if(l.action==='edit'&&l.snap){const o={...l.snap,data:JSON.parse(l.snap.data)};x=o.kind==='job'?`قبلها: السعر ${fmt(o.amt)}، المعمل ${shares(o.data).missing?'؟':fmt(shares(o.data).factory)}`:`قبلها: ${fmt(o.amt)}`}if(l.action==='note')x=l.snap?.text||'';
        const t=new Date(l.at);return`<div class="pair"><span>${ME_NAME[l.user]||esc(l.user)} ${A[l.action]||''}<br>${esc(x)}</span><span class="n">${t.getDate()}/${t.getMonth()+1} ${pad(t.getHours())}:${pad(t.getMinutes())}</span></div>`}).join('')}}}

function account(a){let run=0;const L=[];for(const e of S.entries){let v=0;for(const[f,t,x]of posts(e)){if(t===a)v+=x;if(f===a)v-=x}if(v||(e.need&&missing(e)&&a===AZ)){run+=v;L.push([e,v,run])}}
  show('كشف حساب '+esc(nm(a)),`<div class="split"><div><small>${a===AZ?azLine(run):owes(run)}</small><b class="n">${fmt(Math.abs(run))}</b></div></div>
  <div class="btns"><button class="btn" data-a="wa">دز الكشف بالواتساب</button>${a.startsWith('c:')&&run>0?'<button class="btn" data-a="due">تذكير بالتسديد</button>':''}${a.startsWith('c:')?'<button class="btn" data-a="pay">سجّل دفعة</button>':''}</div><p class="err" id="er"></p>
  <div class="scroll" style="margin-top:12px"><table><thead><tr><th>الحركة</th><th class="n">عليه / إله</th><th class="n">الرصيد</th></tr></thead><tbody>${L.reverse().map(([e,v,r])=>`<tr><td><b>${esc(title(e))}</b><br>${esc(sub(e))} · ${dmy(e.date)}<br>${tag(e)}</td><td class="n ${v<0?'pos':''}">${v>0?'+':v<0?'−':''}${fmt(Math.abs(v))}</td><td class="n">${fmt(r)}</td></tr>`).join('')||'<tr><td colspan="3">ماكو حركات</td></tr>'}</tbody></table></div>`);
  dlg.onclick=ev=>{const x=ev.target.closest('[data-a]')?.dataset.a;if(x==='pay')moveForm('in',{who:nm(a)});if(x==='due')wa(`السيد/ ${nm(a)} المحترم\n\nتحية طيبة،\nنود تذكيركم بأن الرصيد المتبقي بذمتكم لدى مطبعة السند هو ${fmt(run)} دينار. نرجو التفضل بتسديده في الوقت المناسب لكم.\n\nمع الشكر والتقدير\nمطبعة السند للدعاية والإعلان`);
    if(x==='wa')wa(`كشف حساب ${nm(a)} — مطبعة السند\nلغاية ${dmy(today())}\n\n`+L.slice(0,25).reverse().map(([e,v])=>`• ${dmy(e.date)}: ${e.kind==='job'?e.data.title:title(e)} ${v>0?'+':'−'}${fmt(Math.abs(v))}`).join('\n')+`\n\nالصافي: ${fmt(Math.abs(run))} ${owes(run)}`)}}
const wa=t=>window.open('https://wa.me/?text='+encodeURIComponent(t),'_blank','noopener');
function countForm(){const id=uid();show('عدّ الصندوق',`<form id="cf"><p class="hint">عدّ الفلوس اللي بالصندوق واكتب المبلغ. إذا اكو فرق تعرفه اليوم، مو آخر الشهر.</p>${moneyF('amt','الموجود فعلاً','')}${foot('قارن')}<div id="cr"></div></form>`);
  const go=async rec=>{const c=num($('#amt').value);try{$('#er').textContent='';const r=await api('count',{id,date:today(),counted:c,record:rec});if(r.done){closeDlg();toast(r.diff?'انسجل الفرق والصندوق مطابق':'مطابق تماماً ✓');return load(true)}
    $('#cr').innerHTML=`<div class="note"><b>${r.diff>0?'زايد':'ناقص'} ${N(Math.abs(r.diff))}</b><br>بالدفتر ${N(r.box)} والموجود ${N(c)}. فكّر أول: اكو شي انصرف أو دخل وما تسجل؟</div><div class="btns"><button type="button" class="btn main" data-close>أسجل اللي ناسيه</button><button type="button" class="btn" id="rec">سجّله فرق صندوق</button></div>`;$('#rec').onclick=()=>go(true)}catch(x){$('#er').textContent=x.message}};
  $('#cf').onsubmit=ev=>{ev.preventDefault();go(false)}}

/* ---------- notifications and backup ---------- */
const canPush=()=>'serviceWorker'in navigator&&'PushManager'in window&&'Notification'in window,ios=/iphone|ipad|ipod/i.test(navigator.userAgent),app=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
function notifyHint(){return V.sub?'الإشعارات شغالة على هالجهاز.':!canPush()?(ios&&!app?'حتى توصلك إشعارات بالآيفون: من Safari ضيف الدفتر للشاشة الرئيسية، وافتحه من الأيقونة.':'هذا المتصفح ما يدعم الإشعارات.'):'فعّل الإشعارات حتى يوصلك خبر من ينتظر شي موافقتك، حتى لو الدفتر مسكّر.'}
async function checkSub(){if(!canPush()||Notification.permission!=='granted')return;const r=await navigator.serviceWorker.getRegistration(),s=await r?.pushManager.getSubscription();if(s&&tok){V.sub=true;api('sub',{endpoint:s.endpoint}).catch(()=>{});if(S.user)render()}}
async function notify(b){if(!canPush())return toast(notifyHint());b.disabled=true;
  try{if(V.sub){const r=await api('testpush');toast(r.sent.some(x=>x>=200&&x<300)?'اندز، ثواني ويوصلك':'ما وصل. أطفي الإشعارات من المتصفح وفعّلها من جديد')}
    else{if(await Notification.requestPermission()!=='granted')return toast('الإشعارات مرفوضة. فعّلها من إعدادات المتصفح لهالموقع');const g=await navigator.serviceWorker.ready,k=Uint8Array.from(atob(S.vapid.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));const s=await g.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:k});await api('sub',{endpoint:s.endpoint});V.sub=true;toast('تفعّلت الإشعارات ✓');render()}}
  catch(x){toast(x.code?x.message:'ما تفعّلت، جرّب مرة ثانية')}finally{b.disabled=false}}
function backup(){const c=v=>{v=String(v??'');if(/^[=+@-]/.test(v)&&isNaN(v))v="'"+v;return'"'+v.replace(/"/g,'""')+'"'};
  const R=[['التاريخ','النوع','الاسم','التفاصيل','المبلغ','من','إلى','حصة المطبعة','حصة المعمل','مثبتة','سجّلها']];for(const e of S.entries){const s=e.kind==='job'?shares(e.data):null;R.push([e.date,s?'شغلة':'حركة',title(e),sub(e),e.amt,s?'':nm(e.f),s?'':nm(e.t),s?s.press:'',s?(s.missing?'ناقص سعر':s.factory):'',e.need?(e.ok_ahmed&&e.ok_aziz?'نعم':'لا'):'',ME_NAME[e.by]])}
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+R.map(r=>r.map(c).join(',')).join('\r\n')],{type:'text/csv'}));a.download='دفتر السند '+today()+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}

/* ---------- events ---------- */
document.addEventListener('click',async ev=>{const t=ev.target.closest('button');if(!t)return;const d=t.dataset;
  if('close'in d)closeDlg();if(d.k){const i=$('#'+d.k),v=num(i.value);if(v){i.value=fmt(v*1000);i.dispatchEvent(new Event('input',{bubbles:true}))}}
  if(d.new)d.new==='job'?jobForm():moveForm('in');if(d.open)detail(d.open);if(d.acc)account(d.acc);if(d.go)location.hash=d.go;if('count'in d)countForm();if('print'in d)print();if(d.flt){V.f=d.flt;render()}if('notify'in d)notify(t);if('backup'in d)backup();
  if('remind'in d){const n=S.entries.filter(theirs).length;wa(`اكو ${n} حساب بدفتر السند ينتظر موافقتك:\nhttps://alsanad-print.github.io/daftar/`)}
  if('okall'in d){const w=S.entries.filter(e=>mine(e)&&!missing(e)&&!e.dispute);if(!w.length)return toast('افتح اللي عليها ملاحظة وحدة وحدة');if(!confirm(`توافق على ${w.length} تسجيل؟`))return;t.disabled=true;try{const r=await api('approve',{items:w.map(e=>({id:e.id,rev:e.rev}))});toast('تثبتت '+r.done);await load(true)}catch(x){toast(x.message);t.disabled=false}}
  if('logout'in d&&confirm('تطلع من هالجهاز؟')){await api('logout').catch(()=>{});keep('');gate()}});
document.addEventListener('input',e=>{if(e.target.id==='q'){V.q=e.target.value;$('#ls').innerHTML=V.list()}});
document.addEventListener('change',e=>{if(e.target.id==='month'){V.m=e.target.value;render()}});
addEventListener('hashchange',()=>{if(new URLSearchParams(location.hash.slice(1)).get('i')){keep('');gate()}else{const go=()=>{render();scrollTo(0,0)};document.startViewTransition&&!document.hidden?document.startViewTransition(go):go()}});
// swipe between the tabs
let sx,sy,sk;addEventListener('touchstart',e=>{const t=e.touches[0];sx=t.clientX;sy=t.clientY;sk=e.touches.length>1||dlg.open||!S.user||e.target.closest('.scroll,.chips,input,select')||sx<24||sx>innerWidth-24},{passive:true});
addEventListener('touchend',e=>{if(sk)return;const t=e.changedTouches[0],dx=t.clientX-sx;if(Math.abs(dx)<80||Math.abs(t.clientY-sy)>45)return;const i=Math.max(0,PG.indexOf(location.hash.slice(1)))+(dx>0?1:-1);if(PG[i])location.hash=PG[i]},{passive:true});
setInterval(()=>{if(!document.hidden&&tok&&!dlg.open)load(true)},45000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&tok&&!dlg.open)load(true)});
if('serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(checkSub).catch(()=>{});
if(new URLSearchParams(location.hash.slice(1)).get('i')){keep('');gate()}else{warm();load()}
