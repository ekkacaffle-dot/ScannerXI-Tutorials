'use strict';
/* The iPhone screens, drawn on a 430-point-wide canvas (same width as the approved captures).
   Text and order match the ScannerXI widgets; the shortcut icons are the ones in ScannerXI Settings.
   Neighbouring apps are plain tiles on purpose. */
const LOGO = '<img class="logo" src="assets/app-logo.png" alt="">';
const SHORTCUTS = [['scan', 'Scan'], ['files', 'Files'], ['maths', 'Maths'], ['qr', 'QR']];
const svg = (d, extra = '') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ${extra}>${d}</svg>`;

const glyph = (set, id) => svg(LUCIDE[id], `class="glyph on-${set} c-${id}"`);
const widget = (size, attrs = '') => `<div class="widget ${size}" ${attrs}>${SHORTCUTS.map(([id, name]) => `<div>${glyph('widget', id)}<b>${name}</b></div>`).join('')}</div>`;
const status = `<div class="status"><b>9:41</b><span>
  <svg width="19" height="12" viewBox="0 0 19 12" fill="currentColor"><rect y="8" width="3.2" height="4" rx="1"/><rect x="5.2" y="5.5" width="3.2" height="6.5" rx="1"/><rect x="10.4" y="3" width="3.2" height="9" rx="1"/><rect x="15.6" width="3.2" height="12" rx="1"/></svg>
  <svg width="18" height="13" viewBox="0 0 18 13" fill="none" stroke="currentColor" stroke-width="2.3"><path d="M1.2 4.6a11 11 0 0 1 15.6 0M4 7.7a7 7 0 0 1 10 0"/><path d="M9 12.6 6.7 10.2a3.3 3.3 0 0 1 4.6 0Z" fill="currentColor" stroke="none"/></svg>
  <svg width="28" height="13" viewBox="0 0 28 13"><rect x=".5" y=".5" width="24" height="12" rx="3.8" fill="none" stroke="currentColor" opacity=".45"/><rect x="2" y="2" width="21" height="9" rx="2.4" fill="currentColor"/><path d="M26 4.3v4.4c1.9-.8 1.9-3.6 0-4.4Z" fill="currentColor" opacity=".5"/></svg></span></div>`;

const keyboard = id => {
  const row = (keys, cls = '') => `<div class="keys ${cls}">${keys}</div>`;
  const letters = s => [...s].map(c => `<b data-key="${c}">${c}</b>`).join('');
  return `<div class="keyboard" id="${id}">
    ${row(letters('qwertyuiop'))}${row(letters('asdfghjkl'), 'in')}
    ${row(`<b class="fn shift" data-key="shift">${svg('<path d="M12 4 4 12.5h4.5V19h7v-6.5H20Z"/>')}</b><span>${letters('zxcvbnm')}</span><b class="fn">${svg('<path d="M9 5h11v14H9l-6-7ZM12 9.5l5 5m0-5-5 5"/>')}</b>`, 'wide')}
    ${row('<b class="fn n">123</b><b class="sp">space</b><b class="go">search</b>', 'last')}</div>`;
};
const field = (id, text) => `<div class="field" id="${id}">${svg('<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/>')}<span class="ph">${text}</span><span class="typed"></span><i class="caret"></i></div><span class="cancel">Cancel</span>`;
const blanks = n => '<i class="blank"></i>'.repeat(n);
const rows = n => '<div class="row"><i class="blank"></i><i class="bar"></i></div>'.repeat(n);
const closeX = id => `<span class="x" id="${id}">${svg('<path d="m7 7 10 10M17 7 7 17"/>', 'stroke-width="3"')}</span>`;
const minus = '<i class="minus"></i>';

const homeIcons = `<div class="grid"><div class="slot"></div>
  <div class="app own">${LOGO}<b>ScannerXI</b></div>${`<div class="app"><i class="blank"></i></div>`.repeat(11)}</div>`;

const ccTile = (cls, body) => `<div class="m ${cls}">${body}${minus}<i class="grip"></i></div>`;
const plane = svg('<path d="M12 2.5c1.3 0 1.8 1.7 1.8 3.5v3.3l7.2 4.5v2.2l-7.2-2.2v4l2.2 1.7v1.7L12 20l-4 1.2v-1.7l2.2-1.7v-4L3 16v-2.2l7.2-4.5V6c0-1.8.5-3.5 1.8-3.5Z" fill="currentColor" stroke="none"/>');
const wifi = svg('<path d="M3 9.5a13 13 0 0 1 18 0M6.5 13.2a8 8 0 0 1 11 0"/><circle cx="12" cy="17.5" r="1.6" fill="currentColor"/>');
const bars = svg('<path d="M5 19v-3M10 19v-6M15 19V9M20 19V5" stroke-width="3"/>');
const drop = svg(LUCIDE.radio);
const controls = `<div class="cc-grid">
  ${ccTile('net', `<u class="o">${plane}</u><u class="b">${drop}</u><u class="b">${wifi}</u><u class="g">${bars}</u>`)}
  ${ccTile('play', `<b>Not Playing</b><span>${svg('<path d="M12 6 5 12l7 6ZM20 6l-7 6 7 6Z" fill="currentColor"/>')}${svg('<path d="M7 4.5v15l12-7.5Z" fill="currentColor"/>')}${svg('<path d="m12 6 7 6-7 6ZM4 6l7 6-7 6Z" fill="currentColor"/>')}</span>`)}
  ${ccTile('c', svg('<rect x="8.5" y="11" width="7" height="6" rx="1.2" fill="currentColor"/><path d="M10 11V9.5a2 2 0 0 1 4 0V11M4.5 8.5A8.7 8.7 0 1 1 3.5 13M4.2 4.5v4.2h4.2"/>'))}
  ${ccTile('c', svg('<rect x="3" y="6" width="11" height="8" rx="1.5"/><rect x="10" y="10" width="11" height="8" rx="1.5" fill="currentColor"/>'))}
  ${ccTile('bar', `<em style="height:62%"></em>${svg('<circle cx="12" cy="12" r="4" fill="currentColor"/><path d="M12 3v1.5M12 19.5V21M3 12h1.5M19.5 12H21M5.6 5.6l1.1 1.1M17.3 17.3l1.1 1.1M18.4 5.6l-1.1 1.1M6.7 17.3l-1.1 1.1"/>')}`)}
  ${ccTile('bar', `<em style="height:45%"></em>${svg('<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5Z" fill="currentColor"/><path d="M15.5 9a4.5 4.5 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>')}`)}
  ${ccTile('fmode', `<u>${svg('<path d="M19.5 14.5A8.3 8.3 0 0 1 9.5 4.5a8.3 8.3 0 1 0 10 10Z" fill="currentColor"/>')}</u><b>Focus</b>`)}
  ${ccTile('c', svg('<path d="M8 3h8v3l-2 3v11h-4V9L8 6ZM12 12v2"/>'))}
  ${ccTile('c', svg('<circle cx="12" cy="13" r="8"/><path d="M12 13V8.5M9.5 2.5h5"/>'))}
  ${ccTile('c', svg('<rect x="6" y="3" width="12" height="18" rx="2.5"/><path d="M9 7h6M9 12h.1M12 12h.1M15 12h.1M9 16h.1M12 16h.1M15 16h.1"/>'))}
  ${ccTile('c', svg('<path d="M4 8h3.5L9 5.5h6L16.5 8H20v11H4Z"/><circle cx="12" cy="13" r="3.5"/>'))}
  <div class="m c added" id="ccAdded">${glyph('control', 'scan')}${minus}<i class="grip"></i></div>
