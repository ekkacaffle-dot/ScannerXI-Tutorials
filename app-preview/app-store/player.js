// Plays window.PREVIEWS inside the iPhone. Two stacked copies of each video let the last frame dissolve into the first.
(() => {
  const P = window.PREVIEWS, $ = s => document.querySelector(s), c01 = x => Math.max(0, Math.min(1, x));
  const V = [...document.querySelectorAll('.screen video')], tabs = [...document.querySelectorAll('[role=tab]')], phone = $('#phone');
  const PAUSE = '<path d="M8 5v14M16 5v14"/>', PLAY = '<path d="M7 4.5v15l12-7.5z"/>';
  let cur = 0, a = 0, caps = [], swapping = 0, playing = !matchMedia('(prefers-reduced-motion: reduce)').matches;

  const go = v => v.play().catch(e => { if (e.name === 'NotAllowedError') { playing = false; draw(); } });
  const settle = () => { clearTimeout(swapping); swapping = 0; V.forEach((v, i) => { v.classList.remove('in'); v.classList.toggle('on', i === a); }); };
  function start(t = 0) { settle(); V[1 - a].pause(); V[a].currentTime = t; if (playing) go(V[a]); draw(); }
  function loop() {
    const old = V[a], next = V[1 - a];
    swapping = -1; next.currentTime = 0;
    next.play().then(() => {
      if (swapping !== -1) return;
      a = 1 - a; next.classList.add('in'); next.offsetWidth; next.classList.add('on');
      swapping = setTimeout(() => { settle(); old.pause(); old.currentTime = 0; }, 480);
    }).catch(() => { swapping = 0; old.currentTime = 0; go(old); });
  }
  function choose(i, focus) {
    cur = i; const p = P[i]; settle();
    V.forEach(v => { v.poster = p.src.replace('.mp4', '.jpg'); v.src = p.src; v.setAttribute('aria-label', p.about); });
    tabs.forEach((b, j) => { b.setAttribute('aria-selected', i === j); b.tabIndex = i === j ? 0 : -1; });
    if (tabs[i]) { $('.seg').style.setProperty('--i', i); phone.setAttribute('aria-labelledby', tabs[i].id); if (focus) tabs[i].focus(); }
    if ($('#about')) $('#about').textContent = p.note;
    $('#caption').replaceChildren(...p.caps.map(([, c]) => { const e = document.createElement('p'); e.textContent = c; return e; }));
    caps = [...$('#caption').children]; start();
  }
  function draw() {
    const t = V[a].currentTime, S = P[cur].caps;
    S.forEach(([b], i) => { const z = S[i + 1]?.[0] ?? 99; caps[i].style.opacity = t >= b && t < z ? Math.min(b ? c01((t - b) / .3) : 1, c01((z - t) / .25)) : 0; });
    const T = P[cur].temp?.filter(([b]) => t >= b).pop()?.[1] ?? '';
    if ($('#temp').textContent !== T) $('#temp').textContent = T;
    const l = playing ? 'Pause' : 'Play';
    if ($('#play').getAttribute('aria-label') !== l) { $('#play').setAttribute('aria-label', l); $('#play svg').innerHTML = playing ? PAUSE : PLAY; }
  }
  const toggle = () => { playing = !playing; settle(); playing ? go(V[a]) : V.forEach(v => v.pause()); draw(); };
  $('#play').onclick = toggle; phone.onclick = toggle;
  $('#replay').onclick = () => { playing = true; start(); };
  V.forEach((v, i) => v.addEventListener('ended', () => { if (i === a && playing && !swapping) loop(); }));
  document.addEventListener('visibilitychange', () => { if (!document.hidden && playing && V[a].paused && !swapping) go(V[a]); });
  tabs.forEach((b, i) => {
    b.onclick = () => { if (i !== cur) { choose(i); try { history.replaceState(null, '', '#' + P[i].id); } catch {} } };
    b.onkeydown = e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); choose((cur + d + P.length) % P.length, true); } };
  });
  const from = () => Math.max(0, P.findIndex(p => p.id === location.hash.slice(1)));
  if (tabs.length) addEventListener('hashchange', () => { if (from() !== cur) choose(from()); });
  choose(tabs.length ? from() : 0);
  requestAnimationFrame(function tick() { if (playing) draw(); requestAnimationFrame(tick); });
})();
