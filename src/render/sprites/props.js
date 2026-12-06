// Small street props. (x, y) is always the point where the prop meets the ground.

import { rect, px, ellipse, quad, box, makeP, shade } from '../pixel.js';

const SHADOW = 'rgba(14,22,34,0.3)';

export function drawMailbox(g, x, y, color, flagUp) {
  rect(g, SHADOW, x + 1, y, 5, 1);
  rect(g, '#6b4a30', x, y - 7, 2, 7);
  rect(g, '#8a6240', x, y - 7, 1, 7);
  rect(g, color, x - 2, y - 11, 7, 4);
  rect(g, shade(color, 1.3), x - 2, y - 11, 7, 1);
  rect(g, shade(color, 0.7), x - 2, y - 8, 7, 1);
  px(g, shade(color, 0.6), x + 4, y - 10);
  if (flagUp) {
    rect(g, '#e23b2e', x + 5, y - 15, 1, 5);
    rect(g, '#ff6a4a', x + 6, y - 15, 2, 2);
  } else {
    rect(g, '#a8342a', x + 5, y - 10, 3, 1);
  }
}

// dir: -1 the arm reaches left, +1 it reaches right (always over the road).
export function drawLamp(g, x, y, dir) {
  ellipse(g, SHADOW, x + 3, y, 4, 1);
  rect(g, '#2e313a', x - 1, y - 3, 4, 3);
  rect(g, '#3b3f4a', x, y - 38, 2, 36);
  rect(g, '#5a5f6c', x, y - 38, 1, 36);
  rect(g, '#3b3f4a', dir < 0 ? x - 8 : x + 1, y - 39, 9, 2);
  rect(g, '#2e313a', dir < 0 ? x - 11 : x + 8, y - 39, 5, 3);
  rect(g, '#fff0b0', dir < 0 ? x - 10 : x + 9, y - 36, 3, 1);
}

export function drawBench(g, x, y) {
  const P = makeP(x, y);
  quad(g, SHADOW, P(3, -3, 0), P(10, -3, 0), P(10, 17, 0), P(3, 17, 0));
  box(g, P, 0, 0, 3, 6, 18, 1, '#b07a48', '#7a4d2c', '#8f5f37');
  box(g, P, 0, 0, 4, 1, 18, 5, '#b07a48', '#96653a', '#7a4d2c');
  for (const dv of [2, 16]) {
    const q = P(1, dv, 0);
    rect(g, '#2e313a', q[0], q[1] - 3, 1, 3);
    rect(g, '#2e313a', q[0] + 4, q[1] - 3, 1, 3);
  }
}

const BEACH_COLORS = ['#e8493c', '#3f9ad0', '#f4c53a', '#3fb58a', '#e879a8'];

// Beach umbrella planted in the sand.
export function drawUmbrella(g, x, y, variant) {
  const col = BEACH_COLORS[variant % 5];
  ellipse(g, SHADOW, x + 7, y, 9, 3);
  rect(g, '#f2efe6', x, y - 14, 1, 14);
  const rows = [3, 6, 8, 9, 10, 10];
  rows.forEach((half, i) => {
    const yy = y - 20 + i;
    for (let dx = -half; dx <= half; dx++) {
      const stripe = Math.floor((dx + 12) / 4) & 1;
      px(g, stripe ? col : '#fbf7ec', x + dx, yy);
    }
  });
  for (let dx = -10; dx <= 10; dx += 4) rect(g, shade(col, 0.72), x + dx, y - 14, 2, 1);
  px(g, '#f2efe6', x, y - 21);
}

// A beach towel lying on the sand.
export function drawTowel(g, x, y, variant) {
  const col = BEACH_COLORS[(variant + 2) % 5];
  const P = makeP(x, y);
  quad(g, col, P(0, 0, 0), P(9, 0, 0), P(9, 16, 0), P(0, 16, 0));
  for (const dv of [3, 8, 13]) quad(g, '#fbf7ec', P(0, dv, 0), P(9, dv, 0), P(9, dv + 2, 0), P(0, dv + 2, 0));
}

// A surfboard stood up in the sand.
export function drawBoard(g, x, y, variant) {
  const col = BEACH_COLORS[(variant + 1) % 5];
  ellipse(g, SHADOW, x + 4, y, 5, 1);
  rect(g, col, x - 1, y - 17, 4, 17);
  rect(g, col, x, y - 19, 2, 2);
  rect(g, shade(col, 1.35), x - 1, y - 17, 1, 16);
  rect(g, '#fbf7ec', x, y - 18, 2, 18);
  rect(g, shade(col, 0.7), x + 2, y - 16, 1, 16);
}

export function drawHydrant(g, x, y) {
  ellipse(g, SHADOW, x + 2, y, 3, 1);
  rect(g, '#c8372d', x - 1, y - 6, 4, 6);
  rect(g, '#e85a48', x - 1, y - 6, 1, 6);
  rect(g, '#9a2a22', x - 2, y - 1, 6, 1);
  rect(g, '#c8372d', x, y - 8, 2, 2);
  rect(g, '#9a2a22', x - 2, y - 4, 1, 2);
  rect(g, '#9a2a22', x + 3, y - 4, 1, 2);
  px(g, '#f2d7a0', x, y - 4);
}
