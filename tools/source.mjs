// The source of the Gire brand kit: how it is built. The values of colours and text styles live in tokens.json itself, so
// a change made in Figma or InDesign counts: the numbers below are only the first values (see "the kit's own values"). Both outputs (the Gire kit and the Claude Design system) are generated from here.
// Values come from gire.io and from the Gire film; lime is the only brand colour.
import { iconDraw, slicePieces, logoPaths, circle, roundRect } from './geometry.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const FAMILY = 'Instrument Sans';

// ---------- colours ----------
// base colours: hex, print values for the coated profile (FOGRA39), what they are for
export const BASE = [
  ['Brand/Lime', '#8ccf2c', [50, 0, 100, 0], 'The brand colour. Big solid fields, the accent, the slice rind. Text on it is always Ink.'],
  ['Brand/Lime pulp', '#bce385', [28, 0, 60, 0], 'The slice pulp; a lighter lime field. Text on it is Ink.'],
  ['Brand/Lime pith', '#eff8e1', [7, 0, 14, 0], 'The slice pith; the softest lime, for banners and highlighted rows.'],
  ['Brand/Ink', '#14110d', [50, 55, 60, 100], 'Text, lines and dark grounds. A warm black, printed as a rich black.'],
  ['Brand/Paper', '#ffffff', [0, 0, 0, 0], 'The page. White, unprinted paper.'],
  ['Neutral/100', '#f5f5f5', null, 'Soft surface (site).'],
  ['Neutral/200', '#e6e6e6', null, 'Hairlines and quiet borders (site).'],
  ['Neutral/400', '#a3a3a3', null, 'Muted text on dark grounds (site).'],
  ['Neutral/600', '#5c5c5c', null, 'Muted text on light grounds (site).'],
  ['Neutral/800', '#2a2a2a', null, 'Lines on dark grounds (site).'],
  ['Neutral/900', '#222222', null, 'Pressed and hover state of dark buttons (site).'],
  ['Neutral/950', '#151515', null, 'Soft surface on dark grounds (site).'],
  ['Badge/Yellow', '#ffd84d', [0, 14, 78, 0], 'The badge yellow of gire.io. Small doses only: badges, warnings.'],
  ['State/Error', '#ff5a5f', null, 'Error fills and dots. Text on it is Ink.'],
  ['State/Info', '#8fb8ff', null, 'Information fills and dots. Text on it is Ink.'],
  ['State/Error deep', '#c4232b', null, 'Error text on light grounds.'],
];
// semantic colours: aliases, with the Dark mode where they differ
export const SEMANTIC = [
  ['Text', 'Brand/Ink', 'Brand/Paper', 'Body text and headings.'],
  ['Text muted', 'Neutral/600', 'Neutral/400', 'Secondary text, the grey half of a headline.'],
  ['Text inverse', 'Brand/Paper', 'Brand/Ink', 'Text on Surface inverse.'],
  ['Text inverse muted', 'Neutral/400', 'Neutral/600', 'Secondary text on Surface inverse.'],
  ['Accent inverse', 'Brand/Lime', 'Brand/Ink', 'Checks and marks on Surface inverse: lime on Ink, Ink on Paper.'],
  ['Surface', 'Brand/Paper', 'Brand/Ink', 'The page.'],
  ['Surface soft', 'Neutral/100', 'Neutral/950', 'Quiet panels, table heads, hover.'],
  ['Surface inverse', 'Brand/Ink', 'Brand/Paper', 'Primary buttons, the Pro card, toasts.'],
  ['Surface inverse hover', 'Neutral/900', 'Neutral/200', 'Hover on Surface inverse.'],
  ['Line', 'Neutral/200', 'Neutral/800', 'Hairlines.'],
  ['Line strong', 'Brand/Ink', 'Brand/Paper', 'The 1.5 px outline of cards, buttons and fields.'],
  ['Accent', 'Brand/Lime', null, 'Lime in both modes.'],
  ['Accent soft', 'Brand/Lime pith', 'Brand/Lime pulp', 'Lime highlight behind Ink text.'],
  ['On accent', 'Brand/Ink', null, 'Text and icons on lime and on every state fill.'],
  ['Focus', 'Brand/Ink', 'Brand/Lime', 'Focus ring.'],
  ['Code surface', 'Brand/Ink', 'Neutral/900', 'Code blocks, in both modes a dark panel.'],
  ['Code text', 'Brand/Paper', null, 'Code.'],
  ['Code muted', 'Neutral/400', null, 'Code comments and file names.'],
  ['Success', 'Brand/Lime', null, 'In sync, done.'],
  ['Warning', 'Badge/Yellow', null, 'Changed, waiting.'],
  ['Error', 'State/Error', null, 'Error fills and dots.'],
  ['Info', 'State/Info', null, 'Information.'],
  ['Error text', 'State/Error deep', 'State/Error', 'Error messages as text, 4.5:1 on Surface.'],
];

