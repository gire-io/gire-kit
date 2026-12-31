// Brings a copy of the brand in step with this kit: the logo files and the brand colours.
//   node tools/everywhere.mjs --same      after a build: exit 1 if it would undo something edited in an app
//   node tools/everywhere.mjs <folder> [--from <git revision>] [--check]
// <folder>  a checkout of the Gire source (site, panels) or of the public Gire repository
// --from    the kit revision the copy was last in step with: a colour that changed since then is changed in the copy too
// --check   write nothing; exit 1 when something is behind
// Prints one line per file changed. Pictures drawn from the colours are redrawn by tools/everywhere.sh.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
// --same: did the build keep every change made in an app? Only values worked out from others may differ from the committed kit
if (process.argv[2] === '--same') {
  const plain = (json) => {
    const k = JSON.parse(json);
    // the colour chips and kit rows print the values themselves
    k.component = JSON.parse(JSON.stringify(k.component).replace(/#[0-9a-f]{6}( · [\d ]+)?/gi, '#'));
    for (const c of Object.values(k.color)) { delete c.$value.components; const x = c.$extensions && c.$extensions['app.inkit']; if (x) { delete x.hex; for (const m of Object.values(x.modes || {})) if (m.alias) delete m.hex; } }
    for (const t of Object.values(k.typography)) { delete t.$value.lineHeight; delete ((t.$extensions || {})['app.inkit'] || {}).spaceAfter; }
    const x = k.$extensions['app.inkit']; delete x.colours; delete (x.print || {}).from;
    const sort = (v) => (Array.isArray(v) ? v.map(sort) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map((n) => [n, sort(v[n])])) : v);
    return sort(k);
  };
  const a = plain(execFileSync('git', ['-C', ROOT, 'show', 'HEAD:tokens.json'], { encoding: 'utf8', maxBuffer: 1 << 26 })), b = plain(fs.readFileSync(path.join(ROOT, 'tokens.json'), 'utf8'));
  const lost = [];
  const walk = (x, y, at) => { if (JSON.stringify(x) === JSON.stringify(y)) return; if (at.length < 3 && x && y && typeof x === 'object' && typeof y === 'object') { for (const n of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[n], y[n], [...at, n]); } else lost.push(at.join(' > ')); };
  walk(a, b, []);
  if (lost.length) console.log('would be undone: ' + lost.slice(0, 10).join('; '));
  process.exit(lost.length ? 1 : 0);
}
const args = process.argv.slice(2), dir = path.resolve(args[0] || '.'), check = args.includes('--check');
const from = args.includes('--from') ? args[args.indexOf('--from') + 1] : null;
const source = fs.existsSync(path.join(dir, 'licence', 'public'));
let changed = 0;
// never through a symlink, never outside the copy
const inside = (f) => {
  let up = path.dirname(f);
  while (!fs.existsSync(up)) up = path.dirname(up);
  const real = fs.realpathSync(up), base = fs.realpathSync(dir);
  if ((real !== base && !real.startsWith(base + path.sep)) || (fs.lstatSync(f, { throwIfNoEntry: false }) || {}).isSymbolicLink?.()) throw new Error('outside the copy: ' + f);
};
const put = (f, data) => { inside(f); changed++; console.log((check ? 'behind: ' : 'updated: ') + path.relative(dir, f)); if (!check) { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, data); } };

// 1. logos: every copy has the kit's own bytes
const LOGOS = ['logo', 'symbol', 'wordmark'].flatMap((k) => ['black', 'white'].map((c) => `gire-${k}-${c}.svg`));
// a logo goes on a live site: plain files, only drawing elements, no script, link or style
const TAGS = new Set(['svg', 'title', 'g', 'path']), ATTRS = new Set(['xmlns', 'viewBox', 'width', 'height', 'd', 'fill', 'fill-rule', 'transform']);
for (const f of LOGOS) {
  const at = path.join(ROOT, 'logos', f), st = fs.lstatSync(at), s = st.isFile() ? fs.readFileSync(at, 'utf8') : '';
  let left = s.trim().replace(/<\/?([A-Za-z]+)((?:\s+[A-Za-z-]+="[^"<>&]*")*)\s*\/?>/g, (m, tag, attrs) => (TAGS.has(tag) && [...attrs.matchAll(/([A-Za-z-]+)="/g)].every((a) => ATTRS.has(a[1])) ? '' : '<' + m));
  if (!st.isFile() || !s.startsWith('<svg ') || /[<>&]/.test(left)) { console.error('not a plain logo file: ' + f); process.exit(2); }
}
const both = LOGOS.filter((f) => /logo|wordmark/.test(f)), full = LOGOS.filter((f) => /gire-logo/.test(f));
const places = source
  ? [['licence/public/logo', LOGOS], ['community', full], ['src/indesign/panel/logo', both], ['src/illustrator/logo', both], ['src/photoshop/panel/logo', both]]
  : [['logo', LOGOS]];
for (const [to, files] of places) for (const f of files) {
  const want = fs.readFileSync(path.join(ROOT, 'logos', f)), at = path.join(dir, to, f);
  if (!fs.existsSync(at) || !fs.readFileSync(at).equals(want)) put(at, want);
}

// 2. colours: a brand colour that changed in the kit changes in the text files that use it
if (from) {
  const hexes = (json) => Object.fromEntries(Object.entries(JSON.parse(json).color).filter(([n, c]) => /^(Brand|Badge)\//.test(n) && c.$value.hex).map(([n, c]) => [n, c.$value.hex.toLowerCase().slice(0, 7)]));
  const old = hexes(execFileSync('git', ['-C', ROOT, 'show', from + ':tokens.json'], { encoding: 'utf8', maxBuffer: 1 << 26 }));
  const now = hexes(fs.readFileSync(path.join(ROOT, 'tokens.json'), 'utf8'));
  const swap = new Map();
  // white is everywhere for other reasons: never swapped by itself
  for (const n of Object.keys(now)) if (old[n] && old[n] !== now[n] && old[n] !== '#ffffff') swap.set(old[n], now[n]);
  if (swap.size) {
    const re = new RegExp([...swap.keys()].join('|'), 'gi');
    const files = execFileSync('git', ['-C', dir, 'ls-files', '-z', ...(source ? ['licence/public', 'scripts'] : [])], { encoding: 'utf8' }).split('\0').filter((f) => /\.(html|css|svg|mjs|js|md|txt)$/.test(f));
    for (const f of files) {
      const at = path.join(dir, f);
      inside(at);
      const a = fs.readFileSync(at, 'utf8'), b = a.replace(re, (h) => swap.get(h.toLowerCase()));
      if (a !== b) put(at, b);
    }
    console.log('colours changed');
  }
}
if (!changed) console.log('in step');
process.exit(check && changed ? 1 : 0);
