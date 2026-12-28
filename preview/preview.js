import { CONFIG, LANGS } from '../js/data.js';
const $ = s => document.querySelector(s), esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const T = {
  ar: { h: 'شاهد لوحتك قبل تصنيعها', name: 'اسم المحل', def: 'اسم محلك', type: 'نوع اللوحة', light: 'لون الإضاءة', warm: 'شمسي', white: 'أبيض', color: 'لون الكتابة', back: 'لون الخلفية', line2: 'سطر إضافي (اختياري)', send: 'إرسال عبر واتساب', save: 'حفظ الصورة', day: 'نهار', night: 'ليل', scene: 'مشهد جاهز', photo: 'صورة محلك', none: 'بدون خلفية',
    types: { lit3d: ['حروف بارزة ضوئية', 'مضيئة'], box: ['بوكس ضوئي فلكس', 'مضيئة'], flat3d: ['حروف بارزة', 'بدون إضاءة'], flex: ['واجهة فلكس', 'بدون إضاءة'] },
    note: 'معاينة تقريبية للشكل. يُصمَّم خط اسم محلك خصيصاً بالتواصل معك، وتُعتمد القياسات والألوان النهائية بعد المعاينة. تبقى صورة محلك في هاتفك ولا تُرفع إلى أي خادم.',
    hintS: 'اضغط «صورة محلك» لتركيب اللوحة على واجهتك.', hintP: 'اسحب النقاط البيضاء إلى زوايا مكان اللوحة، والنقطة الذهبية لتحريكها.', sent: 'حُفظت الصورة في جهازك. أرفقها في محادثة واتساب.', bad: 'تعذّر فتح الصورة. جرّب صورة أخرى.',
    msg: 'مرحباً، أودّ الاستفسار عن لوحة بالمواصفات الآتية:', approx: 'معاينة تقريبية', move: 'تحريك اللوحة', corner: 'زاوية', custom: 'لون آخر' },
  en: { h: 'See your sign before it is made', name: 'Shop name', def: 'Your shop', type: 'Sign type', light: 'Light colour', warm: 'Warm', white: 'White', color: 'Lettering colour', back: 'Background colour', line2: 'Extra line (optional)', send: 'Send on WhatsApp', save: 'Save image', day: 'Day', night: 'Night', scene: 'Sample shop', photo: 'Your shop photo', none: 'No background',
    types: { lit3d: ['Raised letters', 'Illuminated'], box: ['Flex light box', 'Illuminated'], flat3d: ['Raised letters', 'Not illuminated'], flex: ['Flex fascia', 'Not illuminated'] },
    note: 'An approximate preview. The lettering is designed for your shop together with you. Final sizes and colours are confirmed after a site visit. Your photo stays on your phone and is not uploaded anywhere.',
    hintS: 'Tap “Your shop photo” to place the sign on your own storefront.', hintP: 'Drag the white dots to the corners of the sign area, and the gold dot to move it.', sent: 'The image was saved to your device. Attach it in the WhatsApp chat.', bad: 'The photo could not be opened. Try another one.',
    msg: 'Hello, I would like to ask about a sign with these details:', approx: 'Approximate preview', move: 'Move sign', corner: 'Corner', custom: 'Another colour' },
  ku: { h: 'تابلۆکەت ببینە پێش دروستکردنی', name: 'ناوی دوکان', def: 'ناوی دوکانت', type: 'جۆری تابلۆ', light: 'ڕەنگی ڕووناکی', warm: 'گەرم', white: 'سپی', color: 'ڕەنگی نووسین', back: 'ڕەنگی پاشبنەما', line2: 'دێڕێکی زیادە (ئارەزوومەندانە)', send: 'ناردن بە واتساپ', save: 'پاشەکەوتکردنی وێنە', day: 'ڕۆژ', night: 'شەو', scene: 'دیمەنی ئامادە', photo: 'وێنەی دوکانت', none: 'بێ پاشبنەما',
    types: { lit3d: ['پیتی بەرجەستە', 'بە ڕووناکی'], box: ['بۆکسی فلێکس', 'بە ڕووناکی'], flat3d: ['پیتی بەرجەستە', 'بێ ڕووناکی'], flex: ['ڕووکاری فلێکس', 'بێ ڕووناکی'] },
    note: 'بینینێکی نزیکەییە. فۆنتی ناوی دوکانەکەت بە تایبەتی و بە هاوکاری خۆت دیزاین دەکرێت. پێوانە و ڕەنگی کۆتایی دوای سەردان پەسەند دەکرێن. وێنەکەت لە مۆبایلەکەت دەمێنێتەوە و بار ناکرێت.',
    hintS: 'کرتە لە «وێنەی دوکانت» بکە بۆ دانانی تابلۆکە لەسەر ڕووکارەکەت.', hintP: 'خاڵە سپییەکان ڕابکێشە بۆ گۆشەکانی شوێنی تابلۆکە، و خاڵە زێڕینەکە بۆ جوڵاندنی.', sent: 'وێنەکە پاشەکەوت کرا. لە واتساپ هاوپێچی بکە.', bad: 'وێنەکە نەکرایەوە. وێنەیەکی تر تاقی بکەوە.',
    msg: 'سڵاو، دەمەوێت پرسیار بکەم دەربارەی تابلۆیەک بەم تایبەتمەندییانە:', approx: 'بینینی نزیکەیی', move: 'جوڵاندنی تابلۆ', corner: 'گۆشە', custom: 'ڕەنگێکی تر' },
};
const FONT = ['Baloo Bhaijaan 2', 800];
const LIGHT = { warm: '#FFC46B', white: '#FFFFFF' }, INK = ['#FFFFFF', '#D9A441', '#C9CDD0', '#111416', '#D93A2F', '#14806B'], BACK = [null, '#0F4A46', '#14171A', '#B3261E', '#123E7C', '#F4F1E8', '#E2A72E'];
const SCENE_Q = [[17.91, 26.31], [84.02, 30.55], [84.02, 48.82], [17.91, 46.76]];
let lang = 'ar'; try { const l = new URLSearchParams(location.search).get('lang') || localStorage.getItem('alsanad-lang'); if (T[l]) lang = l; } catch (e) {}
const S = { name: '', line2: '', type: 'lit3d', light: LIGHT.warm, ink: INK[0], back: null, night: true, photo: null, q: null };
const t = k => T[lang][k] ?? T.ar[k];
const cv = $('#cv'), cx = cv.getContext('2d'); const IMG = {};
const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
const isLit = () => S.type === 'lit3d' || S.type === 'box';
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, k) => { const x = rgb(a), y = rgb(b); return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * k)).join()})`; };
const lum = h => { const [r, g, b] = rgb(h); return (r * .3 + g * .59 + b * .11) / 255; };
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

/* ---- the flat sign: a base layer and a light layer, with a margin for the glow */
const M = 220;
function sign(aspect) {
  const W = 1300, H = Math.max(120, Math.round(W / aspect)), base = mk(W + 2 * M, H + 2 * M), glow = mk(W + 2 * M, H + 2 * M), b = base.getContext('2d'), g = glow.getContext('2d');
  const [fam, wt] = FONT, text = S.name.trim() || t('def'), l2 = S.line2.trim(), raised = S.type.endsWith('3d'), lit = isLit(), on = lit && S.night;
  const ff = `"${fam}","Noto Kufi Arabic","Montserrat",sans-serif`; let fs = H * (l2 ? .56 : .72);
  b.font = `${wt} ${fs}px ${ff}`; let m = b.measureText(text); const k = Math.min(1, W * .88 / m.width); fs *= k; const font = `${wt} ${fs}px ${ff}`; b.font = font; m = b.measureText(text);
  const up = m.actualBoundingBoxAscent, dn = m.actualBoundingBoxDescent, room = H * (l2 ? .66 : .84), fit = Math.min(1, room / (up + dn)); let fz = fs * fit; const F = `${wt} ${fz}px ${ff}`;
  const x = M + W / 2, cy = M + H * (l2 ? .40 : .5), y = cy + (up - dn) * fit / 2;
  const F2 = `700 ${H * .15}px "Baloo Bhaijaan 2","Noto Kufi Arabic","Montserrat",sans-serif`, y2 = M + H * .90;
  for (const c of [b, g]) { c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.direction = lang === 'en' ? 'ltr' : 'rtl'; }
  const put = (c, dx = 0, dy = 0) => { c.font = F; c.fillText(text, x + dx, y + dy); if (l2) { c.font = F2; c.fillText(l2, x + dx, y2 + dy, W * .9); } };
  const back = S.back || (raised ? null : '#0F4A46'), face = lit && raised ? S.light : S.ink;
  // panel
  if (back) {
    b.save(); if (!on || raised) { b.shadowColor = 'rgba(0,0,0,.5)'; b.shadowBlur = 24; b.shadowOffsetY = 10; }
    b.fillStyle = back; b.fillRect(M, M, W, H); b.restore();
    const gr = b.createLinearGradient(0, M, 0, M + H); gr.addColorStop(0, 'rgba(255,255,255,.10)'); gr.addColorStop(.5, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(0,0,0,.14)'); b.fillStyle = gr; b.fillRect(M, M, W, H);
    if (on && raised) { b.fillStyle = 'rgba(8,12,24,.52)'; b.fillRect(M, M, W, H); }
    if (S.type === 'box') { b.strokeStyle = '#8E9699'; b.lineWidth = Math.max(5, H * .035); b.strokeRect(M, M, W, H); }
    if (S.type === 'flex') { b.strokeStyle = 'rgba(0,0,0,.35)'; b.lineWidth = 3; b.strokeRect(M, M, W, H); }
  }
  // lettering
  const d = Math.max(4, fz * .055);
  if (raised) {
    b.save(); b.fillStyle = 'rgba(0,0,0,.55)'; b.shadowColor = 'rgba(0,0,0,.7)'; b.shadowBlur = d * 2.2; put(b, d * 1.5, d * 1.9); b.restore();
    const sd = lit ? '#8b8f91' : mix(face, '#000000', .42); for (let i = Math.ceil(d); i > 0; i--) { b.fillStyle = i > d * .7 ? mix(lit ? '#8b8f91' : face, '#000000', .55) : sd; put(b, i, i * .75); }
    b.fillStyle = lit ? (S.night ? mix(S.light, '#FFFFFF', .72) : mix(S.light, '#F1EFE9', .6)) : face; put(b);
  } else { b.fillStyle = S.ink; put(b); }
  // light
  if (on && raised) {
    g.fillStyle = S.light; g.shadowColor = S.light; for (const r of [fz * .10, fz * .28, fz * .65]) { g.shadowBlur = r; put(g); }
    g.globalAlpha = 1;
  } else if (on) {
    g.save(); g.globalAlpha = .9; g.shadowColor = back; g.shadowBlur = 120; g.fillStyle = back; g.fillRect(M, M, W, H); g.restore();
    const r = g.createRadialGradient(x, M + H / 2, 0, x, M + H / 2, W * .55); r.addColorStop(0, 'rgba(255,255,255,.30)'); r.addColorStop(1, 'rgba(255,255,255,.06)'); g.fillStyle = r; g.fillRect(M, M, W, H);
  }
  // unlit signs fall into the dark at night
  if (S.night && !lit) { b.globalCompositeOperation = 'source-atop'; b.fillStyle = 'rgba(10,14,26,.62)'; b.fillRect(0, 0, base.width, base.height); b.globalCompositeOperation = 'source-over'; }
  return { base, glow: on ? glow : null, W, H };
}

/* ---- perspective: unit square -> quad, drawn as small affine triangles */
function homography(q) {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q, dx1 = x1 - x2, dx2 = x3 - x2, sx = x0 - x1 + x2 - x3, dy1 = y1 - y2, dy2 = y3 - y2, sy = y0 - y1 + y2 - y3, D = dx1 * dy2 - dx2 * dy1 || 1e-9;
  const g = (sx * dy2 - dx2 * sy) / D, h = (dx1 * sy - sx * dy1) / D, a = x1 - x0 + g * x1, b = x3 - x0 + h * x3, d = y1 - y0 + g * y1, e = y3 - y0 + h * y3;
  return (u, v) => { const w = Math.max(.05, g * u + h * v + 1); return [(a * u + b * v + x0) / w, (d * u + e * v + y0) / w]; };
}
function tri(c, im, s, d) {
  const [[sx0, sy0], [sx1, sy1], [sx2, sy2]] = s, [[x0, y0], [x1, y1], [x2, y2]] = d, D = (sx1 - sx0) * (sy2 - sy0) - (sx2 - sx0) * (sy1 - sy0); if (!D) return;
  const a = ((x1 - x0) * (sy2 - sy0) - (x2 - x0) * (sy1 - sy0)) / D, b = ((x2 - x0) * (sx1 - sx0) - (x1 - x0) * (sx2 - sx0)) / D, e = ((y1 - y0) * (sy2 - sy0) - (y2 - y0) * (sy1 - sy0)) / D, f = ((y2 - y0) * (sx1 - sx0) - (y1 - y0) * (sx2 - sx0)) / D;
  const mx = (x0 + x1 + x2) / 3, my = (y0 + y1 + y2) / 3, o = p => { const l = Math.hypot(p[0] - mx, p[1] - my) || 1; return [p[0] + (p[0] - mx) / l * .8, p[1] + (p[1] - my) / l * .8]; };
  c.save(); c.beginPath(); c.moveTo(...o(d[0])); c.lineTo(...o(d[1])); c.lineTo(...o(d[2])); c.clip(); c.setTransform(a, e, b, f, x0 - a * sx0 - b * sy0, y0 - e * sx0 - f * sy0); c.drawImage(im, 0, 0); c.restore();
}
function warp(im, H, W, h) {   // onto its own layer, so overlaps never double up
  const c = mk(cv.width, cv.height), x = c.getContext('2d'), nx = 14, ny = 6, u = i => i / nx * im.width, v = j => j / ny * im.height, P = (i, j) => H((u(i) - M) / W, (v(j) - M) / h);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const s = [[u(i), v(j)], [u(i + 1), v(j)], [u(i + 1), v(j + 1)], [u(i), v(j + 1)]], d = [P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)]; tri(x, im, [s[0], s[1], s[2]], [d[0], d[1], d[2]]); tri(x, im, [s[0], s[2], s[3]], [d[0], d[2], d[3]]); }
  return c;
}
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
let raf; const draw = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(paint); };
function paint() {
  const bg = S.photo || IMG[S.night ? 'night' : 'day']; if (!bg) return;
  const w = S.photo ? S.photo.width : 1600, h = S.photo ? S.photo.height : 1000; if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  cx.globalCompositeOperation = 'source-over'; cx.drawImage(bg, 0, 0, w, h);
  if (S.photo && S.night) { cx.globalCompositeOperation = 'multiply'; cx.fillStyle = '#4d5675'; cx.fillRect(0, 0, w, h); cx.globalCompositeOperation = 'source-over'; }
  const q = (S.photo ? S.q : SCENE_Q).map(([a, b]) => [a / 100 * w, b / 100 * h]), asp = Math.min(14, Math.max(.4, (dist(q[0], q[1]) + dist(q[3], q[2])) / (dist(q[0], q[3]) + dist(q[1], q[2]) || 1)));
  const s = sign(asp), H = homography(q);
  cx.drawImage(warp(s.base, H, s.W, s.H), 0, 0);
  if (s.glow) { cx.globalCompositeOperation = 'screen'; cx.globalAlpha = S.type === 'box' ? .55 : .8; cx.drawImage(warp(s.glow, H, s.W, s.H), 0, 0); cx.globalAlpha = 1; cx.globalCompositeOperation = 'source-over'; }
  const f = Math.round(Math.min(w, h) * .026), mg = f; cx.font = `600 ${f}px "Baloo Bhaijaan 2","Noto Kufi Arabic",sans-serif`; cx.textBaseline = 'middle';
  if (IMG.logo) { const lh = f * 2.1, lw = lh * IMG.logo.width / IMG.logo.height; cx.fillStyle = 'rgba(11,27,31,.62)'; cx.textAlign = 'left'; const tw = cx.measureText(t('approx')).width; cx.fillRect(w - lw - tw - mg * 4, h - lh - mg * 2, lw + tw + mg * 4, lh + mg * 2); cx.drawImage(IMG.logo, w - lw - mg, h - lh - mg, lw, lh); cx.fillStyle = '#fff'; cx.fillText(t('approx'), w - lw - tw - mg * 2.4, h - lh / 2 - mg); }
  if (S.photo) place();
}

/* ---- corner handles on the customer's own photo */
const HD = $('#handles');
function place() {
  const r = cv.getBoundingClientRect(), k = Math.min(r.width / cv.width, r.height / cv.height), iw = cv.width * k, ih = cv.height * k, ox = (r.width - iw) / 2, oy = (r.height - ih) / 2;
  const mid = [0, 1].map(i => S.q.reduce((a, p) => a + p[i], 0) / 4); [...S.q, mid].forEach((p, i) => { const e = HD.children[i]; e.style.left = ox + p[0] / 100 * iw + 'px'; e.style.top = oy + p[1] / 100 * ih + 'px'; }); HD._k = [iw, ih];
}
function handles() {
  HD.innerHTML = [0, 1, 2, 3].map(i => `<button class="hd" data-h="${i}" aria-label="${t('corner')} ${i + 1}"></button>`).join('') + `<button class="hd mid" data-h="4" aria-label="${t('move')}"></button>`;
}
const cl = v => Math.min(100, Math.max(0, v));
function nudge(i, dx, dy) { if (i < 4) S.q[i] = [cl(S.q[i][0] + dx), cl(S.q[i][1] + dy)]; else { const lim = (a, d) => Math.min(100 - Math.max(...a), Math.max(-Math.min(...a), d)); const x = lim(S.q.map(p => p[0]), dx), y = lim(S.q.map(p => p[1]), dy); S.q = S.q.map(p => [p[0] + x, p[1] + y]); } draw(); }
HD.addEventListener('pointerdown', e => { const b = e.target.closest('.hd'); if (!b) return; e.preventDefault(); b.focus({ preventScroll: true }); b.setPointerCapture(e.pointerId); let x = e.clientX, y = e.clientY; const mv = v => { nudge(+b.dataset.h, (v.clientX - x) / HD._k[0] * 100, (v.clientY - y) / HD._k[1] * 100); x = v.clientX; y = v.clientY; }, up = () => { b.removeEventListener('pointermove', mv); b.removeEventListener('pointerup', up); b.removeEventListener('pointercancel', up); }; b.addEventListener('pointermove', mv); b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); });
HD.addEventListener('keydown', e => { const d = { ArrowLeft: [-.5, 0], ArrowRight: [.5, 0], ArrowUp: [0, -.5], ArrowDown: [0, .5] }[e.key], b = e.target.closest('.hd'); if (d && b) { e.preventDefault(); nudge(+b.dataset.h, ...d); } });
addEventListener('resize', () => { if (S.photo) place(); });

/* ---- controls */
function ui() {
  const L = LANGS.find(l => l.id === lang); document.documentElement.lang = L.html; document.documentElement.dir = L.dir;
  document.querySelectorAll('[data-t]').forEach(e => e.textContent = t(e.dataset.t));
  $('#langs').innerHTML = LANGS.map(l => `<button data-l="${l.id}" class="${l.id === lang ? 'on' : ''}">${l.short}</button>`).join('');
  $('#name').placeholder = t('def'); const on = (a, b) => a === b ? 'class="on" aria-pressed="true"' : 'aria-pressed="false"';
  $('#types').innerHTML = Object.entries(t('types')).map(([k, [a, b]]) => `<button data-type="${k}" ${on(k, S.type)}>${a}<small>${b}</small></button>`).join('');
  const lit3 = S.type === 'lit3d'; $('#cLeg').textContent = t(lit3 ? 'light' : 'color');
  const sw = (list, k, cur) => list.map(c => c ? `<button data-${k}="${c}" ${on(c, cur)} style="background:${c}" aria-label="${c}"></button>` : '').join('') + `<label title="${t('custom')}" class="${list.includes(cur) || !cur ? '' : 'on'}"><input type="color" data-pick="${k}" value="${cur || '#0f4a46'}" aria-label="${t('custom')}"></label>`;
  $('#fg').className = lit3 ? 'lights' : 'sw';
  $('#fg').innerHTML = lit3 ? Object.entries(LIGHT).map(([k, c]) => `<button data-light="${c}" ${on(c, S.light)}><i style="background:${c};box-shadow:0 0 14px ${c}"></i>${t(k)}</button>`).join('') : sw(INK, 'ink', S.ink);
  $('#bg').innerHTML = (S.type.endsWith('3d') ? `<button data-back="" ${on(null, S.back)} style="width:auto;border-radius:22px;padding:0 14px;font-size:14px">${t('none')}</button>` : '') + sw(BACK, 'back', S.back || (S.type.endsWith('3d') ? null : '#0F4A46'));
  $('#time').innerHTML = [['day', false], ['night', true]].map(([k, v]) => `<button data-time="${v}" ${on(v, S.night)}>${t(k)}</button>`).join('');
  $('#useScene').textContent = t('scene'); $('#takePhoto').textContent = t('photo'); $('#useScene').className = S.photo ? '' : 'on'; $('#takePhoto').className = S.photo ? 'on' : '';
  $('#hint').textContent = t(S.photo ? 'hintP' : 'hintS'); HD.hidden = !S.photo; $('#stage').classList.toggle('photo', !!S.photo); if (S.photo) handles();
  draw();
}
async function font() { const [f, w] = FONT; try { await document.fonts.load(`${w} 40px "${f}"`, S.name || t('def')); } catch (e) {} draw(); }
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.l) { lang = d.l; try { localStorage.setItem('alsanad-lang', lang); } catch (x) {} ui(); }
  else if (d.type) { S.type = d.type; if (isLit()) S.night = true; ui(); }
  else if (d.light) { S.light = d.light; ui(); } else if (d.ink) { S.ink = d.ink; ui(); }
  else if (d.back !== undefined) { S.back = d.back || null; ui(); }
  else if (d.time) { S.night = d.time === 'true'; ui(); }
});
document.addEventListener('input', e => { const k = e.target.dataset.pick; if (k) { S[k] = e.target.value; draw(); } });
document.addEventListener('change', e => { if (e.target.dataset.pick) ui(); });
$('#name').addEventListener('input', e => { S.name = e.target.value; draw(); }); $('#line2').addEventListener('input', e => { S.line2 = e.target.value; draw(); });
$('#takePhoto').onclick = () => $('#file').click(); $('#useScene').onclick = () => { S.photo = null; ui(); };
$('#file').onchange = async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return; const u = URL.createObjectURL(f);
  try { const i = await load(u), k = Math.min(1, 1600 / Math.max(i.naturalWidth, i.naturalHeight)), c = mk(Math.round(i.naturalWidth * k), Math.round(i.naturalHeight * k)); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); S.photo = c; const hh = 60 * c.width / c.height / 4.5 / 2; S.q = [[20, 35 - hh], [80, 35 - hh], [80, 35 + hh], [20, 35 + hh]].map(p => p.map(cl)); ui(); count('preview-photo'); }
  catch (x) { $('#hint').textContent = t('bad'); } finally { URL.revokeObjectURL(u); }
};
const count = n => { try { window.goatcounter?.count?.({ path: n, title: n, event: true }); } catch (e) {} };
const blob = () => new Promise(r => { paint(); cv.toBlob(r, 'image/jpeg', .9); });
async function save() { const b = await blob(), a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'alsanad-preview.jpg'; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
$('#save').onclick = () => { save(); count('preview-save'); };
$('#wa').onclick = async () => {
  const [a, b] = t('types')[S.type], c = S.type === 'lit3d' ? [t('light'), t(S.light === LIGHT.white ? 'white' : 'warm')] : [t('color'), S.ink];
  const m = [t('msg'), `${t('name')}: ${S.name.trim() || '-'}`, `${t('type')}: ${a} (${b})`, `${c[0]}: ${c[1]}`, S.back ? `${t('back')}: ${S.back}` : '', S.line2.trim() ? `${t('line2')}: ${S.line2.trim()}` : ''].filter(Boolean).join('\n');
  const w = window.open('', '_blank'); await save(); $('#hint').textContent = t('sent'); count('preview-whatsapp'); const u = `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(m)}`; if (w) w.location = u; else location.href = u;
};
(async () => {
  try { const n0 = new URLSearchParams(location.search).get('name'); if (n0) $('#name').value = S.name = n0.slice(0, 28); } catch (e) {}
  ui(); const n = load('../assets/preview/night.webp').then(i => { IMG.night = i; draw(); }), d = load('../assets/preview/day.webp').then(i => { IMG.day = i; draw(); }); load('../assets/logo-secondary-white.png').then(i => { IMG.logo = i; draw(); });
  font(); document.fonts.load('700 30px "Noto Kufi Arabic"', 'اب').then(draw, () => {}); await Promise.allSettled([n, d]);
})();