// ---------- text styles ----------
// name, size, line height (px), weight, letter spacing (em), case, kind, extra
const W = { 400: 'Regular', 500: 'Medium', 600: 'SemiBold', 700: 'Bold' };
export const TYPE = [
  ['Display', 128, 120, 700, -0.045, 'none', 'Posters, thumbnails, title slides. One or two words.'],
  ['Title 1', 92, 90, 700, -0.045, 'none', 'The hero headline of gire.io.'],
  ['Title 2', 56, 58, 700, -0.035, 'none', 'Section headlines.'],
  ['Heading 1', 40, 44, 700, -0.03, 'none', 'Card titles on slides, big subheads.'],
  ['Heading 2', 28, 32, 600, -0.02, 'none', 'Subheads.'],
  ['Heading 3', 21, 26, 600, -0.01, 'none', 'Card and tile titles.'],
  ['Lead', 21, 30, 400, 0, 'none', 'The paragraph under a headline.'],
  ['Body', 17, 26, 400, 0, 'none', 'Running text.'],
  ['Small', 15, 22, 400, 0, 'none', 'Card text, helper text, lists.'],
  ['Label', 14, 18, 600, 0, 'none', 'Field labels, table cells, tabs.'],
  ['Caption', 13, 18, 400, 0, 'none', 'Notes, hex values, footers.'],
  ['Overline', 13, 16, 600, 0.08, 'upper', 'Kickers and tags above a headline.'],
  ['Badge', 12, 14, 700, 0.06, 'upper', 'Badges.'],
  ['Button', 16, 20, 600, 0, 'none', 'Buttons and links.'],
  ['Button small', 14, 18, 600, 0, 'none', 'Small buttons, nav links.'],
  ['Figure', 56, 56, 700, -0.035, 'none', 'Prices and big numbers, tabular figures.', { figures: 'tabular-lining' }],
  ['Code', 14, 22, 500, 0, 'none', 'Code and file names, tabular figures (no mono face: one family for everything).', { figures: 'tabular-lining' }],
];
export const CHAR = [
  ['Quiet', { weight: 700, fill: 'Text muted' }, 'The grey second half of a headline: "Your design, in sync."'],
  ['Strong', { weight: 600 }, 'A few words in a paragraph.'],
  ['Link', { weight: 600, underline: true }, 'Links inside running text.'],
  ['Was', { strike: true, fill: 'Text muted' }, 'The old price.'],
];

