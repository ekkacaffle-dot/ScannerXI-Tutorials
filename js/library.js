/* ScannerXI Video Tutorials: list, search, player and captions. No tracking, no other servers. */
(() => {
  const $ = (id) => document.getElementById(id), root = document.documentElement;
  const all = window.TUTORIALS.flatMap((g) => g.items.map((i) => ({ ...i, group: g.title })));
  const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  const el = (tag, props = {}, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(props)) k in e && k !== 'list' ? (e[k] = v) : e.setAttribute(k, v); e.append(...kids); return e; };
  const icon = (d, solid) => `<svg viewBox="0 0 24 24" aria-hidden="true"${solid ? ' class="tri"' : ''}>${d}</svg>`;
  const I = {
    play: icon('<path d="M7 4.5v15l12-7.5z" fill="currentColor"/>', true), pause: icon('<path d="M8 5v14M16 5v14" stroke-width="3.4"/>'),
    again: icon('<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>'),
    full: icon('<path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/>'),
    sun: icon('<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M6.3 17.7l-1.4 1.4M19.1 4.9l-1.4 1.4"/>'), moon: icon('<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>'),
  };

  // Appearance: the system's, until the button is used.
  const system = matchMedia('(prefers-color-scheme: dark)'), dark = () => (root.dataset.theme ? root.dataset.theme === 'dark' : system.matches);
  const theme = $('theme'), paint = () => { theme.innerHTML = dark() ? I.sun : I.moon; theme.setAttribute('aria-label', `Switch to ${dark() ? 'light' : 'dark'} appearance`); };
  theme.onclick = () => { root.dataset.theme = dark() ? 'light' : 'dark'; try { localStorage.setItem('theme', root.dataset.theme); } catch {} paint(); };
  system.addEventListener('change', paint); paint();

  // The list
  const nav = $('nav');
  for (const g of window.TUTORIALS) {
    const list = el('ul');
    for (const i of g.items) {
      const a = el('a', { href: `#${i.id}` }); a.dataset.id = i.id; a.style.cssText = `--l:${i.light};--d:${i.dark}`;
      a.innerHTML = i.svg.replace('<svg', '<svg aria-hidden="true"'); a.append(el('span', { textContent: i.title }));
      a.append(i.duration ? el('time', { dateTime: `PT${Math.round(i.duration)}S`, textContent: clock(i.duration) }) : el('span', { className: 'soon', textContent: 'Not finished' }));
      list.append(el('li', {}, a));
    }
    nav.append(el('section', {}, el('h2', { textContent: g.title }), list));
  }
  const plain = (s) => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, ' ').trim();
  const search = $('search');
  search.oninput = () => {
    const words = plain(search.value).split(' ').filter(Boolean); let n = 0;
    for (const s of nav.children) {
      let here = 0;
      for (const li of s.querySelectorAll('li')) {
        const t = all.find((x) => x.id === li.firstChild.dataset.id), hay = plain([t.title, t.group, ...(t.steps || []).map((c) => `${c.title} ${c.text}`)].join(' '));
        li.hidden = !words.every((w) => hay.includes(w)); if (!li.hidden) here++;
      }
      s.hidden = !here; n += here;
    }
    $('count').textContent = !words.length ? '' : n ? `${n} ${n === 1 ? 'tutorial' : 'tutorials'} found` : 'No tutorials found. Try another word, such as “PDF” or “scan”.';
  };

  // The video and its captions
  let video = null;
  function player(t) {
    const stage = $('stage'), words = $('words'); video?.pause(); video?.removeAttribute('src'); video?.load(); video = null; stage.replaceChildren(); words.replaceChildren();
    if (!t.duration) {
      const n = el('div', { className: 'note' }, el('strong', { textContent: 'This video is not finished yet' }), el('p', { textContent: t.guide ? 'Until then, the animated widget guide shows every step.' : 'Please choose another tutorial from the list.' }));
      if (t.guide) n.append(el('a', { href: t.guide, textContent: 'Open the widget guide' })); stage.append(n); return;
    }
    const v = video = el('video', { src: `videos/${t.id}.mp4`, poster: `videos/${t.id}.jpg`, preload: 'metadata', playsInline: true, muted: true, 'aria-label': `${t.title} tutorial` });
    v.append(el('track', { kind: 'captions', src: `videos/${t.id}.vtt`, srclang: 'en', label: 'English' }));
    const big = el('button', { type: 'button', className: 'big' }), play = el('button', { type: 'button' }), again = el('button', { type: 'button', innerHTML: I.again, 'aria-label': 'Replay from the beginning' }), full = el('button', { type: 'button', innerHTML: I.full, 'aria-label': 'Full screen' });
    const bar = el('input', { type: 'range', min: 0, max: t.duration, step: 0.1, value: 0, 'aria-label': 'Position in the video' }), time = el('time');
    const line = el('p', { className: 'line', 'aria-hidden': 'true' }), shell = el('div', { className: 'shell' }, el('div', { className: 'phone' }, v, big), line, el('div', { className: 'controls', role: 'group', 'aria-label': 'Video controls' }, play, again, bar, time, full)); stage.append(shell);
    const title = el('strong'), text = el('p'), now = el('div', { className: 'now', 'aria-live': 'polite' }, title, text);
    const steps = t.steps.map((s) => { const b = el('button', { type: 'button' }, el('span', { textContent: s.title }), el('time', { textContent: clock(s.start) })); b.onclick = () => { v.currentTime = s.start + 0.05; go(); show(); }; return b; });
    words.append(now, el('ol', { className: 'steps', 'aria-label': 'Steps' }, ...steps.map((b) => el('li', {}, b))));
    let shown = -2, timer = 0;
    const go = () => v.play()?.catch(() => state()), toggle = () => (v.paused || v.ended ? go() : v.pause());
    const show = () => {
      const o = v.currentTime; let k = t.steps.findLastIndex ? t.steps.findLastIndex((s) => o >= s.start) : t.steps.filter((s) => o >= s.start).length - 1; if (o >= t.steps[t.steps.length - 1].end) k = -1;
      bar.value = o; bar.setAttribute('aria-valuetext', `${clock(o)} of ${clock(t.duration)}`); time.textContent = `${clock(o)} / ${clock(t.duration)}`;
      if (k !== shown) { shown = k; title.textContent = k < 0 ? 'Thank you for using ScannerXI' : t.steps[k].title; text.textContent = k < 0 ? '' : t.steps[k].text; line.textContent = k < 0 ? '' : t.steps[k].text; steps.forEach((b, i) => (i === k ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current'))); }
    };
    const tick = () => { show(); if (!v.paused && v.isConnected) timer = requestAnimationFrame(tick); };
    const state = () => {
      const on = !v.paused && !v.ended; play.innerHTML = on ? I.pause : I.play; play.setAttribute('aria-label', on ? 'Pause' : 'Play');
      big.hidden = on; big.innerHTML = v.ended ? I.again : I.play; big.setAttribute('aria-label', v.ended ? 'Replay' : `Play ${t.title}`); cancelAnimationFrame(timer); if (on) tick(); else show();
    };
    for (const e of ['play', 'pause', 'ended']) v.addEventListener(e, state); v.addEventListener('timeupdate', show); v.addEventListener('seeked', show);
    v.addEventListener('error', () => { if (video === v) { title.textContent = 'The video can’t be loaded'; text.textContent = 'Check your internet connection and choose the tutorial again.'; } });
    v.onclick = big.onclick = play.onclick = toggle; again.onclick = () => { v.currentTime = 0; go(); }; bar.oninput = () => { v.currentTime = +bar.value; show(); };
    full.onclick = () => {
      if (document.fullscreenElement) document.exitFullscreen(); else if (shell.requestFullscreen) shell.requestFullscreen().catch(() => {}); else if (v.webkitEnterFullscreen) v.webkitEnterFullscreen();
    };
    shell.onfullscreenchange = () => { const on = document.fullscreenElement === shell; full.setAttribute('aria-label', on ? 'Leave full screen' : 'Full screen'); };
    v.addEventListener('webkitbeginfullscreen', () => (v.textTracks[0].mode = 'showing')); v.addEventListener('webkitendfullscreen', () => (v.textTracks[0].mode = 'hidden'));
    state();
  }

  // One address for each tutorial (#pdf-to-word)
  const narrow = matchMedia('(max-width: 759px)'); let current = null;
  function route(first) {
    const id = location.hash.slice(1), t = all.find((x) => x.id === id) || (narrow.matches ? null : all.find((x) => x.duration) || all[0]);
    $('app').classList.toggle('open', !!t && !!id); if (!t) { current = null; video?.pause(); document.title = 'ScannerXI Video Tutorials'; nav.querySelectorAll('[aria-current]').forEach((a) => a.removeAttribute('aria-current')); return; }
    if (t.id === current) return; current = t.id; $('title').textContent = t.title; document.title = `${t.title} – ScannerXI Video Tutorials`;
    nav.querySelectorAll('a').forEach((a) => (a.dataset.id === t.id ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'))); player(t);
    if (!first) { $('detail').scrollTop = 0; if (narrow.matches) { scrollTo(0, 0); $('detail').focus({ preventScroll: true }); } }
  }
  addEventListener('hashchange', () => route(false)); narrow.addEventListener('change', () => route(true)); route(true);
})();
