// The six logo files, checked before anything uses them: they end up on a live site and inside pages.
// Plain files, only drawing elements, no script, link or style; nothing else may sit in logos/.
import fs from 'node:fs';
import path from 'node:path';

export const LOGO_FILES = ['logo', 'symbol', 'wordmark'].flatMap((k) => ['black', 'white'].map((c) => `gire-${k}-${c}.svg`));
const TAGS = new Set(['svg', 'title', 'g', 'path']), ATTRS = new Set(['xmlns', 'viewBox', 'width', 'height', 'd', 'fill', 'fill-rule', 'transform']);

export function checkedLogos(root) {
  const dir = path.join(root, 'logos');
  const extra = fs.readdirSync(dir).filter((f) => f !== '.DS_Store' && !LOGO_FILES.includes(f));
  if (extra.length) throw new Error('not one of the logo files: ' + extra.join(', '));
  for (const f of LOGO_FILES) {
    const at = path.join(dir, f), plain = fs.lstatSync(at).isFile(), s = plain ? fs.readFileSync(at, 'utf8') : '';
    const left = s.trim().replace(/<\/?([A-Za-z]+)((?:\s+[A-Za-z-]+="[^"<>&]*")*)\s*\/?>/g, (m, tag, attrs) => (TAGS.has(tag) && [...attrs.matchAll(/([A-Za-z-]+)="/g)].every((a) => ATTRS.has(a[1])) ? '' : '<' + m));
    if (!plain || !s.startsWith('<svg ') || /[<>&]/.test(left)) throw new Error('not a plain logo file: ' + f);
  }
  return LOGO_FILES;
}
