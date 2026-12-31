// Writes the same design system in the Claude Design file format (project/ folder).
// Every value comes from tools/source.mjs, like the Gire kit.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { BASE, SEMANTIC, TYPE, FAMILY, COMPONENTS, SPACE, SPACE_USE, RADIUS, SLICE_R } from './source.mjs';
import { comp, slug, fontFace } from './render.mjs';
import { brandPages } from './brandbook.mjs';
import { EVERYDAY, START_STYLES } from './brandbook.mjs';
import { ICONS } from './geometry.mjs';
import { BOARDS } from './boards.mjs';

const write = (f, s) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); };
const copy = (a, b) => { fs.mkdirSync(path.dirname(b), { recursive: true }); fs.copyFileSync(a, b); };
const cn = (n) => 'color-' + slug(n);
const ident = (s) => s.split(/[^A-Za-z0-9]+/).filter(Boolean).map((w) => w[0].toUpperCase() + w.slice(1)).join('');

// what a newcomer sees first: the rest follows, nothing is left out
const ORDER = {
  Basics: ['Button', 'Text link', 'Badge', 'Input', 'Card', 'Tabs', 'Nav bar', 'Footer'],
  Forms: ['Select', 'Checkbox', 'Switch'],
  Messages: ['Banner', 'Toast', 'Tooltip', 'Status dot'],
  Content: ['Tag', 'Check item', 'Step', 'Table row', 'Tab'],
  'Gire only': ['Logo lock-up', 'Citrus slice', 'Kit row', 'Colour chip', 'App tile', 'Code block'],
};
const GROUP = Object.fromEntries(Object.entries(ORDER).flatMap(([g, sets]) => sets.map((s) => [s, g])));

// ---------- tokens.json in the list shape ----------
function tokens() {
  const color = [];
  // the four everyday colours first
  const every = (n) => (EVERYDAY.includes(n) ? EVERYDAY.indexOf(n) : EVERYDAY.length);
  for (const [n, hex, , note] of [...BASE].sort((a, b) => every(a[0]) - every(b[0]))) color.push({ name: cn(n), value: hex, usage: note });
  for (const [n, light, dark, note] of SEMANTIC) color.push({ name: cn(n), value: dark ? { light: `{${cn(light)}}`, dark: `{${cn(dark)}}` } : `{${cn(light)}}`, usage: note });
  const groups = [
    ['Start here', START_STYLES],
    ['More sizes', ['Display', 'Title 2', 'Heading 2', 'Heading 3', 'Lead', 'Caption', 'Figure']],
    ['Special uses', ['Button', 'Button small', 'Overline', 'Badge', 'Code']],
  ];
  const SAMPLE = { Display: 'Design once.', 'Title 1': 'Your design, in sync.', 'Title 2': 'One kit for all your apps.', Figure: '€69', 'Heading 1': 'Start in the app you already use.', 'Heading 2': 'Pro', 'Heading 3': 'Text styles → Paragraph styles', Lead: 'One design system, in your own GitHub.', Body: 'Start in Figma, InDesign or Illustrator: the rest follows, Photoshop, Penpot and CSS included.', Small: 'Flex layout and linked pictures', Caption: '#8ccf2c · 50 0 100 0', Code: 'tokens.json · 3 colours updated', Label: 'Brand/Lime', Overline: 'Getting started', Badge: '7 days free', Button: 'Download free', 'Button small': 'See how it works' };
  const by = Object.fromEntries(TYPE.map((t) => [t[0], t]));
  return {
    name: 'Gire', version: 1,
    color: { themes: [{ id: 'light', name: 'Light' }, { id: 'dark', name: 'Dark' }], tokens: color },
    type: {
      fonts: [
        { family: FAMILY, file: 'fonts/InstrumentSans-Variable.ttf', weight: '400 700', style: 'normal' },
        { family: FAMILY, file: 'fonts/InstrumentSans-Italic-Variable.ttf', weight: '400 700', style: 'italic' },
      ],
      families: { sans: `"${FAMILY}", system-ui, sans-serif` },
      groups: groups.map(([g, ns]) => ({ name: g, family: 'sans', styles: ns.map((n) => { const [, size, lh, w, ls, , use] = by[n]; return { name: 'text-' + slug(n), fontSize: size + 'px', lineHeight: lh + 'px', fontWeight: w, letterSpacing: ls + 'em', usage: use, sample: SAMPLE[n] }; }) })),
    },
    spacing: { tokens: SPACE.map(([n, v]) => ({ name: n, value: v + 'px', usage: SPACE_USE[v] })) },
    radius: { tokens: RADIUS.map(([n, v, use]) => ({ name: n, value: v + 'px', usage: 'Corners of ' + use + '.' })) },
  };
}

