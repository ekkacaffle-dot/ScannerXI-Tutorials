'use strict';
{
const $ = s => document.querySelector(s);
const root = document.documentElement, phone = $('#phone'), screenEl = $('#screen'), ui = $('#ui');
const hand = $('#hand'), contact = $('#contact'), rings = $('#rings'), touch = $('#touch');
const embedded = root.hasAttribute('data-embedded');
const motionQuery = matchMedia('(prefers-reduced-motion: reduce)');
let nativeMotion = false, active = !embedded, configured = false, stopped = false;
const calm = { get matches() { return nativeMotion || motionQuery.matches; } };
const CHANNEL = 'scannerxi-widget-tutorial-v1';
const send = (type, extra = {}) => { if (embedded) parent.postMessage({ channel: CHANNEL, type, ...extra }, '*'); };
const frames = new Map();
const pausedWaiters = new Set();
function schedule(fn) {
  const id = requestAnimationFrame(now => { frames.delete(id); fn(now); });
  frames.set(id, fn);
}
function wake() { const pending = [...pausedWaiters]; pausedWaiters.clear(); pending.forEach(fn => fn()); }

ui.innerHTML = HTML;

/* ---------- pausable clock: every wait and movement runs on it ---------- */
const STOP = Symbol('stop');
let run = 0, held = false, tab = 0, step = 0;
const isPaused = () => held || document.hidden || !active || stopped;
function tween(ms, draw = () => {}) {
  const id = run;
  return new Promise((ok, no) => {
    let t = 0, last = performance.now();
    const f = now => {
      if (id !== run || stopped) return no(STOP);
      if (isPaused()) { pausedWaiters.add(() => { last = performance.now(); schedule(f); }); return; }
      if (!isPaused()) t += Math.min(now - last, 60);
      last = now;
      const p = ms ? Math.min(1, t / ms) : 1;
      draw(p);
      p < 1 ? schedule(f) : ok();
    };
    schedule(f);
  });
}
const wait = ms => tween(ms);
const ease = p => p < .5 ? 4 * p ** 3 : 1 - (2 - 2 * p) ** 3 / 2;

/* ---------- hand: (x, y) is always the index fingertip ---------- */
const pos = { x: 300, y: 700 };
function put(x, y) { pos.x = x; pos.y = y; hand.style.transform = `translate(${x}px,${y}px)`; }
const press = p => { hand.style.setProperty('--press', 1 - .07 * p); hand.style.setProperty('--c', p); };
// A target is [x, y] on the 430 x 944 screen, or a selector with an optional point inside the element.
function where(target, fx = .5, fy = .5) {
  if (Array.isArray(target)) return { x: target[0], y: target[1] };
  const r = $(target).getBoundingClientRect(), o = touch.getBoundingClientRect(), k = o.width / 430;
  return { x: (r.left + r.width * fx - o.left) / k, y: (r.top + r.height * fy - o.top) / k };
}
async function go(target, fx, fy, ms) {
  const a = { ...pos }, b = where(target, fx, fy), dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
  if (calm.matches) { put(b.x, b.y); return wait(500); }
  const bend = Math.min(46, d * .16) * (dx < 0 ? 1 : -1);
  const cx = (a.x + b.x) / 2 - dy / (d || 1) * bend, cy = (a.y + b.y) / 2 + dx / (d || 1) * bend;
  await tween(ms ?? 380 + d * .95, p => {
    const t = ease(p), u = 1 - t;
    put(u * u * a.x + 2 * u * t * cx + t * t * b.x, u * u * a.y + 2 * u * t * cy + t * t * b.y);
  });
}
function ring(big = 1.7) {
  if (calm.matches) return;
  const r = document.createElement('i'); r.className = 'ring'; r.style.left = pos.x + 'px'; r.style.top = pos.y + 'px';
  rings.append(r);
  r.animate([{ transform: 'scale(.3)', opacity: 1 }, { transform: `scale(${big})`, opacity: 0 }], { duration: 720, easing: 'ease-out' }).finished.then(() => r.remove(), () => r.remove());
}
// Reported at each touch so alignment can be tested from outside.
const report = (kind, target) => phone.dispatchEvent(new CustomEvent('tutorial:touch', { detail: { tab, step, kind, target } }));
async function tap(target, fx, fy) {
  await go(target, fx, fy);
  await wait(120);
  report('tap', target);
  const el = Array.isArray(target) ? null : $(target);
  await tween(110, press); ring(); if (target !== '#lockCard') el?.classList.add('hot');
  await wait(90);
  await tween(150, p => press(1 - p)); el?.classList.remove('hot');
}
async function hold(target, then) {
  await go(target); await wait(120);
  report('hold', target);
  await tween(140, press);
  ring(1.5); await wait(480); ring(1.5); await wait(480);
  then(); await wait(420);
  await tween(180, p => press(1 - p));
}
async function swipe(from, to, move) {
  await go(from); await wait(120);
  report('swipe', from);
  await tween(120, press); ring(1.3);
  const a = { ...pos };
  await tween(calm.matches ? 1 : 620, p => { const t = ease(p); put(a.x + (to[0] - a.x) * t, a.y + (to[1] - a.y) * t); move?.(t); });
  await tween(150, p => press(1 - p));
}
// iOS keeps shift on for the first letter, then needs a tap for each later capital.
async function type(kb, field, word) {
  const out = $(`${field} .typed`);
  for (const ch of word) {
    const key = ch.toLowerCase();
    if (ch !== key && !ui.classList.contains('shifted')) { await stroke(`#${kb} [data-key=shift]`); on('shifted'); }
    await stroke(`#${kb} [data-key=${key}]`);
    out.textContent += ch; off('shifted');
    if (out.textContent.length > 3) on('found');
  }
}
async function stroke(sel) {
  await go(sel, .5, .5, 150);
  report('key', sel);
  $(sel).classList.add('down'); press(.8);
  await wait(60); press(0); $(sel).classList.remove('down');
}

/* ---------- screen state = classes on #ui ---------- */
const on = (...c) => ui.classList.add(...c), off = (...c) => ui.classList.remove(...c);
function setState(s) {
  ui.className = `ui instant tab${tab} ${s}`;
  ui.style.setProperty('--reel', s.includes('page2') ? '-373px' : '0px');
  const word = s.includes('found') ? 'ScannerXI' : '';
  ui.querySelectorAll('.typed').forEach(e => e.textContent = word);
  ui.querySelectorAll('.hot,.down').forEach(e => e.classList.remove('hot', 'down'));
  press(0);
  void ui.offsetWidth; ui.classList.remove('instant');
}

/* ---------- the three tutorials ----------
   [title, subtitle, starting state, action] */
const TUTORIALS = [
  [
    ['Touch and hold the Home Screen', 'Press an empty area until the icons jiggle.', '', async () => {
      await hold([215, 610], () => on('jig'));
      await wait(500);
    }],
    ['Tap Edit, then Add Widget', 'Edit is in the top-left corner.', 'jig', async () => {
      await tap('#edit'); on('menuon'); await wait(550);
      await tap('#addWidget'); off('menuon'); on('gallery', 'sheet-up'); await wait(850);
    }],
    ['Search for ScannerXI', 'Type the name, then tap ScannerXI.', 'jig gallery sheet-up', async () => {
      await tap('#galField'); on('focus', 'shifted'); await wait(500);
      await type('kbHome', '#galField', 'ScannerXI'); await wait(450);
      await tap('#galResult', .3); off('focus'); on('detail'); await wait(850);
    }],
    ['Choose a size, then Add Widget', 'Swipe to compare small and medium.', 'jig gallery sheet-up found detail', async () => {
      await wait(400);
      await swipe('#reel .small', [70, where('#reel .small').y], t => ui.style.setProperty('--reel', -373 * t + 'px'));
      on('page2'); await wait(650);
      await tap('#add'); off('gallery', 'detail', 'sheet-up'); await wait(350); on('added'); await wait(850);
    }],
    ['Tap Done', 'Your ScannerXI widget is ready.', 'jig added', async () => {
      await tap('#done'); off('jig'); await wait(300); on('finish'); send('completed', { surface: tab });
      await wait(3000);
    }]
  ],
  [
    ['Touch and hold the Lock Screen', 'Unlock with Face ID first, then press the wallpaper.', '', async () => {
      await hold([215, 560], () => on('lkgal'));
      await wait(550);
    }],
    ['Tap Customize', 'Then choose Lock Screen.', 'lkgal', async () => {
      await tap('#lkCustomize'); on('lkpick'); await wait(800);
      await tap('#lockCard', .5, .6); on('lkedit'); await wait(800);
    }],
    ['Tap the widget area', 'It sits just below the clock.', 'lkgal lkpick lkedit', async () => {
      await tap('#lkSlot'); on('lksheet'); await wait(850);
    }],
    ['Choose ScannerXI, then Scan', 'Tap the shortcut to add it, then close the panel.', 'lkgal lkpick lkedit lksheet', async () => {
      await tap('#lkApp', .4); on('lkdet'); await wait(850);
      await tap('#lkScan'); on('lkadded'); await wait(800);
      await tap('#lkX'); off('lksheet', 'lkdet'); await wait(700);
    }],
    ['Tap Done, then your Lock Screen', 'Your Scan shortcut is ready.', 'lkgal lkpick lkedit lkadded', async () => {
      await tap('#lkDone'); off('lkedit', 'lkpick'); await wait(850);
      await tap('#lockCard', .5, .6); off('lkgal'); await wait(600); on('finish'); send('completed', { surface: tab });
      await wait(3000);
    }]
  ],
  [
    ['Open Control Center', 'Swipe down from the top-right corner.', '', async () => {
      await swipe([384, 14], [372, 330], t => { if (t > .35) on('ccon'); });
      await wait(700);
    }],
    ['Touch and hold an empty area', 'Control Center switches to editing.', 'ccon', async () => {
      await hold([215, 745], () => on('ccedit'));
      await wait(500);
    }],
    ['Tap Add a Control', 'You’ll find it at the bottom of the screen.', 'ccon ccedit', async () => {
      await tap('#ccAdd'); on('ccgal'); await wait(850);
    }],
    ['Search for ScannerXI, then tap Scan', 'Files, Maths and QR are there too.', 'ccon ccedit ccgal', async () => {
      await tap('#ccField'); on('focus', 'shifted'); await wait(500);
      await type('kbCC', '#ccField', 'ScannerXI'); await wait(450);
      await tap('#ccScan'); off('ccgal', 'focus'); await wait(400); on('ccadded'); await wait(850);
    }],
    ['Tap an empty area to finish', 'Your ScannerXI control is ready.', 'ccon ccedit ccadded', async () => {
      await tap([215, 745]); off('ccedit'); await wait(450); on('finish'); send('completed', { surface: tab });
      await wait(3000);
    }]
  ]
];

/* ---------- playback ---------- */
let sliding;
function slideTo(dir, change) {           // the old screen leaves sideways while the new one arrives
  sliding?.();
  if (calm.matches || !dir) return change();
  const ghost = ui.cloneNode(true);
  ghost.removeAttribute('id'); ghost.querySelectorAll('[id]').forEach(e => e.removeAttribute('id'));
  const box = document.createElement('div'); box.className = 'ghost'; box.append(ghost); screenEl.append(box);
  change();
  const w = screenEl.clientWidth / +getComputedStyle(phone).getPropertyValue('--k'), o = { duration: 420, easing: 'cubic-bezier(.3,.8,.3,1)' };
  const a = box.animate([{ transform: 'none' }, { transform: `translateX(${-dir * 100}%)` }], o);
  const b = ui.animate([{ transform: `scale(var(--k)) translateX(${dir * w}px)` }, { transform: 'scale(var(--k))' }], o);
  sliding = () => { a.cancel(); b.cancel(); box.remove(); sliding = null; };
  a.onfinish = () => sliding?.();
}
const caption = $('#caption'), h2 = $('#caption h2'), sub = $('#caption p'), dots = $('#dots'), tabs = [...document.querySelectorAll('[role=tab]')];
function label(dir) {
  const [title, text] = TUTORIALS[tab][step];
  h2.textContent = title; sub.textContent = text;
  send('step', { surface: tab, step });
  if (dir && !calm.matches) caption.animate([{ transform: `translateX(${dir * 46}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 380, easing: 'ease-out' });
  if (dots.children.length !== TUTORIALS[tab].length || !dots.children.length) dots.innerHTML = TUTORIALS[tab].map((_, i) => `<button type="button" aria-label="Step ${i + 1}: ${TUTORIALS[tab][i][0]}"></button>`).join('');
  [...dots.children].forEach((d, i) => { d.setAttribute('aria-current', i === step); d.setAttribute('aria-label', `Step ${i + 1}: ${TUTORIALS[tab][i][0]}`); });
  tabs.forEach((t, i) => { t.setAttribute('aria-selected', i === tab); t.tabIndex = i === tab ? 0 : -1; });
}
async function play(nextTab, nextStep, dir) {
  const id = ++run;
  wake();
  setHeld(false);
  phone.style.opacity = '1';
  rings.replaceChildren();
  slideTo(dir, () => { tab = nextTab; step = nextStep; setState(TUTORIALS[tab][step][2]); });
  label(dir);
  try {
    await wait(dir ? 520 : 700);
    for (;;) {
      await TUTORIALS[tab][step][3]();
      if (step === TUTORIALS[tab].length - 1) {
        // The completed action already held for exactly three seconds.
        await tween(calm.matches ? 0 : 600, p => phone.style.opacity = String(1 - ease(p)));
        if (id !== run) throw STOP;
        setState(TUTORIALS[tab][0][2]);
        await tween(calm.matches ? 0 : 600, p => phone.style.opacity = String(ease(p)));
        return play(tab, 0, 0);
      }
      step++; label(1);
      await wait(520);
    }
  } catch (e) { if (e !== STOP) throw e; }
}
function setHeld(v) {
  held = v;
  phone.classList.toggle('is-paused', v);
  phone.setAttribute('aria-label', v ? 'Resume tutorial' : 'Pause tutorial');
  syncAnimations();
}
function syncAnimations() {
  const p = isPaused();
  if (p) {
    frames.forEach((fn, id) => { cancelAnimationFrame(id); pausedWaiters.add(() => schedule(fn)); });
    frames.clear();
  } else wake();
  root.classList.toggle('reduce-motion', calm.matches);
  phone.getAnimations({ subtree: true }).forEach(a => {
    if (a.effect.target?.closest('.paused')) return;
    if (p && a.playState === 'running') a.pause(); else if (!p && a.playState === 'paused') a.play();
  });
}
document.addEventListener('visibilitychange', syncAnimations);
motionQuery.addEventListener('change', syncAnimations);

const move = d => { const n = TUTORIALS[tab].length; play(tab, (step + d + n) % n, d); };
let start = null;
phone.addEventListener('pointerdown', e => { start = { x: e.clientX, y: e.clientY }; });
phone.addEventListener('pointercancel', () => { start = null; });
window.addEventListener('pointerup', e => {
  if (!start) return;
  const dx = e.clientX - start.x, dy = e.clientY - start.y; start = null;
  if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy)) move(dx < 0 ? 1 : -1);
  else if (Math.hypot(dx, dy) < 10) setHeld(!held);
});
phone.addEventListener('keydown', e => {
  if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); setHeld(!held); }
  if (e.key === 'ArrowRight') move(1);
  if (e.key === 'ArrowLeft') move(-1);
});
dots.addEventListener('click', e => { const i = [...dots.children].indexOf(e.target); if (i >= 0 && i !== step) play(tab, i, i > step ? 1 : -1); });
tabs.forEach((t, i) => {
  t.onclick = () => { if (i !== tab) play(i, 0, i > tab ? 1 : -1); };
  t.onkeydown = e => { const d = { ArrowRight: 1, ArrowLeft: 2 }[e.key]; if (d) { const n = (i + d) % 3; tabs[n].focus(); tabs[n].click(); } };
});

/* ---------- appearance ---------- */
function theme(t) { root.dataset.theme = t; $('#theme').setAttribute('aria-label', `Switch to ${t === 'dark' ? 'light' : 'dark'} appearance`); }
const wanted = new URLSearchParams(location.search).get('theme');
theme(wanted === 'light' || wanted === 'dark' ? wanted : matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
$('#theme').onclick = () => theme(root.dataset.theme === 'dark' ? 'light' : 'dark');

/* ---------- fit the 430-point screen into the phone ---------- */
const fit = () => phone.style.setProperty('--k', (phone.clientWidth - 16) / 430);
const resize = new ResizeObserver(fit); resize.observe(phone); fit();
put(pos.x, pos.y);
function configure(event) {
  const data = event.data;
  if (event.source !== parent || !data || data.channel !== CHANNEL || data.type !== 'configure') return;
  if (!Number.isInteger(data.surface) || data.surface < 0 || data.surface > 2) return;
  if (data.theme !== 'light' && data.theme !== 'dark') return;
  nativeMotion = data.reduceMotion === true;
  active = data.active === true;
  theme(data.theme);
  if (!configured || tab !== data.surface) { configured = true; play(data.surface, 0, 0); }
  syncAnimations();
}
if (embedded) {
  addEventListener('message', configure);
  // A frame has no capability to command the app. It only reports readiness/step/completion.
  send('ready');
} else { configured = true; play(0, 0, 0); }
addEventListener('pagehide', () => {
  stopped = true; run++; wake();
  frames.forEach((_, id) => cancelAnimationFrame(id)); frames.clear();
  resize.disconnect(); sliding?.();
  phone.getAnimations({ subtree: true }).forEach(animation => animation.cancel());
  document.removeEventListener('visibilitychange', syncAnimations);
  motionQuery.removeEventListener('change', syncAnimations);
  removeEventListener('message', configure);
}, { once: true });
}
