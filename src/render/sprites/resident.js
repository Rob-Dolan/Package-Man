// An angry resident (bonus level). (x, y) is the point between the feet.
// state: chase (running, fist up) | furious (hair on fire, bright red face,
// standing and yelling) | caught (standing, telling the driver off) | tired.

import { rect, px, ellipse, shade } from '../pixel.js';

const LOOKS = [
  { robe: '#7a4fa8', skin: '#f0c49a', hair: '#5a3a20' },
  { robe: '#2f8f8a', skin: '#c98e62', hair: '#1f1a18' },
  { robe: '#c8463a', skin: '#f0c49a', hair: '#c9c2b2' },
  { robe: '#3f78c2', skin: '#8a5a3a', hair: '#2a1c14' },
  { robe: '#d8a02e', skin: '#e0a878', hair: '#8a4a2a' },
];
const FLAME = ['#ffe36a', '#ffb02e', '#ff6a2a', '#ffd23a'];

export function drawResident(g, x, y, r, t) {
  const L = LOOKS[r.look % LOOKS.length];
  const f = r.facing < 0 ? -1 : 1;
  const furious = r.state === 'furious', tired = r.state === 'tired';
  const shake = furious ? (Math.floor(t * 18) & 1) : 0;         // trembling with rage
  x += shake;
  ellipse(g, 'rgba(12,14,26,0.3)', x, y, 5, 1);

  // legs and slippers
  if (r.moving && (Math.floor(r.step) & 1)) {
    rect(g, L.skin, x - 3, y - 4, 2, 3);
    rect(g, L.skin, x + 2, y - 4, 2, 2);
    rect(g, '#e879a8', x - 4, y - 1, 3, 1);
    rect(g, '#e879a8', x + 2, y - 2, 3, 1);
  } else {
    rect(g, L.skin, x - 2, y - 4, 2, 3);
    rect(g, L.skin, x + 1, y - 4, 2, 3);
    rect(g, '#e879a8', x - 3, y - 1, 3, 1);
    rect(g, '#e879a8', x + 1, y - 1, 3, 1);
  }
  // dressing gown and belt
  const top = tired ? y - 10 : y - 12;
  rect(g, L.robe, x - 3, top, 7, y - 4 - top);
  rect(g, shade(L.robe, 0.75), x + 2, top, 2, y - 4 - top);
  rect(g, shade(L.robe, 1.3), x - 3, top, 1, y - 4 - top);
  rect(g, '#f6f2e6', x - 3, y - 8, 7, 1);

  // head
  const hy = top - 4;
  const face = furious ? '#ff3424' : tired ? shade(L.skin, 0.95) : '#f08a6a';
  rect(g, face, x - 2, hy, 5, 4);
  if (furious) {
    // hair on fire
    for (let i = -2; i <= 2; i++) {
      const h = 2 + ((Math.floor(t * 12) + i * 3 + 9) % 4);
      for (let k = 0; k < h; k++) px(g, FLAME[(k + i + Math.floor(t * 12) + 8) % 4], x + i, hy - 1 - k);
    }
  } else {
    rect(g, L.hair, x - 2, hy - 2, 5, 2);
    px(g, L.hair, x - 2 * f, hy);
  }
  px(g, '#1a1410', x - 1, hy + 1);
  px(g, '#1a1410', x + 1, hy + 1);
  px(g, '#1a1410', x - 2, hy);                    // scowling brows
  px(g, '#1a1410', x + 2, hy);
  rect(g, '#3a1410', x - 1, hy + 3, furious || r.state === 'caught' ? 3 : 2, 1);

  if (tired) {
    px(g, '#8ecbf0', x + 3 * f, hy);              // out of breath
    px(g, '#8ecbf0', x + 4 * f, hy + 2);
    return;
  }
  // fist in the air
  const bob = Math.floor(t * 8) & 1;
  rect(g, L.robe, x + f * 3 - (f < 0 ? 1 : 0), hy - 1 - bob, 2, 5);
  rect(g, face === '#ff3424' ? '#ff3424' : L.skin, x + f * 3 - (f < 0 ? 1 : 0), hy - 3 - bob, 2, 2);
  // shouting
  if (furious || r.state === 'caught' || Math.floor(t * 6) % 2 === 0) {
    const sx = x + f * 6;
    px(g, '#ffffff', sx, hy + 2);
    px(g, '#ffffff', sx + f * 2, hy);
    px(g, '#ffffff', sx + f * 2, hy + 4);
    if (furious) { px(g, '#ffe36a', sx + f * 4, hy - 2); px(g, '#ffe36a', sx + f * 4, hy + 6); }
  }
}
