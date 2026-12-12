// Haunted Hollow sprites: the yard decorations, the iron fence, the
// trick-or-treaters, the ghosts, mummies and skeletons on the street, the
// zombie, and the bats. Everything standing is drawn with (x, y) at the point
// where it meets the ground.

import { disc, ellipse, rect, px, line } from '../pixel.js';
import { rng } from '../../util.js';

const SHADOW = 'rgba(8,10,24,0.34)';
const DARK = '#15131d';

// --- yard decorations (drawn through sprites/tree.js, so they are cached) ---------
export function drawLeafPile(g, x, y, variant) {
  const rand = rng(211 + variant * 17);
  ellipse(g, SHADOW, x + 2, y, 9, 2);
  ellipse(g, '#8a3a22', x, y - 2, 8, 3);
  ellipse(g, '#a8522a', x - 1, y - 4, 6, 3);
  ellipse(g, '#c8742a', x - 1, y - 5, 4, 2);
  for (let i = 0; i < 16; i++) px(g, ['#d8a23a', '#e08434', '#8a3a22', '#f2d05a'][i & 3], x - 7 + rand() * 14, y - 7 + rand() * 6);
  for (let i = 0; i < 5; i++) px(g, '#c8742a', x - 11 + rand() * 22, y - 1 + rand() * 2);      // strays
}

// A jack-o'-lantern. (Its light is added by render/night.js.)
export function drawPumpkin(g, x, y, variant) {
  const r = variant & 1 ? 5 : 4;
  ellipse(g, SHADOW, x + 2, y, r + 1, 1);
  ellipse(g, '#b8521e', x, y - r + 1, r, r - 1);
  ellipse(g, '#e07a24', x - 1, y - r, r - 1, r - 2);
  rect(g, '#c8621e', x, y - 2 * r + 3, 1, 2 * r - 4);                 // a rib
  px(g, '#f6a23a', x - r + 2, y - r - 1);
  rect(g, '#3f6a2e', x, y - 2 * r + 1, 1, 2);                         // stem
  px(g, '#3f6a2e', x + 1, y - 2 * r + 1);
  px(g, '#fff2a0', x - 2, y - r);                                     // the face, lit from inside
  px(g, '#fff2a0', x + 2, y - r);
  rect(g, '#ffd23a', x - 2, y - r + 2, 5, 1);
  px(g, '#e07a24', x - 1, y - r + 2);
  px(g, '#e07a24', x + 1, y - r + 2);
}

export function drawTombstone(g, x, y, variant) {
  const stone = '#9a9aa6', dark = '#6a6a78', hi = '#c4c4cc';
  ellipse(g, SHADOW, x + 3, y, 5, 1);
  const kind = variant % 4;
  if (kind === 1) {                                                   // a cross
    rect(g, dark, x - 1, y - 13, 3, 13);
    rect(g, stone, x - 1, y - 13, 2, 13);
    rect(g, dark, x - 4, y - 10, 9, 3);
    rect(g, stone, x - 4, y - 10, 8, 2);
    px(g, hi, x - 1, y - 13);
  } else if (kind === 3) {                                            // an obelisk
    rect(g, dark, x - 2, y - 14, 5, 14);
    rect(g, stone, x - 2, y - 14, 3, 14);
    rect(g, hi, x - 2, y - 14, 1, 10);
    rect(g, stone, x - 1, y - 16, 3, 2);
    px(g, stone, x, y - 17);
    rect(g, dark, x - 3, y - 2, 7, 2);
  } else {                                                            // a slab with a rounded top (one kind leans)
    const lean = kind === 2 ? 1 : 0;
    rect(g, dark, x - 3 + lean, y - 9, 8, 9);
    rect(g, stone, x - 3 + lean, y - 9, 6, 9);
    rect(g, stone, x - 2 + lean * 2, y - 11, 5, 2);
    px(g, dark, x + 3 + lean * 2, y - 10);
    rect(g, hi, x - 3 + lean, y - 8, 1, 6);
    rect(g, dark, x - 1 + lean, y - 7, 3, 1);                         // the worn inscription
    rect(g, dark, x - 1 + lean, y - 5, 2, 1);
  }
  px(g, '#5c6c3c', x - 3, y - 1);                                     // grass at the foot
  px(g, '#5c6c3c', x + 3, y - 1);
}

