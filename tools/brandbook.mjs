// The brand book, written once for both outputs: brand.md in the kit, README.md in the Claude Design system.
// Tables are generated from tools/source.mjs, so values never drift.
import { BASE, SEMANTIC, TYPE, CHAR, FAMILY, SPACE, RADIUS } from './source.mjs';
import { HEX, hexOf } from './kit.mjs';
import { slug } from './render.mjs';

// WCAG contrast
const lum = (h) => { const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
export const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const r1 = (n) => n.toFixed(1);

// ds: true writes token names (color-brand-lime), false writes Gire kit names (Brand/Lime)
export function brandBook({ ds }) {
  const cname = (n) => (ds ? '`color-' + slug(n) + '`' : '**' + n + '**');
  const tname = (n) => (ds ? '`text-' + slug(n) + '`' : '**' + n + '**');
  const L = [];
  const p = (...a) => L.push(...a);

  p(ds ? '# Gire' : '# Gire brand book', '',
    'Gire keeps one design system (colours, text styles, components, boards) in step between Figma, InDesign, Illustrator, Photoshop, Penpot and code, stored as plain files in your own GitHub repository; this is its own brand, built and shipped the same way.', '',
    'The look in one line: a black and white base, big confident type, solid lime fields and the cut lime slice. Flat colour only: no gradients, no shadows, no one-sided accent borders, no emoji.', '');

  if (ds) p('Use it like this: colours and text styles come from `tokens.json` (as CSS custom properties and `.text-*` classes); every component is static markup styled by the classes in `components/bundle.css`, so copy a preview\'s markup and change its words. The font, Instrument Sans, is in `fonts/`. Logos, icons and finished layouts are in the Logos, Icons and Social asset groups.', '');

  p('## Voice', '',
    'Gire talks like a designer explaining their tools to another designer: short sentences, plain words, the app names people already use. It promises what the product does today and nothing more.', '',
    '- **Say what happens, in the apps\' own words.** "Text styles → Paragraph styles", "Components → Smart objects". The arrow is part of the voice.',
    '- **Two-beat headlines.** A bold statement, then a quieter second half: "Your design, *in sync.*" The second half is set in the muted colour (the Quiet character style).',
    '- **Short and concrete.** "Pro free for 7 days, no card." Numbers as figures, prices with the euro sign in front.',
    '- **No hype.** No "revolutionary", no "seamless", no superlatives the site does not prove. No exclamation marks.',
    '- **English spelling of the site:** colour, licence, centre.', '',
    '| Write | Not |', '| --- | --- |',
    '| Your design, in sync. | Revolutionize your design workflow! |',
    '| One design system, in your own GitHub. | A powerful cloud-based design platform. |',
    '| Start in the app you already use. | Seamlessly integrate all your tools. |',
    '| Change it once. Every file, in sync. | Never worry about consistency again! |', '',
    'Lines in use (from gire.io): "Your design, in sync." · "One design system, in your own GitHub. Start in Figma, InDesign or Illustrator: the rest follows, Photoshop, Penpot and CSS included." · "Start in the app you already use." · "Other plugins do one piece. Gire does the whole round." Penpot is in beta: say so where it matters.', '');

  p('## Colour', '',
    'Lime is the only brand colour. Everything else is Ink, Paper and greys. Lime is used as a **field** (a whole background, a big block, a button), never as thin decoration. Text on lime is always Ink: white on lime fails contrast (' + r1(contrast('#ffffff', HEX['Brand/Lime'])) + ':1).', '',
    '| Colour | Hex | CMYK (coated) | On it | Use |', '| --- | --- | --- | --- | --- |');
  for (const [n, hex, cmyk, note] of BASE) {
    const ink = contrast(hex, HEX['Brand/Ink']), paper = contrast(hex, HEX['Brand/Paper']);
    const on = ink >= paper ? `Ink ${r1(ink)}:1` : `Paper ${r1(paper)}:1`;
    p(`| ${cname(n)} | \`${hex}\` | ${cmyk ? cmyk.join(' ') : '–'} | ${on} | ${note} |`);
  }
  p('', 'Print values are for coated paper (FOGRA39); Ink prints as a rich black. There are no ink-book (Pantone) references: ask the printer to match the hex and CMYK above.', '',
    '### Roles (light and dark)', '',
    'Build interfaces with the roles, not the base colours: each role switches in dark mode.', '',
    '| Role | Light | Dark | Use |', '| --- | --- | --- | --- |');
  for (const [n, light, dark, note] of SEMANTIC) {
    const show = (b) => (ds ? '`' + hexOf(b) + '`' : b) + (ds ? '' : ' `' + hexOf(b) + '`');
    p(`| ${cname(n)} | ${show(light)} | ${show(dark || light)} | ${note} |`);
  }
  const pairs = [['Text', 'Surface'], ['Text muted', 'Surface'], ['Text muted', 'Surface soft'], ['On accent', 'Accent'], ['Text inverse', 'Surface inverse'], ['Text inverse muted', 'Surface inverse'], ['Error text', 'Surface'], ['Code text', 'Code surface']];
  p('', 'Text contrast, both modes (all at least 4.5:1):', '', '| Text on | Light | Dark |', '| --- | --- | --- |');
  for (const [a, b] of pairs) p(`| ${a} on ${b} | ${r1(contrast(hexOf(a), hexOf(b)))}:1 | ${r1(contrast(hexOf(a, 'dark'), hexOf(b, 'dark')))}:1 |`);
  p('', 'States: Success is lime, Warning the badge yellow, Error red, Info blue. Each always comes with a word (Status dot): never colour alone.', '');

  p('## Type', '',
    `One family for everything: **${FAMILY}** (Rodrigo Fuenzalida, SIL Open Font License 1.1), weights 400 to 700, variable. No monospace: code uses the Code style, ${FAMILY} with tabular figures. Headlines are bold and tight (negative tracking), body text is regular and open.`, '',
    '| Style | Size / line | Weight | Tracking | Use |', '| --- | --- | --- | --- | --- |');
  for (const [n, size, lh, w, ls, tc, use] of TYPE) p(`| ${tname(n)} | ${size}/${lh} px | ${w} | ${ls ? ls + ' em' : '0'}${tc === 'upper' ? ', caps' : ''} | ${use} |`);
  p('', 'Character styles, applied over a paragraph style:', '');
  for (const [n, , use] of CHAR) p(`- ${tname(n)}: ${use}`);
  p('', 'Set headlines in two lines when they have two beats; break at the comma. Keep body lines under about 70 characters.', '');

  p('## Logo', '',
    'The logo is the symbol plus the wordmark; the symbol alone is for small and square spaces (app icons, avatars, favicons). Use the files as they are: never redraw, stretch, outline or recolour them beyond the three pairs below.', '',
    '| Ground | Logo | |', '| --- | --- | --- |',
    '| Paper | Ink | default |', '| Lime | Ink | brand fields, the slice |', '| Ink | Paper | dark grounds |', '',
    '- **Clear space:** a quarter of the logo\'s height on every side (the Logo lock-up component draws it).',
    '- **Minimum size:** logo 16 px (5 mm) high, symbol 16 px (5 mm), wordmark 12 px (4 mm).',
    '- **Never** lime on Paper, never on a photo without a solid field behind it, never with an effect.', '');

  p('## The citrus slice', '',
    'Gire turns your design apps round one kit like the segments of a cut lime round its centre. The slice is the one graphic motif: a pith disc, nine pulp segments, five Ink seeds. On a lime field the field is the rind (Field tone); on Paper it gets its own lime rind (Lime tone); Ink is the one-colour version for stamps and print in one ink.', '',
    '- Use it **big and cropped**: off the edge of a board, a third to two thirds of it visible.',
    '- One slice per layout, maybe a small second one. Never a pattern of slices, never rotated text around it.',
    '- Never another fruit or a second fruit colour: lime only.',
    '- It is drawn from the same geometry everywhere (the Citrus slice component), never redrawn by hand.', '');

  p('## Layout', '',
    '- **Black and white base, one lime field.** A page is Paper with Ink text; one big lime area carries the energy (a half, a band, a card, a button).',
    '- **Big type, generous space.** Headlines are the image. Margins of 80 px on screen boards, 120 px on slides.',
    '- **Rounded, not soft.** Pills for buttons, tags and tabs; 18 px corners for cards; 12 px for fields; 1.5 px Ink outlines instead of shadows.',
    '- **A grid of 12 columns** with 24 px gutters on web and slides; 4 columns on social formats.', '');
  p('Spacing steps: ' + SPACE.map(([n, v]) => (ds ? '`' + n + '` ' : '') + v + ' px').join(' · ') + '.', '',
    'Corner radii: ' + RADIUS.map(([n, v, use]) => (ds ? '`' + n + '` ' : '') + (v >= 999 ? 'pill' : v + ' px') + ' (' + use + ')').join(' · ') + '.', '');

  p('## Iconography', '',
    'Seven icons, only the ones the components use: arrow right, download, check, chevron down, close, sync, copy. One 24 px grid, one 2 px stroke, round ends, mitred corners, no fills. They take the text colour they sit next to. Do not add icons from other sets; draw new ones on the same grid and stroke.', '');

  p('## Do and don\'t', '',
    '| Do | Don\'t |', '| --- | --- |',
    '| Ink text on a solid lime field | White or grey text on lime |',
    '| One lime field per layout, big | Lime hairlines, lime text on Paper |',
    '| A bold first beat, a muted second beat | Three colours in one headline |',
    '| The slice big and cropped at an edge | Small slices scattered as decoration |',
    '| 1.5 px Ink outlines and flat fills | Shadows, gradients, glows, coloured side bars |',
    '| The app names people know, with arrows | Invented feature names, hype, emoji |',
    '| Claims gire.io makes today | Promises of what might come |', '');

  p('## Examples', '',
    'Finished layouts made only of these parts: website hero, feature and pricing sections, Instagram post and story, business card front and back, an A4 poster, title and content slides, a YouTube thumbnail.' + (ds ? ' They are in the Social asset group.' : ' They are in `boards/`.'), '');
  return L.join('\n');
}

// ---------- the Claude Design system: a short first page, the long rules on pages of their own ----------
export const EVERYDAY = ['Brand/Lime', 'Brand/Ink', 'Brand/Paper', 'Neutral/600'];
export const START_STYLES = ['Title 1', 'Heading 1', 'Body', 'Small', 'Label'];
const PAGES = [
  ['guides/1-colour.md', 'Colour rules', ['Colour']],
  ['guides/2-type.md', 'Type rules', ['Type']],
  ['guides/3-logo-and-slice.md', 'Logo and slice', ['Logo', 'The citrus slice']],
  ['guides/4-layout-and-icons.md', 'Layout and icons', ['Layout', 'Iconography', 'Examples']],
  ['guides/5-voice.md', 'Voice', ['Voice', "Do and don't"]],
];
export function brandPages() {
  const parts = {};
  for (const x of brandBook({ ds: true }).split(/^## /m).slice(1)) { const i = x.indexOf('\n'); parts[x.slice(0, i)] = x.slice(i + 1).trim(); }
  const base = Object.fromEntries(BASE.map((b) => [b[0], b])), type = Object.fromEntries(TYPE.map((t) => [t[0], t]));
  const use = { 'Brand/Lime': 'One big solid field. Text on it is always Ink.', 'Brand/Ink': 'Text, main buttons, dark grounds.', 'Brand/Paper': 'The page.', 'Neutral/600': 'Secondary text.' };
  const job = { 'Title 1': 'Big title', 'Heading 1': 'Heading', Body: 'Body', Small: 'Small text', Label: 'Label' };
  const out = {
    'README.md': ['# Gire', '',
      'Black and white, big confident type, one solid lime field, the cut lime slice. Flat colour only.', '',
      '## Logo', '', 'Symbol and wordmark together; the symbol alone in small square spaces. Ink on Paper or lime, Paper on Ink. Never lime on Paper. Files are in the Logos group.', '',
      '## Four everyday colours', '', '| Colour | Hex | Use |', '| --- | --- | --- |',
      ...EVERYDAY.map((n) => `| \`color-${slug(n)}\` | \`${base[n][1]}\` | ${use[n]} |`), '',
      'In interfaces use the roles (`color-text`, `color-surface`, `color-accent`…): they switch in dark mode by themselves.', '',
      '## Five text styles to start with', '', `One font: **${FAMILY}**.`, '', '| For | Style | Size / line |', '| --- | --- | --- |',
      ...START_STYLES.map((n) => `| ${job[n]} | \`text-${slug(n)}\` | ${type[n][1]}/${type[n][2]} px |`), '',
      '## Do and don\'t', '', '| Do | Don\'t |', '| --- | --- |',
      '| Ink text on a solid lime field | White or grey text on lime |',
      '| One lime field per layout, big | Lime hairlines, lime text on Paper |',
      '| The slice big and cropped at an edge | Small slices as decoration |',
      '| 1.5 px Ink outlines and flat fills | Shadows, gradients, coloured side bars |',
      '| Short, plain sentences | Hype, emoji, exclamation marks |', '',
      '## Building with it', '',
      'Start from the Basics: Button, Text link, Badge, Input, Card, Tabs, Nav bar, Footer. Copy a preview\'s markup and change its words: colours and text styles come from `tokens.json`, the layout from `components/bundle.css`, the font from `fonts/`.', '',
      'More detail, only when you need it: ' + PAGES.map(([f, t]) => `${t} (\`${f}\`)`).join(', ') + '.', ''].join('\n'),
  };
  for (const [f, title, names] of PAGES) {
    out[f] = `# ${title}\n\n` + names.map((n) => { if (!parts[n]) throw new Error('no section ' + n); return (names.length > 1 ? `## ${n}\n\n` : '') + (names.length > 1 ? parts[n] : parts[n].replace(/^### /gm, '## ')); }).join('\n\n') + '\n';
  }
  return out;
}
