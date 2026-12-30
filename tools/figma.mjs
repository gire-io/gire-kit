// Lays a board out in the browser and writes it as Figma's REST node tree, with Gire's notes (inkit.vars).
import crypto from 'node:crypto';
import { BASE, SEMANTIC, TYPE, CHAR, COMPONENTS, FAMILY, WEIGHT_NAMES } from './source.mjs';
import { hexOf } from './kit.mjs';
import { slug } from './render.mjs';

// runs in the page: the laid-out tree of every element that carries data-n
export function walkInPage(rootSel) {
  const root = document.querySelector(rootSel), R = root.getBoundingClientRect();
  const num = (v) => Math.round(parseFloat(v || '0') * 100) / 100;
  function textOf(el) {
    let s = '', runs = [];
    const go = (n, ch) => {
      for (const c of n.childNodes) {
        if (c.nodeType === 3) { const t = c.textContent.replace(/\s*\n\s*/g, ' '); if (ch) runs.push([s.length, s.length + t.length, ch]); s += t; }
        else if (c.nodeName === 'BR') s += '\u2028';   // a line break, not a new paragraph: the style's space after stays out
        else go(c, c.dataset && c.dataset.char ? c.dataset.char : ch);
      }
    };
    go(el, null);
    return { s, runs };
  }
  // how the element takes its size, in Figma's words. Hug: as large as what is in it; fill: stretched by its row; else fixed
  function sizing(el, cs, b) {
    const pcs = getComputedStyle(el.parentElement), row = el.parentElement.dataset.auto && pcs.display === 'flex', col = pcs.flexDirection === 'column';
    const grow = +cs.flexGrow > 0, wide = cs.alignSelf === 'stretch';
    const natural = (p) => { const was = el.getAttribute('style'); el.style.cssText += `;flex:none;align-self:flex-start;${p}:max-content`; const v = el.getBoundingClientRect()[p]; if (was === null) el.removeAttribute('style'); else el.setAttribute('style', was); return v; };
    const one = (p, main) => (row && (main ? grow : wide) ? 'FILL' : (el.dataset.auto || el.dataset.n === 'TEXT') && Math.abs(natural(p) - b[p]) < 0.6 ? 'HUG' : 'FIXED');
    return { sh: one('width', !col), sv: el.dataset.n === 'TEXT' ? 'HUG' : one('height', col) };
  }
  function walk(el) {
    const b = el.getBoundingClientRect(), cs = getComputedStyle(el), d = el.dataset;
    const o = { n: d.n, name: d.name || '', x: num(b.left - R.left), y: num(b.top - R.top), w: num(b.width), h: num(b.height), fill: d.fill || '', stroke: d.stroke || '', sw: +(d.sw || 0), radius: num(cs.borderTopLeftRadius), clip: cs.overflow === 'hidden', comp: d.comp || '', auto: d.auto ? JSON.parse(d.auto) : null, kids: [] };
    // padding as drawn here (a board may widen a component's own), less the border: Figma counts it inside
    if (o.auto) o.auto.padding = ['Top', 'Right', 'Bottom', 'Left'].map((k) => num(cs['padding' + k]) + (o.sw ? num(cs['border' + k + 'Width']) : 0));
    Object.assign(o, sizing(el, cs, b));
    if (o.radius > Math.min(o.w, o.h) / 2) o.radius = Math.min(o.w, o.h) / 2;
    if (o.n === 'TEXT') {
      Object.assign(o, textOf(el), { style: d.style, align: cs.textAlign });
      return o;
    }
    if (o.n === 'VECTOR') {
      const svg = el.querySelector('svg'), vb = svg.viewBox.baseVal, g = svg.querySelector('g');
      const m = (g.getAttribute('transform') || '').match(/scale\(([\d.]+) ([\d.]+)\)/);
      const sx = (m ? +m[1] : 1) * (b.width / vb.width), sy = (m ? +m[2] : 1) * (b.height / vb.height);
      o.paths = [...svg.querySelectorAll('path')].map((p) => ({ d: p.getAttribute('d'), fill: p.dataset.fill, eo: p.getAttribute('fill-rule') === 'evenodd', sx, sy }));
      return o;
    }
    const kids = [];
    const collect = (n) => { for (const c of n.children) { if (c.dataset && c.dataset.n) kids.push(walk(c)); else collect(c); } };
    collect(el);
    o.kids = kids;
    return o;
  }
  return walk(root);
}

