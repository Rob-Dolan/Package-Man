// Package sprites: a tumbling box for flight, a resting box, and a crushed
// box for broken fragile packages. Fragile packages are white with red tape.

import { pixmap, cached, blit, ellipse, rect, px, box, makeP, quad, seg } from '../pixel.js';

const PAL = {
  regular: { k: '#5a3a1e', b: '#dcab66', d: '#b8843f', t: '#f3e6bc', s: '#8f6230' },
  fragile: { k: '#7a2a22', b: '#f6f2e8', d: '#d3cdbf', t: '#e23b2e', s: '#b9b2a2' },
};

// Four frames of a box tumbling end over end.
const SPIN = [
  [
    '.........',
    '.kkkkkkk.',
    '.kbbtbbk.',
    '.kbbtbbk.',
    '.kbbtbbk.',
    '.kddtddk.',
    '.kddtddk.',
    '.kkkkkkk.',
    '.........',
  ],
  [
    '....k....',
    '...kbk...',
    '..kbbtk..',
    '.kbbtbbk.',
    'kbbtbbddk',
    '.kbtbddk.',
    '..ktddk..',
    '...kdk...',
    '....k....',
  ],
  [
    '.........',
    '.kkkkkkk.',
    '.kbbbbbk.',
    '.kbbbbbk.',
    '.ktttttk.',
    '.kdddddk.',
    '.kdddddk.',
    '.kkkkkkk.',
    '.........',
  ],
  [
    '....k....',
    '...kbk...',
    '..ktbbk..',
    '.kbbtbbk.',
    'kddbbtbbk',
    '.kddbtbk.',
    '..kddtk..',
    '...kdk...',
    '....k....',
  ],
];

const SHADOW = 'rgba(12,14,26,0.34)';

// Shadow on the ground; it shrinks as the package climbs.
export function drawPackageShadow(g, x, y, height) {
  const r = height > 26 ? 2 : height > 10 ? 3 : 4;
  ellipse(g, SHADOW, x, y, r, r > 2 ? 2 : 1);
}

// In flight. (x, y) is the centre of the package on screen.
export function drawPackageFlying(g, x, y, spin, fragile) {
  const kind = fragile ? 'fragile' : 'regular';
  const frame = ((Math.floor(spin) % 4) + 4) % 4;
  const sprite = cached(`pkg:${kind}:${frame}`, () => pixmap(SPIN[frame], PAL[kind]));
  blit(g, sprite, x - 4, y - 4);
}

// At rest. (x, y) is the ground point under the package's centre.
export function drawPackageResting(g, x, y, fragile) {
  const c = PAL[fragile ? 'fragile' : 'regular'];
  const P = makeP(x - 3, y + 2);
  quad(g, SHADOW, P(2, -2, 0), P(10, -2, 0), P(10, 6, 0), P(2, 6, 0));
  box(g, P, 0, 0, 0, 7, 8, 5, c.b, c.d, c.s);
  seg(g, c.t, P(3, 1, 5), P(3, 7, 5));
  rect(g, c.t, x, y - 3, 1, 5);
  if (fragile) { px(g, c.t, x + 2, y - 1); px(g, c.t, x - 2, y); }
}

// A fragile package after it breaks: a flattened box in a small puddle.
export function drawPackageBroken(g, x, y) {
  const c = PAL.fragile;
  ellipse(g, 'rgba(90,140,190,0.55)', x + 1, y, 7, 2);
  rect(g, c.d, x - 5, y - 2, 10, 3);
  rect(g, c.b, x - 4, y - 3, 6, 2);
  rect(g, c.t, x - 1, y - 3, 1, 4);
  rect(g, c.s, x + 2, y - 1, 3, 1);
  px(g, '#cdeaf8', x - 6, y);
  px(g, '#cdeaf8', x + 6, y - 2);
  px(g, '#cdeaf8', x + 3, y + 1);
  px(g, c.k, x - 5, y);
}