export function drawScarecrow(g, x, y, variant) {
  const shirt = variant & 1 ? '#8a2a22' : '#3f5a8a';
  ellipse(g, SHADOW, x + 3, y, 5, 1);
  rect(g, '#5a3d28', x, y - 20, 1, 20);                               // the post
  rect(g, '#5a3d28', x - 7, y - 15, 15, 1);                           // the arms
  rect(g, shirt, x - 4, y - 16, 9, 8);
  rect(g, '#2a2230', x - 4, y - 13, 9, 1);
  rect(g, '#2a2230', x - 1, y - 16, 1, 8);
  rect(g, '#4a3a2a', x - 3, y - 8, 3, 5);                             // trousers
  rect(g, '#4a3a2a', x + 1, y - 8, 3, 5);
  for (const [dx, dy] of [[-8, -15], [-8, -14], [8, -15], [8, -14], [-3, -3], [2, -3], [-2, -3]]) px(g, '#e2c25e', x + dx, y + dy);   // straw
  rect(g, '#d8c08a', x - 2, y - 21, 5, 5);                            // a sack for a head
  px(g, '#2a2230', x - 1, y - 19);
  px(g, '#2a2230', x + 1, y - 19);
  rect(g, '#2a2230', x - 1, y - 17, 3, 1);
  rect(g, '#4a3a2a', x - 4, y - 22, 9, 1);                            // hat
  rect(g, '#4a3a2a', x - 2, y - 25, 5, 3);
  rect(g, DARK, x + 5, y - 18, 3, 2);                                 // a crow on its arm
  px(g, DARK, x + 8, y - 18);
  px(g, '#e0b23a', x + 9, y - 18);
}

export function drawCauldron(g, x, y) {
  ellipse(g, SHADOW, x + 3, y, 8, 2);
  rect(g, '#5a3d28', x - 6, y - 1, 12, 1);                            // the fire under it
  px(g, '#ff8a2a', x - 3, y - 2);
  px(g, '#ffd23a', x, y - 2);
  px(g, '#ff8a2a', x + 3, y - 2);
  ellipse(g, '#1c1a22', x, y - 6, 6, 4);
  ellipse(g, '#2e2a38', x - 1, y - 7, 4, 3);
  rect(g, '#1c1a22', x - 6, y - 11, 13, 2);                           // rim
  rect(g, '#3a3644', x - 6, y - 11, 13, 1);
  rect(g, '#58e04a', x - 4, y - 11, 9, 1);                            // the brew
  px(g, '#b8ff8a', x - 2, y - 11);
  px(g, '#b8ff8a', x + 2, y - 11);
  px(g, '#8cf06a', x - 3, y - 14);                                    // bubbles
  px(g, '#8cf06a', x + 1, y - 16);
  px(g, '#58e04a', x + 3, y - 13);
}

// A giant spider (the shop-bought kind).
export function drawSpider(g, x, y) {
  ellipse(g, SHADOW, x + 2, y, 10, 2);
  const c = '#1c1a22';
  for (let k = 0; k < 4; k++) {
    const kx = 4 + k, ky = y - 11 + k, fx = Math.round(7 + k * 1.5), fy = y - (k & 1);
    for (const sgn of [-1, 1]) {
      line(g, c, x + sgn * 2, y - 6, x + sgn * kx, ky);
      line(g, c, x + sgn * kx, ky, x + sgn * fx, fy);
    }
  }
  ellipse(g, c, x, y - 5, 4, 3);
  disc(g, '#2e2a38', x - 1, y - 6, 2);
  disc(g, c, x, y - 9, 2);
  px(g, '#ff3a2a', x - 1, y - 9);
  px(g, '#ff3a2a', x + 1, y - 9);
  px(g, '#b45aff', x, y - 5);
}