// ---------- components ----------
const GUIDE = {
  Button: ['The action button: a pill, one per view in Primary or Accent, the rest Secondary or Ghost.', 'Primary is Ink (the site\'s main action); Accent is lime with Ink text, for a lime-free page that needs one loud action; Secondary is a 1.5 px outline; Ghost has no box. Large for heroes and cards, Small for bars and tables. Download free leads with the download icon; "See how it works" ends with an arrow. Focus draws a 3 px ring outside the pill.', 'Never white text on lime. Never two Primary buttons side by side.'],
  TextLink: ['A link outside running text: a label, an arrow and a 2 px bar under it.', 'Hover moves the bar from Line to lime. Inside a paragraph use the Link character style instead.', 'Do not use for the main action of a page.'],
  Badge: ['A small square label in capitals that marks a plan or a state.', 'Yellow is the gire.io badge (beta, new); Lime marks the free trial; Ink and Outline for plain labels.', 'One badge per title. Never a sentence.'],
  Tag: ['A pill kicker above a headline, or a filter.', 'Outline on Paper, Lime and Soft for emphasis, Ink on lime fields.', 'Short: two or three words, an arrow at most.'],
  Input: ['A text field with its label and a helper line.', 'States: Default, Focus (2.5 px focus ring), Error (red outline and an Error text message), Disabled. The label is always visible; the helper says what goes in.', 'Never a placeholder instead of a label.'],
  Select: ['A field that opens a list, with a chevron.', 'Open shows the list under the field with the chosen line on Accent soft.', 'Fewer than three options: use a Switch or two buttons.'],
  Checkbox: ['A square check with its label.', 'On is an Ink box with a Paper check, in both modes the strongest mark on the page.', 'Label on the right, one line.'],
  Switch: ['An on/off switch with its label.', 'On is a lime track with an Ink knob; Off a soft track with an outline.', 'For settings that act at once; in forms that are saved, use a Checkbox.'],
  CheckItem: ['A line of a list with a check in front: plan features, reassurances.', 'Inverse is for Surface inverse (the Pro card): lime checks on Ink.', 'Keep each line short; no full stops.'],
  Card: ['The card family: Feature, Price, Price Pro and Quote.', 'Feature shows one app mapping ("Text styles → Paragraph styles") with its app on a badge. Price and Price Pro are the plans, with the price in the Figure style; Price Pro is the one Ink card in a row. Quote is a lime field with a line set big.', 'One inverse card per row. Prices exactly as on gire.io.'],
  KitRow: ['One entry of the kit as Gire\'s panels list it: what it is, its value, its state.', 'Colour shows the swatch, Text style shows "Aa", Component shows the sync mark. The state at the end is a Status dot.', 'Use real kit names (Brand/Lime, Title 1, Button).'],
  StatusDot: ['A 10 px dot and its word: the sync state of a file or a person.', 'Synced is lime, Changed yellow, Error red, Info blue, Off grey.', 'Never the dot alone: the word says it.'],
  ColourChip: ['A kit colour with its name and value, for swatch pages and brand sheets.', 'Six chips: the five brand colours and the badge yellow.', 'Keep the order: Lime, Lime pulp, Lime pith, Ink, Paper, Yellow.'],
  Tab: ['One tab: an Ink pill when selected, muted text otherwise.', 'Used inside Tabs.', 'Not on its own.'],
  Tabs: ['A row of tabs in a soft pill track, to switch between apps or views.', 'The selected tab is Ink; the track is Surface soft.', 'Two to six tabs, one word each.'],
  NavBar: ['The site bar: logo, links and one action, 72 px high.', 'The action is a Small Primary button with the download icon.', 'Four links at most.'],
  Footer: ['The site footer on Ink: logo, line, links and a note.', 'Text is Paper and Text inverse muted.', 'No lime field inside the footer.'],
  Banner: ['A one-line message across a page, with an action and a close.', 'Lime for offers, Soft for notes, Ink for important news.', 'One banner per page.'],
  Step: ['A numbered step of a short how-to.', 'Done is lime, Current is Ink, Next is an outline.', 'Three to five steps, each a title and one line.'],
  CodeBlock: ['A dark panel with a file name and a few lines of the kit.', 'Code is set in Instrument Sans (the Code style, tabular figures): there is no mono face.', 'Short excerpts only.'],
  AppTile: ['An app Gire works with: its name, what it reads and writes.', 'Figma, InDesign, Illustrator, Photoshop, Penpot (beta) and Code.', 'App names only as words: no third-party logos.'],
  TableRow: ['A row of the plan comparison table: Head, Row and Row muted.', 'Checks for yes, a dash for no; the head is in Overline on Surface soft.', 'Numbers right-aligned in tabular figures.'],
  Toast: ['A short message after an action, on Ink.', 'Success with the sync mark in lime, Error with the red dot.', 'One line, with a close.'],
  Tooltip: ['A small Ink label that explains a control.', 'One short line, with a pointer.', 'Never essential information.'],
  CitrusSlice: ['The brand motif: a cut lime slice drawn from the film\'s geometry.', 'Field has no rind and sits on a lime field (the field is the rind); Lime has its own rind for Paper; Ink is one-colour. Large and Small.', 'Big and cropped at an edge; one per layout; lime only.'],
  LogoLockUp: ['The logo, symbol or wordmark inside its clear space (a quarter of its height on every side).', 'Three grounds: Ink on Paper, Ink on Lime, Paper on Ink.', 'Never lime on Paper; never redrawn.'],
};

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
function previewHtml(set, names) {
  const wide = /^(Nav bar|Footer)$/.test(set);
  const figure = (n) => `<figure style="margin:0;display:flex;flex-direction:column;gap:8px;align-items:flex-start">${/Inverse/.test(n) ? `<div style="background:var(--color-surface-inverse);padding:12px 16px;border-radius:var(--radius-12)">${comp(n)}</div>` : comp(n)}<figcaption class="text-caption" style="color:var(--color-text-muted)">${esc((n.split('/')[1] || set).replace(/^(Kind=[^,]+), Size=Large, State=Default, Icon=None$/, '$1').replace(/, Icon=None$/, '').replace(/, /g, ' · ').replace(/[A-Za-z]+=/g, ''))}</figcaption></figure>`;
  // a long set shows its kinds; sizes and states open on request
  const plain = names.length > 9 ? names.filter((n) => /Size=Large, State=Default, Icon=None/.test(n)) : names;
  const rest = names.filter((n) => !plain.includes(n));
  const items = plain.map(figure).join('') + (rest.length ? `<details style="flex-basis:100%"><summary class="text-label" style="cursor:pointer">Sizes, states and icons (${rest.length})</summary><div style="display:flex;flex-wrap:wrap;gap:28px 32px;align-items:flex-start;padding-top:24px">${rest.map(figure).join('')}</div></details>` : '');
  const marker = `<!-- @dsCard group="${GROUP[set]}" height=HEIGHT subtitle="${names.length > 1 ? names.length + ' variants' : 'One part'}"${wide ? ' width=1344' : ''} -->`;
  return `${marker}
<div class="ds-preview" style="padding:32px;background:var(--color-surface);color:var(--color-text);font-family:'${FAMILY}',sans-serif;display:flex;flex-wrap:wrap;gap:28px 32px;align-items:flex-start${wide ? ';width:1344px;box-sizing:border-box' : ''}">${items}</div>
<script>/* Static preview: the markup and the classes in components/bundle.css are the component. */</script>
`;
}

