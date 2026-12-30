// The boards: pages made of kit parts, with real copy from gire.io and the Gire film.
// Each board is HTML; the build lays it out in a browser and writes it as a Figma node tree (boards/<file>/<board>.json) and a preview.
import { comp, slug } from './render.mjs';
import { sliceDraw, logoDraw } from './source.mjs';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const at = (x, y, more = '') => `position:absolute;left:${x}px;top:${y}px;${more}`;

// a text in a kit style; "|" starts the Quiet part (the grey half of a headline), "\n" breaks the line
export function text(name, t, style, fill, css = '') {
  const [a, b] = t.split('|');
  const html = (s) => esc(s).replace(/\n/g, '<br>');
  const quiet = b !== undefined ? `<span class="text-quiet" data-char="Quiet">${html(b)}</span>` : '';
  return `<div class="text-${slug(style)}" data-n="TEXT" data-name="${name}" data-style="${style}" data-fill="${fill}" style="margin:0;color:var(--color-${slug(fill)});${css}">${html(a)}${quiet}</div>`;
}
export const rect = (name, fill, css) => `<div data-n="RECTANGLE" data-name="${name}" data-fill="${fill}" style="background:var(--color-${slug(fill)});${css}"></div>`;
// a free frame that clips (a field with a slice running off it)
export const field = (name, fill, css, inner) => `<div data-n="FRAME" data-name="${name}" data-fill="${fill}" data-clip="1" style="overflow:hidden;background:var(--color-${slug(fill)});${css}">${inner}</div>`;
function vector(name, w, h, draw, fallback, css) {
  const sx = w / draw.w, sy = h / draw.h;
  const paths = draw.p.map((p) => `<path d="${p.d}"${p.e ? ' fill-rule="evenodd"' : ''} data-fill="${p.c || fallback}" style="fill:var(--color-${slug(p.c || fallback)})"/>`).join('');
  return `<div data-n="VECTOR" data-name="${name}" style="width:${w}px;height:${h}px;${css}"><svg viewBox="0 0 ${draw.w} ${draw.h}" width="${w}" height="${h}" style="display:block;overflow:visible"><g>${paths}</g></svg></div>`.replace('<g>', sx === 1 && sy === 1 ? '<g>' : '<g>');
}
export const slice = (r, tone, css) => vector('Citrus slice', r * 2, r * 2, { w: r * 2, h: r * 2, p: sliceDraw(r, tone) }, 'Brand/Lime', css);
export const logo = (kind, h, fill, css) => { const d = logoDraw(kind, h); return vector(kind === 'logo' ? 'Logo' : kind === 'symbol' ? 'Symbol' : 'Wordmark', d.w, d.h, d, fill, css); };
const flex = (css, inner) => `<div style="display:flex;${css}">${inner}</div>`;

const BTN = (kind, icon = 'None', size = 'Large') => `Button/Kind=${kind}, Size=${size}, State=Default, Icon=${icon}`;

