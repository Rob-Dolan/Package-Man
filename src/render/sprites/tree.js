// Trees and bushes. Each kind has its own draw function; getTree returns a
// cached canvas plus the anchor point that sits on the ground.

import { disc, ellipse, rect, poly, px, line, shade, makeCanvas, cached } from '../pixel.js';
import { rng } from '../../util.js';
import { drawHayBale, drawCow } from './farm.js';
import { drawLeafPile, drawPumpkin, drawTombstone, drawScarecrow, drawCauldron, drawSpider, drawInflatableGhost } from './halloween.js';

const GREENS = [
  { dark: '#2f6b34', mid: '#3f8a3c', light: '#58a848', hi: '#8ccc64' },
  { dark: '#2a6440', mid: '#38824c', light: '#4fa25c', hi: '#80c87c' },
  { dark: '#3d6e2c', mid: '#55902f', light: '#74ae3c', hi: '#a8d25c' },
  { dark: '#35703a', mid: '#4a9440', light: '#66b24c', hi: '#9cd66a' },
];
// Autumn colours, for the same tree in Haunted Hollow.
const AUTUMN = [
  { dark: '#8a3a1e', mid: '#b8562a', light: '#e08434', hi: '#f6b24a' },
  { dark: '#7a4a1e', mid: '#a8782a', light: '#d8a83a', hi: '#f2d05a' },
  { dark: '#6a2a22', mid: '#9a3a26', light: '#c8562e', hi: '#e8843e' },
  { dark: '#8a4a22', mid: '#c0702c', light: '#e89a3a', hi: '#f8c860' },
];
const SHADOW = 'rgba(14,22,34,0.3)';

export function drawOak(g, x, y, variant, pal = GREENS[variant % 4]) {
  const r = 12 + (variant & 1) * 2;
  const rand = rng(77 + variant * 13);
  ellipse(g, SHADOW, x + 7, y, r, 5);
  rect(g, '#5a3d28', x - 2, y - 12, 5, 12);
  rect(g, '#7a563a', x - 2, y - 12, 2, 12);
  rect(g, '#46301f', x + 2, y - 12, 1, 12);
  const cy = y - 9 - r;
  const deep = shade(pal.dark, 0.78);
  for (let k = 0; k < 9; k++) {
    const a = (k / 9) * Math.PI * 2 + variant;
    disc(g, k > 1 && k < 6 ? deep : pal.dark, x + Math.cos(a) * r * 0.78, cy + Math.sin(a) * r * 0.72, Math.round(r * 0.42));
  }
  disc(g, pal.dark, x, cy, r - 2);
  disc(g, pal.mid, x - 2, cy - 2, r - 4);
  for (let k = 0; k < 5; k++) {
    const a = Math.PI * (0.85 + k * 0.24);
    disc(g, pal.mid, x - 2 + Math.cos(a) * (r - 4), cy - 2 + Math.sin(a) * (r - 5), 3);
  }
  disc(g, pal.light, x - 4, cy - 5, r - 8);
  disc(g, pal.light, x + 2, cy - 8, 3);
  disc(g, pal.light, x - 9, cy - 1, 2);
  disc(g, pal.hi, x - 6, cy - 7, 2);
  for (let i = 0; i < 30; i++) {
    const a = rand() * 6.283, d = rand() * (r - 1);
    const sx = Math.cos(a) * d, sy = Math.sin(a) * d * 0.9;
    px(g, sx + sy < -3 ? pal.hi : sx + sy > 4 ? deep : pal.dark, x + sx, cy + sy);
  }
}

