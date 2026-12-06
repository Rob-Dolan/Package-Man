// Seagulls. Perched: (x, y) is where its feet rest. Flying: (x, y) is its body.

import { rect, px, line } from '../pixel.js';

const WHITE = '#f6f6f2', GREY = '#a9b2bf', DARK = '#3a3f4a', BEAK = '#f2a02e';

// facing: 1 looks right, -1 looks left.
export function drawGullPerched(g, x, y, facing, t) {
  const f = facing < 0 ? -1 : 1;
  const bob = Math.floor(t * 1.3) % 5 === 0 ? 1 : 0;
  px(g, BEAK, x - 1, y - 1);
  px(g, BEAK, x + 1, y - 1);
  rect(g, WHITE, x - 3, y - 5, 6, 4);
  rect(g, GREY, x - 3 + (f < 0 ? 1 : 0), y - 5, 5, 2);
  px(g, DARK, x - 4 * f, y - 4);
  rect(g, WHITE, x + (f > 0 ? 1 : -3), y - 8 + bob, 3, 3);
  px(g, DARK, x + 2 * f, y - 7 + bob);
  px(g, BEAK, x + 4 * f, y - 6 + bob);
}

export function drawGullFlying(g, x, y, facing, t) {
  const f = facing < 0 ? -1 : 1;
  const up = Math.floor(t * 9) & 1;
  rect(g, WHITE, x - 3, y - 1, 6, 3);
  rect(g, WHITE, x + (f > 0 ? 2 : -4), y - 2, 3, 2);
  px(g, BEAK, x + 5 * f, y - 1);
  px(g, DARK, x + 3 * f, y - 2);
  px(g, DARK, x - 4 * f, y);
  const wy = up ? -5 : 3;
  for (const s of [-1, 1]) {
    line(g, GREY, x + s, y - 1, x + s * 6, y + wy);
    line(g, WHITE, x + s, y, x + s * 6, y + wy + 1);
    px(g, DARK, x + s * 7, y + wy + (up ? 0 : 1));
  }
}
