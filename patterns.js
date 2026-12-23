// Catàleg de patrons de la samarreta.
// Cada patró retorna primitives en coordenades 0–1 perquè es puguin pintar
// igual en 2D (SVG) i en 3D (canvas de la textura).
// Colors: 'e1' = Element 1, 'e2' = Element 2.

const R = (x, y, w, h, f) => ({ t: 'r', x, y, w, h, f });
const P = (pts, f) => ({ t: 'p', pts, f });
const L = (x1, y1, x2, y2, f, w) => ({ t: 'l', x1, y1, x2, y2, f, w });
const C = (x, y, r, f) => ({ t: 'c', x, y, r, f });
const LG = (x, y, w, h, from, to, stops) => ({ t: 'g', x, y, w, h, from, to, stops });
const RG = (x, y, w, h, radial, stops) => ({ t: 'g', x, y, w, h, radial, stops });
const GRP = (clip, items) => ({ t: 'grp', clip, items });

const vs = (count, width, f = 'e1') => Array.from({ length: count }, (_, i) => R((i + 0.5) / count - width / 2, 0, width, 1, f));
const hs = (count, height, f = 'e1') => Array.from({ length: count }, (_, i) => R(0, (i + 0.5) / count - height / 2, 1, height, f));

function diag(step, width, dir, f, start = -1.05, end = 2.05) {
  const out = [];
  for (let c = start; c <= end; c += step) {
    if (dir === 1) out.push(L(c, 1, c + 1, 0, f, width));
    else out.push(L(c, 0, c + 1, 1, f, width));
  }
  return out;
}

function checker(n, f = 'e1') {
  const out = [];
  const cell = 1 / n;
  for (let r = 0; r < n; r += 1) {
    for (let c = 0; c < n; c += 1) {
      if ((r + c) % 2 === 0) out.push(R(c * cell, r * cell, cell, cell, f));
    }
  }
  return out;
}

function waves(count, amp, seg = 16) {
  const out = [];
  for (let k = 0; k < count; k += 1) {
    const y0 = (k + 0.5) / count;
    for (let i = 0; i < seg; i += 1) {
      const x1 = i / seg;
      const x2 = (i + 1) / seg;
      const y1 = y0 + Math.sin((i / seg) * Math.PI * 4) * amp;
      const y2 = y0 + Math.sin(((i + 1) / seg) * Math.PI * 4) * amp;
      out.push(L(x1, y1, x2, y2, 'e1', 0.022));
    }
  }
  return out;
}

export const SHIRT_GROUPS = [
  ['tots', 'Tots'],
  ['fons', 'Fons'],
  ['franges', 'Franges'],
  ['ratlles', 'Ratlles'],
  ['bandes', 'Bandes i creus'],
  ['diagonals', 'Diagonals'],
  ['formes', 'Formes'],
  ['degradats', 'Degradats']
];