// colours: one Figma variable per kit colour
const NAMES = [...BASE.map((b) => b[0]), ...SEMANTIC.map((s) => s[0])];
const varId = (name) => { const i = NAMES.indexOf(name); if (i < 0) throw new Error('not a kit colour: ' + name); return `VariableID:1:${i + 1}`; };
const rgb = (hex) => { const c = [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) / 255 * 10000) / 10000); return { r: c[0], g: c[1], b: c[2], a: 1 }; };
const TYPES = Object.fromEntries(TYPE.map((t) => [t[0], t]));
const styleId = (name) => `S:${slug(name)}`;
const COMP_NAMES = Object.keys(COMPONENTS);
const SETS = [...new Set(COMP_NAMES.map((n) => n.split('/')[0]))];
const compId = (name) => `90:${COMP_NAMES.indexOf(name) + 1}`;
const setId = (set) => `80:${SETS.indexOf(set) + 1}`;
const key = (s) => crypto.createHash('sha1').update(s).digest('hex');
const JUST = { start: 'MIN', end: 'MAX', center: 'CENTER', 'space-between': 'SPACE_BETWEEN' };

function scalePath(d, sx, sy, dx = 0, dy = 0) {
  if (sx === 1 && sy === 1 && !dx && !dy) return d;
  let even = true;
  return d.replace(/[A-Za-z]|-?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?/g, (t) => {
    if (/[A-Za-z]/.test(t)) { even = true; return t; }
    const v = even ? +t * sx + dx : +t * sy + dy; even = !even;
    return String(Math.round(v * 100) / 100);
  }).replace(/([A-Za-z])/g, ' $1 ').replace(/\s+/g, ' ').trim();
}

