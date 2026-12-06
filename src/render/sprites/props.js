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