// ---------- the kit's own values ----------
// a colour or a text style changed in an app is in tokens.json: it wins over the first values above
try {
  const now = JSON.parse(fs.readFileSync(path.join(ROOT, 'tokens.json'), 'utf8'));
  // the values end up in pages and styles: only real colours and numbers pass
  const need = (ok, what) => { if (!ok) throw new Error('tokens.json: ' + what + ' is not a valid value'); };
  const num = (v, a, b) => Number.isFinite(v) && v >= a && v <= b;
  for (const b of BASE) {
    const c = now.color[b[0]];
    if (c && c.$value && c.$value.hex) need(/^#[0-9a-f]{6}([0-9a-f]{2})?$/i.test(c.$value.hex), b[0]);
    if (c && c.$value && c.$value.hex) b[1] = c.$value.hex.toLowerCase().slice(0, 7);
    const k = c && c.$extensions && c.$extensions['app.inkit'] && c.$extensions['app.inkit'].cmyk;
    if (k) { need(Array.isArray(k) && k.length === 4 && k.every((n) => num(n, 0, 100)), b[0] + ' CMYK'); b[2] = k; }
  }
  for (const t of TYPE) {
    const e = now.typography[t[0]], v = e && e.$value, x = e && e.$extensions && e.$extensions['app.inkit'];
    if (!v) continue;
    need(num(v.fontSize && v.fontSize.value, 1, 1000) && Object.hasOwn(W, v.fontWeight) && (!x || !x.lineHeightPx || num(x.lineHeightPx, 1, 2000)) && (!v.letterSpacing || num(v.letterSpacing.value, -200, 200)), t[0]);
    const ls = Math.round(t[4] * t[1] * 100) / 100, resized = t[1] !== v.fontSize.value;
    t[1] = v.fontSize.value; t[3] = v.fontWeight;
    if (x && x.lineHeightPx) t[2] = x.lineHeightPx;
    if (v.letterSpacing && (resized || v.letterSpacing.value !== ls)) t[4] = v.letterSpacing.value / t[1];
  }
} catch (e) { if (e.code !== 'ENOENT') throw e; }

// ---------- spacing and corners ----------
// the steps the components use (Gire's kit format has no place for them: they live in the components' own frames)
export const SPACE = [['space-4', 4], ['space-8', 8], ['space-12', 12], ['space-16', 16], ['space-24', 24], ['space-32', 32], ['space-56', 56], ['space-80', 80], ['space-120', 120]];
export const SPACE_USE = { 4: 'Tab track, badge.', 8: 'Icon to label, field label to field.', 12: 'Fields, kit rows.', 16: 'Button sides, banner, toast.', 24: 'Grid gutter, card sides.', 32: 'Nav bar and footer sides.', 56: 'Footer top.', 80: 'Screen board margins.', 120: 'Slide margins.' };
export const RADIUS = [['radius-4', 4, 'badges'], ['radius-8', 8, 'swatches, small tiles'], ['radius-12', 12, 'fields, kit rows, toasts'], ['radius-18', 18, 'cards, app tiles'], ['radius-pill', 999, 'buttons, tags, tabs, switches']];

// ---------- components ----------
// helpers that write the Gire component format
const fr = (o, children) => Object.assign({ dir: 'row', wrap: false, gap: 0, crossGap: 0, padding: [0, 0, 0, 0], justify: 'start', alignItems: 'start', width: 'auto', height: 'auto', fill: null, stroke: null, strokeWeight: 0, radius: 0, w: 0, h: 0 }, o, { children });
const T = (name, text, style, fill, o = {}) => Object.assign({ type: 'text', name, width: 'auto', height: 'auto', w: 0, h: 0, text, style, fill }, o);
const S = (name, w, h, fill, draw) => ({ type: 'shape', name, width: 'fixed', height: 'fixed', w, h, fill, draw });
const D = (w, h, p) => ({ w, h, p: (Array.isArray(p) ? p : [p]).map((x) => (typeof x === 'string' ? { d: x } : x)) });
const IC = (name, icon, s, fill) => S(name, s, s, fill, D(s, s, iconDraw(icon, s)));
const DOT = (fill, s = 8) => S('Dot', s, s, fill, D(s, s, circle(s / 2, s / 2, s / 2)));
const I = (name, component, texts, o = {}) => Object.assign({ type: 'instance', name, width: 'auto', height: 'auto', w: 0, h: 0, component, texts }, o);
const B = (name, o, children) => Object.assign({ type: 'box', name }, fr(o, children));
const fill = { width: 'fill' };

export const SLICE_R = { Large: 120, Small: 40 };
function slice(r, tone) {
  const pal = tone === 'Ink' ? { rind: 'Brand/Ink', pith: 'Brand/Paper', pulp: 'Brand/Ink', seeds: 'Brand/Paper' }
    : { rind: 'Brand/Lime', pith: 'Brand/Lime pith', pulp: 'Brand/Lime pulp', seeds: 'Brand/Ink' };
  return slicePieces(r, { rind: tone !== 'Field' }).map((p) => ({ d: p.d, c: pal[p.role] }));
}
export const sliceDraw = slice;
const LOGO = (k) => path.join(ROOT, 'logos', 'gire-' + k + '-black.svg');
export const logoDraw = (kind, h) => logoPaths(LOGO(kind), h);

const C = {};
const add = (name, desc, frame) => { C[name] = { desc, frame }; };

// Button: Kind × Size × State × Icon (the combinations a designer uses, Figma style)
const BTN = {
  Primary: { fill: 'Surface inverse', text: 'Text inverse', stroke: null, hover: 'Surface inverse hover' },
  Accent: { fill: 'Accent', text: 'On accent', stroke: null, hover: 'Brand/Lime pulp' },
  Secondary: { fill: null, text: 'Text', stroke: 'Line strong', hover: 'Surface soft' },
  Ghost: { fill: null, text: 'Text', stroke: null, hover: 'Surface soft' },
};
function button(kind, size, state, icon) {
  const k = BTN[kind], big = size === 'Large', s = big ? 20 : 18;
  let fillC = k.fill, text = k.text, stroke = k.stroke, sw = k.stroke ? 1.5 : 0, align;
  if (state === 'Hover') fillC = k.hover;
  if (state === 'Focus') { stroke = 'Focus'; sw = 3; align = 'outside'; }
  if (state === 'Disabled') { fillC = kind === 'Ghost' ? null : 'Surface soft'; text = 'Text muted'; stroke = kind === 'Secondary' ? 'Line' : null; sw = stroke ? 1.5 : 0; }
  const ic = icon === 'Download' ? 'download' : 'arrow-right';
  const label = icon === 'Download' ? 'Download free' : icon === 'Trailing' ? 'See how it works' : 'Button';
  const kids = [];
  if (icon === 'Download') kids.push(IC('Icon', ic, s, text));
  kids.push(T('Label', label, big ? 'Button' : 'Button small', text));
  if (icon === 'Trailing') kids.push(IC('Icon', ic, s, text));
  const o = { gap: big ? 10 : 8, padding: big ? [14, 24, 14, icon === 'Download' ? 20 : 24] : [10, 16, 10, icon === 'Download' ? 13 : 16], justify: 'center', alignItems: 'center', fill: fillC, stroke, strokeWeight: sw, radius: 999 };
  if (icon === 'Trailing') o.padding = big ? [14, 20, 14, 24] : [10, 13, 10, 16];
  if (align) o.strokeAlign = align;
  return fr(o, kids);
}
for (const kind of ['Primary', 'Accent', 'Secondary', 'Ghost']) {
  for (const state of ['Default', 'Hover', 'Focus', 'Disabled']) add(`Button/Kind=${kind}, Size=Large, State=${state}, Icon=None`, 'Pill button, 48 px high. Primary for the one main action, Accent on Ink or Paper grounds, never on Lime.', button(kind, 'Large', state, 'None'));
  add(`Button/Kind=${kind}, Size=Small, State=Default, Icon=None`, 'Small pill button, 38 px high: nav bars, tables, tight spaces.', button(kind, 'Small', 'Default', 'None'));
}
for (const kind of ['Primary', 'Accent']) add(`Button/Kind=${kind}, Size=Large, State=Default, Icon=Download`, 'With the download icon before the label.', button(kind, 'Large', 'Default', 'Download'));
for (const kind of ['Secondary', 'Ghost']) add(`Button/Kind=${kind}, Size=Large, State=Default, Icon=Trailing`, 'With the arrow after the label.', button(kind, 'Large', 'Default', 'Trailing'));
add('Button/Kind=Primary, Size=Small, State=Default, Icon=Download', 'Small, with the download icon.', button('Primary', 'Small', 'Default', 'Download'));

// Text link: the label and an underline bar that turns lime on hover
for (const state of ['Default', 'Hover']) add(`Text link/State=${state}`, 'A link outside running text, with an arrow and a 2 px bar.', fr({ dir: 'column', gap: 4 }, [
  B('Content', { gap: 6, alignItems: 'center' }, [T('Label', 'How it works', 'Button', 'Text'), IC('Arrow', 'arrow-right', 18, 'Text')]),
  S('Underline', 0, state === 'Hover' ? 3 : 2, state === 'Hover' ? 'Accent' : 'Line strong'),
].map((k, i) => (i === 1 ? Object.assign(k, { width: 'fill' }) : k))));

// Badge: the site's square badge, 12 px bold caps
const BADGE = { Yellow: ['Badge/Yellow', 'On accent', 'Beta'], Lime: ['Accent', 'On accent', 'Pro'], Ink: ['Surface inverse', 'Text inverse', 'New'], Outline: [null, 'Text', 'Free'] };
for (const [tone, [bg, fg, txt]] of Object.entries(BADGE)) add(`Badge/Tone=${tone}`, 'Square badge, 4 px corners. Yellow is the gire.io badge.', fr({ padding: [4, 8, 4, 8], alignItems: 'center', fill: bg, stroke: bg ? null : 'Line strong', strokeWeight: bg ? 0 : 1.5, radius: 4 }, [T('Label', txt, 'Badge', fg)]));

// Tag: the pill kicker of gire.io
const TAG = { Outline: [null, 'Text', 'Line strong', 'Design system · Pro'], Lime: ['Accent', 'On accent', null, 'Kit sync both ways'], Soft: ['Surface soft', 'Text', null, 'Penpot · Beta'], Ink: ['Surface inverse', 'Text inverse', null, 'Free'] };
for (const [tone, [bg, fg, st, txt]] of Object.entries(TAG)) add(`Tag/Tone=${tone}`, 'Pill kicker above a headline, or a filter.', fr({ padding: [7, 14, 7, 14], alignItems: 'center', fill: bg, stroke: st, strokeWeight: st ? 1.5 : 0, radius: 999 }, [T('Label', txt, 'Overline', fg)]));

// Input and Select
function field(state, kind) {
  const err = state === 'Error', dis = state === 'Disabled', foc = state === 'Focus' || state === 'Open';
  const box = { gap: 10, padding: [13, 16, 13, 16], alignItems: 'center', justify: 'space-between', width: 'fill', fill: dis ? 'Surface soft' : 'Surface', stroke: err ? 'Error text' : foc ? 'Focus' : dis ? 'Line' : 'Line strong', strokeWeight: foc ? 2.5 : 1.5, radius: 12 };
  const val = kind === 'Select' ? 'Coated (FOGRA39)' : state === 'Default' || dis ? 'gire-io/gire-kit' : state === 'Error' ? 'gire-io/gire kit' : 'gire-io/gire-kit';
  const inner = [T('Value', val, 'Body', dis ? 'Text muted' : 'Text', { width: 'fill' })];
  if (kind === 'Select') inner.push(IC('Chevron', 'chevron-down', 20, dis ? 'Text muted' : 'Text'));
  const help = err ? 'A repository name has no spaces.' : kind === 'Select' ? 'The print profile of the whole kit.' : 'Owner and name, as on GitHub.';
  return fr({ dir: 'column', gap: 8, width: 'fixed', w: 360 }, [
    T('Label', kind === 'Select' ? 'CMYK profile' : 'Kit repository', 'Label', 'Text'),
    B('Field', box, inner),
    T('Help', help, 'Caption', err ? 'Error text' : 'Text muted', fill),
  ]);
}
for (const s of ['Default', 'Focus', 'Error', 'Disabled']) add(`Input/State=${s}`, 'Text field with label and helper text. 1.5 px outline, 12 px corners.', field(s, 'Input'));
for (const s of ['Default', 'Open', 'Disabled']) add(`Select/State=${s}`, 'Choice field: the value and a chevron.', field(s, 'Select'));

// Checkbox and Switch
for (const s of ['Off', 'On', 'Disabled']) {
  const on = s === 'On';
  add(`Checkbox/State=${s}`, 'Square check with label, 20 px box, 6 px corners.', fr({ gap: 10, alignItems: 'center' }, [
    B('Box', { width: 'fixed', height: 'fixed', w: 22, h: 22, justify: 'center', alignItems: 'center', fill: on ? 'Surface inverse' : s === 'Disabled' ? 'Surface soft' : 'Surface', stroke: on ? null : s === 'Disabled' ? 'Line' : 'Line strong', strokeWeight: on ? 0 : 1.5, radius: 6 }, on ? [IC('Check', 'check', 16, 'Text inverse')] : []),
    T('Label', 'Turn on React components', 'Body', s === 'Disabled' ? 'Text muted' : 'Text'),
  ]));
}
for (const s of ['Off', 'On']) {
  const on = s === 'On';
  add(`Switch/State=${s}`, 'On/off switch with label: lime track when on, Ink knob.', fr({ gap: 12, alignItems: 'center' }, [
    B('Track', { width: 'fixed', height: 'fixed', w: 46, h: 28, padding: [4, 4, 4, 4], justify: on ? 'end' : 'start', alignItems: 'center', fill: on ? 'Accent' : 'Surface soft', stroke: on ? null : 'Line strong', strokeWeight: on ? 0 : 1.5, radius: 14 }, [DOT(on ? 'On accent' : 'Line strong', 20)].map((d) => Object.assign(d, { name: 'Knob' }))),
    T('Label', 'Tailwind theme', 'Body', 'Text'),
  ]));
}

// Check item: one line of a list
add('Check item/Tone=Default', 'A list line with a check: plans, reassurances.', fr({ gap: 10, alignItems: 'start', width: 'fill' }, [IC('Check', 'check', 20, 'Text'), T('Text', 'Kit sync both ways', 'Small', 'Text', fill)]));
add('Check item/Tone=Inverse', 'The same on Surface inverse.', fr({ gap: 10, alignItems: 'start', width: 'fill' }, [IC('Check', 'check', 20, 'Accent inverse'), T('Text', 'Kit sync both ways', 'Small', 'Text inverse', fill)]));

// Cards
add('Card/Kind=Feature', 'One feature: the mapping between apps, a title and a line. 1.5 px outline, 18 px corners.', fr({ dir: 'column', gap: 14, padding: [26, 24, 26, 24], width: 'fixed', w: 380, fill: 'Surface', stroke: 'Line strong', strokeWeight: 1.5, radius: 18 }, [
  I('App', 'Tag/Tone=Soft', ['InDesign']),
  T('Title', 'Frame → Pages', 'Heading 2', 'Text', fill),
  T('Text', 'Auto layout becomes Flex: change a text and the page reflows.', 'Small', 'Text muted', fill),
]));
const priceCard = (kind) => {
  const pro = kind === 'Price Pro';
  const t = pro ? 'Text inverse' : 'Text', m = pro ? 'Text inverse muted' : 'Text muted';
  return fr({ dir: 'column', gap: 20, padding: [30, 28, 30, 28], width: 'fixed', w: 400, fill: pro ? 'Surface inverse' : 'Surface', stroke: pro ? null : 'Line strong', strokeWeight: pro ? 0 : 1.5, radius: 18 }, [
    B('Head', { dir: 'column', gap: 6, width: 'fill' }, [
      B('Name row', { gap: 10, alignItems: 'center', width: 'fill' }, [T('Name', pro ? 'Pro' : 'Free', 'Heading 2', t), I('Badge', pro ? 'Badge/Tone=Lime' : 'Badge/Tone=Outline', [pro ? '7 days free' : 'No key'])]),
      T('For', pro ? 'For people who really lay out' : 'To try it and for simple jobs', 'Small', m, fill),
    ]),
    B('Price', { gap: 8, alignItems: 'end' }, [T('Amount', pro ? '€69' : '€0', 'Figure', t), T('Per', pro ? 'a year' : 'forever', 'Small', m)]),
    B('List', { dir: 'column', gap: 10, width: 'fill' }, (pro
      ? ['Everything in Free', 'Styles, swatches and CMYK', 'Components, library and symbols', 'Kit sync both ways']
      : ['Flex layout and linked pictures', 'Pre-export check', 'Export for InDesign, Illustrator and Photoshop']
    ).map((x) => I('Item', pro ? 'Check item/Tone=Inverse' : 'Check item/Tone=Default', [x], fill))),
    I('Action', pro ? 'Button/Kind=Accent, Size=Large, State=Default, Icon=None' : 'Button/Kind=Secondary, Size=Large, State=Default, Icon=None', [pro ? 'Try free for 7 days' : 'Download Gire'], fill),
  ]);
};
add('Card/Kind=Price', 'A plan: name, price, what it includes, one action.', priceCard('Price'));
add('Card/Kind=Price Pro', 'The plan we lead with, inverted.', priceCard('Price Pro'));
add('Card/Kind=Quote', 'A line set big on a lime field, with its source.', fr({ dir: 'column', gap: 28, padding: [36, 32, 32, 32], width: 'fixed', w: 420, fill: 'Accent', radius: 18 }, [
  T('Quote', '“No more fixing files by hand, one by one.”', 'Heading 1', 'On accent', fill),
  B('Source', { gap: 10, alignItems: 'center' }, [S('Mark', 26, 26, 'On accent', logoDraw('symbol', 26)), T('Name', 'gire.io', 'Label', 'On accent')]),
]));

// Kit row: one entry of the kit, as the Gire panels list it
const KROW = {
  Colour: ['Brand/Lime', '#8ccf2c · 50 0 100 0', 'Success', 'In sync'],
  'Text style': ['Title 1', 'Instrument Sans Bold 92/90', 'Success', 'In sync'],
  Component: ['Button', '20 variants', 'Warning', 'Changed in InDesign'],
};
for (const [kind, [name, val, st, stt]] of Object.entries(KROW)) {
  const lead = kind === 'Colour' ? S('Swatch', 28, 28, 'Brand/Lime', D(28, 28, roundRect(0, 0, 28, 28, 8)))
    : kind === 'Text style' ? B('Swatch', { width: 'fixed', height: 'fixed', w: 28, h: 28, justify: 'center', alignItems: 'center', fill: 'Surface soft', radius: 8 }, [T('Aa', 'Aa', 'Label', 'Text')])
      : B('Swatch', { width: 'fixed', height: 'fixed', w: 28, h: 28, justify: 'center', alignItems: 'center', fill: 'Accent soft', radius: 8 }, [IC('Icon', 'sync', 18, 'On accent')]);
  add(`Kit row/Kind=${kind}`, 'One entry of the kit as the Gire panels list it: what it is, its value, its state.', fr({ gap: 14, padding: [12, 16, 12, 12], alignItems: 'center', width: 'fixed', w: 420, fill: 'Surface', stroke: 'Line', strokeWeight: 1.5, radius: 12 }, [
    lead,
    B('Text', { dir: 'column', gap: 2, width: 'fill' }, [T('Name', name, 'Label', 'Text', fill), T('Value', val, 'Caption', 'Text muted', fill)]),
    I('Status', `Status dot/Status=${st === 'Success' ? 'Synced' : 'Changed'}`, [stt]),
  ]));
}

// Status dot
const ST = { Synced: ['Success', 'In sync'], Changed: ['Warning', 'Changed'], Error: ['Error', 'Not linked'], Info: ['Info', 'Beta'], Off: ['Line strong', 'Off'] };
for (const [k, [c, txt]] of Object.entries(ST)) add(`Status dot/Status=${k}`, 'A 10 px dot and its word. Never colour alone: the word says it.', fr({ gap: 8, alignItems: 'center' }, [DOT(c, 10), T('Label', txt, 'Caption', 'Text')]));

// Colour chip
const CHIPS = { Lime: ['Brand/Lime', '#8ccf2c'], 'Lime pulp': ['Brand/Lime pulp', '#bce385'], 'Lime pith': ['Brand/Lime pith', '#eff8e1'], Ink: ['Brand/Ink', '#14110d'], Paper: ['Brand/Paper', '#ffffff'], Yellow: ['Badge/Yellow', '#ffd84d'] };
for (const [k, [c, hex]] of Object.entries(CHIPS)) add(`Colour chip/Colour=${k}`, 'A kit colour with its name and value.', fr({ dir: 'column', gap: 10, width: 'fixed', w: 160 }, [
  B('Swatch', { width: 'fill', height: 'fixed', h: 104, fill: c, stroke: 'Line', strokeWeight: 1.5, radius: 14 }, []),
  B('Text', { dir: 'column', gap: 2, width: 'fill' }, [T('Name', k, 'Label', 'Text'), T('Value', hex, 'Caption', 'Text muted')]),
]));

// Tabs
for (const s of ['Selected', 'Default']) add(`Tab/State=${s}`, 'One tab: Ink pill when selected.', fr({ padding: [9, 16, 9, 16], alignItems: 'center', fill: s === 'Selected' ? 'Surface inverse' : null, radius: 999 }, [T('Label', 'Figma', 'Button small', s === 'Selected' ? 'Text inverse' : 'Text muted')]));
add('Tabs', 'A row of tabs in a soft pill track.', fr({ gap: 4, padding: [4, 4, 4, 4], alignItems: 'center', fill: 'Surface soft', radius: 999 }, [
  I('Tab 1', 'Tab/State=Selected', ['Figma']), I('Tab 2', 'Tab/State=Default', ['InDesign']), I('Tab 3', 'Tab/State=Default', ['Illustrator']), I('Tab 4', 'Tab/State=Default', ['Photoshop']), I('Tab 5', 'Tab/State=Default', ['Penpot']),
]));

// Nav bar and Footer
const LOGO_H = 30, logo = logoDraw('logo', LOGO_H);
export const LOGO_W = logo.w;
add('Nav bar', 'The site bar: logo, links, one action. 72 px high.', fr({ gap: 32, padding: [0, 32, 0, 32], justify: 'space-between', alignItems: 'center', width: 'fixed', height: 'fixed', w: 1280, h: 72, fill: 'Surface' }, [
  S('Logo', logo.w, logo.h, 'Text', logo),
  B('Links', { gap: 28, alignItems: 'center' }, ['In the apps', 'Design system', 'Price', 'Guide'].map((x, i) => T('Link ' + (i + 1), x, 'Button small', 'Text muted'))),
  I('Action', 'Button/Kind=Primary, Size=Small, State=Default, Icon=Download', ['Download free']),
]));
add('Footer', 'The site footer on Ink.', fr({ dir: 'column', gap: 40, padding: [56, 32, 40, 32], width: 'fixed', w: 1280, fill: 'Surface inverse' }, [
  B('Top', { justify: 'space-between', alignItems: 'start', width: 'fill' }, [
    B('Brand', { dir: 'column', gap: 16, width: 'fixed', w: 420 }, [S('Logo', logo.w, logo.h, 'Text inverse', logo), T('Line', 'Your design, in sync.', 'Heading 3', 'Text inverse')]),
    B('Links', { gap: 32 }, ['Guide', 'Kit format', 'Price', 'Privacy', 'Terms of use'].map((x, i) => T('Link ' + (i + 1), x, 'Button small', 'Text inverse'))),
  ]),
  T('Note', 'Gire is not affiliated with Adobe, Figma, Penpot, GitHub or Microsoft.', 'Caption', 'Text inverse muted', fill),
]));

// Banner
const BAN = { Lime: ['Accent', 'On accent'], Soft: ['Accent soft', 'On accent'], Ink: ['Surface inverse', 'Text inverse'] };
for (const [k, [bg, fg]] of Object.entries(BAN)) add(`Banner/Tone=${k}`, 'A one-line message across a page.', fr({ gap: 14, padding: [14, 16, 14, 20], alignItems: 'center', width: 'fixed', w: 720, fill: bg, radius: 14 }, [
  T('Text', 'Pro free for 7 days, no card.', 'Label', fg, fill),
  T('Link', 'Try Pro', 'Button small', fg),
  IC('Close', 'close', 20, fg),
]));

// Step
const STEP = { Done: ['Accent', 'On accent', null], Current: ['Surface inverse', 'Text inverse', null], Next: [null, 'Text', 'Line strong'] };
for (const [k, [bg, fg, st]] of Object.entries(STEP)) add(`Step/State=${k}`, 'A numbered step: lime when done, Ink when current.', fr({ dir: 'column', gap: 14, width: 'fixed', w: 300 }, [
  B('Number', { width: 'fixed', height: 'fixed', w: 44, h: 44, justify: 'center', alignItems: 'center', fill: bg, stroke: st, strokeWeight: st ? 1.5 : 0, radius: 22 }, [T('N', '1', 'Label', fg)]),
  T('Title', 'Start in Figma, InDesign or Illustrator', 'Heading 3', 'Text', fill),
  T('Text', 'Everything linked follows, Photoshop, Penpot and CSS included.', 'Small', 'Text muted', fill),
]));

// Code block
add('Code block', 'Code on a dark panel, in Instrument Sans with tabular figures.', fr({ dir: 'column', gap: 14, padding: [16, 20, 20, 20], width: 'fixed', w: 520, fill: 'Code surface', radius: 14 }, [
  B('Head', { justify: 'space-between', alignItems: 'center', width: 'fill' }, [T('File', 'tokens.css', 'Caption', 'Code muted'), IC('Copy', 'copy', 18, 'Code muted')]),
  T('Code', ':root {\n  --color-brand-lime: #8ccf2c;\n  --color-text: var(--color-brand-ink);\n}', 'Code', 'Code text', fill),
]));

// App tile
const APPS = {
  Figma: 'Variables, text styles, components', InDesign: 'Swatches, paragraph styles, Flex', Illustrator: 'Swatches, symbols, artboards',
  Photoshop: 'Swatches and smart objects', Penpot: 'Colours as tokens (beta)', Code: 'CSS, Tailwind, React',
};
for (const [k, v] of Object.entries(APPS)) add(`App tile/App=${k}`, 'An app linked to the kit and what it shares.', fr({ dir: 'column', gap: 18, padding: [20, 20, 18, 20], width: 'fixed', w: 260, fill: 'Surface', stroke: 'Line strong', strokeWeight: 1.5, radius: 18 }, [
  B('Text', { dir: 'column', gap: 4, width: 'fill' }, [T('App', k, 'Heading 3', 'Text', fill), T('Shares', v, 'Small', 'Text muted', fill)]),
  I('Status', k === 'Penpot' ? 'Status dot/Status=Info' : 'Status dot/Status=Synced', [k === 'Penpot' ? 'Beta' : 'In sync']),
]));

// Table row (with an InDesign table style in the kit's tables)
const cell = (n, t, st, c, w) => T(n, t, st, c, { width: 'fixed', w });
add('Table row/Kind=Head', 'The head row of a plan table.', fr({ gap: 16, padding: [12, 20, 12, 20], alignItems: 'center', width: 'fixed', w: 720, fill: 'Surface soft', radius: 10 }, [cell('Feature', 'What you get', 'Overline', 'Text muted', 360), cell('Free', 'Free', 'Overline', 'Text muted', 140), cell('Pro', 'Pro', 'Overline', 'Text muted', 140)]));
for (const [k, yes] of [['Row', true], ['Row muted', false]]) add(`Table row/Kind=${k}`, 'A body row: the feature and a check per plan.', fr({ gap: 16, padding: [14, 20, 14, 20], alignItems: 'center', width: 'fixed', w: 720, fill: 'Surface', stroke: 'Line', strokeWeight: 1.5, radius: 10 }, [
  cell('Feature', yes ? 'Export for InDesign, Illustrator and Photoshop' : 'Kit sync both ways', 'Label', 'Text', 360),
  B('Free', { width: 'fixed', w: 140, alignItems: 'center' }, [yes ? IC('Check', 'check', 20, 'Text') : T('Dash', '–', 'Label', 'Text muted')]),
  B('Pro', { width: 'fixed', w: 140, alignItems: 'center' }, [IC('Check', 'check', 20, 'Text')]),
]));

// Toast and Tooltip
add('Toast/Kind=Success', 'A short message after an action, on Ink.', fr({ gap: 12, padding: [14, 14, 14, 18], alignItems: 'center', width: 'fixed', w: 420, fill: 'Surface inverse', radius: 14 }, [
  DOT('Success', 10), T('Text', 'Kit in sync: 3 colours updated.', 'Label', 'Text inverse', fill), IC('Close', 'close', 20, 'Text inverse'),
]));
add('Toast/Kind=Error', 'The same for something that failed.', fr({ gap: 12, padding: [14, 14, 14, 18], alignItems: 'center', width: 'fixed', w: 420, fill: 'Surface inverse', radius: 14 }, [
  DOT('Error', 10), T('Text', 'Mistakes get caught: 2 colours outside the kit.', 'Label', 'Text inverse', fill), IC('Close', 'close', 20, 'Text inverse'),
]));
add('Tooltip', 'A short label on hover.', fr({ padding: [7, 12, 7, 12], alignItems: 'center', fill: 'Surface inverse', radius: 8 }, [T('Text', 'Linked to Brand/Lime', 'Caption', 'Text inverse')]));

// Citrus slice
for (const [size, r] of Object.entries(SLICE_R)) for (const tone of ['Field', 'Lime', 'Ink']) add(`Citrus slice/Size=${size}, Tone=${tone}`, 'The cut slice of the film: pith, nine segments, five seeds. Field sits on a solid lime field (the field is the rind); Lime carries its own rind for paper and Ink grounds; Ink is for one-colour print.', fr({ width: 'auto', height: 'auto' }, [S('Slice', r * 2, r * 2, tone === 'Ink' ? 'Brand/Ink' : 'Accent', D(r * 2, r * 2, slice(r, tone)))]));

// Logo lock-up: the logo with its clear space as padding (a quarter of the symbol's height on every side)
const LOCK = { Ink: ['Brand/Paper', 'Brand/Ink'], Lime: ['Brand/Lime', 'Brand/Ink'], Paper: ['Brand/Ink', 'Brand/Paper'] };
for (const kind of ['Logo', 'Symbol', 'Wordmark']) for (const [tone, [bg, fg]] of Object.entries(LOCK)) {
  const h = kind === 'Symbol' ? 64 : 48, d = logoDraw(kind.toLowerCase(), h), pad = Math.round(h / 4);
  add(`Logo lock-up/Kind=${kind}, Tone=${tone}`, 'The logo inside its clear space: a quarter of its height on every side. Ink on Paper or Lime, Paper on Ink. Never Lime on Paper.', fr({ padding: [pad, pad, pad, pad], alignItems: 'center', fill: bg }, [S('Logo', d.w, d.h, fg, d)]));
}

export const COMPONENTS = C;

// the groups for the contact sheets and the Claude Design cards
export const GROUPS = {
  Button: 'Actions', 'Text link': 'Actions', Badge: 'Labels', Tag: 'Labels', 'Status dot': 'Labels', Tooltip: 'Labels',
  Input: 'Forms', Select: 'Forms', Checkbox: 'Forms', Switch: 'Forms', 'Check item': 'Content', Card: 'Content', 'Kit row': 'Kit',
  'Colour chip': 'Kit', 'App tile': 'Kit', 'Code block': 'Kit', Tab: 'Navigation', Tabs: 'Navigation', 'Nav bar': 'Navigation', Footer: 'Navigation',
  Banner: 'Feedback', Toast: 'Feedback', Step: 'Content', 'Table row': 'Content', 'Citrus slice': 'Brand', 'Logo lock-up': 'Brand',
};

// the InDesign table style that goes with Table row
export const TABLES = {
  Plans: { kind: 'table', border: { weight: 1, color: 'Line' }, spaceBefore: 0, spaceAfter: 12, header: 'Plans head', body: 'Plans cell' },
  'Plans head': { kind: 'cell', inset: [8, 12, 8, 12], valign: 'center', stroke: { weight: [0, 0, 1, 0], color: 'Line strong' }, paragraph: 'Overline', fill: 'Surface soft' },
  'Plans cell': { kind: 'cell', inset: [10, 12, 10, 12], valign: 'center', stroke: { weight: [0, 0, 1, 0], color: 'Line' }, paragraph: 'Label' },
};
export { W as WEIGHT_NAMES };
