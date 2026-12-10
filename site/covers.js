// Research covers in the style of the Patina and PDM project pages, now built from each paper's own result images.
// Every cover: a vertical gradient ground, the paper's image as a print or material, a process that relates to
// the method, and two small captions. draw(c, W, H, p, t): c is scaled to CSS pixels, p in [0, 1], t in seconds.
window.COVERS = (() => {   // every card follows one grammar (see 'the card grammar' below), and most have a motion of their own
  const rand = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const ease = (x) => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  const seg = (p, a, b) => ease(cl((p - a) / (b - a)));
  const DARK = 'rgba(30,28,40,.62)', LIGHT = 'rgba(255,255,255,.8)';
  function makeNoise(seed) {
    const r = rand(seed), N = 64, g = new Float32Array(N * N); for (let i = 0; i < g.length; i++) g[i] = r();
    const s = (t) => t * t * (3 - 2 * t), at = (x, y) => g[((y & (N - 1)) * N) + (x & (N - 1))];
    const v = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), xf = s(x - xi), yf = s(y - yi), a = at(xi, yi), b = at(xi + 1, yi), c = at(xi, yi + 1), d = at(xi + 1, yi + 1); return a + (b - a) * xf + (c - a) * yf + (a - b - c + d) * xf * yf; };
    return (x, y) => { let f = 0, amp = .5, fr = 1; for (let o = 0; o < 4; o++) { f += amp * v(x * fr, y * fr); amp *= .5; fr *= 2.03; } return f / .94; };
  }
  // Grounds come from the paper's theme: one colour family per theme, and within it each cover has its own hue and depth,
  // so a theme reads as a series of related prints rather than one flat colour. [hue, saturation, depth]
  const FAMILY = { leaderboard: [244, 32, 2], pdm: [250, 34, 0], patina: [266, 30, 2], beyond: [238, 36, 1], recipe: [278, 26, 2], tmm: [290, 30, 0], impasto: [304, 32, 1],
    refocus: [204, 40, 1], diffblender: [218, 44, 0], decor: [228, 34, 2],
    webtoonme: [344, 36, 1], stylecomposer: [356, 38, 0], dreamstyler: [10, 40, 2], cartoon: [24, 44, 1], aespa: [38, 46, 0],
    warehouse: [136, 26, 1], t2lf: [152, 32, 0], cutblur: [168, 24, 2], carn: [184, 36, 1] };
  let GID = null;
  // ---------------- the card grammar ----------------
  // Every card has the same parts in the same places: one square stage for the main picture; under it, one band with a single
  // supporting element (a big number, pills, reference chips or sliders); a status badge on the stage's top-right corner when
  // the method checks or protects something; then the label. Grounds are light pastels, one hue per card, like Toss Bank's cards.
  function ground(c, W, H) {
    const [h] = FAMILY[GID] || [220], s = h > 28 && h < 70 ? 86 : 70;   // yellows need more saturation to read as a colour
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, `hsl(${h},${s}%,89%)`); g.addColorStop(.6, `hsl(${h},${s}%,93.5%)`); g.addColorStop(1, `hsl(${h},${s - 10}%,97%)`); c.fillStyle = g; c.fillRect(0, 0, W, H);
    const q = c.createRadialGradient(W * .5, H * .32, 0, W * .5, H * .32, W * .8); q.addColorStop(0, 'rgba(255,255,255,.42)'); q.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = q; c.fillRect(0, 0, W, H);
  }
  let K = 1;   // lettering scale: a card drawn small gets larger lettering, and its side notes give way
  const CS = (W) => Math.round(W * .14 * Math.min(K, 1.25));   // the size of a chip in the band
  const STAGE = (W, H) => { const w = Math.round(W * .74); return { x: Math.round((W - w) / 2), y: Math.round(H * .07), w, h: w, r: w * .085 }; };
  const bandY = (W, H) => { const S = STAGE(W, H), F = fz(W); return Math.round(S.y + S.h + F * (.9 + .95 * Math.min(K, 1.6))); };   // close under the picture
  const fz = (W) => Math.max(8, Math.round(W * .04));
  const TBLUE = '#3182F6', TRED = '#F04452';
  const accent = (L = 40) => `hsl(${(FAMILY[GID] || [220])[0]},60%,${L}%)`;
  const tint = (a = .14) => `hsla(${(FAMILY[GID] || [220])[0]},75%,52%,${a})`;
  const pop = (x) => x <= 0 ? 0 : x >= 1 ? 1 : 1.12 * Math.sin(x * Math.PI / 2) - .12 * Math.sin(x * Math.PI);   // grows with a small overshoot
  function stage(c, S, fill = '#fff') { c.save(); c.shadowColor = 'rgba(40,40,90,.16)'; c.shadowBlur = S.w * .16; c.shadowOffsetY = S.w * .05; c.fillStyle = fill; rr(c, S.x, S.y, S.w, S.h, S.r); c.fill(); c.restore(); }
  function inStage(c, S) { c.save(); rr(c, S.x, S.y, S.w, S.h, S.r); c.clip(); }   // the caller restores
  function tick(c, x, y, r, good) { c.beginPath(); if (good) { c.moveTo(x - r * .4, y + r * .02); c.lineTo(x - r * .1, y + r * .32); c.lineTo(x + r * .42, y - r * .28); } else { const q = r * .34; c.moveTo(x - q, y - q); c.lineTo(x + q, y + q); c.moveTo(x + q, y - q); c.lineTo(x - q, y + q); } c.stroke(); }
  function badge(c, S, good, k, F, a = 1) { if (k <= 0 || a <= 0) return; const G = F * Math.min(K, 1.3), r = G * 1.05 * pop(k), x = S.x + S.w - G * 1.55, y = S.y + G * 1.55;
    c.save(); c.globalAlpha = a * Math.min(1, k * 2); c.shadowColor = 'rgba(0,40,120,.28)'; c.shadowBlur = 8; c.fillStyle = good ? TBLUE : TRED; c.beginPath(); c.arc(x, y, r, 0, 6.2832); c.fill(); c.restore();
    c.save(); c.globalAlpha = a * Math.min(1, k * 2); if (good === 'shield') { c.fillStyle = '#fff'; shieldPath(c, x, y - r * .02, r * .5); c.fill(); } else { c.strokeStyle = '#fff'; c.lineWidth = Math.max(1.6, r * .2); c.lineCap = 'round'; c.lineJoin = 'round'; tick(c, x, y, r, good); } c.restore(); }
  function tag(c, S, text, F, a = 1, right = false) {   // a small white pill in the stage's top corner
    if (a <= 0) return; F *= Math.min(K, 1.4); c.save(); c.globalAlpha = a; c.font = `500 ${Math.round(F * .8)}px Montserrat, sans-serif`; const w = c.measureText(text).width + F * 1.1, h = F * 1.6, x = right ? S.x + S.w - w - F * .55 : S.x + F * .55, y = S.y + F * .55;
    c.fillStyle = 'rgba(255,255,255,.93)'; rr(c, x, y, w, h, h / 2); c.fill(); c.fillStyle = INK; c.textBaseline = 'middle'; c.fillText(text, x + F * .55, y + h / 2 + .5); c.restore(); }
  function pill(c, x, y, text, F, a = 1, o = {}) {   // centred on the band's line; returns its right edge. o.wd fixes the width, with the text centred in it
    F *= K; c.save(); c.font = `${o.w || 500} ${Math.round(F * .92)}px Montserrat, sans-serif`; const ic = o.icon ? F * 1.15 : 0, tw = c.measureText(text).width, w = o.wd || tw + F * 1.3 + ic, h = F * 1.95, x0 = o.right ? x - w : x;
    if (a > 0) { c.globalAlpha = a; c.fillStyle = o.bg || tint(); rr(c, x0, y - h / 2, w, h, h / 2); c.fill(); c.fillStyle = o.fg || accent(); c.textBaseline = 'middle'; c.fillText(text, x0 + ic + (w - tw - ic) / 2, y + .5);
      if (o.icon) { const k = o.ip ?? 1, cx = x0 + F * .65 + F * .42, r = F * .42 * pop(k); if (r > 0) { c.strokeStyle = o.fg || accent(); c.lineWidth = Math.max(1.6, F * .17); c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(cx - r, y); c.lineTo(cx - r * .3, y + r * .7); c.lineTo(cx + r, y - r * .7); c.stroke(); } } }
    c.restore(); return o.right ? x0 : x0 + w; }
  const pillW = (c, t, F, o) => { c.save(); c.font = `${(o && o.w) || 500} ${Math.round(F * K * .92)}px Montserrat, sans-serif`; const w = c.measureText(t).width + F * K * 1.3 + (o && o.icon ? F * K * 1.15 : 0); c.restore(); return w; };
  // one pill at a time, centred; the new one slides in from the right while the old one leaves to the left
  function carousel(c, S, y, cur, prev, tr, F, a = 1) { if (a <= 0) return; c.save(); c.beginPath(); c.rect(S.x - 6, y - F * K * 2, S.w + 12, F * K * 4); c.clip();
    const put = (it, dx, al) => { if (!it || al <= 0) return; const w = pillW(c, it[0], F, it[1]); pill(c, S.x + (S.w - w) / 2 + dx, y, it[0], F, al * a, it[1]); };
    put(prev, -tr * S.w * .5, 1 - tr); put(cur, (1 - tr) * S.w * .5, tr); c.restore(); }
  function pillRow(c, x, y, items, F, a, maxW) {   // pills side by side, centred in maxW; the lettering shrinks if they do not fit
    const k0 = K, meas = () => items.reduce((t, [s, o]) => t + pillW(c, s, F, o), 0) + F * K * .32 * (items.length - 1);
    let tot = meas(); if (tot > maxW) { K *= maxW / tot; tot = meas(); } x += (maxW - tot) / 2; items.forEach(([t, o]) => { x = pill(c, x, y, t, F, a, o) + F * K * .32; }); K = k0; }
  function pillNote(c, S, y, t, o, n, F, a) {   // one pill and, on a large card, its note; centred under the stage
    if (a <= 0) return; let w = pillW(c, t, F, o), nw = 0; if (n && K <= 1.15) { c.save(); c.font = `500 ${Math.round(F * Math.min(K, 1.5) * .8)}px Montserrat, sans-serif`; nw = c.measureText(n).width + F * .6; c.restore(); }
    const x = pill(c, S.x + (S.w - w - nw) / 2, y, t, F, a, o); if (nw) note(c, x + F * .6, y, n, F, a); }
  function numRow(c, S, y, num, sub, F, a, was) {   // a big number with its unit, centred under the stage; a large card also shows the old time, struck out
    if (a <= 0) return; const big = K <= 1.15 && was; c.save(); c.font = `600 ${Math.round(F * Math.min(K, 1.35) * 2.1)}px Montserrat, sans-serif`; const nw = c.measureText(num).width; c.font = `500 ${Math.round(F * Math.min(K, 1.5) * .8)}px Montserrat, sans-serif`; const sw = Math.max(c.measureText(sub).width, big ? c.measureText(was).width : 0); c.restore();
    const x = S.x + (S.w - nw - F * .7 - sw) / 2; bigNum(c, x, y, num, F, a); note(c, x + nw + F * .7, y + (big ? -F * .55 : F * .1), sub, F, a, undefined, true);
    if (big) { c.save(); c.globalAlpha = a; c.font = `500 ${Math.round(F * .8)}px Montserrat, sans-serif`; c.textBaseline = 'middle'; c.fillStyle = 'rgba(10,26,51,.4)'; const ww = c.measureText(was).width, wx = x + nw + F * .7; c.fillText(was, wx, y + F * .55); c.strokeStyle = 'rgba(10,26,51,.4)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(wx - 1, y + F * .55); c.lineTo(wx + ww + 1, y + F * .55); c.stroke(); c.restore(); } }
  function chip(c, x, y, s, n, a = 1, o = {}) {   // a small picture, centred on the band's line; returns its right edge
    if (a <= 0) return x + s; const y0 = y - s / 2;
    c.save(); c.globalAlpha = a; c.shadowColor = 'rgba(40,40,90,.18)'; c.shadowBlur = s * .25; c.shadowOffsetY = s * .08; c.fillStyle = '#fff'; rr(c, x, y0, s, s, s * .2); c.fill(); c.restore();
    fit(c, img(n), x + 2, y0 + 2, s - 4, s - 4, a);
    if (o.ring) { c.save(); c.globalAlpha = a * o.ring; c.strokeStyle = o.lc || accent(48); c.lineWidth = 2; rr(c, x - 2.5, y0 - 2.5, s + 5, s + 5, s * .24); c.stroke(); c.restore(); }
    if (o.letter) { const r = s * .19, lx = x + r * .75, ly = y0 + r * .75; c.save(); c.globalAlpha = a; c.fillStyle = o.lc || accent(); c.beginPath(); c.arc(lx, ly, r, 0, 6.2832); c.fill(); c.fillStyle = '#fff'; c.font = `600 ${Math.round(r * (o.letter.length > 1 ? .95 : 1.2))}px Montserrat, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(o.letter, lx, ly + .5); c.restore(); }
    if (o.mark !== undefined && o.mark !== null) { const r = s * .17, bx = x + s - r * .55, by = y0 + r * .55; c.save(); c.globalAlpha = a; c.fillStyle = o.mark ? TBLUE : TRED; c.beginPath(); c.arc(bx, by, r, 0, 6.2832); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 1.5; c.lineCap = 'round'; c.lineJoin = 'round'; tick(c, bx, by, r, o.mark); c.restore(); }
    return x + s; }
  // reference pictures (styles, conditions, layers) sit across the stage's lower edge, centred, over the main picture
  const refRow = (S, n, cs, gap) => ({ x: S.x + (S.w - n * cs - (n - 1) * gap) / 2, y: S.y + S.h - cs * .12, step: cs + gap });
  function arrow(c, x, y, w, a = 1) { if (a <= 0) return; c.save(); c.globalAlpha = a; c.strokeStyle = 'rgba(10,26,51,.4)'; c.lineWidth = 1.6; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + w, y); c.moveTo(x + w - 4.5, y - 4); c.lineTo(x + w, y); c.lineTo(x + w - 4.5, y + 4); c.stroke(); c.restore(); }
  function note(c, x, y, text, F, a = 1, maxW, keep = false) { if (a <= 0 || (K > 1.15 && !keep)) return; F *= Math.min(K, 1.5); c.save(); c.globalAlpha = a; c.fillStyle = 'rgba(10,26,51,.55)'; c.font = `500 ${Math.round(F * .8)}px Montserrat, sans-serif`; c.textBaseline = 'middle'; c.fillText(text, x, y, maxW); c.restore(); }
  function bigNum(c, x, y, text, F, a = 1) { F *= Math.min(K, 1.35); c.save(); c.font = `600 ${Math.round(F * 2.1)}px Montserrat, sans-serif`; const w = c.measureText(text).width; if (a > 0) { c.globalAlpha = a; c.fillStyle = INK; c.textBaseline = 'middle'; c.fillText(text, x, y + F * .12); } c.restore(); return x + w; }
  function slider(c, x, y, w, v, label, F, a = 1) { if (a <= 0) return; F *= Math.min(K, 1.6); c.save(); c.globalAlpha = a; c.font = `500 ${Math.round(F * .78)}px Montserrat, sans-serif`; c.textBaseline = 'middle'; c.fillStyle = 'rgba(10,26,51,.55)'; c.fillText(label, x, y); const lw = F * 4.4, tx = x + lw, tw = w - lw - F * .5;
    c.fillStyle = 'rgba(10,26,51,.12)'; rr(c, tx, y - 2, tw, 4, 2); c.fill(); c.fillStyle = accent(50); rr(c, tx, y - 2, Math.max(4, tw * cl(v)), 4, 2); c.fill();
    c.shadowColor = 'rgba(0,0,0,.22)'; c.shadowBlur = 4; c.shadowOffsetY = 1; c.fillStyle = '#fff'; c.beginPath(); c.arc(tx + tw * cl(v), y, F * .5, 0, 6.2832); c.fill(); c.restore(); }
  // a sentence typed into the stage, with its key phrases in colour; used where the paper starts from text
  function typed(c, S, parts, cols, F, n, a = 1, dy = 0) {
    if (a <= 0) return; const Fp = F * 1.2 * Math.min(K, 1.35), pad = S.w * .1, bw = S.w - 2 * pad, lh = Fp * 1.5, words = []; parts.forEach(([s, k]) => s.split(/(?<= )/).forEach((w) => words.push([w, k])));
    const lines = [[]]; let lw = 0; words.forEach(([w, k]) => { c.font = `${k ? 600 : 400} ${Fp}px Montserrat, sans-serif`; const ww = c.measureText(w).width; if (lw + ww > bw && lw > 0) { lines.push([]); lw = 0; } lines[lines.length - 1].push([w, k, lw]); lw += ww; });
    const y0 = S.y + (S.h - lines.length * lh) / 2 + lh * .7 + dy; let left = n; c.save(); c.globalAlpha = a; c.textBaseline = 'alphabetic';
    lines.forEach((ln, i) => ln.forEach(([w, k, x]) => { if (left <= 0) return; const s = w.slice(0, left); left -= w.length; c.fillStyle = cols[k]; c.font = `${k ? 600 : 400} ${Fp}px Montserrat, sans-serif`; c.fillText(s, S.x + pad + x, y0 + i * lh); }));
    c.restore(); }
  // the per-cover process captions are retired: every cover carries the same label, drawn by label()
  function caps() {}
  function label(c, W, H, name, venue, tight) {
    const m = Math.round(W * .07), f1 = Math.round(Math.max(12, W * .062) * Math.min(K, 1.45)), f2 = Math.round(Math.max(9, W * .041) * Math.min(K, 1.6)), y2 = H - m, y1 = y2 - f2 * 1.6;
    c.save(); c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillStyle = '#0A1A33'; c.font = `400 ${f1}px Newsreader, serif`;
    if (tight && c.measureText(name).width > W - 2 * m) name = tight;   // a long name gives way to its short form rather than being squeezed
    let fs1 = f1; while (fs1 > 10 && c.measureText(name).width > W - 2 * m) { fs1 -= .5; c.font = `400 ${fs1}px Newsreader, serif`; }   // and if still too long, it gets smaller rather than condensed
    c.fillText(name, m, y1, W - 2 * m);
    c.fillStyle = 'rgba(10,26,51,.5)'; c.font = `500 ${f2}px Montserrat, sans-serif`; c.fillText(venue, m, y2, W - 2 * m); c.restore();
  }
  const capTop = (W, H) => { const m = Math.round(W * .07), f1 = Math.round(Math.max(12, W * .062) * Math.min(K, 1.45)), f2 = Math.round(Math.max(9, W * .041) * Math.min(K, 1.6)); return H - m - f2 * 1.6 - f1 * .9; };
  const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
  // images
  const IMG = {}, img = (n) => IMG[n] || (IMG[n] = Object.assign(new Image(), { src: n.includes('.') ? `img/${n}` : `img/${n}.jpg` })), ok = (im) => im.complete && im.naturalWidth > 0;
  const PIX = {};
  function pix(n, w, h) { const k = `${n}:${w}x${h}`; if (PIX[k]) return PIX[k]; const im = img(n); if (!ok(im)) return null;
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0, w, h); return (PIX[k] = g.getImageData(0, 0, w, h).data); }
  function fit(c, im, x, y, w, h, a = 1) { if (!ok(im)) return; const ir = im.naturalWidth / im.naturalHeight, r = w / h; let sw, sh, sx, sy;
    if (ir > r) { sh = im.naturalHeight; sw = sh * r; sx = (im.naturalWidth - sw) / 2; sy = 0; } else { sw = im.naturalWidth; sh = sw / r; sx = 0; sy = (im.naturalHeight - sh) / 2; }
    c.save(); if (w > 24 && h > 24) { rr(c, x, y, w, h, Math.min(w, h) * .085); c.clip(); } c.globalAlpha = a; c.drawImage(im, sx, sy, sw, sh, x, y, w, h); c.restore(); c.globalAlpha = 1; }
  // a print on paper, centred a little above the captions; returns the picture area inside the border
  function print(c, W, H, ar = 1, scale = .74, paper = '#f7f3ea') {
    let w = Math.min(W * scale, H * .62 * ar), h = w / ar; const x = (W - w) / 2, y = (H - h) / 2 - H * .035, m = Math.max(4, w * .03);
    c.save(); c.shadowColor = 'rgba(50,45,110,.16)'; c.shadowBlur = w * .18; c.shadowOffsetY = w * .06; c.fillStyle = '#fff'; rr(c, x - m, y - m, w + 2 * m, h + 2 * m, w * .085); c.fill(); c.restore();
    return { x, y, w, h };
  }
  const A = .68, MID = .02, TIP = .95, topY = (x) => -.84 - .06 * (1 - (x / A) ** 2);
  const inShield = (x, y) => { if (Math.abs(x) > A || y < topY(x)) return false; if (y <= MID) return true; const s = (y - MID) / (TIP - MID); return s < 1 && Math.abs(x) <= A * Math.cos(s * Math.PI / 2); };
  function shieldPath(c, cx, cy, S) { c.beginPath(); for (let k = 0; k <= 40; k++) { const x = -A + 2 * A * k / 40; c[k ? 'lineTo' : 'moveTo'](cx + S * x, cy + S * topY(x)); }
    for (let k = 0; k <= 40; k++) { const s = k / 40; c.lineTo(cx + S * A * Math.cos(s * Math.PI / 2), cy + S * (MID + s * (TIP - MID))); }
    for (let k = 40; k >= 0; k--) { const s = k / 40; c.lineTo(cx - S * A * Math.cos(s * Math.PI / 2), cy + S * (MID + s * (TIP - MID))); } c.closePath(); }
  // the colour waves used to show a protective perturbation, made visible
  const mkPert = (seed, N = 160, amp = 34) => { const cv = document.createElement('canvas'); cv.width = cv.height = N; const g = cv.getContext('2d'), d = g.createImageData(N, N), r = rand(seed), waves = Array.from({ length: 8 }, () => ({ th: r() * Math.PI, f: .25 + r() * .5, ph: r() * 6.28, col: [r() * 2 - 1, r() * 2 - 1, r() * 2 - 1] }));
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const v = [0, 0, 0]; for (const w of waves) { const s = Math.sin((Math.cos(w.th) * x + Math.sin(w.th) * y) * w.f + w.ph); for (let k = 0; k < 3; k++) v[k] += s * w.col[k]; }
      const o = (y * N + x) * 4; for (let k = 0; k < 3; k++) d.data[o + k] = 128 + v[k] * amp; d.data[o + 3] = 255; }
    g.putImageData(d, 0, 0); return cv; };
  const pert = mkPert(9);
  // a card of paper with a soft shadow
  function card(c, x, y, w, h, fill = '#fff') { c.save(); c.shadowColor = 'rgba(50,45,110,.16)'; c.shadowBlur = Math.max(12, w * .18); c.shadowOffsetY = Math.max(4, w * .06); c.fillStyle = '#fff'; rr(c, x, y, w, h, Math.min(w, h) * .085); c.fill(); c.restore(); }
  const BLUE = '#005BAC', INK = '#0A1A33', RED = '#D9462F';
  function showPert(c, x, y, w, h, a) { if (a <= 0) return; c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.globalAlpha = a; c.globalCompositeOperation = 'overlay'; const pt = c.createPattern(pert, 'repeat'); c.fillStyle = pt; c.fillRect(x, y, w, h); c.restore(); }

  // ---------------- Recipe Cards: rerunning one recipe gives a spread; some runs miss the bar ----------------
  // The numbers follow Fig. 1 and §5 of the paper: one RoBERTa-large recipe run 59 times, bar 0.70, mean 0.884,
  // 12 runs below the bar, upper bound U = 0.286 against a tolerance of 0.10, so the claim is not established.
  const RCP = (() => { const r = rand(59), g = () => { let u = 0, v = 0; while (!u) u = r(); while (!v) v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
    const v = []; for (let i = 0; i < 46; i++) v.push(cl(.969 + g() * .014, .935, .995)); for (let i = 0; i < 7; i++) v.push(.5 + g() * .012); for (let i = 0; i < 5; i++) v.push(.56 + r() * .12);
    const runs = [{ x: .971, first: true }, ...v.map((x) => ({ x, d: r() })).sort((a, b) => a.d - b.d)], NB = 46, cnt = new Array(NB).fill(0);
    runs.forEach((q) => { q.b = Math.min(NB - 1, Math.floor((q.x - .45) / .55 * NB)); q.k = cnt[q.b]++; });
    return { runs, NB, top: Math.max(...cnt), mean: runs.reduce((s, q) => s + q.x, 0) / runs.length }; })();
  function recipe(c, W, H, p) {
    ground(c, W, H); const S = STAGE(W, H), F = fz(W), Y = bandY(W, H), pad = S.w * .1;
    stage(c, S);
    const cols = 10, gx = (S.w - 2 * pad) / cols, r = gx * .36, yb = S.y + S.h - pad * .85 - gx * .5, N = RCP.runs.length, t0 = .06, t1 = .72, fall = .05, step = (t1 - t0 - fall) / (N - 1);
    let landed = 0, below = 0; inStage(c, S);
    for (let i = 0; i < N; i++) { const q = (p - (t0 + i * step)) / fall; if (q <= 0) break; const miss = RCP.runs[i].x < .7, x = S.x + pad + gx * (i % cols + .5), y1 = yb - gx * Math.floor(i / cols), y0 = S.y - r * 2;
      let y; if (q < 1) y = y0 + (y1 - y0) * q * q; else { const b = q - 1; y = y1 - (b < .5 ? Math.sin(b * Math.PI * 2) * gx * .3 * (1 - b) : 0); landed++; if (miss) below++; }
      c.fillStyle = miss && q >= 1 ? TRED : `hsl(${FAMILY.recipe[0]},45%,80%)`; c.beginPath(); c.arc(x, y, r, 0, 6.2832); c.fill(); }
    c.restore();
    c.save(); c.fillStyle = 'rgba(10,26,51,.5)'; c.font = `500 ${Math.round(F * .82)}px Montserrat, sans-serif`; c.fillText('One recipe, rerun', S.x + pad, S.y + pad + F * .55);
    c.fillStyle = INK; c.font = `600 ${Math.round(F * 2.1)}px Montserrat, sans-serif`; c.fillText(`${landed}`, S.x + pad, S.y + pad + F * 2.8); const nw = c.measureText(`${landed}`).width;
    c.font = `500 ${F}px Montserrat, sans-serif`; c.fillText(landed === 1 ? 'run' : 'runs', S.x + pad + nw + F * .4, S.y + pad + F * 2.8); c.restore();
    pillNote(c, S, Y, 'Not established', { bg: 'rgba(240,68,82,.12)', fg: TRED, w: 600 }, `${below} below the bar`, F, seg(p, .76, .86));
  }

  // ---------------- ReFocus: four drafts fan out like a hand of cards; they are scored, the best one turns over and becomes the picture, then it is refined ----------------

  // ---------------- StyleComposer: the result is separated into three plates and printed until they register ----------------
  // Fig. 1 of the paper, "A lighthouse on a snowy shore": colour, texture and structure each come from their own reference.
  // Replacing one reference changes only that attribute; the others are held.
  const SCX = [{ c: 'sc-c0', t: 'sc-t0', s: 'sc-s0', o: 'sc-o0', ch: '' }, { c: 'sc-c1', t: 'sc-t0', s: 'sc-s0', o: 'sc-o1', ch: 'c' }, { c: 'sc-c0', t: 'sc-t2', s: 'sc-s0', o: 'sc-o2', ch: 't' }, { c: 'sc-c3', t: 'sc-t0', s: 'sc-s3', o: 'sc-o3', ch: 'cs' }];
  const SCQ = [0, 1, 0, 2, 0, 3], SCT = 2.8, SCC = { c: ['#D6457A', 'C', 'colour'], t: ['#E9A21B', 'T', 'texture'], s: ['#6FA3D8', 'S', 'structure'] };
  function stylecomposer(c, W, H, p, t) {
    ground(c, W, H); const S = STAGE(W, H), F = fz(W), live = p >= 1, k = Math.floor(t / SCT), f = (t % SCT) / SCT, cur = SCX[live ? SCQ[k % 6] : 0], prev = SCX[live ? SCQ[(k + 5) % 6] : 0];
    // the picture changes only in the attribute whose reference was replaced, once the new card has landed
    stage(c, S); const oa = seg(p, .4, .7), mix = live && cur !== prev ? seg(f, .3, .55) : 1;
    fit(c, img(prev.o), S.x, S.y, S.w, S.h, oa); if (cur !== prev) fit(c, img(cur.o), S.x, S.y, S.w, S.h, oa * mix);
    // the three reference cards: colour, texture, structure; a replaced card is tossed away and the new one drops into its place
    const cs = Math.round(S.w * .27), rw = refRow(S, 3, cs, S.w * .035);
    ['c', 't', 's'].forEach((key, i) => { const [col, L] = SCC[key], x0 = rw.x + i * rw.step, y0 = rw.y, swapping = live && cur !== prev && cur[key] !== prev[key];
      if (swapping && f < .34) { const out = ease(seg(f, 0, .16)), inn = seg(f, .1, .28);
        if (out < 1) { c.save(); c.translate(x0 + cs / 2 + out * S.w * .45, y0 - out * S.h * .55); c.rotate(out * 1.3); chip(c, -cs / 2, 0, cs, prev[key], 1 - out, { letter: L, lc: col }); c.restore(); }
        if (inn > 0) { const yy = y0 - (1 - ease(inn)) * S.h * .55 - Math.max(0, Math.sin(seg(f, .26, .34) * Math.PI)) * cs * .12; chip(c, x0, yy, cs, cur[key], Math.min(1, inn * 2), { letter: L, lc: col, ring: 1 }); }
        return; }
      const din = live ? 1 : ease(seg(p, i * .08, i * .08 + .2)), hop = live ? 0 : Math.max(0, Math.sin(seg(p, i * .08 + .2, i * .08 + .3) * Math.PI)) * cs * .12;
      chip(c, x0, y0 - (1 - din) * S.h * .55 - hop, cs, cur[key], live ? 1 : seg(p, i * .08, i * .08 + .1), { letter: L, lc: col, ring: live && cur.ch.includes(key) ? 1 : 0 }); });
  }

  // ---------------- Impasto (CVPR 2025): one quick pass protects the photo; afterwards it looks the same ----------------
  // FastProtect: perturbations are trained once (a mixture, picked per image), so protecting a picture is one quick pass.
  // Latency for a 512 px image on a GPU, from Table 2 of the paper: 0.04 s, against 7 s for the fastest optimisation method.
  const FPA = ['fastprotect-art', 'fp-sea', 'fp-baby', 'fp-boy', 'fp-bag', 'fp-sit'], FPK = [2, 0, 3, 1, 0, 2], FPT = [11, 23, 37, 41].map((s) => mkPert(s, 64, 40));
  function impasto(c, W, H, p, t) {
    ground(c, W, H); const S = STAGE(W, H), F = fz(W), Y = bandY(W, H), T = 2, live = p >= .25, n = live ? Math.floor(t / T) : 0, f = live ? (t % T) / T : 0;
    stage(c, S, '#f2f4f8'); inStage(c, S);
    const pw = S.w * .66, cx = S.x + (S.w - pw) / 2, cy = S.y + S.h * .17, gap = S.w * .84, slide = live ? ease(cl(f / .26)) : ease(seg(p, 0, .2));
    c.fillStyle = 'rgba(10,26,51,.07)'; rr(c, S.x - 4, cy + pw + S.h * .06, S.w + 8, S.h * .035, 3); c.fill();   // the belt
    const down = live ? ease(seg(f, .32, .42)) : 0, up = live ? ease(seg(f, .52, .7)) : 0, hit = live ? seg(f, .42, .6) : 0;
    for (let k = -1; k <= 1; k++) { const idx = n + k, x = cx + (k + 1 - slide) * gap; if (x > S.x + S.w || x + pw < S.x) continue; const stamped = k < 0 || (k === 0 && hit > 0);
      c.save(); c.shadowColor = 'rgba(40,40,90,.18)'; c.shadowBlur = 14; c.shadowOffsetY = 5; c.fillStyle = '#fff'; rr(c, x - 3, cy - 3, pw + 6, pw + 6, pw * .09); c.fill(); c.restore();
      fit(c, img(FPA[((idx % 6) + 6) % 6]), x, cy, pw, pw);
      if (k === 0 && hit > 0 && hit < 1) { c.save(); rr(c, x, cy, pw, pw, pw * .085); c.clip(); c.globalAlpha = .45 * (1 - hit); c.globalCompositeOperation = 'overlay'; c.drawImage(FPT[((idx % 4) + 4) % 4], x, cy, pw, pw); c.restore(); }
      if (stamped) markAt(c, x + pw - F * .9, cy + F * .9, F * .8 * Math.min(K, 1.3) * (k < 0 ? 1 : pop(cl(hit * 2.5))), 'shield'); }
    // the stamp: down, press, up
    if (live) { const ss = S.w * .3, top = S.y - ss * 1.4, imp = cy + pw * .5 - ss * .55, y = top + (imp - top) * down - (imp - top) * up, sq = hit > 0 && hit < .25 ? 1 - .14 * Math.sin(hit / .25 * Math.PI) : 1, x = cx + pw / 2;
      if (down > 0 && up < 1) { c.save(); c.translate(x, y + ss * .55); c.scale(2 - sq, sq); c.shadowColor = 'rgba(0,40,120,.3)'; c.shadowBlur = 12; c.shadowOffsetY = 6; c.fillStyle = TBLUE; shieldPath(c, 0, 0, ss * .5); c.fill(); c.shadowColor = 'transparent';
        c.fillStyle = 'rgba(255,255,255,.9)'; shieldPath(c, 0, 0, ss * .26); c.fill(); c.fillStyle = '#1b3f7a'; rr(c, -ss * .12, -ss * .82, ss * .24, ss * .4, ss * .08); c.fill(); c.restore(); }
      if (hit > 0 && hit < 1) { c.save(); c.globalAlpha = .6 * (1 - hit); c.strokeStyle = TBLUE; c.lineWidth = 2; c.beginPath(); c.arc(x, cy + pw * .5, pw * (.2 + .6 * hit), 0, 6.2832); c.stroke(); c.restore(); } }
    c.restore();
    numRow(c, S, Y, '0.04 s', 'per picture', F, seg(p, .25, .5), '7 s');
  }

  // ---------------- Recipe Cards: the same recipe is run again and again; each run drops in as a ball, and the runs under the bar turn red ----------------

  // ---------------- AesPA-Net: the stylised picture is laid down patch by patch, following the style's rhythm ----------------
  function aespa(c, W, H, p) {
    ground(c, W, H); const S = STAGE(W, H), F = fz(W), Y = bandY(W, H), im = img('aespa-out'), n = 8, m = 8, cw = S.w / n, ch = S.h / m;
    // the style arrives patch by patch, keeping the rhythm of its repeated pattern
    stage(c, S);
    if (ok(im)) { const iw = im.naturalWidth, ih = im.naturalHeight, side = Math.min(iw, ih), ox = (iw - side) / 2, oy = (ih - side) / 2, sw = side / n, sh = side / m; inStage(c, S);
      for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const order = ((i % 3) * 3 + (j % 3)) / 9 * .6 + (i + j) / (n + m) * .4, a = seg(p, order * .8, order * .8 + .2); if (a <= 0) continue;
        c.globalAlpha = a; c.drawImage(im, ox + i * sw, oy + j * sh, sw, sh, S.x + i * cw, S.y + j * ch + (1 - a) * ch * .3, cw + .5, ch + .5); }
      c.restore(); c.globalAlpha = 1; }
    const cs = Math.round(S.w * .38), rw = refRow(S, 1, cs, 0); chip(c, rw.x, rw.y, cs, 'aespa-style', seg(p, 0, .2));
  }

  // ---------------- CARN: the picture is restored through a cascade of scales ----------------
  const carnBuf = document.createElement('canvas');
  function carn(c, W, H, p) {
    ground(c, W, H); const S = STAGE(W, H), F = fz(W), Y = bandY(W, H), im = img('carn');
    // the picture sharpens scale by scale
    stage(c, S); if (ok(im)) { const lv = Math.min(4, Math.floor(seg(p, 0, .9) * 5)), div = [16, 8, 4, 2, 1][lv], w = Math.max(2, Math.round(S.w / div)), iw = im.naturalWidth, ih = im.naturalHeight, side = Math.min(iw, ih);
      carnBuf.width = w; carnBuf.height = w; carnBuf.getContext('2d').drawImage(im, (iw - side) / 2, (ih - side) / 2, side, side, 0, 0, w, w);
      inStage(c, S); c.imageSmoothingEnabled = div === 1; c.drawImage(carnBuf, S.x, S.y, S.w, S.h); c.imageSmoothingEnabled = true; c.restore(); }
    pillNote(c, S, Y, 'Super-resolution', { w: 600 }, 'fast and light', F, seg(p, .3, .5));
  }

  // ---------------- Protective Diffusion Model: noise dots denoise into a shield, which then settles over the artwork ----------------
  const PDMP = (() => { const r = rand(11), g = () => { let u = 0, v = 0; while (!u) u = r(); while (!v) v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }, P = [], SP = .075;
    for (let j = 0, y = -.95; y < 1; j++, y += SP * .866) for (let x = -A - SP + (j % 2) * SP / 2; x <= A + SP; x += SP) { if (!inShield(x, y)) continue;
      const rim = [[SP, 0], [-SP, 0], [0, SP], [0, -SP]].some(([a, b]) => !inShield(x + a, y + b)); P.push({ x, y, rim, nu: g() * .8, nv: g() * .8, hue: r() * 360 }); } return P; })();
  function pdm(c, W, H, p) {
    ground(c, W, H); const S = STAGE(W, H), F = fz(W), Y = bandY(W, H), d = pix('pdm-in', 64, 64);
    // noise gathers into a shield; the shield settles over the artwork and fades into it
    const pa = seg(p, 0, .55), a = Math.pow(pa, 1.6), sa = Math.sqrt(a), sn = Math.sqrt(1 - a), k = Math.pow(a, .8), mv = seg(p, .55, .78), veil = seg(p, .78, .94), art = seg(p, .55, .75);
    const cx = S.x + S.w / 2, cy = S.y + S.h * .5, S1 = S.w * .4, S2 = S.w * .47, Sh = S1 + (S2 - S1) * mv;
    stage(c, S); if (art > 0) fit(c, img('pdm-in'), S.x, S.y, S.w, S.h, art);
    inStage(c, S);
    for (const q of PDMP) { const x = cx + Sh * (sa * q.x + sn * q.nu * 1.3), y = cy + Sh * (sa * q.y + sn * q.nv * 1.3);
      let col = `hsla(${q.hue | 0},70%,64%,${.55 + .45 * k})`;
      if (d) { const u = cl(.125 + .75 * (cx + S2 * q.x - S.x) / S.w, 0, .999), v = cl((cy + S2 * q.y - S.y) / S.h, 0, .999), o = (((v * 64) | 0) * 64 + ((u * 64) | 0)) * 4;
        const rgb = q.rim ? [124, 112, 230] : [d[o], d[o + 1], d[o + 2]], hr = q.hue * Math.PI / 180, noise = [200 + 50 * Math.cos(hr), 170 + 60 * Math.cos(hr + 2.1), 220 + 35 * Math.cos(hr + 4.2)];
        col = `rgba(${noise.map((n, m) => (n + (rgb[m] - n) * k) | 0).join(',')},${(.55 + .45 * k) * (q.rim ? 1 - .3 * veil : 1 - .75 * veil)})`; }
      c.fillStyle = col; c.beginPath(); c.arc(x, y, Sh * .033 * (.55 + .45 * k) + .4, 0, 6.2832); c.fill(); }
    c.restore();
    badge(c, S, 'shield', seg(p, .9, 1), F);
    numRow(c, S, Y, '1/10', 'the cost', F, seg(p, .8, .92));
  }

  // ---------------- Patina: three artworks on copper, each protected with its own recipe (paper Fig. 4) ----------------
  // easier: Venice, AdvDM 4/255; easier: interior, ACE 6/255; harder: river, PhotoGuard 12/255. The uniform recipe is AdvDM 6/255.
  const PATN = makeNoise(7), PTR = [['pt-a', 'AdvDM 4/255', 4], ['pt-b', 'ACE 6/255', 6], ['pt-c', 'PhotoGuard 12/255', 12]], PTB = {};
  function verdigris(n, amt) { const key = n + ':' + Math.round(amt * 40); if (PTB[key]) return PTB[key]; const cv = document.createElement('canvas'), N = 48; cv.width = cv.height = N; const g = cv.getContext('2d'), im = g.createImageData(N, N), d = im.data, th = amt * 1.15, off = n.charCodeAt(3) * 7;
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const f = .62 * PATN(i * .11 + off, j * .11) + .38 * Math.hypot(i / N - .5, j / N - .5); if (f > th) continue; const depth = cl((th - f) * 3.2), grain = PATN(i * .4 + 9 + off, j * .4), o = (j * N + i) * 4;
      d[o] = 47 + 80 * (1 - depth); d[o + 1] = 125 + 60 * (1 - depth); d[o + 2] = 109 + 50 * (1 - depth); d[o + 3] = 255 * cl(.2 + .55 * depth * grain + .2 * (1 - depth)); }
    g.putImageData(im, 0, 0); const keys = Object.keys(PTB); if (keys.length > 300) delete PTB[keys[0]]; return (PTB[key] = cv); }
  function patina(c, W, H, p, t) {
    ground(c, W, H); const S = STAGE(W, H), F = fz(W), Y = bandY(W, H), live = p >= 1;
    // one artwork at a time: a short trial pass, then just as much protection as that artwork needs, shown as a patina
    const T = 3.4, k = live ? Math.floor(t / T) % 3 : 0, f = live ? (t % T) / T : p, [n, , s] = PTR[k], [pn, , ps] = PTR[(k + 2) % 3];
    stage(c, S); const sw = live ? seg(f, 0, .16) : seg(p, 0, .12);
    if (live && sw < 1) { fit(c, img(pn), S.x, S.y, S.w, S.h); inStage(c, S); c.drawImage(verdigris(pn, .18 + .72 * ps / 12), S.x, S.y, S.w, S.h); c.restore(); }
    fit(c, img(n), S.x, S.y, S.w, S.h, sw);
    const tr = live ? seg(f, .16, .4) : seg(p, .12, .42); if (tr > 0 && tr < 1) { inStage(c, S); const y = S.y + S.h * tr, g = c.createLinearGradient(0, y - S.h * .14, 0, y); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,255,255,.65)'); c.fillStyle = g; c.fillRect(S.x, y - S.h * .14, S.w, S.h * .14); c.restore(); }
    const gr = live ? seg(f, .38, .66) : seg(p, .42, .85); if (gr > 0) { inStage(c, S); c.drawImage(verdigris(n, gr * (.18 + .72 * s / 12)), S.x, S.y, S.w, S.h); c.restore(); }
    // the strength chosen for this artwork
    const ba = live ? 1 : seg(p, .35, .55), v = live ? ps + (s - ps) * seg(f, .38, .6) : s * seg(p, .42, .85);
    if (ba > 0) { slider(c, S.x, Y, S.w * .7, v / 14, 'strength', F, ba); c.save(); c.globalAlpha = ba; c.fillStyle = INK; c.font = `600 ${Math.round(F * 1.05)}px Montserrat, sans-serif`; c.textBaseline = 'middle'; c.textAlign = 'right'; c.fillText(`${Math.max(1, Math.round(v))}/255`, S.x + S.w, Y); c.restore(); }
  }

  // ---------------- Beyond User-Side Defenses: the protection is trained into the model's weights; the protected painting goes in, a broken pattern comes out ----------------
  // The large print is the open-weight model, drawn as its weight matrix. The shield is made of weights, and it holds while the other weights keep changing.
  const BYN = 15, BYW = (() => { const r = rand(31), nz = makeNoise(17), W = []; for (let j = 0; j < BYN; j++) for (let i = 0; i < BYN; i++) { const u = ((i + .5) / BYN - .5) * 2.3, v = ((j + .5) / BYN - .5) * 2.3 + .06; W.push({ v: nz(i * .35, j * .35), o: r(), ph: r() * 6.28, sp: .6 + r(), s: inShield(u, v) }); } return W; })();
  function beyond(c, W, H, p, t) {
    ground(c, W, H); const S = STAGE(W, H), F = fz(W), live = p >= 1, sh = seg(p, .25, .5), sw = seg(p, .6, .8);
    // the model's weights; part of them carries the protection and stays put while someone fine-tunes the rest
    stage(c, S); const pad = S.w * .08, g = (S.w - 2 * pad) / BYN, gx = S.x + pad, gy = S.y + pad, hit = {};
    // fine-tuning pushes on the weights: drops rain onto the grid; protected cells turn them away, the rest soak them up
    const drops = []; if (live) { const T = 2.6, cyc = Math.floor(t / T), ft = (t % T) / T;
      for (let m = 0; m < 12; m++) { const r = rand(cyc * 31 + m * 7 + 1), i = Math.floor(r() * BYN), j = 1 + Math.floor(r() * (BYN - 2)), st = r() * .55, q = (ft - st) / .3; if (q <= 0 || q > 1.7) continue;
        const cell = BYW[j * BYN + i], prot = !!(cell && cell.s); drops.push([i, j, q, prot]); if (q >= 1) hit[j * BYN + i] = [prot, q - 1]; } }
    BYW.forEach((q, k) => { const i = k % BYN, j = (k / BYN) | 0, a = seg(p, q.o * .25, q.o * .25 + .08); if (a <= 0) return;
      let v = q.v; if (live && !q.s) v = cl(v + .22 * Math.sin(t * q.sp + q.ph));
      const base = [Math.round(234 - 110 * v), Math.round(238 - 92 * v), Math.round(246 - 64 * v)], blue = [49, 130, 246], m = q.s ? sh * (.75 + .25 * v) : 0; let col = base.map((x, n) => Math.round(x + (blue[n] - x) * m));
      const dd = (i + j) / (2 * BYN), lit = sw > 0 && sw < 1 ? Math.max(0, 1 - Math.abs(dd - sw) * 7) : 0; col = col.map((x) => Math.round(x + (255 - x) * lit * .7));
      const h = hit[k]; if (h && !h[0]) { const s = Math.max(0, 1 - h[1] / .6) * .55; col = col.map((x) => Math.round(x * (1 - s) + 30 * s)); }
      c.globalAlpha = a; c.fillStyle = `rgb(${col.join(',')})`; rr(c, gx + i * g + .7, gy + j * g + .7, g - 1.4, g - 1.4, g * .2); c.fill(); });
    c.globalAlpha = 1;
    drops.forEach(([i, j, q, prot]) => { const x = gx + (i + .5) * g, yt = gy + (j + .5) * g;
      if (q < 1) { const y = S.y + g * .2 + (yt - S.y - g * .2) * q * q; c.fillStyle = 'rgba(27,42,68,.75)'; c.beginPath(); c.arc(x, y, g * .24, 0, 6.2832); c.fill(); return; }
      const b = (q - 1) / .6; if (b >= 1) return;
      if (prot) { const y = yt - Math.sin(Math.min(b, 1) * Math.PI * .5) * g * 2.4; c.fillStyle = `rgba(27,42,68,${.75 * (1 - b)})`; c.beginPath(); c.arc(x + b * g * .8, y, g * .24, 0, 6.2832); c.fill();
        c.strokeStyle = `rgba(49,130,246,${1 - b})`; c.lineWidth = 1.5; c.beginPath(); c.arc(x, yt, g * (.5 + b * 1.3), 0, 6.2832); c.stroke(); } });
    // the protected painting goes in; fine-tuning on it gives only a broken pattern
    const ia = seg(p, .45, .6), oa = seg(p, .75, .9), cs = Math.round(S.w * .3), rw = refRow(S, 2, cs, F * 2.3);
    if (ia > 0) { const x = chip(c, rw.x, rw.y, cs, 'by-in', ia); arrow(c, x + F * .45, rw.y, F * 1.4, oa); chip(c, x + F * 2.3, rw.y, cs, 'by-b3', oa); }
  }
  // ---------------- ReFocus: the agent loop on "two bananas" (paper Fig. 4): plain SDXL fails, then plan, draft, judge, refine ----------------
  const RFD = [[[.12, .42, .34, .3], [.54, .5, .36, .28]], [[.1, .55, .3, .26], [.56, .36, .32, .3]], [[.2, .3, .3, .28], [.58, .58, .3, .26]], [[.08, .48, .4, .26], [.5, .46, .4, .3]]], RFQ = [.92, .58, .41, .7];
  function refocus(c, W, H, p, t) {
    ground(c, W, H); const S = STAGE(W, H), R = S, F = fz(W), Y = bandY(W, H), steps = ['plan', 'generate', 'judge', 'refine'], cur = p < .3 ? 0 : p < .44 ? 1 : p < .56 ? 2 : 3;
    stage(c, S); inStage(c, S); c.fillStyle = '#fbf8f1'; c.fillRect(R.x, R.y, R.w, R.h);
    const sd = 1 - seg(p, .14, .2); if (sd > 0) fit(c, img('rf-sdxl'), R.x, R.y, R.w, R.h, sd);
    const banana = (x, y, w, h) => { c.strokeStyle = '#E2B93B'; c.lineCap = 'round'; c.lineWidth = Math.max(2, h * .28); c.beginPath(); c.arc(x + w / 2, y - h * .2, w * .42, Math.PI * .2, Math.PI * .8); c.stroke(); c.lineCap = 'butt'; };
    const mini = (x, y, w, L) => { c.fillStyle = '#fff'; rr(c, x, y, w, w, w * .1); c.fill(); c.shadowColor = 'transparent'; c.fillStyle = '#efe5d0'; c.fillRect(x + 1, y + w * .7, w - 2, w * .28); L.forEach(([bx, by, bw, bh]) => banana(x + bx * w, y + by * w, bw * w, bh * w)); c.strokeStyle = 'rgba(10,26,51,.15)'; c.lineWidth = 1; rr(c, x + .5, y + .5, w - 1, w - 1, w * .1); c.stroke(); };
    const pl = seg(p, .18, .24) * (1 - seg(p, .3, .36)); if (pl > 0) { c.globalAlpha = pl; c.setLineDash([4, 3]); c.strokeStyle = TBLUE; c.lineWidth = 1.5; RFD[0].forEach(([x, y, w, h]) => { rr(c, R.x + x * R.w, R.y + (y - .1) * R.h, w * R.w, (h + .1) * R.h, 6); c.stroke(); }); c.setLineDash([]); c.globalAlpha = 1; }
    // the hand of drafts
    const fan = ease(seg(p, .3, .42)), judge = seg(p, .44, .5), pick = ease(seg(p, .52, .58)), turn = seg(p, .58, .64), grow = ease(seg(p, .64, .72)), cw = S.w * .38, px = S.x + S.w / 2, py = S.y + S.h * 1.08, Rr = S.h * .55;
    if (fan > 0 && grow < 1) [1, 2, 3, 0].forEach((i) => { const best = i === 0, slot = [1, 0, 2, 3].indexOf(i), ang0 = (slot - 1.5) * .3 * fan, out = best ? 0 : pick;
      let ang = best ? ang0 * (1 - pick) : ang0, x = px + Math.sin(ang) * Rr * fan, y = py - Math.cos(ang) * Rr * fan + (best ? -S.h * .06 * pick : S.h * .7 * out), sz = cw, a = (best ? 1 : 1 - out) * seg(p, .3, .34);
      if (best && grow > 0) { x += (S.x + S.w / 2 - x) * grow; y += (S.y + S.h / 2 - y) * grow; sz = cw + (S.w - cw) * grow; ang *= 1 - grow; }
      if (a <= 0) return; const fl = best && turn > 0 && turn < 1 ? Math.max(.03, Math.abs(Math.cos(Math.PI * turn))) : 1, back = best && turn >= .5;
      c.save(); c.globalAlpha = a; c.translate(x, y); c.rotate(ang); c.scale(fl, 1); c.shadowColor = 'rgba(40,40,90,.22)'; c.shadowBlur = 12; c.shadowOffsetY = 5;
      if (back) { c.fillStyle = '#fff'; rr(c, -sz / 2, -sz / 2, sz, sz, sz * .085); c.fill(); c.shadowColor = 'transparent'; fit(c, img('rf-best'), -sz / 2, -sz / 2, sz, sz, a); } else mini(-sz / 2, -sz / 2, sz, RFD[i]);
      c.restore();
      // the score, above each draft
      const sa = judge * (best ? 1 - grow : 1 - out); if (sa > 0) { const s = RFQ[i].toFixed(2), bx = x + Math.sin(ang) * sz * .62, by = y - Math.cos(ang) * sz * .62; c.save(); c.globalAlpha = sa; c.font = `600 ${Math.round(F * .78 * Math.min(K, 1.3))}px Montserrat, sans-serif`; const tw = c.measureText(s).width + F * .9, th = F * 1.4 * Math.min(K, 1.3);
        c.fillStyle = best ? TBLUE : '#fff'; rr(c, bx - tw / 2, by - th / 2, tw, th, th / 2); c.fill(); c.fillStyle = best ? '#fff' : INK; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, bx, by + .5); c.restore(); } });
    if (grow >= 1) fit(c, img('rf-best'), R.x, R.y, R.w, R.h);
    const r1 = seg(p, .74, .82), r2 = seg(p, .85, .92); if (r1 > 0) fit(c, img('rf-r1'), R.x, R.y, R.w, R.h, r1); if (r2 > 0) fit(c, img('rf-r2'), R.x, R.y, R.w, R.h, r2);
    c.restore();
    tag(c, S, '“two bananas”', F, seg(p, 0, .06));
    badge(c, S, false, seg(p, .03, .08), F, sd);
    const sp = seg(p, .72, .76) * (1 - seg(p, .92, .95)), ccx = S.x + S.w - F * 1.55 * Math.min(K, 1.3), ccy = S.y + F * 1.55 * Math.min(K, 1.3);
    if (sp > 0) { c.save(); c.globalAlpha = sp; c.fillStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.arc(ccx, ccy, F * 1.05, 0, 6.2832); c.fill(); c.strokeStyle = TBLUE; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); c.arc(ccx, ccy, F * .62, t * 6, t * 6 + 4.4); c.stroke(); c.restore(); }
    badge(c, S, true, seg(p, .93, .99), F);
    // the current step, large; the next one slides in as the work moves on, and four dots show where it is
    const ST = [.06, .3, .44, .56], NM = ['Plan', 'Generate', 'Judge', 'Refine'], done = p >= .99, tr = cur > 0 ? ease(seg(p, ST[cur], ST[cur] + .04)) : 1, on = (k) => [NM[k], { bg: done ? tint(.16) : TBLUE, fg: done ? accent() : '#fff', w: 600, icon: done && k === 3, ip: seg(p, .97, 1) }];
    carousel(c, S, Y, on(cur), cur > 0 ? on(cur - 1) : null, tr, F, seg(p, .06, .12));
    const da = seg(p, .06, .12); if (da > 0) { const G = F * Math.min(K, 1.5), dy = Y + G * 1.5, dg = G * .7; c.save(); c.globalAlpha = da; for (let k = 0; k < 4; k++) { c.fillStyle = k === cur ? TBLUE : k < cur ? tint(.5) : 'rgba(10,26,51,.15)'; c.beginPath(); c.arc(S.x + S.w / 2 + (k - 1.5) * dg, dy, G * (k === cur ? .2 : .15), 0, 6.2832); c.fill(); } c.restore(); }
  }

  // ---------------- CutBlur: a low-resolution patch is stuck onto the sharp photo like a sticker, then peels away, and the photo under it is sharp ----------------

  // ---------------- T2LF: one sentence becomes a light field; the viewpoint moves across 5×5 views and the focus moves through depth ----------------
  // the parallax and the refocus are drawn from the paper's Fig. 1 view and its depth map: points shift with their distance from the focus plane
  const T2P = [['A striped ', 0], ['blue surfboard', 1], [' stands next to a ', 0], ['red beach umbrella', 2], [' on the ', 0], ['sandy shore', 3], [' at ', 0], ['sunset', 4], ['.', 0]], T2C = [INK, '#2F6BD0', '#D23B3B', '#B8762E', '#E0703A'];
  const LFN = 256, lfBuf = document.createElement('canvas'); let LF = null;
  function lfData() { if (LF) return LF; const v = pix('lf-view', LFN, LFN), d = pix('lf-depth', LFN, LFN); if (!v || !d) return null; const N = LFN, D = new Float32Array(N * N), B = new Uint8ClampedArray(v.length);
    for (let i = 0; i < N * N; i++) D[i] = d[i * 4] / 255;
    const tmp = new Float32Array(v.length), r = 4;   // a box blur stands in for the out-of-focus light field
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) for (let k = 0; k < 3; k++) { let s = 0, n = 0; for (let dx = -r; dx <= r; dx++) { const xx = Math.min(N - 1, Math.max(0, x + dx)); s += v[(y * N + xx) * 4 + k]; n++; } tmp[(y * N + x) * 4 + k] = s / n; }
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) for (let k = 0; k < 3; k++) { let s = 0, n = 0; for (let dy = -r; dy <= r; dy++) { const yy = Math.min(N - 1, Math.max(0, y + dy)); s += tmp[(yy * N + x) * 4 + k]; n++; } B[(y * N + x) * 4 + k] = s / n; }
    const at = (u, w) => D[((w * N) | 0) * N + ((u * N) | 0)];
    lfBuf.width = lfBuf.height = N; return (LF = { v, D, B, near: at(.35, .62), far: at(.74, .4), img: lfBuf.getContext('2d').createImageData(N, N) }); }
  function lfRender(u, w, f, amt) { const L = lfData(); if (!L) return null; const N = LFN, o = L.img.data, s = 9 * amt;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x, dz = L.D[i] - f, sx = Math.min(N - 1, Math.max(0, Math.round(x - s * dz * u))), sy = Math.min(N - 1, Math.max(0, Math.round(y - s * dz * w))), j = (sy * N + sx) * 4, b = Math.min(1, Math.abs(L.D[sy * N + sx] - f) * 3.2 * amt);
      o[i * 4] = L.v[j] + (L.B[j] - L.v[j]) * b; o[i * 4 + 1] = L.v[j + 1] + (L.B[j + 1] - L.v[j + 1]) * b; o[i * 4 + 2] = L.v[j + 2] + (L.B[j + 2] - L.v[j + 2]) * b; o[i * 4 + 3] = 255; }
    lfBuf.getContext('2d').putImageData(L.img, 0, 0); return lfBuf; }
  function t2lf(c, W, H, p, t) {
    ground(c, W, H); const S = STAGE(W, H), F = fz(W), Y = bandY(W, H);
    // first the sentence, typed into the stage; then the stage becomes the scene, seen through a light field
    stage(c, S); const sc = seg(p, .36, .5), total = T2P.reduce((s, [w]) => s + w.length, 0);
    typed(c, S, T2P, T2C, F, Math.floor(total * seg(p, .02, .3)), 1 - sc, -sc * S.h * .08);
    if (sc <= 0) return;
    const L = lfData(), mv = seg(p, .5, .7), fo = seg(p, .7, .88), u = Math.cos(t * .8) * .95, w = Math.sin(t * 1.1) * .95, f = L ? L.far + (L.near - L.far) * (.5 + .5 * Math.sin(t * .55)) * fo : .5;
    const cv = lfRender(u * mv, w * mv, L ? (fo > 0 ? f : L.far) : .5, Math.max(mv, fo));
    if (cv) { const z = 1 + .08 * (1 - sc); inStage(c, S); c.globalAlpha = sc; c.drawImage(cv, S.x - S.w * (z - 1) / 2, S.y - S.h * (z - 1) / 2, S.w * z, S.h * z); c.restore(); }
    // the focus, swept from far to near
    pillNote(c, S, Y, 'Light field', { w: 600 }, 'from one sentence', F, seg(p, .5, .62));
  }

  // ---------------- Impasto: the difference each method adds to the drawing (paper Fig. 15): PhotoGuard spreads it everywhere, Impasto keeps it to the lines ----------------
  function tmm(c, W, H, p, t) {
    ground(c, W, H); const S = STAGE(W, H), R = S, F = fz(W), Y = bandY(W, H), a1 = seg(p, .18, .38), a2 = seg(p, .42, .6), live = p >= 1, lens = seg(p, .62, .74);
    // the same photo protected two ways: PhotoGuard on the left, Impasto on the right
    stage(c, S); fit(c, img('im-orig'), R.x, R.y, R.w, R.h);
    const split = R.x + R.w * (a2 > 0 ? 1 - .5 * a2 : 1);
    const half = (x0, x1, n, a) => { if (a <= 0 || x1 <= x0) return; c.save(); c.beginPath(); c.rect(x0, R.y, x1 - x0, R.h); c.clip(); fit(c, img(n), R.x, R.y, R.w, R.h, a); c.restore(); };
    half(R.x, a2 > 0 ? split : R.x + R.w * a1, 'im-pg', a1 > 0 ? 1 : 0);
    if (a2 > 0) { half(split, R.x + R.w, 'im-imp', 1); inStage(c, S); c.fillStyle = '#fff'; c.fillRect(split - 1, R.y, 2, R.h); c.restore(); }
    // a magnifier glides over both halves; under it, blue shows what each protection changed
    if (lens > 0) { const lr = S.w * .2, tt = live ? t : 0, lx = R.x + R.w * (.5 + .29 * Math.sin(tt * .7)), ly = R.y + R.h * (.46 + .12 * Math.sin(tt * 1.3)), z = 1.7;
      c.save(); c.globalAlpha = lens; c.beginPath(); c.arc(lx, ly, lr, 0, 6.2832); c.clip(); c.fillStyle = '#fff'; c.fillRect(lx - lr, ly - lr, lr * 2, lr * 2);
      c.translate(lx, ly); c.scale(z, z); c.translate(-lx, -ly);
      const zh = (x0, x1, n, d) => { c.save(); c.beginPath(); c.rect(x0, R.y, x1 - x0, R.h); c.clip(); fit(c, img(n), R.x, R.y, R.w, R.h); fit(c, img(d), R.x, R.y, R.w, R.h); c.restore(); };
      zh(R.x, split, 'im-pg', 'im-pgd-a.png'); zh(split, R.x + R.w, 'im-imp', 'im-impd-a.png'); c.fillStyle = '#fff'; c.fillRect(split - .6, R.y, 1.2, R.h); c.restore();
      c.save(); c.globalAlpha = lens; c.lineCap = 'round'; c.shadowColor = 'rgba(0,0,0,.3)'; c.shadowBlur = 8; c.shadowOffsetY = 2; c.strokeStyle = '#2b3a55'; c.lineWidth = Math.max(4, lr * .2); c.beginPath(); c.moveTo(lx + lr * .8, ly + lr * .8); c.lineTo(lx + lr * 1.3, ly + lr * 1.3); c.stroke();
      c.strokeStyle = '#fff'; c.lineWidth = Math.max(3, lr * .12); c.beginPath(); c.arc(lx, ly, lr, 0, 6.2832); c.stroke(); c.restore(); }
    // under each half, its name: two pills of one size meeting at the split, the longer name setting the lettering and the width for both
    const k0 = K, PG = { bg: 'rgba(10,26,51,.08)', fg: 'rgba(10,26,51,.7)', w: 600 }, IM = { bg: 'rgba(49,130,246,.15)', fg: TBLUE, w: 600 }, room = W * .86;
    const wid = () => Math.max(pillW(c, 'PhotoGuard', F, PG), pillW(c, 'Impasto', F, IM)), gap = () => F * K * .32;
    if (2 * wid() + gap() > room) K *= room / (2 * wid() + gap()); const pw = wid(), mid = S.x + S.w / 2, g = gap();
    if (a1 > 0) pill(c, mid - g / 2 - pw, Y, 'PhotoGuard', F, a1, { ...PG, wd: pw }); if (live || a2 > 0) pill(c, mid + g / 2, Y, 'Impasto', F, live ? 1 : a2, { ...IM, wd: pw }); K = k0;
  }

  // ---------------- DiffBlender: three examples from Fig. 1; any mix of conditions goes into one model, one picture comes out ----------------
  const DBX = [{ k: 'astro', text: 'jumping astronaut', ins: [['pose', 1.7], ['style', 1.8], ['sketch', 4.1]] }, { k: 'jeep', text: 'jeep', ins: [['style', 2.1], ['sketch', .74], ['depth', 1.7], ['palette', 1.05]] }, { k: 'rabbit', text: 'swimming rabbits', ins: [['boxes', 1.5], ['palette', .71]] }], DBT = 5.5;
  function diffblender(c, W, H, p, t) {
    ground(c, W, H); const S = STAGE(W, H), F = fz(W), live = p >= 1, n = live ? Math.floor(t / DBT) % 3 : 0, f = live ? (t % DBT) / DBT : p, ex = DBX[n], pv = DBX[(n + 2) % 3];
    // the conditions fly into the stage and blend; one picture comes out of them
    stage(c, S); if (live && f < .34) fit(c, img(`db-${pv.k}`), S.x, S.y, S.w, S.h, 1 - seg(f, .2, .34));
    const sw = seg(f, .26, .4) * (1 - seg(f, .46, .56)); if (sw > 0 && c.createConicGradient) { inStage(c, S); const [h] = FAMILY.diffblender, g = c.createConicGradient(t * 2.4, S.x + S.w / 2, S.y + S.h / 2);
      [[0, 0], [.25, 60], [.5, 150], [.75, 240], [1, 360]].forEach(([o, d]) => g.addColorStop(o, `hsla(${h + d},80%,70%,${.55 * sw})`)); c.fillStyle = g; c.fillRect(S.x, S.y, S.w, S.h); c.restore(); }
    const oa = seg(f, .4, .56); if (oa > 0) { const z = .8 + .2 * ease(oa), w2 = S.w * z; fit(c, img(`db-${ex.k}`), S.x + (S.w - w2) / 2, S.y + (S.h - w2) / 2, w2, w2, oa); }
    const ins = ex.ins.slice(0, 3), m = ins.length, gap = S.w * .035, cs = Math.round(S.w * .27), rw = refRow(S, m, cs, gap);   // at most three references, the size of StyleComposer's
    ins.forEach((_, i) => { const name = `db-${ex.k}-${i}`, a = seg(f, .02 + i * .05, .1 + i * .05), fly = ease(seg(f, .16 + i * .04, .3 + i * .04)), back = seg(f, .5 + i * .02, .58 + i * .02), x0 = rw.x + i * rw.step + cs / 2, cx = S.x + S.w / 2, cy = S.y + S.h / 2;
      if (back > 0) { chip(c, rw.x + i * rw.step, rw.y, cs, name, back); return; }
      if (fly >= 1) return; const x = x0 + (cx - x0) * fly, y = rw.y + (cy - rw.y) * fly - Math.sin(fly * Math.PI) * S.h * .14, s = cs * (1 - .55 * fly);
      c.save(); c.translate(x, y); c.rotate(fly * (i % 2 ? -.9 : .9)); chip(c, -s / 2, 0, s, name, a * (1 - seg(fly, .75, 1))); c.restore(); });
  }

  // ---------------- DreamStyler: brush strokes take their colour from the generated painting; the style comes from one reference painting ----------------
  const DSS = (() => { const r = rand(23), S = []; for (let j = 0; j < 46; j++) for (let i = 0; i < 54; i++) S.push({ u: (i + r()) / 54, v: (j + r()) / 46, o: r(), len: .7 + r() * .6 }); return S.sort((a, b) => a.o - b.o); })();
  function dreamstyler(c, W, H, p) {
    ground(c, W, H); const S = STAGE(W, H), R = S, F = fz(W), Y = bandY(W, H), d = pix('dreamstyler-out', 80, 68);
    // the scene is painted stroke by stroke in the style learned from one painting
    stage(c, S);
    if (d) { const U = (u) => Math.min(79, Math.max(0, ((.125 + .75 * u) * 80) | 0)), L = (i, j) => { const o = (Math.min(67, Math.max(0, j)) * 80 + Math.min(79, Math.max(0, i))) * 4; return d[o] + d[o + 1] + d[o + 2]; };
      const n = Math.floor(DSS.length * ease(cl((p - .12) * 1.2))), cw = R.w / 54; c.lineCap = 'round'; c.lineWidth = Math.max(2.2, cw * 1.1);
      fit(c, img('dreamstyler-out'), R.x, R.y, R.w, R.h, .55 * seg(p, .15, .55)); inStage(c, S); c.globalAlpha = .9;
      for (let k = 0; k < n; k++) { const s = DSS[k], i = U(s.u), j = (s.v * 68) | 0, o = (Math.min(67, j) * 80 + i) * 4, ang = Math.atan2(L(i, j + 1) - L(i, j - 1), L(i + 1, j) - L(i - 1, j)) + Math.PI / 2, len = cw * 2.2 * s.len;
        const x = R.x + s.u * R.w, y = R.y + s.v * R.h; c.strokeStyle = `rgb(${d[o]},${d[o + 1]},${d[o + 2]})`; c.beginPath(); c.moveTo(x - Math.cos(ang) * len / 2, y - Math.sin(ang) * len / 2); c.lineTo(x + Math.cos(ang) * len / 2, y + Math.sin(ang) * len / 2); c.stroke(); }
      c.restore(); c.lineCap = 'butt'; c.globalAlpha = 1; }
    // the one painting the style was learned from, as the token S*, and the prompt that uses it
    const ra = seg(p, 0, .15), cs = Math.round(S.w * .38), rw = refRow(S, 1, cs, 0); chip(c, rw.x, rw.y, cs, 'ds-ref', ra, { letter: 'S*', lc: TBLUE }); tag(c, S, '“a market place in S* style”', F, seg(p, .1, .2));
  }

  // ---------------- Interactive Cartoonization: the photo becomes a cartoon; then colour is repainted and texture is simplified (Figs. 9 and 11) ----------------
  const CTB = [[.06, .78], [.16, .7], [.26, .8], [.36, .72], [.46, .82], [.56, .74], [.66, .84], [.76, .75], [.86, .82], [.94, .72], [.84, .62], [.7, .64], [.56, .63], [.42, .62], [.28, .6], [.14, .6], [.05, .66]], CTT = 9;
  function cartoon(c, W, H, p, t) {
    ground(c, W, H); const S = STAGE(W, H), R = S, F = fz(W), Y = bandY(W, H), live = p >= 1, f = live ? (t % CTT) / CTT : 0, wp = seg(p, .1, .7), U = (u) => (u - .21875) / .5625;
    // the photo turns into a cartoon; then a pointer drags the colour and the texture sliders, and the picture follows
    stage(c, S); fit(c, img('ct-photo'), R.x, R.y, R.w, R.h);
    inStage(c, S); c.beginPath(); c.rect(R.x, R.y, R.w * wp, R.h); c.clip(); fit(c, img('ct-toon'), R.x, R.y, R.w, R.h); c.restore();
    if (wp > 0 && wp < 1) { inStage(c, S); c.fillStyle = 'rgba(255,255,255,.9)'; c.fillRect(R.x + R.w * wp - 1, R.y, 2, R.h); c.restore(); }
    const paint = seg(f, .08, .4) * (1 - seg(f, .9, 1)), k = Math.floor(paint * CTB.length * 1.0001), br = R.h * .14;
    if (paint > 0) { inStage(c, S); c.beginPath(); for (let i = 0; i < Math.min(k, CTB.length); i++) { const [u, v] = CTB[i]; c.moveTo(R.x + U(u) * R.w + br, R.y + v * R.h); c.arc(R.x + U(u) * R.w, R.y + v * R.h, br, 0, 6.2832); } c.clip(); fit(c, img('ct-pink'), R.x, R.y, R.w, R.h); c.restore(); }
    const tx = seg(f, .5, .85) * (1 - seg(f, .9, 1)), za = live ? seg(f, .46, .52) * (1 - seg(f, .9, .96)) : 0, zw = R.w * .42, zh = zw * 128 / 300, zx = R.x + R.w - zw - F * .6, zy = R.y + R.h - zh - F * .6;
    if (za > 0) { c.save(); c.globalAlpha = za; c.shadowColor = 'rgba(0,0,0,.25)'; c.shadowBlur = 8; c.fillStyle = '#fff'; rr(c, zx - 2, zy - 2, zw + 4, zh + 4, 7); c.fill(); c.restore(); const lv = tx * 2, i0 = Math.min(1, Math.floor(lv)); fit(c, img('ct-ab' + i0), zx, zy, zw, zh, za); fit(c, img('ct-ab' + (i0 + 1)), zx, zy, zw, zh, za * (lv - i0)); }
    const sa = seg(p, .6, .9), dy = F * .8 * Math.min(K, 1.6), vt = live ? .15 + .7 * tx : .15, vc = live ? .2 + .65 * paint : .2;
    slider(c, S.x, Y - dy, S.w, vt, 'texture', F, sa); slider(c, S.x, Y + dy, S.w, vc, 'colour', F, sa);
    if (!live) return;
    // the pointer: to the colour knob, drag; to the texture knob, drag; away
    const G = F * Math.min(K, 1.6), tx0 = S.x + G * 4.4, tw = S.w - G * 4.4 - G * .5, kC = [tx0 + tw * vc, Y + dy], kT = [tx0 + tw * vt, Y - dy], home = [S.x + S.w * .92, Y + dy * 2.6], mv = (a, b, q) => [a[0] + (b[0] - a[0]) * ease(q), a[1] + (b[1] - a[1]) * ease(q)];
    let pos, press = 0, al = 1;
    if (f < .08) { pos = mv(home, kC, f / .08); al = seg(f, 0, .03); } else if (f < .4) { pos = kC; press = 1; } else if (f < .5) pos = mv(kC, kT, (f - .4) / .1); else if (f < .85) { pos = kT; press = 1; } else { pos = mv(kT, home, (f - .85) / .07); al = 1 - seg(f, .88, .93); }
    if (al > 0) { const s = G * .085 * (press ? .9 : 1), [x, y] = pos; c.save(); c.globalAlpha = al;
      if (press) { c.fillStyle = 'rgba(49,130,246,.25)'; c.beginPath(); c.arc(x, y, G * .9, 0, 6.2832); c.fill(); }
      c.translate(x + G * .1, y + G * .1); c.scale(s, s); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 16); c.lineTo(4, 12.2); c.lineTo(7, 18.5); c.lineTo(9.8, 17.3); c.lineTo(6.9, 11.2); c.lineTo(12, 11.2); c.closePath();
      c.shadowColor = 'rgba(0,0,0,.3)'; c.shadowBlur = 3; c.fillStyle = '#fff'; c.fill(); c.shadowColor = 'transparent'; c.strokeStyle = INK; c.lineWidth = 1.3; c.lineJoin = 'round'; c.stroke(); c.restore(); }
  }

  // ---------------- WebtoonMe: an inking pass turns the whole photo, body and background included, into the webtoon version (project page Fig. 4) ----------------
  function webtoonme(c, W, H, p) {
    ground(c, W, H); const S = STAGE(W, H), F = fz(W), Y = bandY(W, H), b = seg(p, .2, .8), y2 = S.y + S.h * b;
    // the photo becomes a webtoon from the top down; the source photo carries the reference in its lower-left corner, so the stage shows the part above it
    stage(c, S);
    const crop = (n) => { const im = img(n); if (!ok(im)) return; const iw = im.naturalWidth, s = iw * .82; c.drawImage(im, iw - s, 0, s, s, S.x, S.y, S.w, S.h); };
    inStage(c, S); crop('wt-src'); c.beginPath(); c.rect(S.x, S.y, S.w, y2 - S.y); c.clip(); crop('wt-out'); c.restore();
    if (b > 0 && b < 1) { inStage(c, S); c.fillStyle = 'rgba(255,255,255,.9)'; c.fillRect(S.x, y2 - 1, S.w, 2); c.restore(); }
    const cs = Math.round(S.w * .38), rw = refRow(S, 1, cs, 0); chip(c, rw.x, rw.y, cs, 'wt-ref', seg(p, 0, .2));
  }

  // ---------------- CutBlur: a low-resolution patch is cut into the sharp picture; the super-resolution model restores it ----------------
  function cutblur(c, W, H, p, t) {
    ground(c, W, H); const S = STAGE(W, H), F = fz(W), Y = bandY(W, H);
    stage(c, S); fit(c, img('cutblur-hr'), S.x, S.y, S.w, S.h);
    const live = p >= .5, T = 4.4, tt = t + 2.6, k = live ? Math.floor(tt / T) : 0, f = live ? (tt % T) / T : seg(p, .15, .5) * .45,   // shifted so the resting picture (t = 3.2) shows the patch stuck on
      r = rand(k * 7 + 3), spot = [[.08, .3], [.34, .06], [.46, .26]][((k % 3) + 3) % 3], ps = S.w * .42, px = S.x + S.w * spot[0], py = S.y + S.h * spot[1], rot = (r() - .5) * .18;
    const drop = ease(seg(f, 0, .14)), peel = ease(seg(f, .48, .78)) * .78, gone = seg(f, .7, .82), im = img('cutblur-lr');
    inStage(c, S);
    if (drop > 0 && gone < 1) { const h = ps / 2, sc = 1 + .22 * (1 - drop), BRx = h, BRy = h, n = Math.SQRT1_2, d = peel * ps * Math.SQRT2 * 1.02;
      const sq = [[-h, -h], [h, -h], [h, h], [-h, h]], g = (P) => n * (P[0] - BRx) + n * (P[1] - BRy) + d, keep = halfClip(sq, g), lift = halfClip(sq, (P) => -g(P)), refl = lift.map((P) => { const s = g(P); return [P[0] - 2 * s * n, P[1] - 2 * s * n]; });
      c.save(); c.globalAlpha = drop * (1 - gone); c.translate(px + h, py + h); c.rotate(rot); c.scale(sc, sc);
      if (keep.length > 2) { c.save(); c.shadowColor = 'rgba(0,0,0,.3)'; c.shadowBlur = 6 + 18 * (1 - drop); c.shadowOffsetY = 2 + 10 * (1 - drop); c.fillStyle = '#fff'; poly(c, keep); c.fill(); c.restore();
        c.save(); poly(c, keep); c.clip(); c.beginPath(); c.rect(-h + 3, -h + 3, ps - 6, ps - 6); c.clip(); if (ok(im)) { const fx = (px - S.x) / S.w, fy = (py - S.y) / S.h, fw = ps / S.w; c.drawImage(im, fx * im.naturalWidth, fy * im.naturalHeight, fw * im.naturalWidth, fw * im.naturalHeight, -h + 3, -h + 3, ps - 6, ps - 6); } c.restore();
        if (peel < .35) { c.save(); c.globalAlpha = drop * (1 - gone) * (1 - seg(peel, .2, .35)); c.font = `500 ${Math.round(F * .78 * Math.min(K, 1.4))}px Montserrat, sans-serif`; const tw = c.measureText('LR').width + F * .9, th = F * 1.45 * Math.min(K, 1.4); c.fillStyle = 'rgba(255,255,255,.93)'; rr(c, -h + 6, -h + 6, tw, th, th / 2); c.fill(); c.fillStyle = INK; c.textBaseline = 'middle'; c.fillText('LR', -h + 6 + F * .45, -h + 6 + th / 2 + .5); c.restore(); } }
      // the peeled flap, its white back up
      if (refl.length > 2 && peel > 0) { c.save(); c.globalAlpha = drop * (1 - gone); c.shadowColor = 'rgba(0,0,0,.28)'; c.shadowBlur = 10; c.shadowOffsetX = -3; c.shadowOffsetY = -3; const gr = c.createLinearGradient(-h, -h, h, h); gr.addColorStop(0, '#ffffff'); gr.addColorStop(1, '#e6e9ef'); c.fillStyle = gr; poly(c, refl); c.fill(); c.restore(); }
      c.restore(); }
    c.restore();
    // where the patch was, the photo is sharp
    const sr = seg(f, .78, .84) * (1 - seg(f, .95, 1)); if (sr > 0) { c.save(); c.globalAlpha = sr; c.font = `600 ${Math.round(F * .78 * Math.min(K, 1.4))}px Montserrat, sans-serif`; const tw = c.measureText('SR').width + F * .9, th = F * 1.45 * Math.min(K, 1.4); c.fillStyle = TBLUE; rr(c, px + 4, py + 4, tw, th, th / 2); c.fill(); c.fillStyle = '#fff'; c.textBaseline = 'middle'; c.fillText('SR', px + 4 + F * .45, py + 4 + th / 2 + .5); c.restore(); }
    tag(c, S, 'HR', F, 1, true);
    pillNote(c, S, Y, 'Super-resolution', { w: 600 }, 'data augmentation', F, seg(p, .3, .5));
  }

  // ---------------- WarehouseGPT (under review): one sentence of requirements becomes a warehouse, laid out on the floor and built up in 3D ----------------
  // Drawn for the cover (not taken from the paper): an isometric floor, zones, rack rows rising, docks on the east wall, the flow of goods.
  const WHB = [['Build a ', 0], ['150 × 100 m', 1], [' warehouse with ', 0], ['docks on the east side', 1], [' and ', 0], ['aisles of at least 3.5 m', 1], ['.', 0]];
  const WHZ = [[0, 0, .62, .46, '#c9d8ec', 'storage'], [0, .54, .62, .46, '#d3e2cf', 'storage'], [.7, 0, .12, 1, '#efdcc4', 'kitting'], [.88, 0, .12, .44, '#ebd1d4', 'out'], [.88, .56, .12, .44, '#ebd1d4', 'in']];
  function warehouse(c, W, H, p) {
    ground(c, W, H); const S = STAGE(W, H), F = fz(W), Y = bandY(W, H);
    // first the brief, typed into the stage; then the stage becomes the layout it asks for
    stage(c, S); const sc = seg(p, .3, .42), total = WHB.reduce((s, [w]) => s + w.length, 0);
    typed(c, S, WHB, [INK, TBLUE], F * .92, Math.floor(total * seg(p, .02, .26)), 1 - sc, -sc * S.h * .08);
    if (sc > 0) { inStage(c, S); c.globalAlpha = sc;
      // an isometric 1.5 × 1 floor (x east, y south, z up), fitted into the stage
      const L = 1.5, D = 1, Z = .02, Si = S.w * .94 / ((L + D) * .866), ox = S.x + S.w * .03 + D * .866 * Si, oy = S.y + (S.h - (L + D) * .5 * Si) / 2 + Si * .06, P = (x, y, z) => [ox + (x - y) * .866 * Si, oy + (x + y) * .5 * Si - z * Si];
      const quad = (pts, fill, stroke) => { c.beginPath(); pts.forEach(([x, y, z], i) => { const [u, v] = P(x, y, z); i ? c.lineTo(u, v) : c.moveTo(u, v); }); c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = 1; c.stroke(); } };
      quad([[0, D, 0], [L, D, 0], [L, D, -Z * 4], [0, D, -Z * 4]], '#d7d9df'); quad([[L, 0, 0], [L, D, 0], [L, D, -Z * 4], [L, 0, -Z * 4]], '#c6c9d1');
      quad([[0, 0, 0], [L, 0, 0], [L, D, 0], [0, D, 0]], '#f4f5f7', 'rgba(10,26,51,.18)');
      WHZ.forEach(([x, y, w, d, col], i) => { const a = seg(p, .42 + i * .04, .5 + i * .04); if (a <= 0) return; c.globalAlpha = sc * a; quad([[x * L + .02, y * D + .02, 0], [(x + w) * L - .02, y * D + .02, 0], [(x + w) * L - .02, (y + d) * D - .02, 0], [x * L + .02, (y + d) * D - .02, 0]], col); c.globalAlpha = sc; });
      const da = seg(p, .56, .64); if (da > 0) for (let k = 0; k < 6; k++) { const y0 = .06 + k * .155, h0 = .06 * seg(p, .56 + k * .01, .64 + k * .01); quad([[L, y0, 0], [L, y0 + .08, 0], [L, y0 + .08, h0], [L, y0, h0]], '#4b5a70'); }
      const ra = seg(p, .62, .8); if (ra > 0) { const hz = .075 * ra, rack = (x, y, w, d) => { quad([[x, y + d, 0], [x + w, y + d, 0], [x + w, y + d, hz], [x, y + d, hz]], '#8fa0b6'); quad([[x + w, y, 0], [x + w, y + d, 0], [x + w, y + d, hz], [x + w, y, hz]], '#7487a0'); quad([[x, y, hz], [x + w, y, hz], [x + w, y + d, hz], [x, y + d, hz]], '#c3cfdd'); };
        [[0, 0], [0, .54]].forEach(([zx, zy]) => { for (let r = 0; r < 4; r++) rack(zx * L + .06, zy * D + .05 + r * .1, .62 * L - .12, .045); }); }
      const fl = seg(p, .8, .9); if (fl > 0) { const pts = [[1.44, .78], [.5, .74], [.5, .28], [1.12, .5], [1.44, .22]]; c.strokeStyle = TBLUE; c.lineWidth = 2; c.setLineDash([5, 4]); c.beginPath(); const n = (pts.length - 1) * fl;
        for (let i = 0; i <= Math.ceil(n); i++) { const j = Math.min(i, pts.length - 1), ff = i > n ? n - (i - 1) : 1, a0 = pts[Math.max(0, j - 1)], a1 = pts[j], x = a0[0] + (a1[0] - a0[0]) * (i ? ff : 1), y = a0[1] + (a1[1] - a0[1]) * (i ? ff : 1), [u, v] = P(x, y, .01); i ? c.lineTo(u, v) : c.moveTo(u, v); } c.stroke(); c.setLineDash([]); }
      c.restore(); c.globalAlpha = 1; }
    badge(c, S, true, seg(p, .93, 1), F);
    // the three requirements; each turns blue once the layout keeps it
    // the requirements, one at a time: each is checked against the layout, then the tally
    const RQ = ['150 × 100 m', 'Docks on the east', 'Aisles ≥ 3.5 m', '3 / 3 kept'], t0 = [.5, .64, .76, .9], k = p < t0[1] ? 0 : p < t0[2] ? 1 : p < t0[3] ? 2 : 3, tr = k > 0 ? ease(seg(p, t0[k], t0[k] + .03)) : 1;
    const item = (q) => { const ck = q === 3 ? 1 : seg(p, t0[q] + .06, t0[q] + .1); return [RQ[q], { bg: ck > 0 ? 'rgba(49,130,246,.14)' : 'rgba(10,26,51,.06)', fg: ck > 0 ? TBLUE : 'rgba(10,26,51,.55)', w: 600, icon: true, ip: ck }]; };
    carousel(c, S, Y, item(k), k > 0 ? item(k - 1) : null, tr, F, seg(p, .46, .5));
  }
  // ---------------- Decor (under review): the picture is split into object layers; each is checked, only the failing ones are fixed, then they are put back far to near ----------------
  // Images from the paper's Fig. 2: "A blue chair with a Braque du Bourbonnais dog behind it and a potted plant".
  const DCL = [['dc-plant', 'dc-plant', 'plant', 0], ['dc-dog0', 'dc-dog1', 'dog', 2], ['dc-chair0', 'dc-chair1', 'chair', 1]];   // 0 passes, 1 wrong colour, 2 wrong breed
  // ---------------- helpers for the new motions ----------------
  const halfClip = (pts, g) => { const out = []; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length], ga = g(a), gb = g(b); if (ga <= 0) out.push(a); if ((ga <= 0) !== (gb <= 0)) { const s = ga / (ga - gb); out.push([a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s]); } } return out; };
  const poly = (c, pts) => { c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); };
  function markAt(c, x, y, r, good, a = 1) { if (a <= 0) return; c.save(); c.globalAlpha = a; c.shadowColor = 'rgba(0,40,120,.25)'; c.shadowBlur = 6; c.fillStyle = good === false ? TRED : TBLUE; c.beginPath(); c.arc(x, y, r, 0, 6.2832); c.fill(); c.restore();
    c.save(); c.globalAlpha = a; if (good === 'shield') { c.fillStyle = '#fff'; shieldPath(c, x, y - r * .02, r * .5); c.fill(); } else { c.strokeStyle = '#fff'; c.lineWidth = Math.max(1.4, r * .2); c.lineCap = 'round'; c.lineJoin = 'round'; tick(c, x, y, r, good !== false); } c.restore(); }

  // ---------------- Decor: the picture opens into one layer per object; each layer is checked, the wrong ones are redone in place, and the layers close again ----------------
  const DCP = [[.06, .4, .3, 'dc-plant', 'dc-plant', 0], [.3, .28, .34, 'dc-dog0', 'dc-dog1', 1], [.54, .18, .44, 'dc-chair0', 'dc-chair1', 1]];   // where each object sits (u, v, size), its first and redone layer, and whether the first was wrong
  function decor(c, W, H, p) {
    ground(c, W, H); const S = STAGE(W, H), F = fz(W), w = S.w;
    const e = ease(seg(p, .1, .24)) * (1 - ease(seg(p, .74, .88))), fin = seg(p, .76, .9), lerp = (a, b) => a + (b - a) * e;
    // the plane's axes: flat on the stage at first, tilted back while the layers are open
    const A = [lerp(w, w * .74), lerp(0, w * .17)], B = [lerp(0, -w * .27), lerp(w, w * .46)], O = [lerp(S.x, S.x + w * .27), lerp(S.y, S.y + w * .44)];
    const P = (u, v, h) => [O[0] + u * A[0] + v * B[0], O[1] + u * A[1] + v * B[1] - h * w * .15 * e];
    const plane = (n, u, v, sz, ar, h, a, flip = 1, src) => { if (a <= 0) return; const im = img(n), o = P(u, v, h), fx = flip, ax = [A[0] * sz * fx, A[1] * sz * fx], bx = [B[0] * sz * ar, B[1] * sz * ar], ox = [o[0] + A[0] * sz * (1 - fx) / 2, o[1] + A[1] * sz * (1 - fx) / 2];
      c.save(); c.globalAlpha = a; c.shadowColor = `rgba(40,40,90,${.12 + .18 * e})`; c.shadowBlur = 10 + 14 * e; c.shadowOffsetY = 4 + 8 * e; c.transform(ax[0], ax[1], bx[0], bx[1], ox[0], ox[1]); c.fillStyle = '#fff'; rr(c, -.03, -.03 / ar, 1.06, 1 + .06 / ar, .085); c.fill(); c.shadowColor = 'transparent';
      rr(c, 0, 0, 1, 1, .07); c.clip(); if (ok(im)) { if (src) c.drawImage(im, ...src(im), 0, 0, 1, 1); else c.drawImage(im, 0, 0, 1, 1); } c.restore(); };
    const sq = (im) => { const iw = im.naturalWidth, ih = im.naturalHeight, s = Math.min(iw, ih); return [(iw - s) / 2, (ih - s) / 2, s, s]; };
    // the base: the whole picture, redone at the end
    plane('dc-init', 0, 0, 1, 1, 0, 1, 1, sq); if (fin > 0) plane('dc-final', 0, 0, 1, 1, 0, fin, 1, sq);
    // one layer per object, far to near, rising off the picture
    const marks = [];   // drawn after every layer, so a nearer layer never hides a farther layer's mark
    DCP.forEach(([u, v, sz, n0, n1, err], i) => { const rise = ease(seg(p, .16 + i * .04, .3 + i * .04)), land = seg(p, .72, .84), h = (.8 + .85 * i) * rise * (1 - land), a = seg(p, .16 + i * .04, .24 + i * .04) * (1 - seg(p, .8, .88)); if (a <= 0) return;
      const chk = seg(p, .34 + i * .06, .4 + i * .06), fix = err ? seg(p, .52 + (i - 1) * .08, .6 + (i - 1) * .08) : 0, flip = err && fix > 0 && fix < 1 ? Math.max(.03, Math.abs(Math.cos(Math.PI * fix))) : 1, im = img(err && fix > .5 ? n1 : n0), ar = ok(im) ? im.naturalHeight / im.naturalWidth : 1.3;
      plane(err && fix > .5 ? n1 : n0, u, v, sz, ar, h, a, flip);
      // the check, at the layer's top corner
      if (chk > 0 && land < 1) { const q = P(u + sz, v, h); marks.push([q[0], q[1], F * .78 * Math.min(K, 1.3) * pop(chk), !err || fix >= 1, a]); } });
    marks.forEach(([x, y, r, g, a]) => markAt(c, x, y, r, g, a));
    if (e < .02) badge(c, S, true, seg(p, .92, 1), F);
  }

  // ---------------- FastProtect: pictures ride a belt; a shield stamp comes down on each one, once ----------------

  // ---------------- Protection Leaderboard: a dated record rescored as new purifiers arrive, then the whole board re-sorted ----------------
  // After Fig. 1 and Fig. 3c of the position paper, told for an anonymous protection: it holds every purifier in the suite when released
  // (purification score 3); each time a newer purifier enters the suite (v2, v3) the record is rescored, 3 to 2 to 1. The leaderboard then
  // rescores every registered protection against suite v3 and re-sorts them. The board's scores are illustrative, not any real tool's.
  const LBK = [[9, 2], [16, 1]], LBM = 19, LBR = [['A', 3, 1], ['B', 2, 2], ['C', 2, 2], ['D', 1, 0]];   // [month, score after]; [name, score on v1, score on v3]
  const LBA = [...LBR].sort((a, b) => b[2] - a[2] || (a[0] < b[0] ? -1 : 1)).map((q) => q[0]);   // the order on v3
  function leaderboard(c, W, H, p) {
    ground(c, W, H); const S = STAGE(W, H), F = fz(W), Y = bandY(W, H), pad = S.w * .1, big = K <= 1.15, x0 = S.x + pad, x1 = S.x + S.w - pad;
    const mo = LBM * cl((p - .08) / .4), score = LBK.reduce((v, [m, nv]) => mo >= m ? nv : v, 3), ver = 1 + LBK.filter(([m]) => mo >= m).length, ga = seg(p, 0, .08), sw = seg(p, .52, .62);
    const caption = (t, al) => { c.save(); c.globalAlpha = al; c.fillStyle = 'rgba(10,26,51,.5)'; c.font = `500 ${Math.round(F * .82)}px Montserrat, sans-serif`; c.fillText(t, x0, S.y + pad + F * .55); c.restore(); };
    // first the record of one protection: a step line that falls at each new purifier
    const chart = (al) => {
      const yt = S.y + S.h * .46, yb = S.y + S.h - pad * (big ? 1.9 : 1.1), X = (m) => x0 + (x1 - x0) * m / LBM, Yv = (v) => yb - (yb - yt) * v / 3, r = Math.max(2.6, S.w * .024);
      c.save(); c.globalAlpha = al * ga; for (let v = 0; v <= 3; v++) { c.fillStyle = v ? 'rgba(10,26,51,.07)' : 'rgba(10,26,51,.18)'; c.fillRect(x0, Math.round(Yv(v)) - .5, x1 - x0, 1); } c.restore();
      LBK.forEach(([m]) => { const a = seg(mo, m, m + 1.5); if (a <= 0) return; const x = Math.round(X(m)) + .5; c.save(); c.globalAlpha = al * a; c.strokeStyle = 'rgba(240,68,82,.45)'; c.lineWidth = 1; c.setLineDash([2, 2.5]); c.beginPath(); c.moveTo(x, yt - (yb - yt) * .14); c.lineTo(x, yb); c.stroke(); c.restore(); });
      if (mo > 0) { const pts = [[0, 3]]; let v = 3; for (const [m, nv] of LBK) { if (mo < m) break; pts.push([m, v], [m, nv]); v = nv; } pts.push([mo, v]);
        const path = () => { c.beginPath(); pts.forEach(([m, q], i) => c[i ? 'lineTo' : 'moveTo'](X(m), Yv(q))); };
        c.save(); c.globalAlpha = al; path(); c.lineTo(X(mo), Yv(0)); c.lineTo(X(0), Yv(0)); c.closePath(); c.fillStyle = tint(.13); c.fill();
        path(); c.strokeStyle = accent(52); c.lineWidth = Math.max(1.6, S.w * .016); c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke();
        c.fillStyle = '#fff'; c.lineWidth = Math.max(1.4, r * .5); c.beginPath(); c.arc(X(mo), Yv(v), r * .9, 0, 6.2832); c.fill(); c.stroke(); c.restore(); }
      c.save(); c.globalAlpha = al * ga; c.fillStyle = accent(52); c.beginPath(); c.arc(X(0), Yv(3), r, 0, 6.2832); c.fill(); c.restore();
      LBK.forEach(([m], i) => { const k = cl((mo - m) / .8); if (k <= 0) return; const q = r * 1.1 * pop(k), x = X(m), y = Yv(i ? LBK[i - 1][1] : 3);
        c.save(); c.globalAlpha = al; c.strokeStyle = TRED; c.lineWidth = Math.max(1.5, r * .6); c.lineCap = 'round'; c.beginPath(); c.moveTo(x - q, y - q); c.lineTo(x + q, y + q); c.moveTo(x + q, y - q); c.lineTo(x - q, y + q); c.stroke(); c.restore(); });
      if (big) { c.save(); c.globalAlpha = al * ga; c.fillStyle = 'rgba(10,26,51,.5)'; c.font = `500 ${Math.round(F * .72)}px Montserrat, sans-serif`; c.textBaseline = 'top'; c.fillText('v1', x0, yb + F * .45); c.textAlign = 'center'; LBK.forEach(([m], i) => c.fillText(`v${i + 2}`, X(m), yb + F * .45)); c.restore(); }
      caption('Protection A', al * ga);
      c.save(); c.globalAlpha = al * ga; c.fillStyle = INK; c.font = `600 ${Math.round(F * 2.1)}px Montserrat, sans-serif`; c.fillText(`${score}`, x0, S.y + pad + F * 2.8); const nw = c.measureText(`${score}`).width;
      c.font = `500 ${F}px Montserrat, sans-serif`; c.fillText('of 3', x0 + nw + F * .4, S.y + pad + F * 2.8); c.restore();
    };
    // then the board: every protection rescored on the new suite, and the rows move to their new places
    const board = (al) => {
      const drain = seg(p, .64, .72), red = 1 - seg(p, .76, .84), sort = seg(p, .76, .9), y0 = S.y + pad + F * 1.6, rh = (S.y + S.h - pad * .8 - y0) / 4, xa = x0 + F * 1.2;
      caption('Leaderboard', al);
      c.save(); c.globalAlpha = al; c.textBaseline = 'middle'; c.font = `600 ${Math.round(F * .9)}px Montserrat, sans-serif`;
      for (let i = 0; i < 4; i++) { const y = y0 + rh * (i + .5); c.fillStyle = 'rgba(10,26,51,.4)'; c.fillText(`${i + 1}`, x0, y); if (i) { c.fillStyle = 'rgba(10,26,51,.07)'; c.fillRect(xa, Math.round(y0 + rh * i) - .5, x1 - xa, 1); } }
      [...LBR.filter((q) => q[0] !== 'A'), LBR[0]].forEach(([n, s0, s1]) => { const i = LBR.findIndex((q) => q[0] === n), j = LBA.indexOf(n), y = y0 + rh * (i + (j - i) * sort + .5), me = n === 'A';
        const rad = Math.min(rh * .3, F * .9), cx = xa + rad, xs = cx + rad + F * .6, g = Math.max(1.5, S.w * .012), sw3 = (x1 - xs - 2 * g) / 3, sh = Math.max(4, rh * .26), sv = s0 + (s1 - s0) * drain;
        if (me) { c.fillStyle = tint(.12); rr(c, xa - rad * .5, y - rh * .42, x1 - xa + rad, rh * .84, rh * .2); c.fill(); }
        c.fillStyle = me ? accent(52) : 'rgba(10,26,51,.28)'; c.beginPath(); c.arc(cx, y, rad, 0, 6.2832); c.fill();
        c.save(); c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = `600 ${Math.round(rad * 1.15)}px Montserrat, sans-serif`; c.fillText(n, cx, y + .5); c.restore();
        for (let k = 0; k < 3; k++) { const x = xs + k * (sw3 + g), y1 = y - sh / 2, on = cl(sv - k), lost = cl(s0 - k);
          c.fillStyle = 'rgba(10,26,51,.08)'; rr(c, x, y1, sw3, sh, sh / 2); c.fill();
          if (lost > on && drain > 0 && red > 0) { c.save(); c.globalAlpha = al * red; c.fillStyle = TRED; rr(c, x, y1, sw3 * lost, sh, sh / 2); c.fill(); c.restore(); }
          if (on > 0) { c.fillStyle = me ? accent(52) : 'rgba(10,26,51,.3)'; rr(c, x, y1, Math.max(sh, sw3 * on), sh, sh / 2); c.fill(); } } });
      c.restore();
    };
    stage(c, S); inStage(c, S);
    if (sw < 1) { c.save(); c.translate(0, -sw * S.h * .06); chart(1 - sw); c.restore(); }
    if (sw > 0) { c.save(); c.translate(0, (1 - sw) * S.h * .06); board(sw); c.restore(); }
    c.restore();
    // the band: the suite the record was last scored on
    pillNote(c, S, Y, `Suite v${ver}`, { w: 600 }, null, F, seg(p, .04, .12));
  }

  // ms to form, and ms to rest on the finished state (live covers keep moving while they rest)
  const timing = { warehouse: [11000, 8000], decor: [11000, 8000], leaderboard: [10000, 9000], pdm: [6500, 7000], patina: [6000, 10200], beyond: [6000, 9000], recipe: [9000, 8000], stylecomposer: [4500, 16800], refocus: [15000, 7000], t2lf: [8500, 11000],
    tmm: [7000, 10000], diffblender: [3000, 16500], impasto: [4500, 12000], dreamstyler: [7000, 7000], cartoon: [5500, 18000], aespa: [5000, 7000], webtoonme: [5500, 7000], cutblur: [4500, 13500], carn: [5000, 6000] };
  const covers = { warehouse, decor, leaderboard, pdm, patina, beyond, recipe, stylecomposer, refocus, t2lf, tmm, diffblender, impasto, dreamstyler, cartoon, aespa, webtoonme, cutblur, carn };
  const all = { timing, label, palette: () => {}, scale: (k) => { K = Math.max(1, Math.min(1.8, k || 1)); } };
  for (const [id, fn] of Object.entries(covers)) all[id] = (c, W, H, p, t) => { GID = id; const r = fn(c, W, H, p, t); GID = null; return r; };   // tells ground() whose cover it is
  // one cover at time e (ms) into its own cycle: it forms, rests, then crossfades back to its first frame instead of playing backwards
  const FADE = 800, scratch = document.createElement('canvas'), tm = (id) => timing[id] || [5000, 8000];
  all.cycle = (id) => tm(id)[0] + tm(id)[1] + FADE;
  all.state = (id, e) => { const [f, h] = tm(id), n = f + h + FADE; e = ((e % n) + n) % n; return e < f ? [e / f, 0] : e < f + h ? [1, 0] : [1, (e - f - h) / FADE]; };
  all.render = (c, W, H, id, e, t, still) => { const [p, f] = still ? [1, 0] : all.state(id, e);
    if (f <= 0) { c.save(); all[id](c, W, H, p, t); c.restore(); return p; }
    const d = c.getTransform().a; scratch.width = Math.round(W * d); scratch.height = Math.round(H * d); const g = scratch.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); g.save(); all[id](g, W, H, 1, t); g.restore();
    c.save(); all[id](c, W, H, 0, t); c.restore(); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1 - ease(f); c.drawImage(scratch, 0, 0); c.restore(); return 2 + f; };
  all.preload = () => Promise.all(['dc-init', 'dc-final', 'dc-plant', 'dc-dog0', 'dc-dog1', 'dc-chair0', 'dc-chair1', 'dc-ref', 'pdm-in', 'pt-a', 'pt-b', 'pt-c', 'by-in', 'by-b3', 'sc-c0', 'sc-t0', 'sc-s0', 'sc-c1', 'sc-t2', 'sc-c3', 'sc-s3', 'sc-o0', 'sc-o1', 'sc-o2', 'sc-o3', 'rf-sdxl', 'rf-best', 'rf-r1', 'rf-r2', 'lf-view', 'lf-depth', 'im-orig', 'im-pg', 'im-pgd-a.png', 'im-imp', 'im-impd-a.png', 'db-astro', 'db-astro-0', 'db-astro-1', 'db-astro-2', 'db-jeep', 'db-jeep-0', 'db-jeep-1', 'db-jeep-2', 'db-jeep-3', 'db-rabbit', 'db-rabbit-0', 'db-rabbit-1', ...FPA, 'dreamstyler-out', 'ds-ref', 'ct-photo', 'ct-toon', 'ct-pink', 'ct-ab0', 'ct-ab1', 'ct-ab2', 'aespa-out', 'aespa-style', 'wt-src', 'wt-out', 'wt-ref', 'cutblur-hr', 'cutblur-lr', 'carn']
    .map((n) => img(n).decode().catch(() => {})));
  return all;
})();
