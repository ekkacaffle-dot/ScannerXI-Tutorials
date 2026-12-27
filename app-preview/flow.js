// Plays screens captured from ScannerXI 1.3 (5) on one 30-second timeline. index.html sends the time; seek(t) draws it.
(() => {
const F = window.FLOW, D = 30, LOOP = !new URLSearchParams(location.search).has('noloop');
if (!LOOP) document.body.classList.add('clean');
const $ = s => document.querySelector(s), c01 = x => x < 0 ? 0 : x > 1 ? 1 : x, mix = (a, b, k) => a + (b - a) * k;
const sm = x => { x = c01(x); return x * x * x * (x * (6 * x - 15) + 10); }, out = x => 1 - Math.pow(1 - c01(x), 3), R = (t, a, b) => c01((t - a) / (b - a));
const layers = {}; document.querySelectorAll('.layer').forEach(l => layers[l.dataset.state] = l);
const ui = $('#ui'), status = $('#status'), home = $('#home'), touch = $('#touch'), end = $('#end'), cam = $('#cam'), view = $('#cam div'), sheet = $('#doc');
document.querySelectorAll('[data-sl]').forEach(e => { e.scrollLeft = +e.dataset.sl; });
const SEG = LOOP ? [...F.seg, [29.5, 'home', 20]] : F.seg;
let active = null, anims = [];
// Camera: the hand settles, then small natural sway.
const pose = t => { const s = 1 - sm(R(t, F.cam - .08, F.cam + .97)), w = .35 + .65 * s; return { x: 26 * s + w * 1.6 * Math.sin(t * 2.1), y: -44 * s + w * 1.3 * Math.sin(t * 1.7 + 1), r: 2.2 * s + w * .16 * Math.sin(t * 1.3), k: 1.014 + .12 * s + .0025 * Math.sin(t * 1.9) }; };
const QUAD = [[82, 186], [340, 172], [364, 530], [58, 546]];
const project = ([x, y], p) => { const a = p.r * Math.PI / 180, X = (x - 215) * p.k, Y = (y - 447.36) * p.k; return [215 + X * Math.cos(a) - Y * Math.sin(a) + p.x, 447.36 + X * Math.sin(a) + Y * Math.cos(a) + p.y]; };
// Keyframes [[time, value], ...]: eased between, held outside.
const track = (k, t) => { let i = 0; while (i + 1 < k.length && k[i + 1][0] <= t) i++; const a = k[i], b = k[i + 1]; if (!b || t <= a[0]) return a[1]; const e = sm(R(t, a[0], b[0])); return Array.isArray(a[1]) ? a[1].map((v, j) => mix(v, b[1][j], e)) : mix(a[1], b[1], e); };
function seek(t) {
  t = Math.max(0, Math.min(D - 1e-4, t));
  let i = 0; while (i + 1 < SEG.length && SEG[i + 1][0] <= t) i++;
  const [, name, since] = SEG[i], L = layers[name];
  if (L !== active) {
    active?.classList.remove('on'); L.classList.add('on'); active = L;
    anims = L.getAnimations({ subtree: true }); anims.forEach(a => a.pause());
    const live = name.startsWith('cam'), light = live || F.light.includes(name);
    cam.classList.toggle('on', live); status.classList.toggle('light', light); home.classList.toggle('light', live);
  }
  for (const a of anims) a.currentTime = Math.max(0, t - since) * 1000;
  if (name.startsWith('cam')) {
    const p = pose(t); view.style.transform = `translate(${p.x}px,${p.y}px) rotate(${p.r}deg) scale(${p.k})`;
    L.querySelector('.cam-doc-outline polygon')?.setAttribute('points', QUAD.map(c => project(c, p).join(',')).join(' '));
  }
  const body = F.scroll?.[name] && L.querySelector('.sheet-body'); if (body) body.scrollTop = track(F.scroll[name], t);
  // [scale, x, y]: a slow push in on one part of the screen and back out.
  const [k, fx, fy] = F.zoom ? track(F.zoom, t) : [1, 215, 466];
  ui.style.transform = k > 1.0005 ? `translate(${215 - fx * k}px,${466 - fy * k}px) scale(${k})` : 'none';
  status.style.opacity = home.style.opacity = 1 - c01((k - 1) * 8);
  if (sheet) { const [y, s, x] = track(F.doc.pan, t), o = sm(R(t, F.doc.at, F.doc.at + .45)); sheet.style.opacity = o; sheet.style.visibility = o && t < 29.5 ? 'visible' : 'hidden'; sheet.firstElementChild.style.transform = `translate(${x}px,${y}px) scale(${s})`; if (o > .5 && t < 29.5) { status.classList.remove('light'); } }
  let tx = 0, ty = 0, op = 0, sc = 1;
  for (const [T0, key, st, sel] of F.taps) {
    layers[st].querySelector(sel)?.classList.toggle('is-pressed', t >= T0 - .1 && t < T0 + .1);
    if (t > T0 - .42 && t < T0 + .34) { const [x, y] = TAPS[key], a = out(R(t, T0 - .42, T0 - .1)); tx = x + (1 - a) * 14; ty = y + (1 - a) * 20; op = Math.min(a, 1 - sm(R(t, T0 + .1, T0 + .34))); sc = 1.18 - .3 * sm(R(t, T0 - .2, T0 - .06)) + .16 * sm(R(t, T0 + .05, T0 + .22)); }
  }
  // Scrolling: the finger moves with the content.
  for (const [a, b, y0, y1] of F.drags || []) if (t > a - .3 && t < b + .3) { const e = sm(R(t, a, b)); tx = 300; ty = mix(y0, y1, e); op = Math.min(out(R(t, a - .3, a - .05)), 1 - sm(R(t, b, b + .28))); sc = 1.15 - .27 * sm(R(t, a - .2, a)) + .15 * sm(R(t, b, b + .2)); }
  touch.style.opacity = op; touch.style.transform = `translate(${tx}px,${ty}px) scale(${sc})`;
  const e = sm(R(t, 26.85, 27.4)) * (LOOP ? 1 - sm(R(t, 29.55, 29.98)) : 1); end.style.opacity = e; end.style.visibility = e ? 'visible' : 'hidden';
}
window.seek = seek;
window.ready = Promise.all([...document.images].map(i => i.decode().catch(() => {}))).then(() => { seek(0); if (parent !== window) parent.postMessage({ scannerxi: 'ready' }, '*'); });
addEventListener('message', e => { if (e.source === parent && typeof e.data?.t === 'number') seek(e.data.t); });
})();