</div>`;

const lockFace = `<div class="date">Monday, December 21</div><div class="time">9:41</div>
  <div class="lk-slot" id="lkSlot"><span>+&nbsp; ADD WIDGETS</span><i class="acc" id="lkAdded">${glyph('widget', 'scan')}</i></div>
  <div class="lk-btn a">${svg('<path d="M8 3h8v3l-2 3v11h-4V9L8 6ZM12 12v2"/>')}</div><div class="lk-btn z">${svg('<path d="M4 8h3.5L9 5.5h6L16.5 8H20v11H4Z"/><circle cx="12" cy="13" r="3.5"/>')}</div>`;

const HTML = `
<div class="layer home"><div class="wall"></div>${homeIcons}
  ${widget('medium', 'id="homeWidget"')}
  <div class="pagepill">${svg('<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/>')}Search</div>
  <div class="dock">${blanks(4)}</div></div>

<div class="layer lockwrap"><i class="peek p1"></i><i class="peek p2"></i>
  <div class="mini wall"><div class="grid">${`<div class="app"><i class="blank"></i></div>`.repeat(16)}</div><div class="dock">${blanks(4)}</div></div>
  <div class="lock wall" id="lockCard">${lockFace}</div>
  <b class="lab l">Lock Screen</b><b class="lab h">Home Screen</b>
  <span class="pill cust" id="lkCustomize">Customize</span><span class="plus">+</span>
  <span class="pill top left">Cancel</span><span class="pill top right" id="lkDone">Done</span></div>

