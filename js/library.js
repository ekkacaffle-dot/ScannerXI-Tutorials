/* ScannerXI Video Tutorials: list, search, player and captions. No tracking, no other servers. */
(() => {
  const $ = (id) => document.getElementById(id), root = document.documentElement;
  const all = window.TUTORIALS.flatMap((g) => g.items.map((i) => ({ ...i, group: g.title })));
  const clock = (s) => { const n = Math.max(0, Math.floor(Number.isFinite(s) ? s : 0)); return `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`; };
  const el = (tag, props = {}, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(props)) k in e && k !== 'list' ? (e[k] = v) : e.setAttribute(k, v); e.append(...kids); return e; };
  const icon = (d, solid) => `<svg viewBox="0 0 24 24" aria-hidden="true"${solid ? ' class="tri"' : ''}>${d}</svg>`;
  const I = {
    play: icon('<path d="M7 4.5v15l12-7.5z" fill="currentColor"/>', true), pause: icon('<path d="M8 5v14M16 5v14" stroke-width="3.4"/>'),
    again: icon('<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>'),
    full: icon('<path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/>'),
    sun: icon('<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M6.3 17.7l-1.4 1.4M19.1 4.9l-1.4 1.4"/>'), moon: icon('<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>'),
  };

  // Appearance: the system's, until the button is used.
  const requestedTheme = new URLSearchParams(location.search).get('theme');
  if (requestedTheme === 'light' || requestedTheme === 'dark') root.dataset.theme = requestedTheme;
  const system = matchMedia('(prefers-color-scheme: dark)'), dark = () => (root.dataset.theme ? root.dataset.theme === 'dark' : system.matches);
  const theme = $('theme'), paint = () => { theme.innerHTML = dark() ? I.sun : I.moon; theme.setAttribute('aria-label', `Switch to ${dark() ? 'light' : 'dark'} appearance`); };
  theme.onclick = () => { root.dataset.theme = dark() ? 'light' : 'dark'; try { localStorage.setItem('theme', root.dataset.theme); } catch {} paint(); };
  if (system.addEventListener) system.addEventListener('change', paint); else system.addListener?.(paint); paint();

  // The list
  const nav = $('nav');
  for (const g of window.TUTORIALS) {
    const list = el('ul');
    for (const i of g.items) {
      const a = el('a', { href: `#${i.id}` }); a.dataset.id = i.id; a.style.cssText = `--l:${i.light};--d:${i.dark}`;
      a.innerHTML = i.svg.replace('<svg', '<svg aria-hidden="true"'); a.append(el('span', { textContent: i.title }));
      a.append(i.duration ? el('time', { dateTime: `PT${Math.round(i.duration)}S`, textContent: clock(Math.round(i.duration)) }) : el('span', { className: 'soon', textContent: 'Not finished' }));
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
  let video = null, disposePlayer = () => {};
  /** Rebuild the player for the chosen tutorial without retaining old media or event listeners. */
  function player(t) {
    const stage = $('stage'), words = $('words');
    disposePlayer();
    video?.pause(); video?.removeAttribute('src'); video?.load();
    video = null; stage.replaceChildren(); words.replaceChildren();
    if (!t.duration) {
      const n = el('div', { className: 'note' }, el('strong', { textContent: 'Video coming soon' }), el('p', { textContent: t.guide ? 'Until then, the animated widget guide shows every step.' : 'This tutorial requires a real camera recording. Choose another tutorial in the meantime.' }));
      if (t.guide) n.append(el('a', { href: t.guide, textContent: 'Open the widget guide' }));
      stage.append(n); return;
    }
    const v = video = el('video', { poster: `videos/${t.id}.jpg`, preload: 'metadata', playsInline: true, muted: false, 'aria-label': `${t.title} tutorial` });
    const cover = el('img', { className: 'poster', src: `videos/${t.id}.jpg`, alt: '', decoding: 'async', draggable: false });
    const mediaVersion = t.hasAudio ? '?v=20270101-voiceover2' : '';
    const track = el('track', { kind: 'captions', src: `videos/${t.id}.vtt${mediaVersion}`, srclang: 'en', label: 'English' });
    v.append(track);
    v.src = `videos/${t.id}.mp4${mediaVersion}`;
    const big = el('button', { type: 'button', className: 'big' }), play = el('button', { type: 'button' }), again = el('button', { type: 'button', innerHTML: I.again, 'aria-label': 'Replay from the beginning', title: 'Replay' }), full = el('button', { type: 'button', innerHTML: I.full, 'aria-label': 'Full screen', title: 'Full screen' });
    const bar = el('input', { type: 'range', min: 0, max: t.duration, step: 0.1, value: 0, 'aria-label': 'Position in the video' }), time = el('time');
    const cc = el('button', { type: 'button', className: 'option', 'aria-label': 'Captions', 'aria-pressed': 'false', textContent: 'CC' });
    const sound = el('button', { type: 'button', className: 'option', 'aria-label': 'Mute sound', 'aria-pressed': 'false', textContent: 'Sound on', hidden: t.hasAudio !== true });
    const speed = el('select', { 'aria-label': 'Playback speed', className: 'speed' }, ...[0.75, 1, 1.25, 1.5].map(n => el('option', {value: n, textContent: `${n}×`})));
    speed.value = '1';
    const status = el('p', { className: 'media-status', role: 'status', hidden: true });
    const retry = el('button', { type: 'button', className: 'option retry', textContent: 'Retry video', hidden: true });
    const primary = el('div', { className: 'controls', role: 'group', 'aria-label': 'Video controls' }, play, again, bar, time, full);
    const options = el('div', { className: 'options', role: 'group', 'aria-label': 'Playback options' }, el('label', {className:'speed-label'}, 'Speed', speed), cc, sound, retry);
    const shell = el('div', { className: 'shell' }, el('div', { className: 'phone' }, v, cover, big), primary, options, status);
    stage.append(shell);
    const title = el('strong'), description = el('p'), now = el('div', { className: 'now', 'aria-live': 'polite' }, title, description);
    const steps = t.steps.map((s) => {
      const b = el('button', { type: 'button' }, el('span', { className: 'step-copy' }, el('strong', {textContent: s.title}), el('small', {textContent: s.text})), el('time', { textContent: clock(s.start) }));
      b.onclick = () => { seek(s.start + 0.05); go(); };
      return b;
    });
    words.append(now, el('h3', {className:'chapter-heading', textContent:'Steps'}), el('ol', { className: 'steps', 'aria-label': 'Steps' }, ...steps.map((b) => el('li', {}, b))));
    let shown = -2, timer = 0, pendingSeek = null, captions = false, nativeFullscreen = false, disposed = false;
    const duration = () => Number.isFinite(v.duration) && v.duration > 0 ? v.duration : t.duration;
    const setStatus = (message, canRetry = false) => { status.textContent = message; status.hidden = !message; retry.hidden = !canRetry; };
    const applyCaptions = () => {
      if (track.track) track.track.mode = (captions || nativeFullscreen) ? 'showing' : 'hidden';
      cc.setAttribute('aria-pressed', String(captions));
    };
    const updateSound = () => {
      const hasAudio = t.hasAudio === true || (v.audioTracks && v.audioTracks.length > 0) || v.mozHasAudio === true || v.webkitAudioDecodedByteCount > 0;
      if (hasAudio) sound.hidden = false;
      sound.textContent = v.muted ? 'Sound off' : 'Sound on';
      sound.setAttribute('aria-label', v.muted ? 'Unmute sound' : 'Mute sound');
      sound.setAttribute('aria-pressed', String(v.muted));
    };
    const go = () => {
      if (v.ended) seek(0);
      setStatus('');
      const promise = v.play();
      promise?.catch(() => {
        if (!disposed && video === v) { setStatus('Could not start playback. Try again.', true); state(); }
      });
    };
    const toggle = () => (v.paused || v.ended ? go() : v.pause());
    const seek = (seconds) => {
      cover.hidden = true;
      const target = Math.max(0, Math.min(seconds, duration()));
      if (v.readyState === 0) pendingSeek = target;
      else { try { v.currentTime = target; } catch { pendingSeek = target; } }
      show();
    };
    const show = () => {
      if (disposed) return;
      const o = pendingSeek ?? v.currentTime;
      let k = t.steps.findIndex(s => o >= s.start && o < s.end);
      if (k < 0 && o < t.steps[t.steps.length - 1].end) {
        k = t.steps.filter(s => o >= s.start).length - 1;
      }
      bar.max = duration(); bar.value = o;
      bar.setAttribute('aria-valuetext', `${clock(o)} of ${clock(Math.round(duration()))}`);
      time.textContent = `${clock(v.ended ? Math.round(duration()) : o)} / ${clock(Math.round(duration()))}`;
      if (k !== shown) {
        shown = k;
        title.textContent = k < 0 ? 'Thank you for using ScannerXI' : t.steps[k].title;
        description.textContent = k < 0 ? '' : t.steps[k].text;
        steps.forEach((b, i) => (i === k ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current')));
      }
    };
    const tick = () => { show(); if (!v.paused && !disposed && v.isConnected) timer = requestAnimationFrame(tick); };
    const state = () => {
      if (disposed) return;
      const on = !v.paused && !v.ended;
      play.innerHTML = on ? I.pause : I.play; play.setAttribute('aria-label', on ? 'Pause' : 'Play');
      big.hidden = on; big.innerHTML = v.ended ? I.again : I.play;
      big.setAttribute('aria-label', v.ended ? 'Replay' : `Play ${t.title}`);
      cancelAnimationFrame(timer); if (on) tick(); else show();
    };
    for (const event of ['play', 'pause', 'ended']) v.addEventListener(event, state);
    v.addEventListener('playing', () => { cover.hidden = true; setStatus(''); updateSound(); });
    v.addEventListener('timeupdate', show);
    v.addEventListener('seeked', show);
    v.addEventListener('loadedmetadata', () => {
      if (pendingSeek !== null) { const target = pendingSeek; pendingSeek = null; seek(target); }
      applyCaptions(); updateSound(); show();
    });
    v.addEventListener('volumechange', updateSound);
    v.addEventListener('waiting', () => { if (!v.paused) setStatus('Loading video…'); });
    v.addEventListener('error', () => {
      if (!disposed && video === v) { setStatus('The video could not be loaded. Check your connection and retry.', true); state(); }
    });
    cover.addEventListener('error', () => { cover.hidden = true; });
    v.onclick = big.onclick = play.onclick = toggle;
    again.onclick = () => { seek(0); go(); };
    bar.oninput = () => seek(+bar.value);
    speed.onchange = () => { v.playbackRate = Number(speed.value); };
    cc.onclick = () => { captions = !captions; applyCaptions(); };
    sound.onclick = () => { v.muted = !v.muted; updateSound(); };
    retry.onclick = () => { const resume = v.currentTime; v.load(); pendingSeek = resume; go(); };
    full.onclick = async () => {
      try {
        if (document.fullscreenElement) await document.exitFullscreen();
        else if (shell.requestFullscreen) await shell.requestFullscreen();
        else if (v.webkitEnterFullscreen) v.webkitEnterFullscreen();
        else setStatus('Full screen is unavailable on this browser.');
      } catch {
        try { if (v.webkitEnterFullscreen) v.webkitEnterFullscreen(); else setStatus('Full screen is unavailable on this browser.'); }
        catch { setStatus('Full screen is unavailable on this browser.'); }
      }
    };
    shell.onfullscreenchange = () => { full.setAttribute('aria-label', document.fullscreenElement === shell ? 'Leave full screen' : 'Full screen'); };
    v.addEventListener('webkitbeginfullscreen', () => { nativeFullscreen = true; cover.hidden = true; applyCaptions(); });
    v.addEventListener('webkitendfullscreen', () => { nativeFullscreen = false; applyCaptions(); });
    disposePlayer = () => { disposed = true; cancelAnimationFrame(timer); };
    applyCaptions(); state();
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
  document.querySelector('.skip').addEventListener('click', event => {
    event.preventDefault();
    if (narrow.matches && !current) {
      const first = all.find(x => x.duration);
      if (first) location.hash = first.id;
    } else $('detail').focus();
  });
  addEventListener('hashchange', () => route(false));
  if (narrow.addEventListener) narrow.addEventListener('change', () => route(true));
  else narrow.addListener?.(() => route(true));
  route(true);
})();

