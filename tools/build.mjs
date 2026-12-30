// Builds the whole kit from tools/source.mjs.
//   GIRE_SRC        a checkout of the Gire source (its CSS, Tailwind and React writers are used)
//   PLAYWRIGHT_CORE playwright-core, to lay out and draw the boards and sheets
//   CHROMIUM        optional: the browser to use
//   SHEETS          optional: where to put the contact sheets
//   DS_OUT          optional: where to write the Claude Design system (see tools/design.mjs)
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { makeKit, kitJson, gireSrc, devFiles, AT } from './kit.mjs';
import { comp, bundleCss, fontFace, slug } from './render.mjs';
import { COMPONENTS, GROUPS } from './source.mjs';
import { ICONS, iconSvg } from './geometry.mjs';
import { BOARDS } from './boards.mjs';
import { walkInPage, toFigma } from './figma.mjs';
import { brandBook } from './brandbook.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const P = (...a) => path.join(ROOT, ...a);
const write = (f, s) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); };
const FILE = 'gire-brand';

// 1. the kit and what Gire writes from it
const G = gireSrc();
// written in the very form Gire writes back, so a first sync changes nothing
const made = makeKit();
const kit = G.core.mapToKit(G.core.kitToMap(made), made);
write(P('tokens.json'), kitJson(kit));
const { css, files } = devFiles(kit, G.core);
write(P('tokens.css'), css);
fs.rmSync(P('react'), { recursive: true, force: true });
for (const f of files) write(P(f.path), f.text);

write(P('brand.md'), brandBook({ ds: false }));

// 2. icons
for (const n of Object.keys(ICONS)) write(P('icons', n + '.svg'), iconSvg(n));

// 3. component classes
const bundle = bundleCss();
write(P('tools', 'out', 'bundle.css'), bundle);

// 4. browser work
const pw = createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE || 'playwright-core');
const browser = await pw.chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
const fontUrl = pathToFileURL(P('fonts', 'InstrumentSans-Variable.ttf')).href;
const head = (extra = '') => `<!doctype html><html><head><meta charset="utf-8"><style>${fontFace(fontUrl)}${css}${bundle}
*{box-sizing:border-box} body{margin:0;font-family:"Instrument Sans",sans-serif;-webkit-font-smoothing:antialiased}${extra}</style></head>`;
const tmp = P('tools', 'out');

async function shot(html, sel, file, scale = 1, theme = 'light') {
  const page = await browser.newPage({ viewport: { width: 2000, height: 1200 }, deviceScaleFactor: scale });
  const f = path.join(tmp, 'page.html');
  fs.writeFileSync(f, html.replace('<html>', `<html data-theme="${theme}">`));
  await page.goto(pathToFileURL(f).href);
  await page.evaluate(() => document.fonts.ready);
  const tree = sel === '#board' ? await page.evaluate(walkInPage, sel) : null;
  if (file) await page.locator(sel || 'body').screenshot({ path: file });
  await page.close();
  return tree;
}

// 4a. boards
const BDIR = P('boards', FILE);
fs.rmSync(BDIR, { recursive: true, force: true });
const index = { file: 'Gire brand', at: AT, images: [], boards: [] };
const setup = { boards: {} };
for (let i = 0; i < BOARDS.length; i++) {
  const b = BOARDS[i], id = `${i + 1}:1`;
  const html = head() + `<body><div id="board" data-n="FRAME" data-name="${b.name}" data-fill="${b.fill}" style="position:relative;overflow:hidden;width:${b.w}px;height:${b.h}px;background:var(--color-${slug(b.fill)})">${b.html()}</div></body></html>`;
  const fname = id.replace(/[^A-Za-z0-9]+/g, '-');
  const tree = await shot(html, '#board', path.join(BDIR, fname + '.png'), b.w < 800 ? 2 : 1);
  const fig = toFigma(tree, b, i + 1);
  const text = JSON.stringify(fig);
  write(path.join(BDIR, fname + '.json'), text);
  index.boards.push({ id, name: b.name, page: 'Brand', w: b.w, h: b.h, hash: crypto.createHash('sha1').update(text).digest('hex').slice(0, 18), at: AT, app: 'figma' });
  setup.boards[id] = { m: b.m, c: b.c, r: null, at: Date.parse(AT), by: 'figma' };
}
write(path.join(BDIR, 'index.json'), JSON.stringify(index, null, 1) + '\n');
write(path.join(BDIR, 'setup.json'), JSON.stringify(setup, null, 1) + '\n');

