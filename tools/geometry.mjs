// Geometry for the kit: icon outlines, the citrus slice and the logo paths.
// Every drawing is written with M, L, C, Q and Z only, the path data the kit format accepts.
import fs from 'node:fs';

const K = 0.5523;
const f = (n) => (Math.round(n * 100) / 100).toString();
const pt = (p) => f(p[0]) + ' ' + f(p[1]);
const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
const mul = (a, s) => [a[0] * s, a[1] * s];
const len = (a) => Math.hypot(a[0], a[1]);
const unit = (a) => mul(a, 1 / (len(a) || 1));
const perp = (a) => [-a[1], a[0]];

// a quarter (or less) of a circle as one cubic, from c + r*u to c + r*v (v perpendicular to u)
function quarter(c, r, u, v) {
  const a = add(c, mul(u, r)), b = add(c, mul(v, r));
  return 'C' + pt(add(a, mul(v, r * K))) + ' ' + pt(add(b, mul(u, r * K))) + ' ' + pt(b);
}

export function circle(cx, cy, r) {
  const c = [cx, cy], U = [[1, 0], [0, 1], [-1, 0], [0, -1]];
  let d = 'M' + pt(add(c, mul(U[0], r)));
  for (let i = 0; i < 4; i++) d += quarter(c, r, U[i], U[(i + 1) % 4]);
  return d + 'Z';
}

export function roundRect(x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  return 'M' + pt([x + r, y]) + 'L' + pt([x + w - r, y]) + quarter([x + w - r, y + r], r, [0, -1], [1, 0]) +
    'L' + pt([x + w, y + h - r]) + quarter([x + w - r, y + h - r], r, [1, 0], [0, 1]) +
    'L' + pt([x + r, y + h]) + quarter([x + r, y + h - r], r, [0, 1], [-1, 0]) +
    'L' + pt([x, y + r]) + quarter([x + r, y + r], r, [-1, 0], [0, -1]) + 'Z';
}

// An open polyline drawn with a stroke of width w: mitred joins, round caps, as one filled outline
function strokeOpen(P, w) {
  const h = w / 2, n = P.length, L = [], R = [];
  for (let i = 0; i < n; i++) {
    const t0 = i > 0 ? unit(sub(P[i], P[i - 1])) : null, t1 = i < n - 1 ? unit(sub(P[i + 1], P[i])) : null;
    let m;
    if (!t0) m = mul(perp(t1), h);
    else if (!t1) m = mul(perp(t0), h);
    else {
      const n0 = perp(t0), n1 = perp(t1), s = unit(add(n0, n1));
      const cos = s[0] * n0[0] + s[1] * n0[1];
      m = mul(s, h / Math.max(cos, 0.3));
    }
    L.push(add(P[i], m)); R.push(sub(P[i], m));
  }
  const tEnd = unit(sub(P[n - 1], P[n - 2])), tStart = unit(sub(P[1], P[0]));
  let d = 'M' + pt(L[0]);
  for (let i = 1; i < n; i++) d += 'L' + pt(L[i]);
  const nE = perp(tEnd);
  d += quarter(P[n - 1], h, nE, tEnd) + quarter(P[n - 1], h, tEnd, mul(nE, -1));
  for (let i = n - 2; i >= 0; i--) d += 'L' + pt(R[i]);
  const nS = perp(tStart), back = mul(tStart, -1);
  d += quarter(P[0], h, mul(nS, -1), back) + quarter(P[0], h, back, nS);
  return d + 'Z';
}

const arcPts = (c, r, a0, a1, step = 10) => {
  const out = [], k = Math.max(2, Math.ceil(Math.abs(a1 - a0) / step));
  for (let i = 0; i <= k; i++) { const a = (a0 + (a1 - a0) * i / k) * Math.PI / 180; out.push([c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)]); }
  return out;
};
function arrowHead(end, dir, size) {
  const a = Math.atan2(dir[1], dir[0]), s = 0.65;
  return [[end[0] - size * Math.cos(a - s), end[1] - size * Math.sin(a - s)], end, [end[0] - size * Math.cos(a + s), end[1] - size * Math.sin(a + s)]];
}
const sync = () => {
  const c = [12, 12], A = arcPts(c, 7.5, 200, 330), B = arcPts(c, 7.5, 20, 150);
  const tA = unit(sub(A[A.length - 1], A[A.length - 2])), tB = unit(sub(B[B.length - 1], B[B.length - 2]));
  return [A, arrowHead(A[A.length - 1], tA, 4.2), B, arrowHead(B[B.length - 1], tB, 4.2)];
};

// The icon set: one 24 px grid, one 2 px stroke, mitred joins and round ends
export const ICONS = {
  'arrow-right': { use: 'Button with icon, Text link', lines: [[[4, 12], [19.5, 12]], [[13, 5.5], [19.5, 12], [13, 18.5]]] },
  download: { use: 'Button with icon (Download free)', lines: [[[12, 3.5], [12, 15.5]], [[6.5, 10], [12, 15.5], [17.5, 10]], [[4.5, 20.5], [19.5, 20.5]]] },
  check: { use: 'Checkbox, Price card list, Table row', lines: [[[4.5, 12.5], [9.5, 17.5], [19.5, 6.5]]] },
  'chevron-down': { use: 'Select', lines: [[[6.5, 9.5], [12, 15], [17.5, 9.5]]] },
  close: { use: 'Toast, Banner', lines: [[[6.5, 6.5], [17.5, 17.5]], [[17.5, 6.5], [6.5, 17.5]]] },
  sync: { use: 'Kit row, Toast', lines: sync() },
  copy: { use: 'Code block', lines: [[[9, 9], [20, 9], [20, 20], [9, 20], [9, 9]], [[15, 9], [15, 4], [4, 4], [4, 15], [9, 15]]] },
};
export const ICON_STROKE = 2;

