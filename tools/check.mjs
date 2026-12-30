// Checks the kit, and the Claude Design system when DS_OUT is set.
//   GIRE_SRC  a checkout of the Gire source (schemas in docs/kit-format/3, the reader in src/kit)
//   DS_OUT    optional: the Claude Design system written by tools/build.mjs
// Exits 1 on the first group with problems; prints one line per group.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { gireSrc, hexOf } from './kit.mjs';
import { COMPONENTS, BASE, SEMANTIC } from './source.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const G = gireSrc();
const SCHEMAS = path.join(G.dir, 'docs', 'kit-format', '3');
const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
let failed = 0;
function report(what, bad) {
  console.log((bad.length ? 'FAIL ' : 'ok   ') + what + (bad.length ? '\n  ' + bad.slice(0, 12).join('\n  ') : ''));
  if (bad.length) failed++;
}

// ---- 1. schemas: the words these schemas use, and every written field must be named by them
const typeOf = (v) => (v === null ? 'null' : Array.isArray(v) ? 'array' : typeof v);
function validate(top, value) {
  const known = new Map(), bad = [];
  const mark = (o, k) => { if (!known.has(o)) known.set(o, new Set()); known.get(o).add(k); };
  function run(s, v, at, seen) {
    const out = [], say = (m) => out.push(at + ': ' + m), t = typeOf(v);
    if (s.$ref) return run(top.definitions[s.$ref.replace('#/definitions/', '')], v, at, seen);
    if (s.type && ![].concat(s.type).some((x) => x === t || (x === 'integer' && Number.isInteger(v)))) return [at + ': ' + t + ', not ' + s.type];
    if ('const' in s && v !== s.const) say('not ' + JSON.stringify(s.const));
    if (s.enum && !s.enum.includes(v)) say(JSON.stringify(v) + ' is none of ' + s.enum);
    if (t === 'number') { if (v < s.minimum) say('under ' + s.minimum); if (v > s.maximum) say('over ' + s.maximum); }
    if (t === 'string') { if (s.pattern && !new RegExp(s.pattern).test(v)) say(JSON.stringify(v) + ' is not ' + s.pattern); if (v.length > s.maxLength) say('too long'); }
    if (t === 'array') { if (v.length < s.minItems || v.length > s.maxItems) say(v.length + ' items'); if (s.items) v.forEach((x, i) => out.push(...run(s.items, x, at + '/' + i, seen))); }
    if (t === 'object') {
      (s.required || []).forEach((k) => { if (!(k in v)) say('no ' + k); });
      Object.keys(v).forEach((k) => {
        if (s.properties && Object.hasOwn(s.properties, k)) { seen.push([v, k]); out.push(...run(s.properties[k], v[k], at + '/' + k, seen)); }
        else if (s.additionalProperties) { seen.push([v, k]); if (s.additionalProperties === true) open(v[k], seen); else out.push(...run(s.additionalProperties, v[k], at + '/' + k, seen)); }
      });
    }
    (s.allOf || []).forEach((x) => out.push(...run(x, v, at, seen)));
    if (s.anyOf) {
      const tries = s.anyOf.map((x) => { const got = []; return { bad: run(x, v, at, got), got }; }), ok = tries.find((x) => !x.bad.length);
      if (ok) seen.push(...ok.got); else say('no form fits (' + tries.map((x) => x.bad[0]).join('; ') + ')');
    }
    if (s.if && !run(s.if, v, at, []).length) out.push(...run(s.then, v, at, seen));
    return out;
  }
  function open(v, seen) { if (v && typeof v === 'object') Object.keys(v).forEach((k) => { seen.push([v, k]); open(v[k], seen); }); }
  const seen = []; bad.push(...run(top, value, '', seen)); seen.forEach(([o, k]) => mark(o, k));
  (function walk(v, at) {
    if (!v || typeof v !== 'object') return;
    Object.keys(v).forEach((k) => { if (!Array.isArray(v) && !(known.get(v) || new Set()).has(k)) bad.push(at + '/' + k + ': not in the schema'); else walk(v[k], at + '/' + k); });
  })(value, '');
  return bad;
}
const schema = (f) => read(path.join(SCHEMAS, f));
const kit = read(path.join(ROOT, 'tokens.json'));
{
  const bad = validate(schema('tokens.schema.json'), kit).map((m) => 'tokens.json' + m);
  const bdir = path.join(ROOT, 'boards');
  for (const file of fs.readdirSync(bdir)) {
    const d = path.join(bdir, file);
    for (const f of fs.readdirSync(d).filter((x) => x.endsWith('.json'))) {
      const s = f === 'index.json' ? 'boards-index.schema.json' : f === 'setup.json' ? 'boards-setup.schema.json' : f === 'kept.json' ? 'boards-kept.schema.json' : 'board.schema.json';
      bad.push(...validate(schema(s), read(path.join(d, f))).map((m) => file + '/' + f + m));
    }
  }
  report('schemas: tokens.json and every board file', bad);
}