export function drawPine(g, x, y, variant) {
  const tiers = 3 + (variant & 1);
  const dark = '#1f5a3c', mid = '#2c7448', light = '#4a9a5e';
  ellipse(g, SHADOW, x + 6, y, 9, 4);
  rect(g, '#5a3d28', x - 1, y - 6, 3, 6);
  rect(g, '#7a563a', x - 1, y - 6, 1, 6);
  let w = 11 + (variant >> 1), yb = y - 4;
  for (let i = 0; i < tiers; i++) {
    const top = yb - 14;
    poly(g, dark, [x - w, yb, x + w + 1, yb, x + 0.5, top]);
    poly(g, mid, [x - w, yb, x + 1, yb, x + 0.5, top]);
    line(g, light, x - w + 3, yb - 2, x - 1, top + 4);
    line(g, light, x - w + 6, yb - 2, x, top + 6);
    for (let k = -w + 1; k <= w; k += 3) px(g, k < 0 ? mid : dark, x + k, yb);
    w -= 2;
    yb -= 8;
  }
  px(g, light, x, yb - 6 + 8);
}

export function drawBirch(g, x, y, variant) {
  const pal = { dark: '#5f8f2e', mid: '#7fae3a', light: '#a2c94e', hi: '#cde47c' };
  ellipse(g, SHADOW, x + 5, y, 8, 3);
  rect(g, '#e8e4d8', x - 1, y - 17, 3, 17);
  rect(g, '#bcb7a9', x + 1, y - 17, 1, 17);
  for (const dy of [4, 9, 13]) px(g, '#4a4640', x - 1 + (dy & 1), y - dy);
  const cy = y - 22 - (variant & 1);
  disc(g, pal.dark, x + 1, cy, 8);
  disc(g, pal.dark, x - 5, cy + 3, 5);
  disc(g, pal.dark, x + 6, cy + 3, 5);
  disc(g, pal.mid, x - 1, cy - 1, 6);
  disc(g, pal.mid, x - 5, cy + 2, 3);
  disc(g, pal.light, x - 2, cy - 3, 4);
  disc(g, pal.hi, x - 3, cy - 5, 1);
  const rand = rng(31 + variant);
  for (let i = 0; i < 12; i++) px(g, i & 1 ? pal.hi : pal.dark, x - 6 + rand() * 13, cy - 6 + rand() * 12);
}

export function drawBush(g, x, y, variant) {
  const pal = GREENS[(variant + 1) % 4];
  ellipse(g, SHADOW, x + 3, y, 8, 3);
  disc(g, pal.dark, x, y - 4, 5);
  disc(g, pal.dark, x + 5, y - 3, 4);
  disc(g, pal.dark, x - 5, y - 3, 4);
  disc(g, pal.mid, x - 1, y - 5, 4);
  disc(g, pal.mid, x - 5, y - 4, 3);
  disc(g, pal.light, x - 2, y - 6, 2);
  px(g, pal.hi, x - 3, y - 8);
  if (variant & 1) {
    const col = variant & 2 ? '#f08ab0' : '#f6d24a';
    for (const [dx, dy] of [[-4, -5], [1, -7], [4, -4], [-1, -3], [6, -2]]) px(g, col, x + dx, y + dy);
  }
}

// A palm: banded trunk with a slight lean, and drooping fronds.
export function drawPalm(g, x, y, variant) {
  const lean = variant & 1 ? 1 : -1, tall = 24 + (variant >> 1) * 3;
  ellipse(g, SHADOW, x + 9, y, 10, 3);
  let tx = x;
  for (let i = 0; i <= tall; i++) {
    const t = i / tall;
    tx = x + Math.round(lean * t * t * 5);
    rect(g, i % 4 === 3 ? '#6f5030' : '#9a7648', tx - 1, y - 1 - i, 3, 1);
    px(g, '#b8925c', tx - 1, y - 1 - i);
  }
  const cx = tx, cy = y - tall - 2;
  const dark = '#2f7a3a', mid = '#46a04a', light = '#7cc85a';
  const fronds = [-2.95, -2.3, -1.75, -1.2, -0.65, -0.1, 0.45, 3.5];
  fronds.forEach((a, k) => {
    const len = 12 + ((k + variant) % 3), droop = 8 + (k & 1) * 2;
    let lx = cx, ly = cy;
    for (let s = 1; s <= 10; s++) {
      const t = s / 10;
      const fx = cx + Math.cos(a) * len * t, fy = cy + Math.sin(a) * len * t * 0.8 + droop * t * t;
      line(g, k % 2 ? dark : mid, lx, ly + 1, fx, fy + 1);
      line(g, k % 2 ? mid : light, lx, ly, fx, fy);
      if (s > 2 && s % 2 === 0) { px(g, dark, fx, fy + 2); px(g, dark, fx - Math.sign(Math.cos(a)), fy + 3); }
      lx = fx; ly = fy;
    }
  });
  disc(g, '#5a3d28', cx - 1, cy + 2, 1);
  disc(g, '#6f4a2c', cx + 2, cy + 1, 1);
  px(g, light, cx, cy - 1);
}

