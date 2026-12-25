// Package only approved instructional assets; no app source, bridge, or user data.
// Run with node embedded/build.mjs from this repository's root.
import { readFile, writeFile } from 'node:fs/promises';

let html = await readFile('index.html', 'utf8');
html = html.replace('<html lang="en"', '<html data-embedded lang="en"');
html = html.replace('class="bezel"', 'class="bezel" aria-hidden="true"');
html = html.replace(/<link[^>]*>/g, '');
const css = await readFile('css/styles.css', 'utf8');
const embeddedCSS = `
html,body{background:transparent!important;min-height:0;overflow:hidden}
body{display:block}main{max-width:none;padding:14px 4px 0;gap:10px;display:flex}
header,.tabs,.note,.words p{display:none!important}
.phone{order:0;width:min(100%,286px,calc((100dvh - 122px)*.46875));box-shadow:0 0 0 .5px #777!important}
.words{order:1;min-height:44px}.words h2{font-size:17px;line-height:1.35;font-weight:600;letter-spacing:normal}
.dots{order:2}.dots button{width:44px;height:44px}
.reduce-motion *{animation:none!important;transition:none!important}
.reduce-motion .touch{visibility:hidden}
.ui::after{content:'✓';position:absolute;left:186px;top:760px;width:58px;height:58px;border-radius:50%;background:#30d158;color:white;font:600 38px/58px -apple-system,sans-serif;text-align:center;opacity:0}
.ui.finish::after{opacity:1}
@media(min-width:700px){main{display:flex}.phone{grid-column:auto;grid-row:auto}.words,.dots{grid-column:auto;grid-row:auto}}
@media(prefers-reduced-motion:reduce){.touch{visibility:hidden}}
`;
html = html.replace('</head>', `<style>${css}\n${embeddedCSS}</style></head>`);
for (const file of ['icons', 'screens', 'tutorial']) {
  let js = await readFile(`js/${file}.js`, 'utf8');
  if (file === 'screens') {
    const logo = (await readFile('assets/app-logo.png')).toString('base64');
    js = js.replaceAll('assets/app-logo.png', `data:image/png;base64,${logo}`);
  }
  html = html.replace(`<script src="js/${file}.js"></script>`, `<script>${js.replaceAll('</script', '<\\/script')}</script>`);
}
// Remove non-rendering external attributes too. This package needs zero network access when cached.
html = html.replace('src="assets/app-logo.png"', 'alt=""').replace('href="THIRD-PARTY-NOTICES.txt"', '');
const bundle = { protocol: 1, revision: process.env.TUTORIAL_REVISION || 'w1a-2026-12-24.3', html };
await writeFile('embedded/tutorial.json', JSON.stringify(bundle));
console.log(`Packaged ${Buffer.byteLength(JSON.stringify(bundle))} bytes`);