// An inflatable ghost on its tethers.
export function drawInflatableGhost(g, x, y, variant) {
  const w = '#f2f4fa', sh = '#c4cbe0';
  ellipse(g, SHADOW, x + 3, y, 6, 1);
  line(g, '#8a8a96', x - 5, y - 6, x - 8, y);
  line(g, '#8a8a96', x + 5, y - 6, x + 8, y);
  rect(g, sh, x - 4, y - 14, 9, 14);
  rect(g, w, x - 4, y - 14, 7, 13);
  disc(g, sh, x, y - 14, 4);
  disc(g, w, x - 1, y - 15, 3);
  rect(g, w, x - 6, y - 10, 2, 3);
  rect(g, sh, x + 5, y - 10, 2, 3);
  px(g, DARK, x - 2, y - 14);
  px(g, DARK, x + 1, y - 14);
  rect(g, DARK, x - 1, y - 11, 2, 2);
  if (variant & 1) rect(g, '#e07a24', x - 2, y - 8, 4, 1);            // a little orange bow tie
}

// --- the iron fence -------------------------------------------------------------
const IRON = '#1c1a26', IRON_HI = '#4a4860';

// One upright of the fence at screen point (x, y), `height` tall. post: a
// thicker one with a ball on top. Each upright carries the bit of the two
// rails that joins it to the next one up the street.
// across: this upright is in one of the fence's end runs, which go back from the street.
export function drawFenceBar(g, x, y, height, post, across = false) {
  if (post) {
    rect(g, IRON, x - 1, y - height - 1, 2, height + 1);
    rect(g, IRON_HI, x - 1, y - height - 1, 1, height);
    rect(g, IRON, x - 2, y - height - 4, 4, 3);
    px(g, IRON_HI, x - 1, y - height - 4);
  } else {
    rect(g, IRON, x, y - height + 2, 1, height - 2);
    px(g, IRON, x, y - height);                                       // the spike
    px(g, IRON_HI, x, y - height + 1);
  }
  for (const h of [4, height - 5]) {                                  // the rails
    if (across) { rect(g, IRON, x - 3, y - h, 4, 1); continue; }
    px(g, IRON, x - 1, y - h - 1);
    px(g, IRON, x, y - h);
    px(g, IRON_HI, x + 1, y - h + 1);
  }
}

// A stone gate pillar with a lantern on top.
export function drawGatePillar(g, x, y, height) {
  rect(g, '#5a5866', x - 2, y - height - 2, 5, height + 2);
  rect(g, '#7a7888', x - 2, y - height - 2, 2, height + 2);
  rect(g, '#3a3846', x + 2, y - height - 2, 1, height + 2);
  for (let h = 5; h < height; h += 6) rect(g, '#3a3846', x - 2, y - h, 5, 1);
  rect(g, '#7a7888', x - 3, y - height - 4, 7, 2);                    // cap
  rect(g, IRON, x - 1, y - height - 9, 3, 5);                         // lantern
  rect(g, '#ffd98a', x, y - height - 8, 1, 3);
}

// --- people ---------------------------------------------------------------------
// The kids' costumes.
const COSTUMES = [
  { body: '#6a3f8a', legs: '#2a2230', head: '#8fd06a', hat: 'witch' },
  { body: '#e07a24', legs: '#3f6a2e', head: '#f0c49a', hat: 'stem', round: true },
  { sheet: true },
  { body: '#c8362c', legs: '#8a2a22', head: '#e85a48', hat: 'horns', tail: '#8a2a22' },
  { body: '#3f78c2', legs: '#2f4a7a', head: '#f0c49a', cape: '#c8362c', mask: true },
  { body: '#f08ab0', legs: '#f6c8d8', head: '#c98e62', hat: 'crown', skirt: true },
  { body: '#4d9a63', legs: '#3a7a4a', head: '#4d9a63', hat: 'spikes', tail: '#4d9a63', face: '#f0c49a' },
  { body: '#9aa0aa', legs: '#6a6f7c', head: '#c4c8d0', hat: 'antenna', boxy: true },
];
// The glow sticks they carry (render/night.js lights each kid in this colour).
export const KID_GLOW = ['#7aff9a', '#ff8ad8', '#7ad8ff', '#ffe36a'];

