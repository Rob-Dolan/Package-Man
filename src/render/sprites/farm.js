// Farm country sprites: barns and silos, hay bales and cattle, the tractor,
// and the loose chickens and pigs.

import { quad, tri, seg, rect, px, box, makeP, poly, ellipse, disc, shade, makeCanvas, cached } from '../pixel.js';

const SHADOW = 'rgba(14,22,34,0.3)';

// --- barn and silo ------------------------------------------------------------
const BARN = { D: 60, Ln: 82, H: 28, R1: 13, R2: 21 };       // depth, length, wall height, roof break and ridge

const BARN_COLORS = [
  { wall: '#b23a2e', roof: '#5e6470' },
  { wall: '#a8342a', roof: '#6a5a4a' },
  { wall: '#8a3a32', roof: '#4f5560' },
];

function drawSiloAt(g, x, y) {
  // (x, y): the middle of its base
  ellipse(g, SHADOW, x + 6, y, 13, 4);
  const w = 20, h = 58;
  rect(g, '#b9bec8', x - w / 2, y - h, w, h);
  rect(g, '#d8dce4', x - w / 2, y - h, 5, h);
  rect(g, '#8f95a2', x + w / 2 - 5, y - h, 5, h);
  for (let k = 8; k < h; k += 9) rect(g, '#7c8290', x - w / 2, y - k, w, 1);       // hoops
  ellipse(g, '#8f95a2', x, y - h, w / 2, 3);
  for (let i = 0; i < 9; i++) {                                                   // the dome
    const half = Math.round((w / 2) * Math.sqrt(1 - (i / 9) * (i / 9)));
    rect(g, i < 3 ? '#c8ccd6' : '#a9aebb', x - half, y - h - 1 - i, half * 2, 1);
    px(g, '#e6e9ee', x - half + 1, y - h - 1 - i);
  }
  rect(g, '#6a6f7c', x - 1, y - h - 12, 2, 3);
  rect(g, '#5a5f6c', x + w / 2, y - h + 4, 2, h - 4);                              // the fill pipe
}

