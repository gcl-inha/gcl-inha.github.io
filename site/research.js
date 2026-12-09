// Research page: a fan of covers on each theme pillar, the covers beside each theme, and the paper sheet.
{
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const EN = window.LANG === 'en', P = window.PAPERS, AX = EN ? window.AXES_EN : window.AXES;
const year = p => +((p.short || p.venue).match(/\d{4}/) || [0])[0];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const byId = Object.fromEntries(P.map(p => [p.id, p]));
const ofAxis = k => P.filter(p => p.axis === k || (p.also || []).includes(k)).sort((a, b) => year(b) - year(a));   // a paper may belong to more than one theme
const axesOf = p => [p.axis, ...(p.also || [])].map(k => AX[k]).join(' · ');
const clHTML = p => `<span class="cl" aria-hidden="true"><b data-tight="${esc(p.tight || '')}">${esc(p.name)}</b><i>${esc(p.short)}</i></span>`;
// a long name gives way to its short form, then to smaller lettering
const fitCL = (root) => root.querySelectorAll('.cl b').forEach(b => { b.style.fontSize = ''; const full = b.dataset.full || (b.dataset.full = b.textContent); b.textContent = full; if (b.scrollWidth > b.clientWidth + 1 && b.dataset.tight) b.textContent = b.dataset.tight; let fs = parseFloat(getComputedStyle(b).fontSize); while (b.scrollWidth > b.clientWidth + 1 && fs > 9) { fs -= .5; b.style.fontSize = fs + 'px'; } const i = b.nextElementSibling; if (i) { i.style.fontSize = ''; let vs = parseFloat(getComputedStyle(i).fontSize); while (i.scrollWidth > i.clientWidth + 1 && vs > 8) { vs -= .5; i.style.fontSize = vs + 'px'; } } });

const CV = [];
// the pillars: up to four covers of the theme, fanned like cards in a hand
document.querySelectorAll('.fan').forEach(box => {
  const list = ofAxis(box.dataset.axis).slice(0, 4), n = list.length;
  box.innerHTML = list.map((p, i) => { const k = n > 1 ? i / (n - 1) - .5 : 0; return `<canvas style="--x:${(k * 92).toFixed(1)}px;--r:${(k * 22).toFixed(1)}deg;z-index:${10 - Math.abs(Math.round(k * 4))}" aria-hidden="true"></canvas>`; }).join('');
  box.querySelectorAll('canvas').forEach((cv, i) => CV.push({ cv, p: list[i], fan: true }));
});
// under each theme: a row of its covers, newest first, to slide through
document.querySelectorAll('.slider').forEach(sl => {
  const track = sl.querySelector('.track'), list = ofAxis(sl.dataset.axis);
  track.innerHTML = list.map(p => `<button type="button" data-id="${esc(p.id)}" aria-label="${esc(p.name)}, ${esc(p.venue)}"><span class="cv"><canvas></canvas>${clHTML(p)}</span></button>`).join('');
  track.querySelectorAll('button').forEach(b => CV.push({ b, cv: b.querySelector('canvas'), p: byId[b.dataset.id], t0: 0, on: false }));
  const prev = sl.querySelector('.prev'), next = sl.querySelector('.next'), step = () => track.clientWidth * .8;
  const upd = () => { prev.hidden = track.scrollLeft < 4; next.hidden = track.scrollLeft + track.clientWidth > track.scrollWidth - 4; };
  prev.addEventListener('click', () => track.scrollBy({ left: -step() })); next.addEventListener('click', () => track.scrollBy({ left: step() }));
  track.addEventListener('scroll', upd, { passive: true }); new ResizeObserver(upd).observe(track); upd();
});
// the side list follows the theme in view
const links = [...document.querySelectorAll('.rside a')];
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) links.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id)); }), { rootMargin: '-35% 0px -60% 0px' });
document.querySelectorAll('.theme').forEach(t => io.observe(t));
// small covers keep the layout of a 300-px cover and are drawn straight at the screen's resolution, so lines and lettering stay sharp
const BW = 300;
function draw(o, e, t, still) {
  const w = o.cv.clientWidth, h = o.cv.clientHeight, d = Math.min(devicePixelRatio || 1, 3); if (!w) return;
  if (o.cv.width !== Math.round(w * d) || o.cv.height !== Math.round(h * d)) { o.cv.width = Math.round(w * d); o.cv.height = Math.round(h * d); }   // check both: a 150-px card on a 2x screen already has the default width of 300
  const vw = Math.max(w, BW), vh = vw * h / w, k = o.cv.width / vw, c = o.cv.getContext('2d');
  c.setTransform(k, 0, 0, k, 0, 0); c.globalAlpha = 1; c.clearRect(0, 0, vw, vh); COVERS.scale(300 / w); COVERS.render(c, vw, vh, o.p.id, e, t, still || reduce);
}
const still = o => draw(o, 0, 3.2, true);
// a cover plays its process while the pointer is on it, and settles back to its finished picture when the pointer leaves
CV.filter(o => o.b).forEach(o => {
  o.b.addEventListener('pointerenter', () => { if (!reduce) { o.on = true; o.t0 = performance.now(); } });
  o.b.addEventListener('pointerleave', () => { o.on = false; still(o); });
  o.b.addEventListener('click', () => openSheet(o.p));
});
function frame(now) {
  requestAnimationFrame(frame);
  for (const o of CV) if (o.on) draw(o, Math.min(now - o.t0, COVERS.cycle(o.p.id) - 900), now / 1000);
  if (S) draw({ cv: S.cv, p: S.p }, now - S.t0, now / 1000);
}

// the sheet
const modal = document.getElementById('modal'), sheet = document.getElementById('sheet'); let S = null;
function openSheet(p) {
  sheet.innerHTML = `<div class="cv"><canvas aria-hidden="true"></canvas>${clHTML(p)}</div><div><button type="button" class="x" aria-label="${EN ? 'Close' : '닫기'}">×</button><p class="axis">${esc(axesOf(p))}</p><h3 id="m-t">${esc(p.name)}</h3><p class="venue">${esc(p.venue)}</p><p class="ttl">${esc(p.title)}</p><p class="line">${esc(EN ? p.en : p.line)}</p>${p.url ? `<a class="go" href="${esc(p.url)}">${EN ? 'Read the paper →' : '논문 보기 →'}</a>` : ''}</div>`;
  sheet.querySelector('.x').addEventListener('click', close);
  S = { p, cv: sheet.querySelector('canvas'), t0: performance.now() }; modal.classList.add('show'); requestAnimationFrame(() => fitCL(sheet)); modal.setAttribute('aria-hidden', 'false'); sheet.querySelector('.x').focus();
}
function close() { modal.classList.remove('show'); modal.setAttribute('aria-hidden', 'true'); S = null; }
modal.addEventListener('click', e => { if (e.target === modal) close(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });

const FACES = ['400 14px Newsreader', '500 14px Newsreader', '400 10px Montserrat', '500 10px Montserrat', '600 10px Montserrat', '700 10px Montserrat'];
Promise.all([document.fonts.ready, ...FACES.map(f => document.fonts.load(f).catch(() => {})), COVERS.preload()]).then(() => {
  const all = () => { CV.forEach(still); fitCL(document); }; all(); new ResizeObserver(all).observe(document.body); requestAnimationFrame(frame);
});
}
