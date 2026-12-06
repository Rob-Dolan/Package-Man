// A group of three carolers standing in the road. (x, y) is the ground point
// under the middle singer.

import { rect, px, ellipse, shade } from '../pixel.js';

const COATS = ['#b8322c', '#2f7f52', '#3a5fa8', '#8a4a9a', '#c8862e'];
const SKIN = ['#f0c49a', '#c98e62', '#8a5a3a'];

function singer(g, x, y, k, sing) {
  const coat = COATS[k % COATS.length], skin = SKIN[k % SKIN.length], hat = COATS[(k + 2) % COATS.length];
  ellipse(g, 'rgba(40,60,96,0.3)', x, y, 4, 1);
  rect(g, '#2f2f3a', x - 2, y - 3, 2, 3);
  rect(g, '#2f2f3a', x + 1, y - 3, 2, 3);
  rect(g, coat, x - 3, y - 11, 7, 8);
  rect(g, shade(coat, 0.75), x + 2, y - 11, 2, 8);
  rect(g, shade(coat, 1.25), x - 3, y - 11, 1, 8);
  rect(g, '#f6f2e6', x - 3, y - 12, 7, 2);                 // scarf
  rect(g, skin, x - 2, y - 16, 5, 4);
  rect(g, hat, x - 2, y - 18, 5, 2);
  px(g, '#ffffff', x, y - 19);                             // bobble
  px(g, '#1a1410', x - 1, y - 15);
  px(g, '#1a1410', x + 1, y - 15);
  if (sing) rect(g, '#5a1f1a', x - 1, y - 14, 2, 2); else px(g, '#5a1f1a', x, y - 13);
  rect(g, '#fbf7ec', x - 2, y - 9, 5, 3);                  // song book
  px(g, '#b8b2a2', x, y - 9);
}

export function drawCarolers(g, x, y, variant, t) {
  const beat = Math.floor(t * 2.4);
  singer(g, x - 8, y - 2, variant, (beat & 1) === 0);
  singer(g, x + 8, y - 2, variant + 2, (beat & 1) === 1);
  singer(g, x, y + 1, variant + 1, (beat % 3) !== 0);
}