function guide(set, names) {
  const g = GUIDE[ident(set)];
  const variants = names.map((n) => n.split('/')[1]).filter(Boolean);
  const C0 = COMPONENTS[names[0]];
  return [`# ${set}`, '', `${g[0]} ${g[1]}`, '',
    '## Variants', '', variants.length ? variants.map((v) => `- ${v.replace(/=/g, ': ')}`).join('\n') : '- One part, no variants.', '',
    '## Rules', '', `- ${g[2]}`, `- ${C0.desc}`, '- Colours and text come only from the tokens (`color-*`, `text-*`): it follows light and dark by itself.', '',
    '## Using it', '', `Static markup: copy the element with class \`gc-${slug(names[0])}\` from \`preview.html\` and change its words. Its layout lives in \`components/bundle.css\`; the consumer provides the tokens CSS, the Instrument Sans font and the words. The same component, with the same name and variants, is in the Gire kit (tokens.json), so Figma, InDesign, Illustrator and Photoshop show it too.`, ''].join('\n');
}

// ---------- the cover ----------
// the real logo, in the text colour, so it follows light and dark
const coverLogo = fs.readFileSync(new URL('../logos/gire-logo-black.svg', import.meta.url), 'utf8')
  .replace(/<title>.*?<\/title>/, '').replace(/fill="#000"/g, 'style="fill:var(--color-text)"').replace(/ width="\d+" height="\d+"/, ' width="360" style="display:block" role="img" aria-label="Gire"').trim();