// 4b. contact sheets of every component, light and dark
const sets = {};
for (const n of Object.keys(COMPONENTS)) (sets[n.split('/')[0]] ||= []).push(n);
const sheetCss = `body{padding:48px;background:var(--color-surface);color:var(--color-text);width:1600px}
section{margin-bottom:40px} h2{margin:0 0 16px;color:var(--color-text-muted)} .row{display:flex;flex-wrap:wrap;gap:24px;align-items:flex-start}
figure{margin:0;display:flex;flex-direction:column;gap:8px;align-items:flex-start} figcaption{color:var(--color-text-muted);max-width:320px}`;
const sheet = head(sheetCss) + `<body>${Object.entries(sets).map(([s, ns]) => `<section><h2 class="text-overline">${s} · ${GROUPS[s]}</h2><div class="row">${ns.map((n) => `<figure>${/Inverse/.test(n) ? `<div style="background:var(--color-surface-inverse);padding:12px 16px;border-radius:12px">${comp(n)}</div>` : comp(n)}<figcaption class="text-caption">${n.split('/')[1] || ''}</figcaption></figure>`).join('')}</div></section>`).join('')}</body></html>`;
const SHEETS = process.env.SHEETS;
if (SHEETS) {
  fs.mkdirSync(SHEETS, { recursive: true });
  for (const t of ['light', 'dark']) await shot(sheet, null, path.join(SHEETS, `components-${t}.png`), 1, t);
  // all boards on one sheet
  const imgs = BOARDS.map((b, i) => `<figure><img src="${pathToFileURL(path.join(BDIR, `${i + 1}-1.png`)).href}" style="height:${Math.min(520, b.h * (b.w < 800 ? 1 : 0.4))}px;display:block;border:1.5px solid var(--color-line)"><figcaption class="text-caption">${b.name} · ${b.w} × ${b.h}</figcaption></figure>`).join('');
  await shot(head(sheetCss) + `<body><div class="row">${imgs}</div></body></html>`, null, path.join(SHEETS, 'boards.png'));
}

// 4c. the README picture: a few boards side by side
const im = (n, css) => `<img src="${pathToFileURL(path.join(BDIR, n + '-1.png')).href}" style="display:block;border-radius:12px;${css}">`;
const prev = head('body{background:var(--color-surface-soft)}') + `<body><div id="p" style="width:1600px;height:900px;padding:48px;box-sizing:border-box;display:flex;gap:24px;background:var(--color-surface-soft)">
<div style="display:flex;flex-direction:column;gap:24px">${im(1, 'width:840px;height:525px;outline:1.5px solid var(--color-line)')}<div style="display:flex;gap:24px">${im(6, 'width:306px;height:198px')}${im(7, 'width:306px;height:198px;outline:1.5px solid var(--color-line)')}${im(8, 'width:180px;height:198px;object-fit:cover;object-position:top;outline:1.5px solid var(--color-line)')}</div></div>
<div style="display:flex;gap:24px"><div style="display:flex;flex-direction:column;gap:24px">${im(4, 'width:322px;height:402px')}${im(11, 'width:322px;height:181px')}</div>${im(5, 'width:286px;height:508px;margin-top:239px')}</div></div></body></html>`;
await shot(prev, '#p', P('preview.png'));

await browser.close();
fs.rmSync(tmp, { recursive: true, force: true });

// 5. the Claude Design system
if (process.env.DS_OUT) {
  const { buildDesign } = await import('./design.mjs');
  await buildDesign({ out: process.env.DS_OUT, root: ROOT, kit, bundle, css });
}
console.log('built: tokens.json, tokens.css, %d dev files, %d icons, %d boards', files.length, Object.keys(ICONS).length, BOARDS.length);
