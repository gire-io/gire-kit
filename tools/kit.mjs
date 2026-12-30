// Writes the Gire kit (tokens.json, format 3) from the source, and the files Gire's own generators make from it.
import { createRequire } from 'node:module';
import path from 'node:path';
import { BASE, SEMANTIC, TYPE, CHAR, COMPONENTS, TABLES, FAMILY, WEIGHT_NAMES } from './source.mjs';

export const AT = '2026-12-30T09:00:00.000Z';
const r4 = (n) => Math.round(n * 10000) / 10000;
const r2 = (n) => Math.round(n * 100) / 100;

export function gireSrc() {
  const dir = process.env.GIRE_SRC;
  if (!dir) throw new Error('Set GIRE_SRC to a checkout of the Gire source (it holds src/kit/core.js).');
  const req = createRequire(path.join(path.resolve(dir), 'src', 'kit', 'x.js'));
  return { core: req('./core.js'), brand: req('./brandcheck.js'), dir: path.resolve(dir) };
}

export const HEX = {};
BASE.forEach(([n, h]) => { HEX[n] = h; });
SEMANTIC.forEach(([n, l, d]) => { HEX[n] = { light: l, dark: d || l }; });
// the screen value of a colour name in a mode
export function hexOf(name, mode = 'light') {
  let v = HEX[name], guard = 0;
  while (typeof v === 'object' || (typeof v === 'string' && v[0] !== '#')) {
    if (typeof v === 'object') v = v[mode];
    else v = HEX[v];
    if (++guard > 20) throw new Error('alias loop ' + name);
  }
  return v;
}

function colourValue(hex) {
  const c = [1, 3, 5].map((i) => r4(parseInt(hex.slice(i, i + 2), 16) / 255));
  return { colorSpace: 'srgb', components: c, alpha: 1, hex };
}

export function makeKit() {
  const color = {}, notes = {};
  for (const [name, hex, cmyk, desc] of BASE) {
    const e = { $type: 'color', $value: colourValue(hex), $description: desc };
    if (cmyk) { e.$extensions = { 'app.inkit': { cmyk } }; notes[name] = { o: 'cmyk', h: hex, p: 'coated', b: 'rgb', c: cmyk.join(',') }; }
    else notes[name] = { o: 'rgb', h: hex };
    color[name] = e;
  }
  for (const [name, light, dark, desc] of SEMANTIC) {
    const x = { hex: hexOf(name, 'light') + 'ff' };
    if (dark && dark !== light) x.modes = { Dark: { hex: hexOf(name, 'dark') + 'ff', alias: dark } };
    color[name] = { $type: 'color', $value: '{color.' + light + '}', $description: desc, $extensions: { 'app.inkit': x } };
    notes[name] = { o: 'rgb', h: hexOf(name, 'light') };
  }
  const typography = {};
  for (const [name, size, lh, w, ls, tcase, desc, para] of TYPE) {
    const head = /^(Display|Title|Heading)/.test(name);
    const x = { kind: 'paragraph', fontStyle: WEIGHT_NAMES[w], lineHeightPx: lh, textCase: tcase, spaceAfter: head ? Math.round(size * 0.4) : name === 'Body' || name === 'Lead' ? 12 : 0 };
    const p = Object.assign({ align: 'left', hyphenate: !head && !/Label|Badge|Button|Overline|Caption|Code|Figure/.test(name) }, head ? { keepWithNext: 2 } : {}, para || {});
    x.para = p;
    typography[name] = {
      $type: 'typography', $description: desc,
      $value: { fontFamily: FAMILY, fontWeight: w, fontSize: { value: size, unit: 'px' }, lineHeight: r2(lh / size), letterSpacing: { value: r2(ls * size), unit: 'px' } },
      $extensions: { 'app.inkit': x },
    };
  }
  for (const [name, o, desc] of CHAR) {
    const w = o.weight || 400, x = { kind: 'character', fontStyle: WEIGHT_NAMES[w] };
    if (o.fill) x.fill = o.fill;
    if (o.underline) x.underline = true;
    if (o.strike) x.strike = true;
    typography[name] = { $type: 'typography', $description: desc, $value: { fontFamily: FAMILY, fontWeight: w }, $extensions: { 'app.inkit': x } };
  }
  const component = {};
  for (const [name, { frame }] of Object.entries(COMPONENTS)) {
    const { data, draw } = split(frame);
    const ext = { 'app.inkit': data };
    if (draw) ext['io.gire.draw'] = draw;
    component[name] = { $description: 'Auto layout component (Figma) / object style with Flex (InDesign)', $extensions: ext };
  }
  return {
    $description: 'Gire brand kit: colours, text styles and components shared by Figma, InDesign, Illustrator, Photoshop, Penpot and code.',
    color, typography, component,
    $extensions: {
      'app.inkit': {
        format: 3,
        print: { rgb: 'srgb', cmyk: 'coated', black: [60, 40, 40, 100], limit: 300, from: { rgb: { by: 'settings', at: AT }, cmyk: { by: 'settings', at: AT } } },
        printAuto: 1,
        colours: notes,
        tables: TABLES,
        dev: { tailwind: true, react: true },
      },
    },
  };
}

// the component without its drawings, and the drawings by place (io.gire.draw)
function split(frame) {
  const draw = {};
  const strip = (f, into) => {
    const kids = (f.children || []).map((k, i) => {
      if (k.type === 'shape') {
        const o = Object.assign({}, k); delete o.draw;
        if (k.draw) into[i] = { n: k.name, d: k.draw };
        return o;
      }
      if (k.type === 'box') {
        const inner = {}, o = Object.assign({}, k, { children: strip(k, inner) });
        if (Object.keys(inner).length) into[i] = { i: inner };
        return o;
      }
      return k;
    });
    return kids;
  };
  const data = Object.assign({}, frame, { children: strip(frame, draw) });
  return { data, draw: Object.keys(draw).length ? draw : null };
}

export function kitJson(kit) { return JSON.stringify(kit, null, 2) + '\n'; }

// tokens.css, tokens.tailwind.css and react/ by Gire's own writers
export function devFiles(kit, core) {
  const css = core.kitToCss(kit);
  const dev = core.kitDevFiles(kit, 'tokens.css', 'tokens.json', { tailwind: true, react: true });
  return { css, files: dev.files, left: dev.left };
}
