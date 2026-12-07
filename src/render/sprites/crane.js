// The crane truck and its wrecking ball (wrecking ball bonus round).
//
// drawCraneTruck: (x, y) is the screen position of the truck's rear-left corner
// at ground level, the same as the van. It has the van's footprint.
// CRANE_TIP is where the chain hangs from, as an offset from the truck's centre.

import { CONFIG } from '../../config.js';
import { poly, quad, seg, rect, px, makeP, line, disc, ellipse } from '../pixel.js';

const C = {
  body: '#e0a628', bodyLit: '#f4c44a', bodyDark: '#b07c1c', sill: '#3a3a44',
  bed: '#5a5f6c', bedHi: '#7a808e', stripe: '#22222a',
  glass: '#a8d6ea', glassDark: '#5a8fb2',
  tire: '#22222a', hub: '#9a9ca6', bumper: '#3a3a44',
  mast: '#c8921e', mastDark: '#8a6414', mastHi: '#f4c44a',
  tail: '#c8362c', tailOn: '#ff7a52', hazard: '#ffb02e',
};

// Where the chain hangs from: across the truck, along it (from its centre) and up.
export const CRANE_TIP = { du: 7, dv: -1, h: 44 };

export function drawCraneTruck(g, x, y, o = {}) {
  const W = CONFIG.van.width, Ln = CONFIG.van.length;
  const B = 3, BED = 9, CAB = 19;
  const P = makeP(x, y - (o.bob || 0));
  const P0 = makeP(x, y);
  const ry = y - (o.bob || 0);

  quad(g, 'rgba(12,14,26,0.32)', P0(4, -5, 0), P0(W + 8, -5, 0), P0(W + 8, Ln - 5, 0), P0(4, Ln - 5, 0));

  // wheels
  rect(g, C.tire, x + 1, y - 5, 4, 5);
  rect(g, C.tire, x + W - 5, y - 5, 4, 5);
  for (const dv of [5, 31]) {
    const a = P0(0, dv + 2, 0), b = P0(0, dv + 8, 0), c = P0(0, dv + 10, 2), d = P0(0, dv + 10, 5);
    const e = P0(0, dv + 8, 7), f = P0(0, dv + 2, 7), h = P0(0, dv, 5), i = P0(0, dv, 2);
    poly(g, C.tire, [...a, ...b, ...c, ...d, ...e, ...f, ...h, ...i]);
    quad(g, C.hub, P0(0, dv + 4, 2), P0(0, dv + 6, 2), P0(0, dv + 6, 5), P0(0, dv + 4, 5));
  }

  // flat bed (rear two thirds) and its left side
  const cab0 = Ln - 16;
  quad(g, C.bedHi, P(0, 0, B), P(0, cab0, B), P(0, cab0, BED), P(0, 0, BED));
  quad(g, C.sill, P(0, 0, B), P(0, cab0, B), P(0, cab0, B + 2), P(0, 0, B + 2));
  for (let dv = 2; dv < cab0 - 2; dv += 6) {                      // hazard stripes along the bed
    quad(g, dv % 12 < 6 ? C.body : C.stripe, P(0, dv, B + 3), P(0, dv + 6, B + 3), P(0, dv + 6, BED - 1), P(0, dv, BED - 1));
  }
  rect(g, C.bed, x, ry - BED, W, BED - B);                         // rear face
  rect(g, C.stripe, x + 2, ry - BED + 2, W - 4, 2);
  rect(g, o.braking ? C.tailOn : C.tail, x + 1, ry - BED + 1, 2, 3);
  rect(g, o.braking ? C.tailOn : C.tail, x + W - 3, ry - BED + 1, 2, 3);
  rect(g, C.bumper, x - 1, ry - B - 1, W + 2, 2);
  quad(g, C.bed, P(0, 0, BED), P(W, 0, BED), P(W, cab0, BED), P(0, cab0, BED));     // bed top
  quad(g, C.bedHi, P(3, 4, BED), P(W - 3, 4, BED), P(W - 3, cab0 - 3, BED), P(3, cab0 - 3, BED));

  // cab at the front
  quad(g, C.bodyLit, P(0, cab0, B), P(0, Ln, B), P(0, Ln, CAB), P(0, cab0, CAB));
  quad(g, C.sill, P(0, cab0, B), P(0, Ln, B), P(0, Ln, B + 2), P(0, cab0, B + 2));
  quad(g, C.glassDark, P(0, cab0 + 3, 11), P(0, Ln - 3, 11), P(0, Ln - 3, CAB - 2), P(0, cab0 + 3, CAB - 2));
  quad(g, C.glass, P(0, cab0 + 3, 14), P(0, Ln - 7, 14), P(0, Ln - 7, CAB - 2), P(0, cab0 + 3, CAB - 2));
  { const q = P(0, cab0, BED); rect(g, C.body, q[0], q[1] - (CAB - BED), W, CAB - BED); }                // back of the cab
  quad(g, C.body, P(0, cab0, CAB), P(W, cab0, CAB), P(W, Ln, CAB), P(0, Ln, CAB));
  quad(g, C.bodyLit, P(3, cab0 + 3, CAB), P(W - 3, cab0 + 3, CAB), P(W - 3, Ln - 3, CAB), P(3, Ln - 3, CAB));
  { const q = P(W / 2, cab0 + 8, CAB); rect(g, C.hazard, q[0] - 1, q[1] - 2, 3, 2); }                    // beacon
  { const q = P(0, Ln - 1, 5); px(g, '#fff3c0', q[0], q[1]); }
  if (o.hazards != null && o.hazards < 0.5) {
    rect(g, C.hazard, x, ry - BED - 1, 3, 2);
    rect(g, C.hazard, x + W - 3, ry - BED - 1, 3, 2);
  }

  // crane: a turret on the bed, a lattice mast and a short jib out to the side
  const mu = W / 2 - 2, mv = Ln / 2 - 3;
  { const a = P(mu - 4, mv - 5, BED); rect(g, C.mastDark, a[0], a[1] - 6, 12, 6); rect(g, C.mast, a[0], a[1] - 6, 12, 2); }
  const foot = P(mu, mv, BED + 6), top = P(mu, mv, CRANE_TIP.h + 2);
  rect(g, C.mastDark, foot[0], top[1], 4, foot[1] - top[1]);
  rect(g, C.mastHi, foot[0], top[1], 1, foot[1] - top[1]);
  for (let yy = top[1] + 3; yy < foot[1]; yy += 4) {              // lattice bracing
    px(g, C.stripe, foot[0] + 1 + ((yy >> 2) & 1), yy);
    px(g, C.stripe, foot[0] + 2 - ((yy >> 2) & 1), yy + 2);
  }
  const tip = P(W / 2 + CRANE_TIP.du, Ln / 2 + CRANE_TIP.dv, CRANE_TIP.h);
  line(g, C.mastDark, top[0] + 1, top[1] + 1, tip[0], tip[1] + 1);
  line(g, C.mast, top[0] + 1, top[1], tip[0], tip[1]);
  line(g, C.mastHi, top[0] + 1, top[1] - 1, tip[0], tip[1] - 1);
  rect(g, C.stripe, tip[0] - 1, tip[1] - 1, 3, 3);
}

// The ball on its chain. (tx, ty) is the tip of the jib, (bx, by) the centre of
// the ball, and groundY the ground beneath it.
export function drawWreckingBall(g, tx, ty, bx, by, groundY, radius) {
  ellipse(g, 'rgba(12,14,26,0.34)', bx + 2, groundY, radius + 1, Math.max(1, Math.round(radius / 3)));
  const n = Math.max(2, Math.round(Math.hypot(bx - tx, by - radius - ty) / 2));
  for (let i = 0; i <= n; i++) {                                 // chain links
    const t = i / n;
    px(g, i & 1 ? '#c9c2b2' : '#5a5f6c', tx + (bx - tx) * t, ty + (by - radius - ty) * t);
  }
  disc(g, '#22242c', bx, by, radius);
  disc(g, '#3a3f4a', bx - 1, by - 1, radius - 1);
  disc(g, '#5a6070', bx - 2, by - 2, Math.max(1, radius - 3));
  px(g, '#c9d0dc', bx - 3, by - 3);
  rect(g, '#22242c', bx - 1, by - radius - 1, 3, 2);             // the shackle
}