function kidFigure(g, x, y, C, f, stride, armUp) {
  if (C.sheet) {                                                      // a bed sheet with eye holes
    rect(g, '#c4cbe0', x - 3, y - 11, 7, 10);
    rect(g, '#eef1f8', x - 3, y - 11, 6, 10);
    rect(g, '#eef1f8', x - 2, y - 12, 5, 1);
    for (const dx of [-3, -1, 1, 3]) px(g, '#eef1f8', x + dx, y - 1 + ((dx + stride + 4) >> 1 & 1));
    px(g, DARK, x - 1, y - 9);
    px(g, DARK, x + 1, y - 9);
    px(g, '#2a2230', x - 2 + stride, y);
    px(g, '#2a2230', x + 1 - stride, y);
    if (armUp) rect(g, '#eef1f8', x + f * 4, y - 12, 1, 4);
    return;
  }
  rect(g, C.legs, x - 2, y - 3, 2, stride ? 3 : 2);
  rect(g, C.legs, x + 1, y - 3, 2, stride ? 2 : 3);
  if (C.cape) rect(g, C.cape, x - f * 3 - (f > 0 ? 1 : 0), y - 8, 2, 6);
  if (C.tail) { rect(g, C.tail, x - f * 5 - (f > 0 ? 0 : 1), y - 4, 3, 1); px(g, C.tail, x - f * 6, y - 5); }
  if (C.round) ellipse(g, C.body, x, y - 6, 4, 3); else rect(g, C.body, x - 2, y - 8, 5, 5);
  if (C.boxy) { rect(g, C.body, x - 3, y - 8, 7, 5); px(g, '#ff4a3a', x - 1, y - 6); px(g, '#58e04a', x + 1, y - 6); }
  if (C.skirt) rect(g, C.body, x - 3, y - 5, 7, 2);
  // an arm: down with the candy bucket, or up and shaking
  if (armUp) rect(g, C.head, x + f * 3, y - 11, 1, 4);
  else { px(g, C.head, x + f * 3, y - 6); rect(g, '#e07a24', x + f * 3 - (f > 0 ? 0 : 1), y - 5, 2, 2); }
  rect(g, C.head, x - 2, y - 12, 5, 4);                               // a big head
  if (C.face) rect(g, C.face, x - 1, y - 11, 3, 2);
  if (C.mask) rect(g, DARK, x - 2, y - 11, 5, 1);
  px(g, C.mask ? '#ffffff' : DARK, x - 1, y - 11);
  px(g, C.mask ? '#ffffff' : DARK, x + 1, y - 11);
  switch (C.hat) {
    case 'witch': rect(g, DARK, x - 4, y - 13, 9, 1); rect(g, DARK, x - 2, y - 15, 5, 2); rect(g, DARK, x - 1, y - 17, 2, 2); px(g, '#e07a24', x, y - 14); break;
    case 'stem': rect(g, '#3f6a2e', x - 2, y - 13, 5, 1); px(g, '#3f6a2e', x, y - 14); break;
    case 'horns': px(g, '#8a2a22', x - 2, y - 13); px(g, '#8a2a22', x + 2, y - 13); break;
    case 'crown': rect(g, '#ffd23a', x - 2, y - 13, 5, 1); px(g, '#ffd23a', x - 2, y - 14); px(g, '#ffd23a', x, y - 14); px(g, '#ffd23a', x + 2, y - 14); break;
    case 'spikes': px(g, '#8ccc64', x - 1, y - 13); px(g, '#8ccc64', x + 1, y - 13); break;
    case 'antenna': rect(g, '#6a6f7c', x, y - 14, 1, 2); px(g, '#ff4a3a', x, y - 15); break;
    default: rect(g, '#4a3424', x - 2, y - 13, 5, 1);                 // hair
  }
}