function drawBarn(g, ox, oy, variant, withSilo) {
  const { D, Ln, H, R1, R2 } = BARN;
  const P = makeP(ox, oy);
  const c = BARN_COLORS[variant % BARN_COLORS.length];
  const wallF = c.wall, wallN = shade(c.wall, 0.78), trim = '#f4efe4';
  const roofLit = shade(c.roof, 1.16), roofMid = c.roof, roofDark = shade(c.roof, 0.74);

  if (withSilo) drawSiloAt(g, P(D + 16, Ln * 0.3, 0)[0], P(D + 16, Ln * 0.3, 0)[1]);

  quad(g, SHADOW, P(8, -8, 0), P(D + 12, -8, 0), P(D + 12, Ln - 8, 0), P(8, Ln - 8, 0));
  // near end wall, up to the break and the ridge of the gambrel roof
  poly(g, wallN, [...P(0, 0, 0), ...P(D, 0, 0), ...P(D, 0, H), ...P(D * 0.8, 0, H + R1), ...P(D / 2, 0, H + R2), ...P(D * 0.2, 0, H + R1), ...P(0, 0, H)]);
  // the long wall facing the road
  quad(g, wallF, P(0, 0, 0), P(0, Ln, 0), P(0, Ln, H), P(0, 0, H));
  for (let dv = 6; dv < Ln; dv += 6) seg(g, shade(wallF, 0.9), P(0, dv, 1), P(0, dv, H));             // boards
  for (let x = 6; x < D; x += 6) rect(g, shade(wallN, 0.9), ox + x, oy - H + 1, 1, H - 1);
  // big sliding doors with white cross-braces
  const d0 = Ln / 2 - 14, d1 = Ln / 2 + 14, dh = 22;
  quad(g, shade(wallF, 0.72), P(0, d0, 0), P(0, d1, 0), P(0, d1, dh), P(0, d0, dh));
  for (const [a, b] of [[d0, (d0 + d1) / 2], [(d0 + d1) / 2, d1]]) {
    seg(g, trim, P(0, a, 0), P(0, a, dh));
    seg(g, trim, P(0, b, 0), P(0, b, dh));
    seg(g, trim, P(0, a, dh), P(0, b, dh));
    seg(g, trim, P(0, a, 0), P(0, b, dh));
    seg(g, trim, P(0, a, dh), P(0, b, 0));
  }
  // trim: corners, eaves, and the hayloft door in the end wall
  seg(g, trim, P(0, 0, 0), P(0, 0, H));
  seg(g, trim, P(0, Ln, 0), P(0, Ln, H));
  rect(g, trim, ox + D / 2 - 5, oy - H - 9, 10, 11);
  rect(g, shade(wallN, 0.7), ox + D / 2 - 4, oy - H - 8, 8, 9);
  seg(g, trim, [ox + D / 2 - 4, oy - H - 8], [ox + D / 2 + 3, oy - H]);
  seg(g, trim, [ox + D / 2 + 3, oy - H - 8], [ox + D / 2 - 4, oy - H]);
  rect(g, trim, ox + D - 16, oy - 16, 9, 9);                                                          // a window
  rect(g, '#84bde0', ox + D - 15, oy - 15, 7, 7);

  // gambrel roof: two panels each side of the ridge
  quad(g, roofDark, P(D * 0.8, -2, H + R1), P(D * 0.8, Ln + 2, H + R1), P(D + 2, Ln + 2, H - 1), P(D + 2, -2, H - 1));
  quad(g, roofMid, P(D / 2, -2, H + R2), P(D / 2, Ln + 2, H + R2), P(D * 0.8, Ln + 2, H + R1), P(D * 0.8, -2, H + R1));
  quad(g, roofLit, P(-2, -2, H - 1), P(-2, Ln + 2, H - 1), P(D * 0.2, Ln + 2, H + R1), P(D * 0.2, -2, H + R1));
  quad(g, shade(roofLit, 1.1), P(D * 0.2, -2, H + R1), P(D * 0.2, Ln + 2, H + R1), P(D / 2, Ln + 2, H + R2), P(D / 2, -2, H + R2));
  for (let dv = 10; dv < Ln; dv += 10) {                                                              // seams
    seg(g, roofMid, P(-2, dv, H - 1), P(D * 0.2, dv, H + R1));
    seg(g, roofMid, P(D * 0.2, dv, H + R1), P(D / 2, dv, H + R2));
  }
  seg(g, shade(roofLit, 1.3), P(D / 2, -2, H + R2), P(D / 2, Ln + 2, H + R2));
  seg(g, trim, P(-2, -2, H - 1), P(D * 0.2, -2, H + R1));
  seg(g, trim, P(D * 0.2, -2, H + R1), P(D / 2, -2, H + R2));
  seg(g, shade(trim, 0.8), P(D / 2, -2, H + R2), P(D * 0.8, -2, H + R1));
  seg(g, shade(trim, 0.8), P(D * 0.8, -2, H + R1), P(D + 2, -2, H - 1));
  { const q = P(D / 2, Ln * 0.5, H + R2); rect(g, '#3a3436', q[0] - 1, q[1] - 8, 2, 8); rect(g, '#c8921e', q[0] - 4, q[1] - 10, 8, 2); }   // weather vane
}

// Cached sprite for a farm building: { canvas, ax, ay }, where (ax, ay) is its
// near-left corner on the ground (a barn) or the middle of its base (a silo).
export function getBuilding(kind, variant, withSilo) {
  return cached(`farm:${kind}:${variant % 3}:${withSilo ? 1 : 0}`, () => {
    if (kind === 'silo') {
      const { canvas, g } = makeCanvas(48, 84);
      drawSiloAt(g, 18, 78);
      return { canvas, ax: 18, ay: 78 };
    }
    const { D, Ln, H, R2 } = BARN;
    const ax = Math.ceil(Ln / 2) + 6, ay = H + R2 + Math.ceil(Ln / 2) + 46;
    const { canvas, g } = makeCanvas(ax + D + 44, ay + 8);
    drawBarn(g, ax, ay, variant, withSilo);
    return { canvas, ax, ay };
  });
}

