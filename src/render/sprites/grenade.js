// A grenade in flight, and the little fires left where one has landed.

import { rect, px, ellipse } from '../pixel.js';

// (x, y) is the grenade's centre on screen; (x, groundY) is the point below it.
export function drawGrenade(g, x, y, groundY, spin) {
  const lift = Math.max(0, groundY - y);
  const r = lift > 40 ? 1 : 2;
  ellipse(g, 'rgba(12,14,26,0.3)', x, groundY, r + 1, 1);
  rect(g, '#2f4a2c', x - 2, y - 2, 5, 5);
  rect(g, '#46703f', x - 1, y - 3, 3, 1);
  rect(g, '#46703f', x - 1, y + 3, 3, 1);
  px(g, '#7fb06a', x - 1, y - 1);
  // the lever and pin turn with the spin
  const f = Math.floor(spin) & 3;
  const [dx, dy] = [[0, -4], [3, -2], [0, 4], [-3, -2]][f];
  px(g, '#c9c2b2', x + dx, y + dy);
  px(g, '#8f8a7a', x + Math.sign(dx || 1), y - 4);
}

const FLAME = ['#fff6c0', '#ffe36a', '#ffb02e', '#ff6a2a'];

// A small fire burning where a grenade hit. (x, y) is its base.
export function drawFire(g, x, y, t, seed) {
  for (let i = -2; i <= 2; i++) {
    const h = 2 + ((Math.floor(t * 11) + i * 5 + seed) % 4) - Math.abs(i);
    for (let k = 0; k < h; k++) px(g, FLAME[Math.min(3, k + (Math.abs(i) > 1 ? 1 : 0))], x + i, y - k);
  }
}