function cover() {
  return `<!-- @dsCard height=288 -->
<div class="gc-cover" style="position:relative;width:960px;height:288px;background:var(--color-surface);overflow:hidden;font-family:'${FAMILY}',sans-serif">
<style>
.gc-cover .lime{fill:var(--color-brand-lime)} .gc-cover .pulp{fill:var(--color-brand-lime-pulp)} .gc-cover .pith{fill:var(--color-brand-lime-pith)}
.gc-cover .ink{fill:var(--color-surface-inverse)} .gc-cover .seed{fill:var(--color-brand-ink)}
.gc-cover .card{rx:var(--radius-18);ry:var(--radius-18)} .gc-cover .chip{rx:var(--radius-12);ry:var(--radius-12)}
</style>
<!--
Blocks: color-brand-lime 384x288 slab (bleeds top, right, bottom); color-brand-lime-pulp 112x128; color-surface-inverse (Ink, Paper in dark) 112x136; color-brand-lime-pith as the slice's pith.
Arrangement: one tall lime slab with two satellites stacked at its left, cut on space-16 steps, starting at x = 480 + space-16.
Pattern: literal motif, the cut lime slice of the film ("the citrus slice is the one graphic motif"): five pulp segments and a pith core round the slab's bottom-right corner, two Ink seeds.
Scales: space-16 gaps, space-24 slab inset; radius-18 on the satellites (cards), radius-12 on the small chip; segments drawn on a 232 px radius with space-12 pith gaps.
-->
<svg viewBox="0 0 960 288" width="960" height="288" style="position:absolute;inset:0" aria-hidden="true">
<rect class="pulp card" x="496" y="16" width="112" height="128"/>
<rect class="ink card" x="496" y="160" width="112" height="144"/>
<rect class="lime card" x="624" y="-24" width="360" height="336"/>
${coverSlice()}
</svg>
<div style="position:absolute;left:48px;bottom:40px;width:440px">
${coverLogo}
<div class="text-small" style="font-size:14px;margin:16px 0 0;color:var(--color-text-muted)">Your design, in sync.</div>
</div>
</div>
<script>/* Cover: static. */</script>
`;
}
// five pulp segments of a slice centred on the slab's bottom-right corner, with a pith core and the pith between them
function coverSlice() {
  const cx = 960, cy = 288, R = 232, a0 = Math.PI, a1 = 1.5 * Math.PI, n = 5, gap = 12;
  const pt = (r, a) => `${(cx + r * Math.cos(a)).toFixed(1)} ${(cy + r * Math.sin(a)).toFixed(1)}`;
  let s = `<path class="pith" d="M${cx} ${cy}L${pt(R + 16, a0)}A${R + 16} ${R + 16} 0 0 1 ${pt(R + 16, a1)}Z"/>`;
  for (let i = 0; i < n; i++) {
    const da = (a1 - a0) / n, b0 = a0 + i * da + gap / 2 / R, b1 = a0 + (i + 1) * da - gap / 2 / R, ri = 40;
    s += `<path class="pulp" d="M${pt(ri, b0 + 0.1)}L${pt(R, b0)}A${R} ${R} 0 0 1 ${pt(R, b1)}L${pt(ri, b1 - 0.1)}Z"/>`;
  }
  const seed = (r, a) => { const [x, y] = pt(r, a).split(' ').map(Number); const rot = (a * 180) / Math.PI + 90; return `<ellipse class="seed" cx="${x}" cy="${y}" rx="7" ry="13" transform="rotate(${rot.toFixed(1)} ${x} ${y})"/>`; };
  return s + seed(150, a0 + 3.5 * (a1 - a0) / n) + seed(135, a0 + 1.5 * (a1 - a0) / n);
}