// How far back a building reaches along the street, for depth sorting.
export const buildingLength = (kind) => (kind === 'barn' ? BARN.Ln : 0);

// --- hay bale and cow (placed like trees) --------------------------------------
export function drawHayBale(g, x, y, variant) {
  ellipse(g, SHADOW, x + 3, y, 9, 2);
  rect(g, '#d9b44e', x - 7, y - 10, 14, 10);
  rect(g, '#ecd06e', x - 7, y - 10, 14, 3);
  rect(g, '#b8923a', x - 7, y - 2, 14, 2);
  for (let k = -5; k < 7; k += 4) rect(g, '#c4a040', x + k, y - 9, 1, 8);
  ellipse(g, '#c9a644', x + 7, y - 5, 2, 5);                    // the rolled end
  px(g, '#a8842e', x + 7, y - 5);
  if (variant & 1) rect(g, '#ecd06e', x - 9, y - 1, 3, 1);      // loose straw
}

export function drawCow(g, x, y, variant) {
  const f = variant & 1 ? -1 : 1;                                 // which way it faces
  ellipse(g, SHADOW, x + 2, y, 8, 2);
  for (const dx of [-5, -3, 3, 5]) rect(g, '#2a2a30', x + dx, y - 4, 1, 4);
  rect(g, '#f4f1ea', x - 7, y - 10, 14, 7);
  rect(g, '#22222a', x - 5 + (variant % 3), y - 10, 5, 4);        // patches
  rect(g, '#22222a', x + 2, y - 7, 4, 3);
  rect(g, '#f4f1ea', x + f * 7 - (f < 0 ? 4 : 0), y - 12, 5, 5);  // head
  rect(g, '#22222a', x + f * 8 - (f < 0 ? 3 : 0), y - 12, 3, 2);
  px(g, '#e8a0a8', x + f * 10, y - 8);
  px(g, '#1a1a20', x + f * 9, y - 10);
  rect(g, '#f0c8cc', x - 1, y - 3, 3, 1);                         // udder
  px(g, '#2a2a30', x - f * 7, y - 8);                             // tail
  px(g, '#2a2a30', x - f * 8, y - 6);
}

// --- tractor ------------------------------------------------------------------
// Seen from behind as it crawls up the lane. (x, y): its near-left corner on the ground.
export function drawTractor(g, x, y, t) {
  const W = 22, Ln = 34;
  const P = makeP(x, y);
  const body = '#3f8f3a', bodyLit = '#56a84a', bodyDark = '#2f6f2e', tire = '#22222a', hub = '#e0b23a';
  quad(g, 'rgba(12,14,26,0.32)', P(3, -4, 0), P(W + 7, -4, 0), P(W + 7, Ln - 4, 0), P(3, Ln - 4, 0));
  // big rear wheels: the left one side-on, both seen from behind
  const wheel = (dv, r) => {
    const pts = [];
    for (let a = 0; a < 8; a++) { const ang = (a / 8) * Math.PI * 2; pts.push(...P(0, dv + Math.cos(ang) * r, r + Math.sin(ang) * r)); }
    poly(g, tire, pts);
    const q = P(0, dv, r);
    rect(g, hub, q[0] - 1, q[1] - 1, 3, 3);
  };
  wheel(7, 7);
  wheel(27, 4);
  rect(g, tire, x, y - 13, 5, 13);
  rect(g, '#3a3a44', x + 1, y - 12, 1, 11);
  rect(g, tire, x + W - 5, y - 13, 5, 13);
  rect(g, '#3a3a44', x + W - 4, y - 12, 1, 11);
  // body and bonnet
  box(g, P, 5, 3, 6, W - 10, Ln - 6, 8, bodyLit, bodyLit, body);
  quad(g, bodyDark, P(5, 3, 6), P(5, Ln - 3, 6), P(5, Ln - 3, 8), P(5, 3, 8));
  // cab with a roof
  box(g, P, 4, 3, 14, W - 8, 13, 10, '#e8e2cf', '#7fb4d6', '#5a8fb2');
  rect(g, body, x + 4, y - 15, W - 8, 2);
  { const q = P(4, 3, 24); rect(g, '#f4efe4', q[0] - 1, q[1] - 1, W - 6, 2); }
  { const q = P(9, 5, 14); rect(g, '#2a2a30', q[0], q[1] - 6, 4, 6); px(g, '#f0c49a', q[0] + 1, q[1] - 8); px(g, '#c8463a', q[0] + 1, q[1] - 9); }   // the farmer
  // exhaust stack with a puff
  { const q = P(W - 7, Ln - 9, 14); rect(g, '#3a3a44', q[0], q[1] - 10, 2, 10); if (Math.floor(t * 6) % 2) px(g, '#8f8f9a', q[0] + 1, q[1] - 12); else px(g, '#b0b0ba', q[0], q[1] - 13); }
  // slow-vehicle triangle and tail lamps
  rect(g, '#ff8a2a', x + W / 2 - 2, y - 11, 5, 1);
  rect(g, '#ff8a2a', x + W / 2 - 1, y - 12, 3, 1);
  px(g, '#ff8a2a', x + W / 2, y - 13);
  rect(g, '#c8362c', x + 5, y - 8, 2, 2);
  rect(g, '#c8362c', x + W - 7, y - 8, 2, 2);
}

