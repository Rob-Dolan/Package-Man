// The player's delivery van: a brown step van with a cream stripe and a teal
// box emblem (original livery, no real company branding).
//
// (x, y) is the screen position of the van's rear-left corner at ground level.
// Options: braking, hazards (blink phase 0..1 or null), bob (0 or 1 pixel).

import { CONFIG } from '../../config.js';
import { poly, quad, seg, rect, px, makeP } from '../pixel.js';

const C = {
  body: '#6a4124', bodyLit: '#855531', bodyDark: '#51311a', sill: '#3f2715',
  roof: '#9a6b3f', roofHi: '#b4844f', roofRib: '#8a5d35',
  stripe: '#f2e4ba', accent: '#2fa39a', accentDark: '#1f7a73',
  glass: '#a8d6ea', glassDark: '#5a8fb2',
  tire: '#22222a', hub: '#9a9ca6', bumper: '#3a3a44', plate: '#ebe8da',
  tail: '#c8362c', tailOn: '#ff7a52', hazard: '#ffb02e',
};

export function drawVan(g, x, y, o = {}) {
  const W = CONFIG.van.width, Ln = CONFIG.van.length;
  const B = 3, T = CONFIG.van.height + 2;
  const P = makeP(x, y - (o.bob || 0));
  const P0 = makeP(x, y);

  // shadow
  quad(g, 'rgba(12,14,26,0.32)', P0(4, -5, 0), P0(W + 8, -5, 0), P0(W + 8, Ln - 5, 0), P0(4, Ln - 5, 0));

  // wheels: two seen from behind, two on the visible left side
  rect(g, C.tire, x + 1, y - 5, 4, 5);
  rect(g, C.tire, x + W - 5, y - 5, 4, 5);
  for (const dv of [5, 31]) {
    const a = P0(0, dv + 2, 0), b = P0(0, dv + 8, 0), c = P0(0, dv + 10, 2), d = P0(0, dv + 10, 5);
    const e = P0(0, dv + 8, 7), f = P0(0, dv + 2, 7), h = P0(0, dv, 5), i = P0(0, dv, 2);
    poly(g, C.tire, [...a, ...b, ...c, ...d, ...e, ...f, ...h, ...i]);
    quad(g, C.hub, P0(0, dv + 4, 2), P0(0, dv + 6, 2), P0(0, dv + 6, 5), P0(0, dv + 4, 5));
  }

  // left side
  quad(g, C.bodyLit, P(0, 0, B), P(0, Ln, B), P(0, Ln, T), P(0, 0, T));
  quad(g, C.sill, P(0, 0, B), P(0, Ln, B), P(0, Ln, B + 2), P(0, 0, B + 2));
  for (const dv of [5, 31]) {      // wheel arches
    quad(g, C.bodyDark, P(0, dv, B + 2), P(0, dv + 10, B + 2), P(0, dv + 10, B + 5), P(0, dv, B + 5));
  }
  quad(g, C.stripe, P(0, 2, 9), P(0, Ln - 15, 9), P(0, Ln - 15, 11), P(0, 2, 11));
  quad(g, C.stripe, P(0, 8, 12), P(0, 22, 12), P(0, 22, T - 1), P(0, 8, T - 1));       // emblem plate
  quad(g, C.accent, P(0, 11, 13), P(0, 19, 13), P(0, 19, T - 2), P(0, 11, T - 2));     // box emblem
  seg(g, C.accentDark, P(0, 16, 14), P(0, 16, T - 2));
  seg(g, C.bodyDark, P(0, Ln - 15, B + 2), P(0, Ln - 15, T));                          // cab door seam
  quad(g, C.glassDark, P(0, Ln - 13, 10), P(0, Ln - 3, 10), P(0, Ln - 3, T - 2), P(0, Ln - 13, T - 2));
  quad(g, C.glass, P(0, Ln - 13, 13), P(0, Ln - 7, 13), P(0, Ln - 7, T - 2), P(0, Ln - 13, T - 2));
  { const q = P(0, Ln - 1, 5); px(g, '#fff3c0', q[0], q[1]); }                         // headlight

  // rear
  const ry = y - (o.bob || 0);
  rect(g, C.body, x, ry - T, W, T - B);
  for (const k of [8, 12, 16]) rect(g, C.bodyDark, x + 2, ry - k, W - 4, 1);
  rect(g, C.bodyDark, x + (W >> 1), ry - T + 2, 1, T - B - 3);
  rect(g, C.stripe, x + (W >> 1) - 4, ry - T + 3, 9, 4);
  rect(g, C.accent, x + (W >> 1) - 2, ry - T + 4, 5, 2);
  px(g, C.roofHi, x + (W >> 1) - 2, ry - 9);
  px(g, C.roofHi, x + (W >> 1) + 2, ry - 9);
  rect(g, o.braking ? C.tailOn : C.tail, x + 1, ry - 9, 2, 4);
  rect(g, o.braking ? C.tailOn : C.tail, x + W - 3, ry - 9, 2, 4);
  rect(g, C.bumper, x - 1, ry - B - 1, W + 2, 2);
  rect(g, C.plate, x + (W >> 1) - 3, ry - B - 1, 7, 2);
  if (o.hazards != null && o.hazards < 0.5) {
    rect(g, C.hazard, x, ry - 11, 3, 2);
    rect(g, C.hazard, x + W - 3, ry - 11, 3, 2);
    const q = P(0, Ln - 2, 8);
    rect(g, C.hazard, q[0], q[1], 2, 2);
  }

  // roof
  quad(g, C.roof, P(0, 0, T), P(W, 0, T), P(W, Ln, T), P(0, Ln, T));
  quad(g, C.roofHi, P(4, 6, T), P(W - 4, 6, T), P(W - 4, Ln - 16, T), P(4, Ln - 16, T));
  for (let dv = 12; dv < Ln - 18; dv += 8) seg(g, C.roofRib, P(4, dv, T), P(W - 5, dv, T));
  quad(g, C.glassDark, P(2, Ln - 5, T), P(W - 2, Ln - 5, T), P(W - 2, Ln - 1, T), P(2, Ln - 1, T));
  seg(g, C.roofHi, P(0, 2, T), P(0, Ln, T));
  rect(g, C.roofHi, x, ry - T, W, 1);
}
