// Draws the kit's components as HTML with classes, and writes those classes (bundle.css).
// The same markup is used for the contact sheets, the boards and the Claude Design previews.
import { COMPONENTS, TYPE, CHAR, FAMILY } from './source.mjs';

export const slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export const cvar = (name) => (name ? `var(--color-${slug(name)})` : 'transparent');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const JUST = { start: 'flex-start', end: 'flex-end', center: 'center', 'space-between': 'space-between' };

const rules = new Map();
const rule = (sel, body) => { if (!rules.has(sel)) rules.set(sel, body); };
export const compClass = (name) => 'gc-' + slug(name);

function frameCss(f) {
  const css = [`display:flex`, `flex-direction:${f.dir === 'column' ? 'column' : 'row'}`, `box-sizing:border-box`];
  if (f.wrap) css.push('flex-wrap:wrap');
  if (f.gap) css.push(`gap:${f.wrap && f.crossGap ? f.crossGap + 'px ' : ''}${f.gap}px`);
  if (f.padding && f.padding.some(Boolean)) css.push(`padding:${f.padding.map((p) => p + 'px').join(' ')}`);
  css.push(`justify-content:${JUST[f.justify] || 'flex-start'}`, `align-items:${JUST[f.alignItems] || 'flex-start'}`);
  if (f.width === 'fixed') css.push(`width:${f.w}px`);
  if (f.height === 'fixed') css.push(`height:${f.h}px`);
  if (f.fill) css.push(`background:${cvar(f.fill)}`);
  if (f.stroke && f.strokeWeight) {
    if (f.strokeAlign === 'outside') css.push(`outline:${f.strokeWeight}px solid ${cvar(f.stroke)}`);
    else css.push(`border:${f.strokeWeight}px solid ${cvar(f.stroke)}`);
  }
  if (f.radius) css.push(`border-radius:${f.radius}px`);
  return css.join(';');
}
// how a child sizes itself in its parent
function sizeCss(k, parentDir) {
  const css = [];
  const main = parentDir === 'column' ? 'height' : 'width', cross = parentDir === 'column' ? 'width' : 'height';
  if (k[main] === 'fill') css.push('flex:1 1 0', 'min-width:0');
  else css.push('flex:none');
  if (k[cross] === 'fill') css.push('align-self:stretch');
  return css.join(';');
}

function svg(w, h, draw, fill, cls) {
  const sx = draw.w ? w / draw.w : 1, sy = draw.h ? h / draw.h : 1;
  const tr = sx !== 1 || sy !== 1 ? ` transform="scale(${+sx.toFixed(4)} ${+sy.toFixed(4)})"` : '';
  const paths = draw.p.map((p) => `<path d="${p.d}"${p.e ? ' fill-rule="evenodd"' : ''} style="fill:${cvar(p.c || fill)}"${p.c ? ` data-fill="${esc(p.c)}"` : ` data-fill="${esc(fill)}"`}/>`).join('');
  return `<svg class="${cls}" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" style="display:block" aria-hidden="true"><g${tr}>${paths}</g></svg>`;
}