// kid: { look, facing, step, state ('walk' | 'wait' | 'dodge' | 'fist' | 'yelp'), hop }.
export function drawKid(g, x, y, kid, t) {
  const C = COSTUMES[kid.look % COSTUMES.length], f = kid.facing < 0 ? -1 : 1;
  ellipse(g, SHADOW, x, y, 4, 1);
  const up = Math.round(kid.hop || 0);
  const shaking = kid.state === 'fist';
  const stride = kid.state === 'walk' || kid.state === 'dodge' ? Math.floor(kid.step) & 1 : 0;
  const bob = kid.state === 'wait' && Math.floor(t * 4 + kid.look) % 2 === 0 ? 1 : 0;
  kidFigure(g, x + (shaking && Math.floor(t * 12) % 2 ? 1 : 0), y - up - bob, C, f, stride, shaking);
  if (shaking || kid.state === 'yelp') {                              // cross, or startled
    const c = shaking ? '#ff6a5a' : '#ffffff';
    rect(g, c, x + f * 6, y - 19 - up, 1, 3);
    px(g, c, x + f * 6, y - 15 - up);
  }
}

// --- monsters --------------------------------------------------------------------
// m: { kind, facing, step, state ('walk' | 'down'), timer, bob }. In the 'down'
// state `timer` runs from the recovery time to 0; `total` is that time.
function drawGhostFigure(g, x, y, f, t, squash) {
  const w = '#eef4ff', sh = '#b8c8ea';
  if (squash > 0.05) {                                                // knocked flat: a spinning puddle of ghost
    const rx = Math.round(5 + squash * 3), ry = Math.max(1, Math.round(5 - squash * 4));
    ellipse(g, sh, x, y - 3 - ry, rx, ry);
    ellipse(g, w, x - 1, y - 4 - ry, rx - 1, Math.max(1, ry - 1));
    for (let i = 0; i < 3; i++) {
      const a = t * 9 + i * 2.1;
      px(g, w, x + Math.cos(a) * (rx + 3), y - 4 - ry + Math.sin(a) * 2);
    }
    px(g, DARK, x - 2, y - 4 - ry);
    px(g, DARK, x + 1, y - 4 - ry);
    return;
  }
  rect(g, sh, x - 4, y - 14, 9, 10);
  rect(g, w, x - 4, y - 14, 7, 10);
  disc(g, sh, x, y - 14, 4);
  disc(g, w, x - 1, y - 15, 3);
  const wave = Math.floor(t * 5) & 1;                                 // the ragged hem ripples
  for (let dx = -4; dx <= 4; dx++) if ((dx + wave) & 1) rect(g, dx > 2 ? sh : w, x + dx, y - 4, 1, 2 + ((dx + wave) & 2 ? 1 : 0));
  rect(g, w, x + f * 5 - (f > 0 ? 0 : 1), y - 13 + wave, 2, 3);       // arms up: boo!
  rect(g, sh, x - f * 6 - (f > 0 ? 0 : 1), y - 12 - wave, 2, 3);
  px(g, DARK, x - 2 + f, y - 15);
  px(g, DARK, x + 1 + f, y - 15);
  rect(g, DARK, x - 1 + f, y - 12, 2, 2);
}

function drawMummyFigure(g, x, y, f, stride) {
  const w = '#ddd6bc', band = '#a8a08a', dk = '#8a8272';
  rect(g, w, x - 3, y - 5, 2, 5 - (stride ? 1 : 0));                  // shuffling legs
  rect(g, w, x + 1, y - 5, 2, 5 - (stride ? 0 : 1));
  rect(g, w, x - 3, y - 12, 7, 7);
  rect(g, dk, x + (f > 0 ? -3 : 3), y - 12, 1, 7);
  for (const dy of [-11, -9, -7]) rect(g, band, x - 3, y + dy, 7, 1);
  rect(g, w, x + f * 3 - (f > 0 ? 0 : 5), y - 12, 6, 2);              // arms held out in front
  rect(g, band, x + f * 7 - (f > 0 ? 0 : 1), y - 12, 2, 2);
  rect(g, w, x - 2, y - 17, 5, 5);                                    // head
  rect(g, band, x - 2, y - 15, 5, 1);
  rect(g, DARK, x - 1 + f, y - 16, 3, 1);                             // the gap it peers out of
  px(g, '#ffe36a', x + f, y - 16);
  px(g, band, x - f * 3, y - 8 + (stride ? 1 : 0));                   // a loose end trailing
  px(g, band, x - f * 4, y - 6 + (stride ? 1 : 0));
}

