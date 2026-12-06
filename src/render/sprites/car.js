// Cars and trash cans. (x, y) is the screen position of the near-left corner
// at ground level, like the van.

import { quad, seg, rect, px, box, makeP, shade, ellipse, poly } from '../pixel.js';

const GLASS = '#7fb4d6', GLASS_DK = '#3f6c8e', TIRE = '#22222a', HUB = '#9a9ca6';

// oncoming: true when the car drives toward the viewer (we see its front).
export function drawCar(g, x, y, color, oncoming, braking) {
  const W = 20, Ln = 40;
  const P = makeP(x, y);
  const lit = shade(color, 1.12), mid = shade(color, 0.86), top = shade(color, 1.28), dark = shade(color, 0.62);
  const c0 = oncoming ? 13 : 8, c1 = c0 + 20;        // cabin position along the car

  quad(g, 'rgba(12,14,26,0.32)', P(4, -4, 0), P(W + 6, -4, 0), P(W + 6, Ln - 4, 0), P(4, Ln - 4, 0));

  rect(g, TIRE, x + 1, y - 4, 4, 4);
  rect(g, TIRE, x + W - 5, y - 4, 4, 4);

  // body
  quad(g, lit, P(0, 0, 2), P(0, Ln, 2), P(0, Ln, 9), P(0, 0, 9));
  quad(g, dark, P(0, 0, 2), P(0, Ln, 2), P(0, Ln, 3), P(0, 0, 3));
  for (const dv of [4, 27]) {
    quad(g, dark, P(0, dv, 3), P(0, dv + 9, 3), P(0, dv + 9, 6), P(0, dv, 6));
    const a = P(0, dv + 2, 0), b = P(0, dv + 7, 0), c = P(0, dv + 9, 2), d = P(0, dv + 9, 4);
    const e = P(0, dv + 7, 6), f = P(0, dv + 2, 6), h = P(0, dv, 4), i = P(0, dv, 2);
    poly(g, TIRE, [...a, ...b, ...c, ...d, ...e, ...f, ...h, ...i]);
    quad(g, HUB, P(0, dv + 4, 2), P(0, dv + 6, 2), P(0, dv + 6, 4), P(0, dv + 4, 4));
  }
  seg(g, dark, P(0, c0 + 10, 4), P(0, c0 + 10, 9));                   // door seam
  seg(g, top, P(0, 2, 8), P(0, Ln, 8));

  rect(g, mid, x, y - 9, W, 7);
  quad(g, top, P(0, 0, 9), P(W, 0, 9), P(W, Ln, 9), P(0, Ln, 9));
  seg(g, lit, P(W - 1, 2, 9), P(W - 1, Ln, 9));

  // near end: front (oncoming) or rear (parked)
  rect(g, '#3a3a44', x - 1, y - 3, W + 2, 2);
  rect(g, '#ebe8da', x + 7, y - 4, 6, 2);
  if (oncoming) {
    rect(g, '#2a2a32', x + 5, y - 8, 10, 3);
    rect(g, '#fff3c0', x + 1, y - 8, 4, 3);
    rect(g, '#fff3c0', x + W - 5, y - 8, 4, 3);
    px(g, '#ffffff', x + 2, y - 8);
    px(g, '#ffffff', x + W - 4, y - 8);
  } else {
    const tail = braking ? '#ff7a52' : '#c8362c';
    rect(g, tail, x + 1, y - 8, 4, 2);
    rect(g, tail, x + W - 5, y - 8, 4, 2);
    rect(g, dark, x + 6, y - 7, 8, 1);
  }

  // cabin
  box(g, P, 2, c0, 9, W - 4, c1 - c0, 5, top, GLASS_DK, GLASS);
  quad(g, GLASS, P(2, c0 + 2, 10), P(2, c0 + 9, 10), P(2, c0 + 9, 13), P(2, c0 + 2, 13));
  seg(g, lit, P(2, c0 + 10, 9), P(2, c0 + 10, 14));
  { const q = P(2, c0, 9); rect(g, mid, q[0], q[1] - 5, 1, 5); rect(g, mid, q[0] + W - 5, q[1] - 5, 1, 5); }
  { const q = P(4, c0, 13); rect(g, '#cdeaf8', q[0], q[1], 4, 1); }
  quad(g, shade(color, 1.4), P(4, c0 + 3, 14), P(W - 5, c0 + 3, 14), P(W - 5, c1 - 3, 14), P(4, c1 - 3, 14));
}

// A trash can standing in the gutter, or knocked over after a collision.
// (x, y) is the ground point under its centre.
export function drawTrashCan(g, x, y, knocked) {
  if (knocked) {
    ellipse(g, 'rgba(12,14,26,0.3)', x + 1, y, 6, 2);
    rect(g, '#4f6a5a', x - 5, y - 5, 10, 5);
    rect(g, '#6a8a76', x - 5, y - 5, 10, 2);
    rect(g, '#3a4e42', x + 4, y - 5, 1, 5);
    rect(g, '#2a2a32', x - 6, y - 5, 1, 5);
    rect(g, '#3a4e42', x + 7, y - 2, 4, 2);                 // lid
    px(g, '#e8e2cf', x - 8, y - 1);
    px(g, '#c8a05a', x - 9, y - 3);
    px(g, '#e8e2cf', x - 7, y + 1);
    px(g, '#8ab4d0', x - 10, y);
    return;
  }
  ellipse(g, 'rgba(12,14,26,0.3)', x + 2, y, 4, 1);
  rect(g, '#4f6a5a', x - 3, y - 9, 7, 9);
  rect(g, '#6a8a76', x - 3, y - 9, 2, 9);
  rect(g, '#3a4e42', x + 3, y - 9, 1, 9);
  rect(g, '#3a4e42', x - 3, y - 5, 7, 1);
  rect(g, '#2f4036', x - 4, y - 11, 9, 2);
  rect(g, '#587664', x - 4, y - 11, 9, 1);
  rect(g, '#2f4036', x - 1, y - 12, 3, 1);
}