export function toFigma(tree, board, boardNo) {
  let next = 2;
  const vars = {}, styles = {}, components = {}, componentSets = {};
  const paint = (name) => {
    const id = varId(name);
    vars[id] = { name, coll: BASE.some((b) => b[0] === name) ? 'Base' : 'Semantic', type: 'COLOR', local: true, modes: { Light: hexOf(name, 'light'), Dark: hexOf(name, 'dark') } };
    return { blendMode: 'NORMAL', type: 'SOLID', color: rgb(hexOf(name, 'light')), boundVariables: { color: { type: 'VARIABLE_ALIAS', id } } };
  };
  const base = (o, type, id, ox, oy) => ({
    id, name: o.name || type, type, visible: true, opacity: 1,
    relativeTransform: [[1, 0, Math.round((o.x - ox) * 100) / 100], [0, 1, Math.round((o.y - oy) * 100) / 100]],
    size: { x: o.w, y: o.h },
    absoluteBoundingBox: { x: o.x, y: o.y, width: o.w, height: o.h },
    ...(o.sh ? { layoutSizingHorizontal: o.sh, layoutSizingVertical: o.sv } : {}),
    fills: o.fill ? [paint(o.fill)] : [], strokes: o.stroke && o.sw ? [paint(o.stroke)] : [], strokeWeight: o.sw || 1,
  });
  function node(o, ox, oy) {
    const id = `${boardNo}:${next++}`;
    if (o.n === 'TEXT') {
      const t = TYPES[o.style];
      if (!t) throw new Error('not a kit text style: ' + o.style);
      const [, size, lh, w, ls, tcase] = t;
      const n = Object.assign(base(o, 'TEXT', id, ox, oy), { characters: o.s });
      n.fills = [paint(o.fill)]; n.strokes = [];
      n.style = { fontFamily: FAMILY, fontPostScriptName: null, fontStyle: WEIGHT_NAMES[w], fontWeight: w, fontSize: size, textAlignHorizontal: { left: 'LEFT', start: 'LEFT', right: 'RIGHT', end: 'RIGHT', center: 'CENTER' }[o.align] || 'LEFT', textAlignVertical: 'TOP', letterSpacing: Math.round(ls * size * 100) / 100, lineHeightPx: lh, lineHeightUnit: 'PIXELS', textAutoResize: o.sh === 'HUG' ? 'WIDTH_AND_HEIGHT' : 'HEIGHT' };
      if (tcase === 'upper') n.style.textCase = 'UPPER';
      n.styles = { text: styleId(o.style) };
      styles[styleId(o.style)] = { key: key('text/' + o.style), name: o.style, styleType: 'TEXT', remote: false, description: t[6] };
      if (o.runs && o.runs.length) {
        const ov = new Array(o.s.length).fill(0), table = {};
        o.runs.forEach(([a, b, ch], i) => {
          for (let k = a; k < b; k++) ov[k] = i + 1;
          const c = CHAR.find((x) => x[0] === ch);
          const e = { styles: { text: styleId(ch) } };
          if (c[1].fill) e.fills = [paint(c[1].fill)];
          if (c[1].weight) { e.fontWeight = c[1].weight; e.fontStyle = WEIGHT_NAMES[c[1].weight]; }
          table[i + 1] = e;
          styles[styleId(ch)] = { key: key('text/' + ch), name: ch, styleType: 'TEXT', remote: false, description: c[2] };
        });
        while (ov.length && ov[ov.length - 1] === 0) ov.pop();
        n.characterStyleOverrides = ov; n.styleOverrideTable = table;
      }
      return n;
    }
    if (o.n === 'VECTOR') {
      // one vector per colour, inside a frame named for the drawing
      const f = Object.assign(base(o, 'FRAME', id, ox, oy), { clipsContent: false, children: [] });
      const by = new Map();
      for (const p of o.paths) { const k = p.fill + (p.eo ? '/eo' : ''); if (!by.has(k)) by.set(k, []); by.get(k).push(p); }
      let i = 1;
      for (const [k, ps] of by) {
        const v = Object.assign(base({ name: ps[0].fill.split('/').pop(), x: o.x, y: o.y, w: o.w, h: o.h }, 'VECTOR', `${boardNo}:${next++}`, o.x, o.y), {
          fills: [paint(ps[0].fill)], strokes: [], strokeWeight: 0,
          fillGeometry: ps.map((p) => ({ path: scalePath(p.d, p.sx, p.sy), windingRule: p.eo ? 'EVENODD' : 'NONZERO' })),
        });
        v.name = `${o.name} ${i++}`;
        f.children.push(v);
      }
      if (f.children.length === 1) { const v = f.children[0]; v.id = id; v.name = o.name; v.relativeTransform = f.relativeTransform; return v; }
      return f;
    }
    const type = o.n === 'INSTANCE' ? 'INSTANCE' : o.n === 'RECTANGLE' ? 'RECTANGLE' : 'FRAME';
    const n = base(o, type, id, ox, oy);
    if (o.radius) n.cornerRadius = o.radius;
    if (type !== 'RECTANGLE') {
      n.clipsContent = !!o.clip;
      if (o.sw) n.strokeAlign = 'INSIDE';
      if (o.auto) {
        const a = o.auto;
        Object.assign(n, { layoutMode: a.dir === 'column' ? 'VERTICAL' : 'HORIZONTAL', itemSpacing: a.gap || 0, paddingTop: a.padding[0], paddingRight: a.padding[1], paddingBottom: a.padding[2], paddingLeft: a.padding[3], primaryAxisAlignItems: JUST[a.justify] || 'MIN', counterAxisAlignItems: JUST[a.alignItems] === 'SPACE_BETWEEN' ? 'MIN' : JUST[a.alignItems] || 'MIN' });
      }
      n.children = o.kids.map((k) => node(k, o.x, o.y));
    }
    if (type === 'INSTANCE') {
      const set = o.comp.split('/')[0];
      n.componentId = compId(o.comp);
      components[n.componentId] = { key: key('component/' + o.comp), name: o.comp.includes('/') ? o.comp.split('/')[1] : o.comp, description: COMPONENTS[o.comp].desc, remote: false, documentationLinks: [] };
      if (o.comp.includes('/')) { components[n.componentId].componentSetId = setId(set); componentSets[setId(set)] = { key: key('set/' + set), name: set, description: '', remote: false }; }
    }
    return n;
  }
  const doc = node(tree, tree.x, tree.y);
  doc.id = `${boardNo}:1`; doc.name = board.name; doc.type = 'FRAME';
  doc.relativeTransform = [[1, 0, 0], [0, 1, 0]];
  const out = { document: doc, components, componentSets, styles, inkit: { vars, margins: 'grid' } };
  return out;
}