// ---- 2. Gire's reader: load, convert, write back, nothing lost; the files Gire writes match
{
  const K = G.core, bad = [];
  const map = K.kitToMap(kit);
  const back = K.mapToKit(JSON.parse(JSON.stringify(map)), kit);
  // same content; Gire may write keys in its own order
  const canon = (v) => (Array.isArray(v) ? v.map(canon) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, canon(v[k])])) : v);
  const a = JSON.stringify(canon(kit), null, 1).split('\n'), b = JSON.stringify(canon(back), null, 1).split('\n');
  const i = a.findIndex((l, n) => l !== b[n]);
  if (i >= 0 || a.length !== b.length) bad.push('written back differs at line ' + (i + 1) + ': ' + a[i] + ' -> ' + b[i]);
  if (JSON.stringify(K.kitToMap(back)) !== JSON.stringify(map)) bad.push('second reading differs');
  const want = Object.keys(map).length, have = BASE.length + SEMANTIC.length;
  if (Object.values(map).filter((e) => e.kind === 'color').length !== have) bad.push('colours read: not ' + have);
  if (K.kitToCss(kit) !== fs.readFileSync(path.join(ROOT, 'tokens.css'), 'utf8')) bad.push('tokens.css is not what Gire writes');
  const dev = K.kitDevFiles(kit, 'tokens.css', 'tokens.json', { tailwind: true, react: true });
  for (const { path: f, text: s } of dev.files) {
    const p = path.join(ROOT, f);
    if (!fs.existsSync(p) || fs.readFileSync(p, 'utf8') !== s) bad.push(f + ' is not what Gire writes');
  }
  report('Gire reader: ' + want + ' entries read, written back identical; tokens.css and ' + dev.files.length + ' dev files match', bad);
}

// ---- 3. the brand check: it loads the kit as its rules
{
  const B = G.brand.brandKit ? G.brand : globalThis;
  const K = B.brandKit(G.core.kitToMap(kit), {});
  const bad = [];
  if (K.colours.length !== BASE.length + SEMANTIC.length) bad.push('colours ' + K.colours.length);
  if (Object.keys(K.fonts).length !== 1) bad.push('fonts ' + Object.keys(K.fonts));
  if (!K.styles.length) bad.push('no styles');
  report('brand check: ' + K.colours.length + ' colours, ' + Object.keys(K.fonts).length + ' font family (' + Object.keys(Object.values(K.fonts)[0].weights).join(', ') + '), ' + K.styles.length + ' styles', bad);
}

// ---- 4. contrast: every text in every component on its ground, light and dark, at least 4.5:1
const lum = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
{
  const bad = []; let n = 0;
  // where a component sits when nothing under its text is filled
  const ground = (name) => (/Inverse/.test(name) ? 'Surface inverse' : 'Surface');
  const walk = (f, under, comp) => {
    const here = f.fill && f.fill !== '~' && (f.type !== 'text') ? f.fill : under;
    for (const k of f.children || []) {
      if (k.type === 'text' && k.fill) {
        for (const mode of ['light', 'dark']) {
          const r = ratio(hexOf(k.fill, mode), hexOf(here, mode)); n++;
          if (r < 4.5) bad.push(comp + ' / ' + k.name + ' (' + mode + '): ' + k.fill + ' on ' + here + ' ' + r.toFixed(2));
        }
      } else if (k.type === 'box') walk(k, here, comp);
    }
  };
  for (const [name, { frame }] of Object.entries(COMPONENTS)) walk(frame, ground(name), name);
  report('contrast: ' + n + ' component texts in two modes', bad);
}

// ---- 5. words and paths: no orange, no private paths, no Helvetica, no Italian, no old name
const RULES = [
  [/orange|peel|#ff8412|#f7931e|tangerine/i, 'orange'],
  [/\/Users\/|\/private\/|\/tmp\/|\/home\//, 'private path'],
  [/helvetica/i, 'Helvetica'],
  [/\binKit\b|\bInKit\b/, 'old name'],
  [/\b(il|della|delle|colore|colori|scarica|prezzo|gratuito|anche|questo|sono|perché|tutti)\b/i, 'Italian'],
];
function scan(dir, skip = []) {
  const bad = []; let files = 0;
  (function walk(d) {
    for (const f of fs.readdirSync(d)) {
      const p = path.join(d, f), rel = path.relative(dir, p);
      if (f === '.git' || f === 'node_modules' || skip.includes(rel)) continue;
      if (fs.statSync(p).isDirectory()) { walk(p); continue; }
      if (!/\.(json|md|css|js|jsx|ts|tsx|mjs|html|svg|txt)$/.test(f)) continue;
      files++;
      fs.readFileSync(p, 'utf8').split('\n').forEach((line, i) => {
        for (const [re, what] of RULES) if (re.test(line)) bad.push(rel + ':' + (i + 1) + ' ' + what + ': ' + line.trim().slice(0, 90));
      });
    }
  })(dir);
  return { bad, files };
}
{
  // this file names what it looks for
  const r = scan(ROOT, ['tools/check.mjs']);
  report('words and paths: ' + r.files + ' text files of the kit', r.bad);
}
if (process.env.DS_OUT) {
  const r = scan(process.env.DS_OUT);
  report('words and paths: ' + r.files + ' text files of the Claude Design system', r.bad);
}
process.exit(failed ? 1 : 0);