export const SHIRT_PATTERNS = [
  { id: 'llis', label: 'Llis', group: 'fons', items: () => [] },
  { id: 'centre', label: 'Franja central', group: 'franges', items: () => [R(0.415, 0, 0.03, 1, 'e2'), R(0.555, 0, 0.03, 1, 'e2'), R(0.435, 0, 0.13, 1, 'e1')] },
  { id: 'franges', label: 'Franges verticals', group: 'franges', items: () => vs(8, 1 / 16) },
  { id: 'ratlles', label: 'Ratlles horitzontals', group: 'ratlles', items: () => [R(0, 1 / 6 - 0.028, 1, 0.057, 'e1'), R(0, 3 / 6 - 0.028, 1, 0.057, 'e1'), R(0, 5 / 6 - 0.028, 1, 0.057, 'e1'), R(0, 0.12, 1, 0.057, 'e1'), R(0, 0.52, 1, 0.057, 'e1'), R(0, 0.72, 1, 0.057, 'e1')] },
  { id: 'banda', label: 'Banda diagonal', group: 'diagonals', items: () => [P([[0.15, 1], [0.625, 0], [0.8, 0], [0.325, 1]], 'e1'), L(0.15, 1, 0.625, 0, 'e2', 0.012), L(0.325, 1, 0.8, 0, 'e2', 0.012)] },
  { id: 'sash', label: 'Banda diagonal ampla', group: 'diagonals', items: () => [P([[0.83, 0], [0.92, 0], [0.17, 1], [0.08, 1]], 'e1'), L(0.83, 0, 0.17, 1, 'e2', 0.012), L(0.92, 0, 0.08, 1, 'e2', 0.012)] },
  { id: 'diagonal', label: 'Línies diagonals', group: 'diagonals', items: () => diag(1 / 8, 0.012, 1, 'e1') },
  { id: 'degradat', label: 'Degradat lateral', group: 'degradats', items: () => [LG(0, 0, 1, 1, [0, 0], [1, 0], [[0, 'e1', 0.95], [0.35, 'e1', 0], [0.65, 'e1', 0], [1, 'e1', 0.95]])] },
  { id: 'panells', label: 'Panells laterals', group: 'franges', items: () => [R(0.22, 0, 0.1, 1, 'e1'), R(0.68, 0, 0.1, 1, 'e1'), R(0.33, 0, 0.012, 1, 'e2'), R(0.68, 0, 0.012, 1, 'e2')] },
  { id: 'meitats', label: 'Meitats', group: 'fons', items: () => [R(0.5, 0, 0.5, 1, 'e1')] },
  { id: 'banda-diagonal', label: 'Diagonals al pit', group: 'diagonals', items: () => [GRP({ x: 0, y: 0.32, w: 1, h: 0.18 }, [R(0, 0.32, 1, 0.18, 'e2'), ...diag(1 / 15, 0.016, 1, 'e1', -0.3, 1.4)])] },
  { id: 'diagonal-baix', label: 'Diagonals a baix', group: 'diagonals', items: () => [GRP({ x: 0, y: 0.56, w: 1, h: 0.44 }, diag(1 / 6, 0.015, 1, 'e1'))] },
  { id: 'tall-diagonal', label: 'Tall diagonal', group: 'diagonals', items: () => [P([[0.62, 0], [0.92, 0], [0.92, 0.55], [0.38, 1], [0.28, 1]], 'e2')] },
  { id: 'degradat-central', label: 'Degradat central', group: 'degradats', items: () => [LG(0, 0, 1, 1, [0, 0], [1, 0], [[0, 'e2', 0], [0.5, 'e2', 0.95], [1, 'e2', 0]])] },
  { id: 'ratlles-primes', label: 'Ratlles primes', group: 'ratlles', items: () => [...Array.from({ length: 10 }, (_, i) => R((i + 0.5) / 10 - 0.02, 0, 0.04, 1, 'e2')), ...Array.from({ length: 28 }, (_, i) => R((i + 0.5) / 28 - 0.003, 0, 0.006, 1, 'e1'))] },
  { id: 'banda-pit', label: 'Bandes al pit', group: 'bandes', items: () => [R(0, 0.34, 1, 0.055, 'e2'), R(0, 0.445, 1, 0.055, 'e2'), R(0, 0.41, 1, 0.022, 'e1')] },

  { id: 'franges-amplies', label: 'Franges amples', group: 'franges', items: () => vs(4, 0.14) },
  { id: 'franges-centrades', label: 'Franges centrades', group: 'franges', items: () => [R(0.25, 0, 0.1, 1, 'e1'), R(0.45, 0, 0.1, 1, 'e1'), R(0.65, 0, 0.1, 1, 'e1')] },
  { id: 'franges-gruixudes', label: 'Franges gruixudes', group: 'franges', items: () => vs(3, 0.2) },
  { id: 'franges-dobles', label: 'Franges dobles', group: 'franges', items: () => [0, 1, 2, 3].flatMap((i) => { const c = (i + 0.5) / 4; return [R(c - 0.065, 0, 0.035, 1, 'e1'), R(c + 0.03, 0, 0.035, 1, 'e1')]; }) },
  { id: 'franges-fines', label: 'Franges fines', group: 'franges', items: () => vs(16, 0.018) },
  { id: 'franges-asimetriques', label: 'Franges asimètriques', group: 'franges', items: () => [R(0.08, 0, 0.07, 1, 'e1'), R(0.33, 0, 0.14, 1, 'e1'), R(0.68, 0, 0.045, 1, 'e1'), R(0.87, 0, 0.1, 1, 'e1')] },
  { id: 'franges-esquerra', label: 'Franges a l’esquerra', group: 'franges', items: () => [0.05, 0.15, 0.25, 0.35, 0.45].map((x) => R(x, 0, 0.05, 1, 'e1')) },
  { id: 'franges-dreta', label: 'Franges a la dreta', group: 'franges', items: () => [0.5, 0.6, 0.7, 0.8, 0.9].map((x) => R(x, 0, 0.05, 1, 'e1')) },
  { id: 'pin-stripes', label: 'Ratlles de sastre', group: 'franges', items: () => Array.from({ length: 16 }, (_, i) => R((i + 0.5) / 16 - 0.004, 0, 0.008, 1, 'e1')) },
  { id: 'costelles', label: 'Costelles', group: 'franges', items: () => [...vs(22, 0.035), ...Array.from({ length: 22 }, (_, i) => R((i + 1) / 22 - 0.003, 0, 0.006, 1, 'e2'))] },
  { id: 'ratlles-amplies', label: 'Ratlles amples', group: 'ratlles', items: () => hs(4, 0.14) },
  { id: 'ratlles-centrades', label: 'Ratlles centrades', group: 'ratlles', items: () => [R(0, 0.24, 1, 0.07, 'e1'), R(0, 0.465, 1, 0.07, 'e1'), R(0, 0.69, 1, 0.07, 'e1')] },
  { id: 'ratlles-baixes', label: 'Ratlles a baix', group: 'ratlles', items: () => [0.52, 0.63, 0.74, 0.85].map((y) => R(0, y, 1, 0.06, 'e1')) },
  { id: 'ratlles-pit', label: 'Ratlles al pit', group: 'ratlles', items: () => [R(0, 0.28, 1, 0.035, 'e2'), R(0, 0.355, 1, 0.06, 'e1'), R(0, 0.45, 1, 0.035, 'e2')] },
  { id: 'ratlles-esquena', label: 'Ratlles a l’esquena', group: 'ratlles', items: () => [R(0, 0.08, 1, 0.09, 'e1'), R(0, 0.22, 1, 0.04, 'e2'), R(0, 0.7, 1, 0.09, 'e1')] },
  { id: 'ratlles-gruixudes', label: 'Ratlles gruixudes', group: 'ratlles', items: () => hs(3, 0.18) },
  { id: 'ratlles-dobles', label: 'Ratlles dobles', group: 'ratlles', items: () => [0, 1, 2, 3].flatMap((i) => { const c = (i + 0.5) / 4; return [R(0, c - 0.045, 1, 0.025, 'e1'), R(0, c + 0.02, 1, 0.025, 'e1')]; }) },
  { id: 'ratlles-fines', label: 'Ratlles fines', group: 'ratlles', items: () => hs(16, 0.018) },
  { id: 'ratlles-asimetriques', label: 'Ratlles asimètriques', group: 'ratlles', items: () => [R(0, 0.12, 1, 0.06, 'e1'), R(0, 0.3, 1, 0.12, 'e1'), R(0, 0.6, 1, 0.035, 'e1'), R(0, 0.76, 1, 0.1, 'e1')] },
  { id: 'marineres', label: 'Marineres', group: 'ratlles', items: () => hs(9, 0.045) },
  { id: 'bandes-horitzontals', label: 'Bandes horitzontals', group: 'bandes', items: () => [R(0, 0.18, 1, 0.1, 'e1'), R(0, 0.48, 1, 0.08, 'e2'), R(0, 0.74, 1, 0.12, 'e1')] },
  { id: 'bandes-gruixudes', label: 'Bandes gruixudes', group: 'bandes', items: () => [R(0, 0.26, 1, 0.2, 'e1'), R(0, 0.56, 1, 0.12, 'e2')] },
  { id: 'bandes-centrades', label: 'Bandes centrades', group: 'bandes', items: () => [R(0, 0.38, 1, 0.07, 'e1'), R(0, 0.5, 1, 0.07, 'e1'), R(0, 0.62, 1, 0.07, 'e1')] },
  { id: 'banda-vertical', label: 'Banda vertical', group: 'bandes', items: () => [R(0.42, 0, 0.02, 1, 'e2'), R(0.56, 0, 0.02, 1, 'e2'), R(0.44, 0, 0.12, 1, 'e1')] },
  { id: 'banda-vertical-doble', label: 'Banda vertical doble', group: 'bandes', items: () => [R(0.28, 0, 0.08, 1, 'e1'), R(0.31, 0, 0.02, 1, 'e2'), R(0.64, 0, 0.08, 1, 'e1'), R(0.67, 0, 0.02, 1, 'e2')] },
  { id: 'banda-lateral', label: 'Banda lateral', group: 'bandes', items: () => [R(0, 0, 0.1, 1, 'e1'), R(0.1, 0, 0.02, 1, 'e2'), R(0.9, 0, 0.1, 1, 'e1'), R(0.88, 0, 0.02, 1, 'e2')] },
  { id: 'banda-vora', label: 'Banda a la vora', group: 'bandes', items: () => [R(0.02, 0, 0.05, 1, 'e1'), R(0.93, 0, 0.05, 1, 'e1')] },
  { id: 'banda-creuada', label: 'Bandes creuades', group: 'bandes', items: () => [R(0.42, 0, 0.16, 1, 'e1'), R(0, 0.4, 1, 0.14, 'e1'), R(0.42, 0, 0.02, 1, 'e2'), R(0.56, 0, 0.02, 1, 'e2'), R(0, 0.4, 1, 0.02, 'e2'), R(0, 0.52, 1, 0.02, 'e2')] },
  { id: 'creu', label: 'Creu', group: 'bandes', items: () => [R(0.42, 0, 0.16, 1, 'e1'), R(0, 0.34, 1, 0.16, 'e1'), R(0.42, 0, 0.022, 1, 'e2'), R(0.558, 0, 0.022, 1, 'e2'), R(0, 0.34, 1, 0.022, 'e2'), R(0, 0.478, 1, 0.022, 'e2')] },
  { id: 'creu-diagonal', label: 'Creu diagonal', group: 'bandes', items: () => [P([[0.42, 0], [0.58, 0], [1, 0.78], [1, 1], [0.86, 1]], 'e1'), P([[0.58, 0], [0.42, 0], [0, 0.78], [0, 1], [0.14, 1]], 'e1')] },
  { id: 'aspa', label: 'Aspa', group: 'bandes', items: () => [L(0.1, 0, 0.9, 1, 'e1', 0.035), L(0.9, 0, 0.1, 1, 'e1', 0.035), L(0.122, 0, 0.922, 1, 'e2', 0.008), L(0.878, 0, 0.078, 1, 'e2', 0.008)] },
  { id: 'diagonal-inversa', label: 'Diagonals inverses', group: 'diagonals', items: () => diag(1 / 8, 0.012, 2, 'e1') },
  { id: 'diagonal-doble', label: 'Diagonals dobles', group: 'diagonals', items: () => { const out = []; for (let c = -0.5; c <= 1.6; c += 0.25) { out.push(L(c, 1, c + 1, 0, 'e1', 0.045), L(c + 0.04, 1, c + 1.04, 0, 'e2', 0.01)); } return out; } },
  { id: 'diagonals-creuades', label: 'Diagonals creuades', group: 'diagonals', items: () => [...diag(0.125, 0.01, 1, 'e1'), ...diag(0.125, 0.01, 2, 'e2')] },
  { id: 'zig-zag', label: 'Zig-zag', group: 'formes', items: () => { const out = []; for (let r = 0; r < 5; r += 1) { const y0 = r * 0.2 + 0.07; const pts = [[0, y0], [0.25, y0 + 0.06], [0.5, y0], [0.75, y0 + 0.06], [1, y0]]; for (let i = 0; i < pts.length - 1; i += 1) out.push(L(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 'e1', 0.028)); } return out; } },
  { id: 'chevrons', label: 'Chevrons', group: 'formes', items: () => { const out = []; for (let r = 0; r < 5; r += 1) { const y = r * 0.2 + 0.08; out.push(L(0.5, y + 0.1, 0.08, y, 'e1', 0.04), L(0.5, y + 0.1, 0.92, y, 'e1', 0.04)); } return out; } },
  { id: 'ones', label: 'Ones', group: 'formes', items: () => waves(5, 0.035) },
  { id: 'escacs', label: 'Escacs', group: 'formes', items: () => checker(6) },
  { id: 'escacs-grans', label: 'Escacs grans', group: 'formes', items: () => checker(4) },
  { id: 'quadricula', label: 'Quadrícula', group: 'formes', items: () => { const out = []; for (let i = 1; i < 6; i += 1) { out.push(L(i / 6, 0, i / 6, 1, 'e1', 0.012), L(0, i / 6, 1, i / 6, 'e1', 0.012)); } return out; } },
  { id: 'quadricula-fina', label: 'Quadrícula fina', group: 'formes', items: () => { const out = []; for (let i = 1; i < 12; i += 1) { out.push(L(i / 12, 0, i / 12, 1, 'e2', 0.006), L(0, i / 12, 1, i / 12, 'e2', 0.006)); } for (let i = 1; i < 4; i += 1) { out.push(L(i / 4, 0, i / 4, 1, 'e1', 0.014), L(0, i / 4, 1, i / 4, 'e1', 0.014)); } return out; } },
  { id: 'rombes', label: 'Rombes', group: 'formes', items: () => [...diag(0.2, 0.015, 1, 'e1'), ...diag(0.2, 0.015, 2, 'e1')] },
  { id: 'rombes-grans', label: 'Rombes grans', group: 'formes', items: () => [...diag(0.32, 0.04, 1, 'e1'), ...diag(0.32, 0.04, 2, 'e1'), ...diag(0.32, 0.008, 1, 'e2', 0.04, 2.1), ...diag(0.32, 0.008, 2, 'e2', 0.04, 2.1)] },
  { id: 'triangles', label: 'Triangles', group: 'formes', items: () => { const out = []; for (let r = 0; r < 6; r += 1) { for (let c = 0; c < 6; c += 1) { if ((r + c) % 2 === 0) out.push(P([[c / 6, (r + 1) / 6], [(c + 1) / 6, (r + 1) / 6], [(c + 0.5) / 6, r / 6]], 'e1')); } } return out; } },
  { id: 'triangles-invertits', label: 'Triangles invertits', group: 'formes', items: () => { const out = []; for (let r = 0; r < 6; r += 1) { for (let c = 0; c < 6; c += 1) { if ((r + c) % 2 === 0) out.push(P([[c / 6, r / 6], [(c + 1) / 6, r / 6], [(c + 0.5) / 6, (r + 1) / 6]], r % 2 ? 'e2' : 'e1')); } } return out; } },
  { id: 'puntets', label: 'Puntets', group: 'formes', items: () => { const out = []; for (let r = 0; r < 10; r += 1) { for (let c = 0; c < 10; c += 1) out.push(C((c + 0.5) / 10, (r + 0.5) / 10, 0.012, 'e1')); } return out; } },
  { id: 'punts-grans', label: 'Punts grans', group: 'formes', items: () => { const out = []; for (let r = 0; r < 4; r += 1) { for (let c = 0; c < 4; c += 1) out.push(C((c + 0.5) / 4, (r + 0.5) / 4, 0.05, 'e1')); } return out; } },
  { id: 'punts-diagonals', label: 'Punts diagonals', group: 'formes', items: () => { const out = []; for (let r = 0; r < 9; r += 1) { for (let c = 0; c < 6; c += 1) out.push(C((c + 0.5 + (r % 2 ? 0.4 : 0)) / 6, (r + 0.5) / 9, 0.026, 'e1')); } return out; } },
  { id: 'quadrants', label: 'Quadrants', group: 'fons', items: () => [R(0, 0, 0.5, 0.5, 'e1'), R(0.5, 0.5, 0.5, 0.5, 'e1'), R(0.5, 0, 0.5, 0.5, 'e2'), R(0, 0.5, 0.5, 0.5, 'e2')] },
  { id: 'tercos-vertical', label: 'Terços verticals', group: 'fons', items: () => [R(0, 0, 1 / 3, 1, 'e1'), R(2 / 3, 0, 1 / 3, 1, 'e2')] },
  { id: 'tercos-horitzontal', label: 'Terços horitzontals', group: 'fons', items: () => [R(0, 0, 1, 1 / 3, 'e1'), R(0, 2 / 3, 1, 1 / 3, 'e2')] },
  { id: 'mitja-esquerra', label: 'Mitja esquerra', group: 'fons', items: () => [R(0, 0, 0.5, 1, 'e1')] },
  { id: 'mitja-dreta', label: 'Mitja dreta', group: 'fons', items: () => [R(0.5, 0, 0.5, 1, 'e1')] },
  { id: 'mitja-superior', label: 'Mitja superior', group: 'fons', items: () => [R(0, 0, 1, 0.5, 'e1')] },
  { id: 'mitja-inferior', label: 'Mitja inferior', group: 'fons', items: () => [R(0, 0.5, 1, 0.5, 'e1')] },
  { id: 'pit', label: 'Pit llis', group: 'fons', items: () => [R(0, 0, 1, 0.38, 'e1')] },
  { id: 'espatlla', label: 'Espatlla de color', group: 'fons', items: () => [R(0, 0, 1, 0.22, 'e1'), R(0, 0.24, 1, 0.025, 'e2')] },
  { id: 'espatlla-diagonal', label: 'Espatlla diagonal', group: 'fons', items: () => [P([[0, 0], [1, 0], [1, 0.3], [0, 0.12]], 'e1')] },
  { id: 'degradat-vertical', label: 'Degradat vertical', group: 'degradats', items: () => [LG(0, 0, 1, 1, [0, 0], [0, 1], [[0, 'e1', 0], [1, 'e1', 0.95]])] },
  { id: 'degradat-inferior', label: 'Degradat inferior', group: 'degradats', items: () => [LG(0, 0, 1, 1, [0, 0], [0, 1], [[0, 'e1', 0], [0.55, 'e1', 0], [1, 'e1', 0.95]])] },
  { id: 'degradat-diagonal', label: 'Degradat diagonal', group: 'degradats', items: () => [LG(0, 0, 1, 1, [0, 1], [1, 0], [[0, 'e1', 0.95], [0.6, 'e1', 0.25], [1, 'e1', 0]])] },
  { id: 'aureola', label: 'Aureola central', group: 'degradats', items: () => [RG(0, 0, 1, 1, { cx: 0.5, cy: 0.45, r: 0.45 }, [[0, 'e2', 0.95], [0.55, 'e2', 0.5], [1, 'e2', 0]])] },
  { id: 'franges-cinc', label: 'Cinc franges', group: 'franges', items: () => vs(5, 0.09) },
  { id: 'blocs-dreta', label: 'Blocs a la dreta', group: 'fons', items: () => [R(0.58, 0.04, 0.42, 0.3, 'e1'), R(0.58, 0.72, 0.42, 0.28, 'e2')] },
  { id: 'chevron', label: 'Chevron', group: 'formes', items: () => [L(0.5, 0.46, 0.12, 0.26, 'e1', 0.06), L(0.5, 0.46, 0.88, 0.26, 'e1', 0.06), L(0.5, 0.37, 0.14, 0.19, 'e2', 0.022), L(0.5, 0.37, 0.86, 0.19, 'e2', 0.022)] },
  { id: 'banda-espatlla', label: 'Banda a l’espatlla', group: 'diagonals', items: () => [P([[0.48, 0.08], [0.72, 0.08], [1, 0.42], [1, 0.56], [0.86, 0.56]], 'e1'), L(0.48, 0.08, 0.86, 0.56, 'e2', 0.016), L(0.72, 0.08, 1, 0.44, 'e2', 0.016)] },
  { id: 'banda-espatlla-esq', label: 'Banda a l’espatlla esquerra', group: 'diagonals', items: () => [P([[0.52, 0.08], [0.28, 0.08], [0, 0.42], [0, 0.56], [0.14, 0.56]], 'e1'), L(0.52, 0.08, 0.14, 0.56, 'e2', 0.016), L(0.28, 0.08, 0, 0.44, 'e2', 0.016)] },
  { id: 'banda-inversa', label: 'Banda diagonal invertida', group: 'diagonals', items: () => [P([[0.08, 0], [0.17, 0], [0.92, 1], [0.83, 1]], 'e1'), L(0.08, 0, 0.83, 1, 'e2', 0.012), L(0.17, 0, 0.92, 1, 'e2', 0.012)] },
  { id: 'esquerra-diagonal', label: 'Esquerra diagonal', group: 'diagonals', items: () => [P([[0, 0], [0.42, 0], [0.14, 0.5], [0, 0.5]], 'e1'), P([[0.03, 0.54], [0.17, 0.54], [0.58, 0], [0.72, 0]], 'e2')] },
  { id: 'esquitxos', label: 'Esquitxos', group: 'formes', items: () => [P([[0.08, 0.36], [0.3, 0.16], [0.44, 0.18], [0.3, 0.32], [0.2, 0.44]], 'e1'), P([[0.34, 0.22], [0.64, 0.1], [0.86, 0.24], [0.7, 0.36], [0.48, 0.34]], 'e1'), P([[0.5, 0.46], [0.84, 0.4], [0.8, 0.62], [0.58, 0.6]], 'e1'), C(0.3, 0.56, 0.07, 'e1'), C(0.62, 0.72, 0.05, 'e1'), C(0.74, 0.9, 0.11, 'e1'), C(0.5, 0.96, 0.06, 'e1')] },
  { id: 'ratlles-baix-verticals', label: 'Traços verticals a baix', group: 'franges', items: () => [R(0.22, 0.56, 0.05, 0.44, 'e1'), R(0.42, 0.5, 0.05, 0.5, 'e1'), R(0.62, 0.56, 0.05, 0.44, 'e1'), R(0.8, 0.62, 0.045, 0.38, 'e1')] },
  { id: 'diagonal-gruixada', label: 'Diagonals gruixudes', group: 'diagonals', items: () => diag(1 / 5, 0.06, 2, 'e1') },
  { id: 'centre-trams', label: 'Centre per trams', group: 'franges', items: () => [R(0.42, 0.16, 0.16, 0.3, 'e1'), R(0.42, 0.48, 0.16, 0.52, 'e2')] },
  { id: 'piping-espatlla', label: 'Vores a l’espatlla', group: 'bandes', items: () => [L(0.42, 0, 0.22, 0.46, 'e1', 0.035), L(0.44, 0.02, 0.25, 0.48, 'e1', 0.012), L(0.58, 0, 0.78, 0.46, 'e1', 0.035), L(0.56, 0.02, 0.75, 0.48, 'e1', 0.012)] },
  { id: 'yoke-banda', label: 'Espatlla amb banda', group: 'bandes', items: () => [R(0, 0, 1, 0.2, 'e1'), R(0, 0.2, 1, 0.12, 'e2')] },
  { id: 'yoke-blanc', label: 'Espatlla ampla', group: 'bandes', items: () => [R(0, 0, 1, 0.26, 'e1'), R(0, 0.26, 1, 0.22, 'e2')] },
  { id: 'yoke-chevron', label: 'Espatlla en V', group: 'bandes', items: () => [P([[0, 0], [1, 0], [1, 0.14], [0.5, 0.36], [0, 0.14]], 'e1'), L(0, 0.19, 0.5, 0.41, 'e2', 0.03), L(1, 0.19, 0.5, 0.41, 'e2', 0.03)] }
];