export async function buildDesign({ out, root, bundle }) {
  const P = (...a) => path.join(out, ...a);
  fs.rmSync(out, { recursive: true, force: true });
  for (const [f, text] of Object.entries(brandPages())) write(P(f), text);
  // the header gives the order of the components; the markup itself is static
  const order = Object.values(ORDER).flat();
  write(P('components', 'bundle.js'), `/* @ds-bundle: ${JSON.stringify({ format: 4, namespace: 'Gire', components: order.map((s) => ({ name: ident(s) })) })} */\nwindow.Gire = {};\n`);
  write(P('tokens.json'), JSON.stringify(tokens(), null, 2) + '\n');
  write(P('components', 'bundle.css'), bundle);
  for (const f of ['InstrumentSans-Variable.ttf', 'InstrumentSans-Italic-Variable.ttf']) copy(path.join(root, 'fonts', f), P('fonts', f));

  // components, one folder per set
  const sets = {};
  for (const n of Object.keys(COMPONENTS)) (sets[n.split('/')[0]] ||= []).push(n);
  const previews = {};
  for (const s of Object.keys(sets)) if (!GROUP[s]) throw new Error('no place in the order for ' + s);
  for (const [set, names] of Object.entries(sets)) {
    const id = ident(set);
    if (!GUIDE[id]) throw new Error('no guide for ' + set);
    previews[id] = previewHtml(set, names);
    write(P('components', id, 'README.md'), guide(set, names));
  }

  // assets: logos, icons, social
  const logos = fs.readdirSync(path.join(root, 'logos')).filter((f) => f.endsWith('.svg')).sort();
  for (const f of logos) copy(path.join(root, 'logos', f), P('assets', 'Logos', f));
  write(P('assets', 'Logos', 'README.md'), '# Logos\n\nThe Gire logo (symbol and wordmark), the symbol alone and the wordmark alone, each in black (`-black`) for Paper and Lime grounds and in white (`-white`) for Ink grounds. Clear space: a quarter of the logo height on every side. Minimum height: 16 px (logo, symbol), 12 px (wordmark). Never lime on Paper.\n');
  const icons = Object.keys(ICONS).map((n) => n + '.svg');
  for (const f of icons) copy(path.join(root, 'icons', f), P('assets', 'Icons', f));
  write(P('assets', 'Icons', 'README.md'), '# Icons\n\nSeven icons on a 24 px grid, 2 px stroke, round ends, mitred corners, drawn in Ink (#14110d). In a page, recolour the stroke to the text colour beside them (Paper on Ink grounds). Only the icons the components use: ' + Object.entries(ICONS).map(([n, v]) => `${n} (${v.use})`).join(', ') + '.\n');
  const social = BOARDS.map((b, i) => [path.join(root, 'boards', 'gire-brand', `${i + 1}-1.png`), slug(b.name) + '.png', b]);
  for (const [src, name] of social) copy(src, P('assets', 'Social', name));
  write(P('assets', 'Social', 'README.md'), '# Social\n\nFinished layouts made only of the kit\'s parts, rendered from the Gire boards: ' + social.map(([, n, b]) => `${n} (${b.name}, ${b.w} × ${b.h})`).join(', ') + '.\n');

  // measure each preview, then write it; the cover last
  const pw = createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE || 'playwright-core');
  const browser = await pw.chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
  const page = await browser.newPage({ viewport: { width: 1400, height: 800 } });
  const css = fs.readFileSync(path.join(root, 'tokens.css'), 'utf8');
  const frame = (body, theme) => `<!doctype html><html data-theme="${theme}"><head><meta charset="utf-8"><style>${fontFace(pathToFileURL(path.join(root, 'fonts', 'InstrumentSans-Variable.ttf')).href)}${css}:root{${[...SPACE, ...RADIUS].map(([n, v]) => '--' + n + ':' + v + 'px').join(';')}}${bundle}body{margin:0}</style></head><body>${body}</body></html>`;
  const tmp = path.join(out, '..', 'preview-check.html');
  const sheets = process.env.SHEETS;
  for (const [id, html] of Object.entries(previews)) {
    fs.writeFileSync(tmp, frame(html, 'light'));
    await page.goto(pathToFileURL(tmp).href);
    await page.evaluate(() => document.fonts.ready);
    const h = await page.evaluate(() => Math.ceil(document.querySelector('.ds-preview').getBoundingClientRect().height));
    const wide = /width=1344/.test(html);
    write(P('components', id, 'preview.html'), html.replace('HEIGHT', String(Math.min(4000, Math.max(40, wide ? Math.ceil(h * 960 / 1344) : h)))));
  }
  if (sheets) {
    for (const t of ['light', 'dark']) {
      fs.writeFileSync(tmp, frame(cover(), t));
      await page.goto(pathToFileURL(tmp).href);
      await page.evaluate(() => document.fonts.ready);
      await page.locator('.gc-cover').screenshot({ path: path.join(sheets, `cover-${t}.png`) });
      const all = Object.values(previews).map((h) => `<div style="border-bottom:1px solid var(--color-line)">${h}</div>`).join('');
      fs.writeFileSync(tmp, frame(`<div style="width:1400px">${all}</div>`, t));
      await page.goto(pathToFileURL(tmp).href);
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({ path: path.join(sheets, `previews-${t}.png`), fullPage: true });
    }
  }
  fs.rmSync(tmp, { force: true });
  await browser.close();

  // the index, without asset records (they are added on upload)
  const group = (name, tile) => ({ name, tile, order: [], files: {} });
  write(P('design-system.json'), JSON.stringify({
    v: 3, layout: 'files', createdOnFiles: { v: 1, at: new Date().toISOString() }, title: 'Gire', namespace: 'Gire', libraries: [], sections: {},
    groups: ['Logos', 'Icons', 'Social'], assetGroups: { Logos: group('Logos', 'l'), Icons: group('Icons', 's'), Social: group('Social', 'l') },
    blobs: {}, docs: { readme: 'project/README.md', sections: [] },
    lastChange: { by: 'Claude', at: new Date().toISOString(), via: 'Claude Code', note: 'Gire brand system, generated from the Gire kit source.' },
  }, null, 2) + '\n');
  write(P('components', 'Cover', 'preview.html'), cover()); // last
}