// the icon as a filled outline at size s (the kit's drawing)
export function iconDraw(name, s) {
  const k = s / 24;
  return ICONS[name].lines.map((l) => strokeOpen(l.map((p) => mul(p, k)), ICON_STROKE * k)).join('');
}
// the icon as a stroked SVG file (icons/)
export function iconSvg(name) {
  const d = ICONS[name].lines.map((l) => 'M' + l.map(pt).join('L')).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#14110d" stroke-width="${ICON_STROKE}" stroke-linecap="round" stroke-linejoin="miter"><title>${name}</title><path d="${d}"/></svg>\n`;
}

// ---- the citrus slice: the film's geometry (nine pulp segments, pith, five seeds) with a rind ring added for paper grounds
// Convex polygon grown by d with round corners (the film strokes each segment with a round join)
function grow(poly, d) {
  const out = [], n = poly.length;
  for (let i = 0; i < n; i++) {
    const p0 = poly[(i - 1 + n) % n], p = poly[i], p1 = poly[(i + 1) % n];
    const n0 = unit(perp(sub(p, p0))), n1 = unit(perp(sub(p1, p)));
    let a0 = Math.atan2(n0[1], n0[0]), a1 = Math.atan2(n1[1], n1[0]);
    while (a1 < a0) a1 += Math.PI * 2;
    if (a1 - a0 > Math.PI) a1 -= Math.PI * 2;
    const k = Math.max(1, Math.ceil(Math.abs(a1 - a0) / 0.35));
    for (let j = 0; j <= k; j++) { const a = a0 + (a1 - a0) * j / k; out.push([p[0] + d * Math.cos(a), p[1] + d * Math.sin(a)]); }
  }
  return out;
}
const polyD = (P) => 'M' + P.map(pt).join('L') + 'Z';
const rot = (p, a) => [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a)];

// the pieces of a slice of radius r centred in a box of 2r, by role: rind, pith, pulp, seeds
export function slicePieces(r, opts = {}) {
  // the film's slice: a pith disc, nine pulp segments, five seeds; the rind is the lime field it sits on
  const c = [r, r], rind = !!opts.rind, pr = rind ? r * 0.94 : r;
  const pulp = [];
  for (let i = 0; i < 9; i++) {
    const a = i * 40 * Math.PI / 180, poly = [];
    // the film's segment: apex at .14r, arc at .8r over ±.25 rad; reversed so the polygon turns clockwise in y-down space
    poly.push([0.14 * pr, 0]);
    for (let j = 0; j <= 8; j++) { const t = -0.25 + 0.5 * j / 8; poly.push([0.8 * pr * Math.cos(t), 0.8 * pr * Math.sin(t)]); }
    const g = grow(opts.flip ? poly : poly.reverse(), 0.035 * pr).map((p) => add(rot(p, a), c));
    pulp.push(polyD(g));
  }
  const seeds = [];
  for (let i = 0; i < 9; i += 2) {
    const a = i * 40 * Math.PI / 180, T = (x, y) => pt(add(rot([x + 0.42 * pr, y], a), c));
    seeds.push(`M${T(-0.1 * pr, 0)}Q${T(0.03 * pr, -0.085 * pr)} ${T(0.09 * pr, 0)}Q${T(0.03 * pr, 0.085 * pr)} ${T(-0.1 * pr, 0)}Z`);
  }
  const out = [];
  if (rind) out.push({ role: 'rind', d: circle(r, r, r) });
  out.push({ role: 'pith', d: circle(r, r, pr) });
  out.push({ role: 'pulp', d: pulp.join('') });
  out.push({ role: 'seeds', d: seeds.join('') });
  return out;
}

// ---- logos: the SVG files' own paths, scaled into a box of height h
export function logoPaths(file, h) {
  const svg = fs.readFileSync(file, 'utf8');
  const vb = svg.match(/viewBox="([^"]+)"/)[1].split(/\s+/).map(Number);
  const s = h / vb[3], w = vb[2] * s;
  const paths = [...svg.matchAll(/<path([^>]*)\sd="([^"]+)"/g)].map((m) => ({ e: /evenodd/.test(m[1]) ? 1 : 0, d: m[2] }));
  const tx = (d) => {
    const tok = d.match(/[A-Za-z]|-?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?/g);
    let out = '', i = 0, cmd = '', even = true;
    while (i < tok.length) {
      if (/[A-Za-z]/.test(tok[i])) { cmd = tok[i++]; if (!/^[MLCQZ]$/.test(cmd)) throw new Error('logo path command ' + cmd); out += cmd; even = true; continue; }
      const v = parseFloat(tok[i++]);
      out += (even ? f((v - vb[0]) * s) : f((v - vb[1]) * s)) + (even ? ' ' : ' ');
      even = !even;
    }
    return out.replace(/ ([A-Z])/g, '$1').trim();
  };
  return { w: Math.round(w * 100) / 100, h, p: paths.map((p) => (p.e ? { d: tx(p.d), e: 1 } : { d: tx(p.d) })) };
}