<div class="layer cc"><div class="veil"></div><i class="ccplus">+</i>${controls}
  <span class="addctl" id="ccAdd"><i>+</i>Add a Control</span></div>

${status}<div class="island"></div>
<span class="pill top left hm" id="edit">Edit</span><span class="pill top right hm" id="done">Done</span>
<div class="menu"><div id="addWidget">Add Widget${svg('<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8.5v7M8.5 12h7"/>')}</div><div>Customize${svg('<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 4v16"/>')}</div><div>Edit Pages${svg('<rect x="3" y="6" width="8" height="12" rx="2"/><rect x="13" y="6" width="8" height="12" rx="2"/>')}</div></div>

<div class="dim"></div>
<div class="sheet gal"><i class="grab"></i>${field('galField', 'Search Widgets')}
  <div class="browse"><div class="feat">${blanks(2)}</div>${rows(7)}</div>
  <div class="result" id="galResult">${LOGO}<b>ScannerXI</b></div>${keyboard('kbHome')}</div>
<div class="sheet det"><i class="grab"></i><div class="head">${LOGO}<b>ScannerXI</b>${closeX('detX')}</div>
  <h3>ScannerXI Shortcuts</h3><p>Scan, Files, Maths and QR. On older small widgets, tap to Scan.</p>
  <div class="reel" id="reel">${widget('small')}${widget('medium')}</div>
  <div class="pg"><i></i><i></i></div><span class="add" id="add"><i>+</i>Add Widget</span></div>

<div class="sheet lks"><div class="ttl">Add Widgets</div>${closeX('lkX')}
  <div class="lk-list">${rows(1)}<div class="row own" id="lkApp">${LOGO}<b>ScannerXI</b></div>${rows(4)}</div>
  <div class="lk-det"><div class="head">${LOGO}<b>ScannerXI</b></div><h3>ScannerXI Scan</h3><p>Open Scan in ScannerXI.</p>
    <div class="accs">${SHORTCUTS.map(([id]) => `<i class="acc" ${id === 'scan' ? 'id="lkScan"' : ''}>${glyph('widget', id)}</i>`).join('')}</div>
    <div class="pg"><i></i><i></i><i></i><i></i></div></div></div>

<div class="sheet ccs"><i class="grab"></i>${field('ccField', 'Search Controls')}
  <div class="browse">${`<div class="sec">${blanks(4)}</div>`.repeat(5)}</div>
  <div class="result"><div class="head">${LOGO}<b>ScannerXI</b></div><div class="ctls">${SHORTCUTS.map(([id, name]) => `<div><i class="acc" ${id === 'scan' ? 'id="ccScan"' : ''}>${glyph('control', id)}</i>ScannerXI ${name}</div>`).join('')}</div></div>
  ${keyboard('kbCC')}</div>
<div class="homebar"></div>`;