// node -> html. cls: the class path; texts: overrides in order (an instance's texts)
function node(k, cls, parentDir, ctx) {
  const c = cls + '__' + slug(k.name || k.type);
  const size = sizeCss(k, parentDir);
  if (k.type === 'text') {
    const t = ctx.texts && ctx.ti < ctx.texts.length ? ctx.texts[ctx.ti] : k.text;
    if (ctx.texts) ctx.ti++;
    const css = [size, `margin:0`, `color:${cvar(k.fill)}`];
    if (k.width === 'fixed') css.push(`width:${k.w}px`);
    if (k.width === 'auto') css.push('white-space:nowrap');
    else css.push('white-space:pre-line');
    if (/\n/.test(t)) css.push('white-space:pre');
    if (k.align) css.push(`text-align:${k.align}`);
    rule('.' + c, css.join(';'));
    const style = k.style ? ' text-' + slug(k.style) : '';
    return `<div class="${c}${style}" data-n="TEXT" data-name="${esc(k.name)}" data-style="${esc(k.style || '')}" data-fill="${esc(k.fill || '')}">${ctx.rich ? ctx.rich(t) : esc(t)}</div>`;
  }
  if (k.type === 'shape') {
    const css = [size, 'display:block'];
    if (k.draw) {
      rule('.' + c, css.join(';'));
      return `<span data-n="VECTOR" data-name="${esc(k.name)}" class="${c}" style="width:${k.w}px;height:${k.h}px">${svg(k.w, k.h, k.draw, k.fill, c + '-svg')}</span>`;
    }
    if (k.width === 'fixed') css.push(`width:${k.w}px`);
    if (k.height === 'fixed') css.push(`height:${k.h}px`);
    css.push(`background:${cvar(k.fill)}`);
    rule('.' + c, css.join(';'));
    return `<span class="${c}" data-n="RECTANGLE" data-name="${esc(k.name)}" data-fill="${esc(k.fill || '')}"></span>`;
  }
  if (k.type === 'instance') {
    let texts = k.texts;
    if (ctx.texts) { const n = textCount(k.component); texts = ctx.texts.slice(ctx.ti, ctx.ti + n); ctx.ti += n; }
    return comp(k.component, { texts, extra: size, rich: ctx.rich, name: k.name });
  }
  // box
  rule('.' + c, frameCss(k) + ';' + size);
  const sub = { texts: ctx.texts, ti: ctx.ti, rich: ctx.rich };
  const inner = (k.children || []).map((x) => node(x, c, k.dir, sub)).join('');
  if (ctx.texts) ctx.ti = sub.ti;
  return `<div class="${c}" data-n="FRAME" data-name="${esc(k.name)}" data-fill="${esc(k.fill || '')}" data-stroke="${esc(k.stroke || '')}" data-sw="${k.strokeWeight || 0}" data-radius="${k.radius || 0}" data-auto="${esc(JSON.stringify(auto(k)))}">${inner}</div>`;
}
// how many texts a component shows, in order (an instance's texts fill them)
export function textCount(name) {
  const count = (k) => (k.type === 'text' ? 1 : k.type === 'instance' ? textCount(k.component) : (k.children || []).reduce((a, c) => a + count(c), 0));
  return count(COMPONENTS[name].frame);
}
const auto = (f) => ({ dir: f.dir, gap: f.gap, padding: f.padding, justify: f.justify, alignItems: f.alignItems, width: f.width, height: f.height });

// a component as html; opts.texts replaces its texts in order, opts.extra sizes it in its parent
export function comp(name, opts = {}) {
  const C = COMPONENTS[name];
  if (!C) throw new Error('no component ' + name);
  const f = C.frame, cls = compClass(name);
  rule('.' + cls, frameCss(f));
  const ctx = { texts: opts.texts || null, ti: 0, rich: opts.rich };
  const inner = (f.children || []).map((k) => node(k, cls, f.dir, ctx)).join('');
  let extra = '';
  if (opts.extra) { const ec = 'gs-' + slug(opts.extra); rule('.' + ec, opts.extra); extra = ' ' + ec; }
  return `<div class="${cls}${extra}"${opts.style ? ` style="${opts.style}"` : ''} data-n="INSTANCE" data-comp="${esc(name)}" data-name="${esc(opts.name || name.split('/')[0])}" data-fill="${esc(f.fill || '')}" data-stroke="${esc(f.stroke || '')}" data-sw="${f.strokeWeight || 0}" data-radius="${f.radius || 0}" data-auto="${esc(JSON.stringify(auto(f)))}">${inner}</div>`;
}

// the text style classes with plain values (the same as tokens.css), and the font
export function textCss() {
  const out = [];
  for (const [name, size, lh, w, ls, tcase, , para] of TYPE) {
    const r = [`font-family:"${FAMILY}",sans-serif`, `font-weight:${w}`, `font-size:${size}px`, `line-height:${lh}px`, `letter-spacing:${+(ls * size).toFixed(2)}px`];
    if (tcase === 'upper') r.push('text-transform:uppercase');
    if (para && para.figures) r.push('font-variant-numeric:tabular-nums lining-nums');
    out.push(`.text-${slug(name)}{${r.join(';')}}`);
  }
  for (const [name, o] of CHAR) {
    const r = [];
    if (o.weight) r.push(`font-weight:${o.weight}`);
    if (o.fill) r.push(`color:${cvar(o.fill)}`);
    if (o.underline) r.push('text-decoration:underline', 'text-decoration-thickness:1.5px', 'text-underline-offset:3px');
    if (o.strike) r.push('text-decoration:line-through');
    out.push(`.text-${slug(name)}{${r.join(';')}}`);
  }
  return out.join('\n');
}

export function fontFace(url) {
  return `@font-face{font-family:"${FAMILY}";src:url("${url}") format("truetype");font-weight:400 700;font-style:normal;font-display:block}`;
}

// all component classes: render every component once so every rule exists
export function bundleCss() {
  for (const n of Object.keys(COMPONENTS)) comp(n);
  const body = [...rules.entries()].map(([s, b]) => `${s}{${b}}`).join('\n');
  return `/* Gire design system: component classes, generated from the kit (tools/source.mjs). */\n${textCss()}\n${body}\n`;
}