function drawSkeletonFigure(g, x, y, f, stride) {
  const b = '#f2eede', sh = '#b8b4a4';
  if (stride) { line(g, b, x - 1, y - 6, x - 3, y); line(g, b, x + 1, y - 6, x + 3, y - 1); } else { line(g, b, x - 1, y - 6, x - 1, y); line(g, b, x + 1, y - 6, x + 2, y); }
  rect(g, b, x - 1, y - 7, 3, 1);                                     // hips
  rect(g, b, x, y - 12, 1, 5);                                        // spine
  for (const dy of [-11, -9]) rect(g, b, x - 2, y + dy, 5, 1);        // ribs
  line(g, b, x - 2, y - 12, x - 4, y - (stride ? 7 : 9));             // arms swinging
  line(g, b, x + 2, y - 12, x + 4, y - (stride ? 9 : 7));
  rect(g, b, x - 2, y - 17, 5, 4);                                    // skull
  rect(g, b, x - 1, y - 13, 3, 1);
  px(g, sh, x + (f > 0 ? -2 : 2), y - 14);
  px(g, DARK, x - 1 + f, y - 16);
  px(g, DARK, x + 1 + f, y - 16);
  px(g, DARK, x + f, y - 13);
}

// A heap of bones with the skull on top. `rattle` (0..1) makes it shake as it
// pulls itself together.
function drawBonePile(g, x, y, rattle, t) {
  const b = '#f2eede', sh = '#b8b4a4';
  const j = (k) => (rattle > 0 ? Math.round(Math.sin(t * 40 + k * 1.7) * rattle * 2) : 0);
  for (let k = 0; k < 5; k++) rect(g, k & 1 ? sh : b, x - 6 + k * 2 + j(k), y - 1 - (k % 3) + j(k + 3), 4, 1);
  line(g, b, x - 5 + j(1), y - 3, x + 3 + j(2), y - 1);
  line(g, b, x + 5 + j(3), y - 4, x - 2 + j(4), y - 1);
  const lift = Math.round(rattle * 6);
  rect(g, b, x - 2 + j(5), y - 7 - lift, 5, 4);
  rect(g, b, x - 1 + j(5), y - 3 - lift, 3, 1);
  px(g, DARK, x - 1 + j(5), y - 6 - lift);
  px(g, DARK, x + 1 + j(5), y - 6 - lift);
}

export function drawMonster(g, x, y, m, t) {
  const f = m.facing < 0 ? -1 : 1, stride = Math.floor(m.step) & 1;
  const down = m.state === 'down';
  const done = down ? 1 - m.timer / m.total : 0;                      // 0 just hit .. 1 back up
  if (m.kind === 'ghost') {
    ellipse(g, 'rgba(8,10,24,0.2)', x, y, 5, 1);
    const lift = 3 + Math.round(Math.sin(t * 2.4 + m.bob) * 2);
    g.save();
    g.globalAlpha = 0.88;
    drawGhostFigure(g, x, y - (down ? 0 : lift), f, t + m.bob, down ? Math.sin(Math.min(1, done * 1.15) * Math.PI) : 0);
    g.restore();
    return;
  }
  ellipse(g, SHADOW, x, y, 5, 1);
  if (m.kind === 'skeleton') {
    if (down) drawBonePile(g, x, y, done > 0.7 ? (done - 0.7) / 0.3 : 0, t);
    else drawSkeletonFigure(g, x, y, f, stride);
    return;
  }
  if (down && done < 0.8) {                                           // the mummy: flat on its back, bandages everywhere
    g.save();
    g.translate(x, y - 3);
    g.rotate(f * Math.PI / 2);
    drawMummyFigure(g, 0, 6, f, 0);
    g.restore();
    for (let k = 0; k < 6; k++) px(g, '#ddd6bc', x - f * (8 + k * 2), y - 1 - (k & 1));
    for (let i = 0; i < 3; i++) {
      const a = t * 6 + i * 2.1;
      px(g, i === 1 ? '#ffffff' : '#ffe36a', x + Math.cos(a) * 7, y - 12 + Math.sin(a) * 2);
    }
    return;
  }
  drawMummyFigure(g, x, y, f, down ? 0 : stride);
}