// --- chicken and pig ----------------------------------------------------------
// (x, y): under the animal. facing: 1 right, -1 left. step: walk phase.
export function drawChicken(g, x, y, facing, step, variant) {
  const f = facing < 0 ? -1 : 1, body = variant & 1 ? '#c98a4a' : '#f6f2e8';
  const peck = Math.floor(step) % 3 === 0 ? 1 : 0;
  rect(g, 'rgba(12,14,26,0.3)', x - 2, y, 5, 1);
  px(g, '#e8a02e', x - 1, y - 1);
  px(g, '#e8a02e', x + 1, y - 1);
  rect(g, body, x - 2, y - 5, 5, 4);
  rect(g, shade(body, 0.82), x - 2 - f, y - 5, 2, 2);            // tail
  rect(g, body, x + f * 2 - (f < 0 ? 1 : 0), y - 7 + peck, 2, 3);  // head
  px(g, '#e23b2e', x + f * 2, y - 8 + peck);                     // comb
  px(g, '#e8a02e', x + f * 4 - (f < 0 ? 1 : 0), y - 6 + peck);   // beak
  px(g, '#1a1410', x + f * 3 - (f < 0 ? 1 : 0), y - 7 + peck);
}

export function drawPig(g, x, y, facing, step) {
  const f = facing < 0 ? -1 : 1, trot = Math.floor(step) & 1;
  ellipse(g, 'rgba(12,14,26,0.3)', x, y, 7, 1);
  for (const dx of trot ? [-5, -1, 2, 5] : [-4, -2, 3, 4]) rect(g, '#d98a98', x + dx, y - 3, 1, 3);
  rect(g, '#f2a8b4', x - 6, y - 9, 12, 6);
  rect(g, '#f8c0c8', x - 6, y - 9, 12, 2);
  rect(g, '#d98a98', x - 6, y - 4, 12, 1);
  rect(g, '#f2a8b4', x + f * 6 - (f < 0 ? 3 : 0), y - 10, 4, 5);                  // head
  rect(g, '#e08a98', x + f * 9 - (f < 0 ? 1 : 0), y - 8, 2, 2);                   // snout
  px(g, '#1a1410', x + f * 7, y - 9);
  px(g, '#d98a98', x + f * 6, y - 11);                                            // ear
  px(g, '#e08a98', x - f * 7, y - 8);                                             // curly tail
  px(g, '#e08a98', x - f * 8, y - 9);
}