export const GRADIENT_PATTERN_IDS = SHIRT_PATTERNS.filter((p) => p.group === 'degradats').map((p) => p.id);

const cache = new Map();

export function patternItems(id) {
  if (cache.has(id)) return cache.get(id);
  const def = SHIRT_PATTERNS.find((p) => p.id === id);
  const items = def ? def.items() : [];
  cache.set(id, items);
  return items;
}

function svgColor(token, e1, e2) {
  return token === 'e1' ? e1 : token === 'e2' ? e2 : token;
}

function svgEmit(items, e1, e2, w, h, prefix, state) {
  let body = '';
  for (const it of items) {
    if (it.t === 'r') {
      body += `<rect x="${(it.x * w).toFixed(2)}" y="${(it.y * h).toFixed(2)}" width="${(it.w * w).toFixed(2)}" height="${(it.h * h).toFixed(2)}" fill="${svgColor(it.f, e1, e2)}"/>`;
    } else if (it.t === 'p') {
      const pts = it.pts.map(([x, y]) => `${(x * w).toFixed(2)},${(y * h).toFixed(2)}`).join(' ');
      body += `<polygon points="${pts}" fill="${svgColor(it.f, e1, e2)}"/>`;
    } else if (it.t === 'l') {
      body += `<line x1="${(it.x1 * w).toFixed(2)}" y1="${(it.y1 * h).toFixed(2)}" x2="${(it.x2 * w).toFixed(2)}" y2="${(it.y2 * h).toFixed(2)}" stroke="${svgColor(it.f, e1, e2)}" stroke-width="${(it.w * w).toFixed(2)}"/>`;
    } else if (it.t === 'c') {
      body += `<circle cx="${(it.x * w).toFixed(2)}" cy="${(it.y * h).toFixed(2)}" r="${(it.r * w).toFixed(2)}" fill="${svgColor(it.f, e1, e2)}"/>`;
    } else if (it.t === 'g') {
      const id = `${prefix}P${state.n}`;
      state.n += 1;
      const stops = it.stops.map(([o, f, a]) => `<stop offset="${o}" stop-color="${svgColor(f, e1, e2)}" stop-opacity="${a}"/>`).join('');
      if (it.radial) {
        const r = it.radial.r * Math.max(w, h);
        state.defs += `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${(it.radial.cx * w).toFixed(2)}" cy="${(it.radial.cy * h).toFixed(2)}" r="${r.toFixed(2)}">${stops}</radialGradient>`;
      } else {
        state.defs += `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${(it.from[0] * w).toFixed(2)}" y1="${(it.from[1] * h).toFixed(2)}" x2="${(it.to[0] * w).toFixed(2)}" y2="${(it.to[1] * h).toFixed(2)}">${stops}</linearGradient>`;
      }
      body += `<rect x="${(it.x * w).toFixed(2)}" y="${(it.y * h).toFixed(2)}" width="${(it.w * w).toFixed(2)}" height="${(it.h * h).toFixed(2)}" fill="url(#${id})"/>`;
    } else if (it.t === 'grp') {
      const id = `${prefix}C${state.n}`;
      state.n += 1;
      state.defs += `<clipPath id="${id}"><rect x="${(it.clip.x * w).toFixed(2)}" y="${(it.clip.y * h).toFixed(2)}" width="${(it.clip.w * w).toFixed(2)}" height="${(it.clip.h * h).toFixed(2)}"/></clipPath>`;
      body += `<g clip-path="url(#${id})">${svgEmit(it.items, e1, e2, w, h, prefix, state)}</g>`;
    }
  }
  return body;
}

