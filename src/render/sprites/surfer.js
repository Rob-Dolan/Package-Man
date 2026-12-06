// A surfer carrying a board across the road. (x, y) is the point between the feet.

import { rect, px, ellipse, shade } from '../pixel.js';

const LOOKS = [
  { skin: '#e0a878', hair: '#5a3a20', shorts: '#3f9ad0', board: '#f4c53a' },
  { skin: '#b97a50', hair: '#1f1a18', shorts: '#e8493c', board: '#fbf7ec' },
  { skin: '#f0c49a', hair: '#e8c060', shorts: '#3fb58a', board: '#e879a8' },
  { skin: '#8a5a3a', hair: '#2a1c14', shorts: '#f4c53a', board: '#3f9ad0' },
];

// dir: -1 walking left (toward the beach), +1 walking right. step: walk phase.
export function drawSurfer(g, x, y, dir, step, variant) {
  const L = LOOKS[variant % LOOKS.length];
  const stride = Math.floor(step) & 1;
  ellipse(g, 'rgba(12,14,26,0.3)', x, y, 5, 1);
  // legs
  if (stride) {
    rect(g, L.skin, x - 3, y - 5, 2, 5);
    rect(g, L.skin, x + 2, y - 5, 2, 4);
  } else {
    rect(g, L.skin, x - 2, y - 5, 2, 4);
    rect(g, L.skin, x + 1, y - 5, 2, 5);
  }
  rect(g, L.shorts, x - 2, y - 8, 5, 3);
  rect(g, shade(L.shorts, 0.75), x - 2, y - 6, 5, 1);
  rect(g, L.skin, x - 2, y - 12, 5, 4);
  rect(g, shade(L.skin, 0.82), x + (dir < 0 ? 2 : -2), y - 12, 1, 4);
  rect(g, L.skin, x - 1, y - 16, 4, 4);
  rect(g, L.hair, x - 1, y - 17, 4, 2);
  px(g, L.hair, x + (dir < 0 ? 2 : -1), y - 15);
  px(g, '#1a1410', x + (dir < 0 ? 0 : 1), y - 14);
  // board under the arm
  rect(g, L.board, x - 8, y - 10, 17, 3);
  px(g, L.board, x - 9, y - 9);
  px(g, L.board, x + 9, y - 9);
  rect(g, shade(L.board, 0.72), x - 7, y - 8, 15, 1);
  rect(g, shade(L.shorts, 1.1), x - 6, y - 9, 13, 1);
  rect(g, L.skin, x, y - 11, 2, 3);
}
