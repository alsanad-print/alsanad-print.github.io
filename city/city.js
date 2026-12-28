import { CONFIG, LANGS } from '../js/data.js';
const $ = s => document.querySelector(s), esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const SEG = 24, N = 169, STOPS = 8, TRAVEL = .9, DWELL = .5;
/* sign rectangles at each stop, % of the frame: written by Blender */
const QD = [null,[27.5,23.7,73.2,46.4],[25.9,11.7,71.8,46.4],[29.3,12.6,70.2,46.4],[31.4,12,69,46.4],[25.9,26.5,74.9,46.5],[25.9,20.1,73.3,46.5],[10.6,25.1,89.4,55.4]], QM = [null,[16.6,38.3,84.4,49],[14.3,32.7,82.3,49],[19.4,33.1,80,49],[22.4,32.8,78.1,49],[14.2,39.6,87,49],[14.3,36.7,84.6,49],[9.5,41.9,90.5,51.7]];
const T = {
  ar: { next: 'المحل التالي', prev: 'المحل السابق', like: 'طلب لوحة مشابهة', real: 'صورة العمل المنفَّذ', more: 'جميع الأعمال', go: 'عرض اللوحة', nameP: 'اسم محلك', track: 'تتبّع الطلب', codeP: 'رمز الطلب', order: 'تقديم طلب', msg: 'مرحباً، أودّ طلب لوحة مشابهة للوحة: ',
    s: [['شارع الحروف المضيئة', 'مرّر للأسفل للسير بين لوحات من أعمال السند.'], ['صيدلية الكرم', 'حروف بارزة مضيئة على اليكوبوند.'], ['جلول فون', 'حروف بارزة مضيئة على مشبك حديد.'], ['مختبر محمد علي الجانبي', 'اليكوبوند محفور بإنارة خلفية.'], ['فيفو سنتر سند', 'حروف بارزة مضيئة على اليكوبوند.'], ['هذا المحل يحمل اسمك', 'اكتب اسم محلك وشاهد لوحته قبل تصنيعها.'], ['صيدلية سانين', 'بوكس ضوئي بواجهة فلكس.'], ['السند للدعاية والإعلان', 'من التصميم إلى التركيب. أدخل رمز طلبك لمعرفة مرحلته.']] },
  en: { next: 'Next shop', prev: 'Previous shop', like: 'Request a similar sign', real: 'Photo of the finished work', more: 'All works', go: 'Show my sign', nameP: 'Your shop name', track: 'Track order', codeP: 'Order code', order: 'Place an order', msg: 'Hello, I would like a sign similar to: ',
    s: [['The street of lit letters', 'Scroll down to walk past signs made by Al-Sanad.'], ['Al-Karam Pharmacy', 'Illuminated raised letters on aluminium composite.'], ['Jalloul Phone', 'Illuminated raised letters on an iron grille.'], ['Mohammed Ali Al-Janibi Laboratory', 'Routed aluminium composite, lit from behind.'], ['vivo Sanad Center', 'Illuminated raised letters on aluminium composite.'], ['This shop carries your name', 'Type your shop name and see its sign before it is made.'], ['Sanin Pharmacy', 'Light box with a flex face.'], ['Al-Sanad Printing & Advertising', 'From design to installation. Enter your order code to see its stage.']] },
  ku: { next: 'دوکانی دواتر', prev: 'دوکانی پێشوو', like: 'داواکردنی تابلۆیەکی هاوشێوە', real: 'وێنەی کارە جێبەجێکراوەکە', more: 'هەموو کارەکان', go: 'تابلۆکەم پیشان بدە', nameP: 'ناوی دوکانت', track: 'بەدواداچوونی داواکاری', codeP: 'کۆدی داواکاری', order: 'پێشکەشکردنی داواکاری', msg: 'سڵاو، تابلۆیەکی هاوشێوەی ئەمەم دەوێت: ',
    s: [['شەقامی پیتە ڕووناکەکان', 'بەرەو خوارەوە بڕۆ بۆ گەڕان لەنێو تابلۆکانی سەنەد.'], ['دەرمانخانەی الکرم', 'پیتی بەرجەستەی ڕووناک لەسەر ئەلیکۆبۆند.'], ['جلول فۆن', 'پیتی بەرجەستەی ڕووناک لەسەر تۆڕی ئاسن.'], ['تاقیگەی محمد علي الجانبي', 'ئەلیکۆبۆندی هەڵکۆڵراو بە ڕووناکی لە پشتەوە.'], ['ڤیڤۆ سەنتەر سەنەد', 'پیتی بەرجەستەی ڕووناک لەسەر ئەلیکۆبۆند.'], ['ئەم دوکانە ناوی تۆی لەسەرە', 'ناوی دوکانت بنووسە و تابلۆکەی ببینە پێش دروستکردنی.'], ['دەرمانخانەی سانین', 'بۆکسی ڕووناکی بە ڕووی فلێکس.'], ['سەنەد بۆ ڕیکلام', 'لە دیزاینەوە تا دامەزراندن. کۆدی داواکارییەکەت بنووسە بۆ زانینی قۆناغەکەی.']] },
};
const REAL = { 4: '../projects/#p-vivo-sanad-center' };
let lang = 'ar'; try { const l = new URLSearchParams(location.search).get('lang') || localStorage.getItem('alsanad-lang'); if (T[l]) lang = l; } catch (e) {}
const t = k => T[lang][k], calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const cv = $('#cv'), cx = cv.getContext('2d'), walk = $('#walk');
const unit = () => innerHeight, total = TRAVEL * (STOPS - 1) + DWELL * STOPS;
walk.style.height = `calc(${total * 100}vh + 100vh)`;
const stopY = i => (i * (TRAVEL + DWELL) + DWELL / 2) * walkUnit();
const walkUnit = () => (walk.offsetHeight - innerHeight) / total;