// Retorna les definicions i el cos SVG del patró dins d'un espai de w × h.
export function svgPattern(id, e1, e2, w, h, prefix) {
  const state = { n: 0, defs: '' };
  const body = svgEmit(patternItems(id), e1, e2, w, h, prefix, state);
  return { defs: state.defs, body };
}

function canvasColor(token, e1, e2) {
  return token === 'e1' ? e1 : token === 'e2' ? e2 : token;
}

function canvasEmit(ctx, items, e1, e2, w, h) {
  for (const it of items) {
    if (it.t === 'r') {
      ctx.fillStyle = canvasColor(it.f, e1, e2);
      ctx.fillRect(it.x * w, it.y * h, it.w * w, it.h * h);
    } else if (it.t === 'p') {
      ctx.fillStyle = canvasColor(it.f, e1, e2);
      ctx.beginPath();
      it.pts.forEach(([x, y], i) => {
        if (i === 0) ctx.moveTo(x * w, y * h);
        else ctx.lineTo(x * w, y * h);
      });
      ctx.closePath();
      ctx.fill();
    } else if (it.t === 'l') {
      ctx.strokeStyle = canvasColor(it.f, e1, e2);
      ctx.lineWidth = it.w * w;
      ctx.beginPath();
      ctx.moveTo(it.x1 * w, it.y1 * h);
      ctx.lineTo(it.x2 * w, it.y2 * h);
      ctx.stroke();
    } else if (it.t === 'c') {
      ctx.fillStyle = canvasColor(it.f, e1, e2);
      ctx.beginPath();
      ctx.arc(it.x * w, it.y * h, it.r * w, 0, Math.PI * 2);
      ctx.fill();
    } else if (it.t === 'g') {
      let grad;
      if (it.radial) {
        grad = ctx.createRadialGradient(it.radial.cx * w, it.radial.cy * h, 0, it.radial.cx * w, it.radial.cy * h, it.radial.r * Math.max(w, h));
      } else {
        grad = ctx.createLinearGradient(it.from[0] * w, it.from[1] * h, it.to[0] * w, it.to[1] * h);
      }
      it.stops.forEach(([o, f, a]) => {
        const color = canvasColor(f, e1, e2);
        const rgb = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(color || '');
        grad.addColorStop(o, rgb ? `rgba(${parseInt(rgb[1], 16)}, ${parseInt(rgb[2], 16)}, ${parseInt(rgb[3], 16)}, ${a})` : color);
      });
      ctx.fillStyle = grad;
      ctx.fillRect(it.x * w, it.y * h, it.w * w, it.h * h);
    } else if (it.t === 'grp') {
      ctx.save();
      ctx.beginPath();
      ctx.rect(it.clip.x * w, it.clip.y * h, it.clip.w * w, it.clip.h * h);
      ctx.clip();
      canvasEmit(ctx, it.items, e1, e2, w, h);
      ctx.restore();
    }
  }
}

// Pinta el patró en un canvas (textura 3D) dins d'un rectangle de w × h.
export function paintShirtPattern(ctx, id, e1, e2, w, h) {
  canvasEmit(ctx, patternItems(id), e1, e2, w, h);
}