// A clump of dune grass.
export function drawGrass(g, x, y, variant) {
  const cols = ['#5c8c3a', '#7dad4c', '#a6cc68', '#c9c878'];
  ellipse(g, SHADOW, x + 2, y, 5, 1);
  const rand = rng(51 + variant * 7);
  for (let i = 0; i < 9; i++) {
    const bx = x - 4 + i, tip = (i - 4) * 0.9 + (rand() - 0.5) * 2, h = 5 + rand() * 5;
    line(g, cols[(i + variant) % 4], bx, y, bx + tip, y - h);
  }
  px(g, '#e8dca0', x - 2, y - 9 - (variant & 1));
}

// A fir with snow lying on every tier.
export function drawSnowPine(g, x, y, variant) {
  const tiers = 3 + (variant & 1);
  const dark = '#1f4a3a', mid = '#2c6a4c';
  ellipse(g, 'rgba(60,84,120,0.28)', x + 6, y, 9, 4);
  rect(g, '#5a3d28', x - 1, y - 6, 3, 6);
  let w = 11 + (variant >> 1), yb = y - 4;
  for (let i = 0; i < tiers; i++) {
    const top = yb - 14;
    poly(g, dark, [x - w, yb, x + w + 1, yb, x + 0.5, top]);
    poly(g, mid, [x - w, yb, x + 1, yb, x + 0.5, top]);
    // snow on the upper left slope and along the skirt
    line(g, '#ffffff', x - w + 2, yb - 2, x, top + 3);
    line(g, '#ffffff', x - w + 4, yb - 2, x, top + 5);
    line(g, '#dde7f1', x - w + 6, yb - 2, x + 1, top + 7);
    for (let k = -w + 1; k <= w; k += 2) px(g, k < 2 ? '#ffffff' : '#c6d6e8', x + k, yb);
    w -= 2;
    yb -= 8;
  }
  rect(g, '#ffffff', x - 1, yb + 1, 3, 2);
}

// A bare winter tree with snow along its branches.
export function drawBare(g, x, y, variant) {
  const bark = '#5a4636', barkHi = '#7a6450';
  ellipse(g, 'rgba(60,84,120,0.25)', x + 5, y, 7, 2);
  rect(g, bark, x - 1, y - 16, 3, 16);
  rect(g, barkHi, x - 1, y - 16, 1, 16);
  const branches = [[-9, -27], [-5, -31], [1, -33], [7, -29], [10, -23], [-11, -21]];
  branches.forEach(([dx, dy], k) => {
    const sx = x, sy = y - 13 - (k % 3) * 2;
    line(g, bark, sx, sy, x + dx, y + dy);
    line(g, '#ffffff', sx + Math.sign(dx || 1), sy - 1, x + dx, y + dy - 1);
    const fx = x + dx + (dx < 0 ? -3 : 3), fy = y + dy - 3 + ((k + variant) & 1);
    line(g, bark, x + dx, y + dy, fx, fy);
    px(g, '#ffffff', fx, fy - 1);
  });
}