/* ---- frames: stops first, then finer and finer steps, so any position has something close to show */
let set = null, im = [], got = 0, gen = 0;
const pick = () => innerWidth / innerHeight < .8 ? 'm' : 'd';
function order() { const o = [], seen = new Set(), add = i => { if (i < N && !seen.has(i)) { seen.add(i); o.push(i); } }; for (const s of [SEG, 12, 6, 3, 1]) for (let i = 0; i < N; i += s) add(i); return o; }
function start() {
  const k = pick(); if (k === set) return; set = k; const g = ++gen; im = []; got = 0; $('#ld').className = 'ld'; const q = calm ? order().slice(0, STOPS) : order(); let p = 0;
  const one = () => { if (g !== gen || p >= q.length) return; const i = q[p++], x = new Image(); x.decoding = 'async'; const fin = ok => { if (g !== gen) return; if (ok) { im[i] = x; drawn = -1; } got++; $('#ld i').style.width = got / q.length * 100 + '%'; if (got >= q.length) $('#ld').classList.add('done'); one(); }; x.onload = () => fin(true); x.onerror = () => fin(false); x.src = `../assets/city/${k}/${String(i).padStart(3, '0')}.webp`; };
  for (let n = 0; n < 6; n++) one();
}
const near = f => { for (let d = 0; d < N; d++) { if (im[f - d]) return f - d; if (im[f + d]) return f + d; } return -1; };
let box = [0, 0, 1, 1];
function size() { const r = Math.min(devicePixelRatio || 1, 2); cv.width = innerWidth * r; cv.height = cv.clientHeight * r; drawn = -1; }