// name, w, h, ground, margins and columns (page setup), html
export const BOARDS = [
  {
    name: 'Website hero', w: 1440, h: 900, fill: 'Surface', m: [0, 80, 0, 80], c: { count: 12, gutter: 24 },
    html: () => comp('Nav bar', { style: at(0, 0, 'width:1440px;padding:0 80px') }) +
      text('Kicker', 'Gire is the pivot your design apps turn around', 'Overline', 'Text muted', at(80, 168)) +
      text('Headline', 'Your design,\n|in sync.', 'Title 1', 'Text', at(80, 204, 'width:640px')) +
      text('Lead', 'One design system, in your own GitHub. Start in Figma, InDesign or Illustrator: everything linked follows, Photoshop, Penpot and CSS included.', 'Lead', 'Text', at(80, 420, 'width:560px')) +
      flex(at(80, 560, 'gap:12px'), comp(BTN('Primary', 'Download'), { texts: ['Download free'] }) + comp(BTN('Secondary', 'Trailing'), { texts: ['See how it works'] })) +
      flex(at(80, 660, 'flex-direction:column;gap:10px;width:560px'), [
        'Free: export from Figma, a one-time copy, no key needed', 'Pro: files linked to the kit, always in step', 'Pro free for 7 days, no card',
      ].map((t) => comp('Check item/Tone=Default', { texts: [t] })).join('')) +
      field('Kit field', 'Accent', at(760, 120, 'width:600px;height:700px;border-radius:28px'),
        slice(330, 'Field', at(250, 330)) +
        flex(at(40, 48, 'flex-direction:column;gap:10px'), comp('Kit row/Kind=Colour') + comp('Kit row/Kind=Text style') + comp('Kit row/Kind=Component')) +
        comp('Toast/Kind=Success', { style: at(40, 612) })),
  },
  {
    name: 'Feature section', w: 1440, h: 1000, fill: 'Surface', m: [96, 80, 96, 80], c: { count: 12, gutter: 24 },
    html: () => text('Kicker', 'Design system · Pro', 'Overline', 'Text muted', at(80, 96)) +
      text('Headline', 'One kit for all your apps.', 'Title 2', 'Text', at(80, 128, 'width:720px')) +
      text('Lead', 'Colours, text styles and components live in one kit in your GitHub. Every app reads and updates it on its own.', 'Lead', 'Text muted', at(80, 204, 'width:640px')) +
      slice(110, 'Lime', at(1140, 84)) +
      comp('Tabs', { style: at(80, 316), texts: ['InDesign', 'Illustrator', 'Photoshop', 'Penpot', 'Code'] }) +
      flex(at(80, 404, 'flex-wrap:wrap;gap:24px;width:1280px'), [
        ['InDesign', 'Frame → Pages', 'Auto layout becomes Flex: change a text and the page reflows.'],
        ['InDesign', 'Text styles → Paragraph styles', 'Paragraph, character and object, named as in your design system.'],
        ['InDesign', 'Components → Library', 'Object styles and library items, ready to drag.'],
        ['Illustrator', 'Variables → Swatches', 'Named, with the same CMYK values in InDesign and Photoshop.'],
        ['Illustrator', 'Components → Symbols', 'Ready to drag onto the artboard. An outline redrawn here goes back to Figma.'],
        ['Photoshop', 'Components → Smart objects', 'Search, choose the variant, place it in any document. The kit changes, the copies follow.'],
      ].map((t) => comp('Card/Kind=Feature', { texts: t, style: 'width:410px;min-height:236px' })).join('')),
  },
  {
    name: 'Pricing section', w: 1440, h: 960, fill: 'Surface soft', m: [96, 80, 96, 80], c: { count: 12, gutter: 24 },
    html: () => text('Kicker', 'Price', 'Overline', 'Text muted', at(80, 96)) +
      text('Headline', 'One download|\nfor every plan.', 'Title 2', 'Text', at(80, 128, 'width:720px')) +
      text('Lead', 'Free forever, Pro on a 7-day trial from the plugin.', 'Lead', 'Text muted', at(80, 264)) +
      slice(124, 'Lime', at(1112, 72)) +
      flex(at(80, 360, 'gap:24px;align-items:stretch'),
        comp('Card/Kind=Price', { style: 'width:410px' }) +
        comp('Card/Kind=Price Pro', { style: 'width:410px' }) +
        comp('Card/Kind=Price', { style: 'width:410px', texts: ['Team', 'From 2 people', 'For studios and newsrooms, from 2 people', '€99', 'per person / year', 'Everything in Pro, for each person', 'One kit shared by the whole group', 'Choose who edits the kit and who only uses it', 'Buy Team'] })) +
      comp('Banner/Tone=Lime', { style: at(80, 800, 'width:1280px') }),
  },
  {
    name: 'Instagram post', w: 1080, h: 1350, fill: 'Brand/Lime', m: [80, 80, 80, 80], c: { count: 4, gutter: 24 },
    html: () => slice(560, 'Field', at(380, 650)) +
      logo('logo', 64, 'Brand/Ink', at(80, 80)) +
      text('Headline', 'Your\ndesign,\nin sync.', 'Display', 'Brand/Ink', at(80, 260)) +
      text('Lead', 'One design system,\nin your own GitHub.', 'Heading 1', 'Brand/Ink', at(80, 700, 'width:520px')) +
      text('Site', 'gire.io', 'Heading 2', 'Brand/Ink', at(80, 1238)),
  },
  {
    name: 'Instagram story', w: 1080, h: 1920, fill: 'Brand/Ink', m: [120, 80, 120, 80], c: { count: 4, gutter: 24 },
    html: () => logo('logo', 64, 'Brand/Paper', at(80, 120)) +
      text('Headline', 'Change\nit once.', 'Display', 'Brand/Paper', at(76, 330, 'width:920px')) +
      text('Second line', 'Every file,\nin sync.', 'Display', 'Neutral/400', at(76, 610, 'width:920px')) +
      field('Lime field', 'Brand/Lime', at(0, 960, 'width:1080px;height:960px'), slice(520, 'Field', at(330, 230)) +
        text('Apps', 'Figma\nInDesign\nIllustrator\nPhotoshop\nPenpot\nCSS', 'Heading 1', 'Brand/Ink', at(80, 100)) +
        text('Site', 'gire.io', 'Heading 2', 'Brand/Ink', at(80, 800))),
  },
  {
    // 85 × 55 mm at 4 px to the millimetre
    name: 'Business card front', w: 340, h: 220, fill: 'Brand/Lime', m: [20, 20, 20, 20], c: { count: 1, gutter: 0 },
    html: () => slice(140, 'Field', at(150, 40)) + logo('logo', 40, 'Brand/Ink', at(20, 20)) + text('Line', 'Your design,\nin sync.', 'Heading 3', 'Brand/Ink', at(20, 148)),
  },
  {
    name: 'Business card back', w: 340, h: 220, fill: 'Brand/Paper', m: [20, 20, 20, 20], c: { count: 1, gutter: 0 },
    html: () => logo('symbol', 36, 'Brand/Ink', at(20, 20)) +
      slice(30, 'Lime', at(260, 20)) +
      text('Site', 'gire.io', 'Heading 2', 'Brand/Ink', at(20, 126)) +
      text('Mail', 'hello@gire.io', 'Small', 'Neutral/600', at(20, 166)) +
      text('Apps', 'Figma · InDesign · Illustrator · Photoshop · Penpot', 'Caption', 'Neutral/600', at(20, 186, 'white-space:nowrap')),
  },
  {
    name: 'A4 poster', w: 595, h: 842, fill: 'Brand/Paper', m: [40, 40, 40, 40], c: { count: 6, gutter: 12 },
    html: () => logo('logo', 32, 'Brand/Ink', at(40, 40)) +
      text('Headline', 'Design\nonce.', 'Display', 'Brand/Ink', at(36, 104)) +
      text('Lead', 'One design system, in your own GitHub. Start in Figma, InDesign or Illustrator: everything linked follows, Photoshop, Penpot and CSS included.', 'Small', 'Brand/Ink', at(40, 372, 'width:300px')) +
      field('Lime field', 'Brand/Lime', at(0, 500, 'width:595px;height:342px'), slice(260, 'Field', at(250, 40)) +
        text('Site', 'gire.io', 'Heading 2', 'Brand/Ink', at(40, 270))),
  },
  {
    name: 'Slide title', w: 1920, h: 1080, fill: 'Brand/Lime', m: [96, 120, 96, 120], c: { count: 12, gutter: 32 },
    html: () => slice(620, 'Field', at(1040, -80)) +
      logo('logo', 72, 'Brand/Ink', at(120, 96)) +
      text('Headline', 'Your brand,\nalways in step.', 'Display', 'Brand/Ink', at(116, 560, 'width:1100px')) +
      text('Line', 'Figma · InDesign · Illustrator · Photoshop · Penpot · CSS', 'Heading 3', 'Brand/Ink', at(120, 900)),
  },
  {
    name: 'Slide content', w: 1920, h: 1080, fill: 'Brand/Paper', m: [96, 120, 96, 120], c: { count: 12, gutter: 32 },
    html: () => logo('symbol', 44, 'Brand/Ink', at(120, 96)) +
      text('Kicker', 'Getting started', 'Overline', 'Neutral/600', at(120, 236)) +
      text('Headline', 'Start in the app|\nyou already use.', 'Title 1', 'Brand/Ink', at(116, 270, 'width:1200px')) +
      flex(at(120, 560, 'gap:64px'), [
        ['Brand/Lime', '01', 'A design system from your files', 'In Figma, InDesign or Illustrator: the kit starts from the colours, styles and components you already have.'],
        ['Brand/Ink', '02', 'One board, every Adobe app', 'A Figma frame goes into the kit and opens, editable, in InDesign, Illustrator and Photoshop.'],
        ['Neutral/200', '03', 'Add an app when you need it', 'Only work in InDesign and Illustrator? That is enough. If a Figma or Penpot file turns up tomorrow, it links to the same kit.'],
      ].map(([c, n, t, p]) => flex('flex-direction:column;gap:20px;width:512px', rect('Rule', c, 'height:8px;width:100%;border-radius:4px') +
        text('Number', n, 'Figure', 'Brand/Ink', 'margin-top:12px') + text('Title', t, 'Heading 1', 'Brand/Ink') + text('Text', p, 'Lead', 'Neutral/600'))).join('')) +
      slice(260, 'Lime', at(1460, -120)) +
      text('Page', 'gire.io', 'Caption', 'Neutral/600', at(120, 1000)) +
      text('Number', '02', 'Caption', 'Neutral/600', at(1772, 1000, 'width:28px;text-align:right')),
  },
  {
    name: 'YouTube thumbnail', w: 1280, h: 720, fill: 'Brand/Lime', m: [56, 64, 56, 64], c: { count: 12, gutter: 24 },
    html: () => slice(400, 'Field', at(700, -40)) +
      logo('logo', 56, 'Brand/Ink', at(64, 56)) +
      text('Headline', 'Design\nonce.', 'Display', 'Brand/Ink', at(60, 300)) +
      comp('Tag/Tone=Ink', { style: at(64, 610), texts: ['Figma → InDesign, Illustrator, Photoshop'] }),
  },
];