// A snowman, with a scarf.
export function drawSnowman(g, x, y, variant) {
  const scarf = ['#e23b2e', '#2f8f5a', '#3f78c2', '#e8a02e'][variant % 4];
  ellipse(g, 'rgba(60,84,120,0.28)', x + 4, y, 7, 2);
  disc(g, '#dde7f1', x, y - 5, 5);
  disc(g, '#ffffff', x - 1, y - 6, 4);
  disc(g, '#dde7f1', x, y - 13, 3);
  disc(g, '#ffffff', x - 1, y - 14, 2);
  rect(g, scarf, x - 3, y - 10, 7, 1);
  rect(g, scarf, x + 2, y - 10, 1, 4);
  px(g, '#1a1a22', x - 1, y - 14);
  px(g, '#1a1a22', x + 1, y - 14);
  px(g, '#f08a2e', x, y - 13);
  px(g, '#1a1a22', x, y - 7);
  px(g, '#1a1a22', x, y - 4);
  rect(g, '#2a2a32', x - 2, y - 17, 5, 1);
  rect(g, '#2a2a32', x - 1, y - 20, 3, 3);
  line(g, '#5a4636', x - 5, y - 8, x - 9, y - 12);
  line(g, '#5a4636', x + 5, y - 8, x + 9, y - 11);
}

// An oak in its autumn leaves, a few of them on the way down.
export function drawAutumn(g, x, y, variant) {
  const pal = AUTUMN[variant % 4];
  drawOak(g, x, y, variant, pal);
  for (const [dx, dy] of [[-14, -6], [11, -10], [-9, -2], [15, -3], [4, -1]]) px(g, (dx + variant) & 1 ? pal.light : pal.hi, x + dx, y + dy);
}

// A dead tree: bare, gnarled, and on some of them an owl.
export function drawDead(g, x, y, variant) {
  const bark = '#3a2e2a', barkHi = '#5a4a40';
  ellipse(g, SHADOW, x + 5, y, 7, 2);
  rect(g, bark, x - 2, y - 3, 5, 3);
  rect(g, bark, x - 1, y - 17, 3, 17);
  rect(g, barkHi, x - 1, y - 17, 1, 15);
  const branches = [[-10, -26], [-5, -32], [2, -34], [8, -29], [11, -22], [-12, -20]];
  branches.forEach(([dx, dy], k) => {
    const sy = y - 13 - (k % 3) * 2;
    line(g, bark, x, sy, x + dx, y + dy);
    line(g, bark, x + dx, y + dy, x + dx + (dx < 0 ? -3 : 3), y + dy - 4 + ((k + variant) & 1));
    line(g, bark, x + dx, y + dy, x + dx + (dx < 0 ? 2 : -2), y + dy - 4);
  });
  px(g, '#1a1410', x, y - 9);                                // a knot hole
  if (variant & 1) { px(g, '#d8742a', x - 9, y - 27); px(g, '#c8562e', x + 9, y - 24); }      // the last leaves
  if (variant === 2) {                                       // an owl on a branch
    rect(g, '#6a5a48', x + 6, y - 27, 4, 5);
    rect(g, '#8a7860', x + 7, y - 25, 2, 3);
    px(g, '#ffe36a', x + 6, y - 26);
    px(g, '#ffe36a', x + 9, y - 26);
    px(g, '#6a5a48', x + 6, y - 28);
    px(g, '#6a5a48', x + 9, y - 28);
  }
}

const DRAW = {
  oak: drawOak, pine: drawPine, birch: drawBirch, bush: drawBush, palm: drawPalm, grass: drawGrass,
  snowpine: drawSnowPine, bare: drawBare, snowman: drawSnowman,
  haybale: drawHayBale, cow: drawCow,
  autumn: drawAutumn, dead: drawDead, leafpile: drawLeafPile, pumpkin: drawPumpkin, tombstone: drawTombstone,
  scarecrow: drawScarecrow, cauldron: drawCauldron, spider: drawSpider, ghost: drawInflatableGhost,
};
const AX = 26, AY = 56;

// Cached sprite for a tree kind and variant: { canvas, ax, ay }.
export function getTree(type, variant) {
  return cached(`tree:${type}:${variant}`, () => {
    const { canvas, g } = makeCanvas(56, 64);
    (DRAW[type] || drawOak)(g, AX, AY, variant);
    return { canvas, ax: AX, ay: AY };
  });
}