/* ---- scroll position -> frame, eased so a wheel notch plays the frames in between */
let cur = 0, drawn = -1, at = -1, last = 0;
function target() { const u = Math.min(total, Math.max(0, scrollY / walkUnit())), i = Math.min(STOPS - 1, Math.floor(u / (TRAVEL + DWELL))), r = u - i * (TRAVEL + DWELL); return Math.min(N - 1, i * SEG + (r <= DWELL ? 0 : (r - DWELL) / TRAVEL * SEG)); }
function tick(now) {
  const g = target(), ease = 1 - Math.exp(-Math.min(250, now - last) / 95); last = now; cur = calm ? Math.round(g / SEG) * SEG : Math.abs(g - cur) < .3 ? g : cur + (g - cur) * ease;
  const f = Math.round(cur), n = near(f);
  if (n >= 0 && n !== drawn) { drawn = n; const x = im[n], w = cv.width, h = cv.height, k = Math.max(w / x.naturalWidth, h / x.naturalHeight), W = x.naturalWidth * k, H = x.naturalHeight * k; box = [(w - W) / 2 / w, (h - H) / 2 / h, W / w, H / h]; cx.imageSmoothingQuality = 'high'; cx.drawImage(x, box[0] * w, box[1] * h, W, H); }
  const s = Math.round(cur / SEG), on = Math.abs(cur - s * SEG) < 5; if ((on ? s : -1) !== at) { at = on ? s : -1; show(s, on); } else if (on) hot(s);
  requestAnimationFrame(tick);
}
function hot(s) {
  const q = (set === 'm' ? QM : QD)[s], h = $('#hot'); if (!q || !link(s)) { h.hidden = true; return; }
  h.hidden = false; const P = (x, i) => (box[i] + x / 100 * box[i + 2]) * 100; h.style.cssText = `left:${P(q[0], 0)}%;top:${P(q[1], 1)}%;width:${P(q[2], 0) - P(q[0], 0)}%;height:${P(q[3], 1) - P(q[1], 1)}%`;
}
const wa = s => `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(t('msg') + t('s')[s][0])}`;
const link = s => s === 5 ? '../preview/' : s === 7 ? '../order/' : s ? REAL[s] || wa(s) : '';
function show(s, on) {
  const c = $('#cap'); c.classList.toggle('off', !on); if (!on) { $('#hot').hidden = true; return; }
  const [a, b] = t('s')[s], H = s ? 'h2' : 'h1', B = (h, l, g) => `<a class="btn ${g ? 'g' : ''}" href="${h}" ${h.startsWith('http') ? 'target="_blank" rel="noopener"' : ''}>${l}</a>`;
  if (c.dataset.k !== s + lang) {
    c.dataset.k = s + lang;
    c.innerHTML = `<${H}>${esc(a)}</${H}><p>${esc(b)}</p>` + (s === 0 ? '' : s === 5 ? `<form data-f="name"><input maxlength="28" placeholder="${esc(t('nameP'))}" aria-label="${esc(t('nameP'))}"><button class="btn g">${t('go')}</button></form>` :
      s === 7 ? `<form data-f="code"><input dir="ltr" maxlength="14" placeholder="${esc(t('codeP'))}" aria-label="${esc(t('codeP'))}"><button class="btn g">${t('track')}</button></form><div class="b">${B('../order/', t('order'))}${B('../projects/', t('more'))}</div>` :
      `<div class="b">${REAL[s] ? B(REAL[s], t('real'), 1) + B(wa(s), t('like')) : B(wa(s), t('like'), 1)}</div>`);
  }
  const h = $('#hot'), u = link(s); if (u) { h.href = u; h.setAttribute('aria-label', a); if (u.startsWith('http')) { h.target = '_blank'; h.rel = 'noopener'; } else { h.removeAttribute('target'); } } hot(s);
  document.querySelectorAll('#dots button').forEach((d, i) => { d.classList.toggle('on', i === s); d.setAttribute('aria-current', i === s); }); $('#prev').disabled = s === 0; $('#next').disabled = s === STOPS - 1;
}
/* a steady walk between stops; native smooth scrolling would rush it */
let anim;
function goTo(i) { i = Math.min(STOPS - 1, Math.max(0, i)); const a = scrollY, b = stopY(i), d = calm ? 0 : Math.min(3200, 900 + 1100 * Math.abs(b - a) / ((TRAVEL + DWELL) * walkUnit())), t0 = performance.now(); cancelAnimationFrame(anim); if (!d) { scrollTo(0, b); return; } const st = n => { const u = Math.min(1, (n - t0) / d); scrollTo(0, a + (b - a) * (u < .5 ? 2 * u * u : 1 - 2 * (1 - u) * (1 - u))); if (u < 1) anim = requestAnimationFrame(st); }; anim = requestAnimationFrame(st); }
for (const e of ['wheel', 'touchstart']) addEventListener(e, () => cancelAnimationFrame(anim), { passive: true });
const here = () => Math.round(target() / SEG);
function ui() {
  const L = LANGS.find(l => l.id === lang); document.documentElement.lang = L.html; document.documentElement.dir = L.dir; const rtl = L.dir === 'rtl', ar = r => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${r ? 'M9 5l7 7-7 7' : 'M15 5l-7 7 7 7'}"/></svg>`;
  $('#langs').innerHTML = LANGS.map(l => `<button data-l="${l.id}" class="${l.id === lang ? 'on' : ''}">${l.short}</button>`).join('');
  $('#prev').innerHTML = ar(rtl); $('#next').innerHTML = ar(!rtl); $('#prev').setAttribute('aria-label', t('prev')); $('#next').setAttribute('aria-label', t('next'));
  $('#dots').innerHTML = t('s').map(([a], i) => `<button data-i="${i}" aria-label="${esc(a)}"></button>`).join(''); cv.setAttribute('aria-label', t('s')[0][0]); at = -2;
}
document.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.l) { lang = b.dataset.l; try { localStorage.setItem('alsanad-lang', lang); } catch (x) {} ui(); } else if (b.dataset.i) goTo(+b.dataset.i); else if (b.id === 'next') goTo(here() + 1); else if (b.id === 'prev') goTo(here() - 1); });
document.addEventListener('submit', e => { e.preventDefault(); const v = e.target.querySelector('input').value.trim(); if (e.target.dataset.f === 'name') location.href = '../preview/?name=' + encodeURIComponent(v); else if (v) location.href = '../tour.html#track-' + encodeURIComponent(v.toUpperCase()); });
addEventListener('resize', () => { size(); start(); });
ui(); size(); start(); requestAnimationFrame(tick);