// z: { facing, step, state ('rise' | 'run' | 'grab' | 'fall'), t }.
export function drawZombie(g, x, y, z, t) {
  const f = z.facing < 0 ? -1 : 1;
  const skin = '#7fae62', skinDk = '#5a8446', coat = '#5a4a6a', trousers = '#3a4a5a';
  ellipse(g, SHADOW, x, y, 5, 1);
  if (z.state === 'fall') {                                           // flat on its face in the road
    rect(g, coat, x - 7, y - 4, 9, 4);
    rect(g, trousers, x + 2, y - 3, 6, 3);
    rect(g, skin, x - 11, y - 5, 4, 4);
    px(g, skin, x - 9, y - 6);
    rect(g, skin, x - 12, y - 1, 3, 1);
    return;
  }
  const rise = z.state === 'rise' ? Math.max(0, 1 - z.t) : 0;         // climbing out of the ground
  const sink = Math.round(rise * 14);
  g.save();
  if (sink) { g.beginPath(); g.rect(x - 14, y - 30, 28, 30); g.clip(); }
  const yy = y + sink;
  const lurch = z.state === 'grab' ? (Math.floor(t * 14) & 1) : (Math.floor(z.step) & 1);
  rect(g, trousers, x - 3, yy - 5, 2, lurch ? 5 : 4);                 // dragging legs
  rect(g, trousers, x + 1, yy - 5, 2, lurch ? 4 : 5);
  px(g, skinDk, x - 3, yy - (lurch ? 0 : 1));
  rect(g, coat, x - 3 + f, yy - 12, 7, 7);                            // a torn coat, leaning into the chase
  rect(g, '#3f3450', x + (f > 0 ? -3 : 3) + f, yy - 12, 1, 7);
  px(g, skin, x - 1 + f, yy - 7);                                     // holes in it
  px(g, skin, x + 2 + f, yy - 10);
  for (const dx of [-3, -1, 2]) px(g, coat, x + dx + f, yy - 5);      // ragged hem
  rect(g, skin, x + f * 4 - (f > 0 ? 0 : 5), yy - 12 + lurch, 6, 2);  // arms straight out
  rect(g, skin, x + f * 4 - (f > 0 ? 0 : 5), yy - 9 - lurch, 5, 2);
  px(g, skinDk, x + f * 9, yy - 12 + lurch);
  rect(g, skin, x - 2 + f * 2, yy - 17, 5, 5);                        // head
  rect(g, '#3a3028', x - 2 + f * 2, yy - 18, 5, 1);                   // what hair is left
  px(g, '#3a3028', x - f * 2 + f * 2, yy - 17);
  px(g, '#ffe36a', x - 1 + f * 3, yy - 15);
  px(g, '#ff4a3a', x + 1 + f * 3, yy - 15);
  rect(g, '#2a1a1a', x - 1 + f * 3, yy - 13, 3, 1);
  g.restore();
  if (sink) for (let k = 0; k < 5; k++) px(g, '#5a4a3a', x - 6 + k * 3, y - (k & 1));     // the earth it is breaking through
}

// A bat. flap: 0 wings up, 1 wings down.
export function drawBat(g, x, y, flap) {
  g.fillStyle = '#0c0a14';
  g.fillRect(x - 1, y, 3, 1);
  g.fillRect(x, y - 1, 1, 1);
  g.fillRect(x - 3, y + (flap ? 1 : -1), 2, 1);
  g.fillRect(x + 2, y + (flap ? 1 : -1), 2, 1);
  g.fillRect(x - 4, y + (flap ? 2 : -2), 1, 1);
  g.fillRect(x + 4, y + (flap ? 2 : -2), 1, 1);
}
