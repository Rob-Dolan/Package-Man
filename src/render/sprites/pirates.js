// Porch Pirate Payback sprites: the four kinds of masked thief, the three kinds
// of bystander. People are drawn with (x, y) between
// their feet.

import { rect, px, ellipse, shade } from '../pixel.js';

const SKIN = ['#f0c49a', '#c98e62', '#8a5a3a', '#e0a878'];

// Each look: top, legs and hat colours, and what marks that kind out.
const LOOKS = {
  // thieves: all masked, all carrying a parcel
  jogger: { top: '#6a6f7c', legs: '#2f2f3a', hat: '#22222a', mask: true, parcel: true },
  sprinter: { top: '#c8362c', legs: '#c8362c', hat: '#22222a', mask: true, parcel: true, stripe: '#f6f2e6', lean: true },
  zigzagger: { top: '#7a4fa8', legs: '#2f2f3a', hat: '#3fb58a', mask: true, parcel: true, bands: '#3fb58a' },
  scooter: { top: '#2f2f3a', legs: '#4a4f5a', hat: '#e8862e', mask: true, parcel: true, scooter: true },
  // bystanders: no mask, no parcel
  bystanderJogger: { top: '#f4d03a', legs: '#e879a8', hat: null, band: '#ffffff' },
  dogWalker: { top: '#3f8f5a', legs: '#5a4636', hat: '#8a5a3a', dog: true },
  mailCarrier: { top: '#3f6fb0', legs: '#2f4a7a', hat: '#2f4a7a', bag: true },
};

function person(g, x, y, L, skin, f, stride, tumbling) {
  if (L.scooter) {                               // the scooter: deck, wheels, handlebar
    rect(g, '#9aa0aa', x - 6, y - 1, 13, 1);
    px(g, '#22222a', x - 6, y);
    px(g, '#22222a', x + 6, y);
    rect(g, '#9aa0aa', x + f * 5, y - 11, 1, 10);
    rect(g, '#22222a', x + f * 4, y - 12, 3, 1);
    y -= 1;
  }
  // legs
  if (L.scooter) {
    rect(g, L.legs, x - 2, y - 5, 2, 5);
    rect(g, L.legs, x + 1, y - 4, 2, 4);
  } else if (stride) {
    rect(g, L.legs, x - 3, y - 5, 2, 5);
    rect(g, L.legs, x + 2, y - 5, 2, 4);
  } else {
    rect(g, L.legs, x - 2, y - 5, 2, 4);
    rect(g, L.legs, x + 1, y - 5, 2, 5);
  }
  const lean = L.lean ? f : 0;
  // body
  rect(g, L.top, x - 3 + lean, y - 12, 7, 7);
  rect(g, shade(L.top, 0.75), x + (f > 0 ? -3 : 3) + lean, y - 12, 1, 7);
  if (L.stripe) rect(g, L.stripe, x + lean, y - 12, 1, 7);
  if (L.bands) { rect(g, L.bands, x - 3 + lean, y - 11, 7, 1); rect(g, L.bands, x - 3 + lean, y - 8, 7, 1); }
  if (L.bag) {                                   // a navy mail bag on the hip, letters poking out (nothing like a parcel)
    rect(g, '#1c2c4c', x - f * 3 - 1 + lean, y - 8, 4, 4);
    rect(g, '#f6f2e6', x - f * 3 + lean, y - 9, 2, 1);
    rect(g, '#1c2c4c', x - 2 + lean, y - 12, 5, 1);
  }
  // head
  const hx = x - 2 + lean * 2;
  rect(g, skin, hx, y - 17, 5, 5);
  if (L.hat) rect(g, L.hat, hx, y - 18, 5, 2);
  if (L.scooter) rect(g, L.hat, hx - 1, y - 19, 7, 2);          // helmet
  if (L.band) rect(g, L.band, hx, y - 16, 5, 1);
  if (L.bag) rect(g, L.hat, hx + (f > 0 ? 3 : -1), y - 17, 3, 1);   // cap peak
  if (L.mask) {                                  // a black band across the eyes
    rect(g, '#15131d', hx, y - 15, 5, 2);
    px(g, '#ffffff', hx + 1, y - 15);
    px(g, '#ffffff', hx + 3, y - 15);
  } else {
    px(g, '#1a1410', hx + 1, y - 15);
    px(g, '#1a1410', hx + 3, y - 15);
    px(g, '#a0453a', hx + 2, y - 13);
  }
  // the stolen parcel, hugged to the chest
  if (L.parcel && !tumbling) {
    rect(g, '#b8843f', x + f * 2 - 2 + lean, y - 11, 6, 5);
    rect(g, '#dcab66', x + f * 2 - 2 + lean, y - 11, 6, 2);
    rect(g, '#f3e6bc', x + f * 2 + lean, y - 11, 1, 5);
  }
}

// r: a thief or a bystander from game/pirates.js. isThief picks the look.
export function drawRunner(g, x, y, r, t, isThief) {
  const key = isThief ? r.type : r.type === 'jogger' ? 'bystanderJogger' : r.type;
  const L = LOOKS[key], skin = SKIN[r.look % SKIN.length], f = r.facing < 0 ? -1 : 1;
  ellipse(g, 'rgba(12,14,26,0.3)', x, y, 5, 1);

  if (r.state !== 'run') {
    // Sent flying: rolling over and over, then flat out and seeing stars.
    const roll = r.state === 'tumble' ? Math.floor(r.step) % 4 : 1;
    g.save();
    g.translate(x, y - 6);
    g.rotate([0, Math.PI / 2, Math.PI, -Math.PI / 2][roll]);
    person(g, 0, 8, L, skin, f, 0, true);
    g.restore();
    for (let i = 0; i < 3; i++) {
      const a = t * 6 + i * 2.1;
      px(g, i === 1 ? '#ffffff' : '#ffe36a', x + Math.cos(a) * 7, y - 15 + Math.sin(a) * 2);
    }
    return;
  }
  if (L.dog) {                                   // a small dog trotting on a lead
    const dx = x - f * 9, hop = Math.floor(r.step) & 1;
    rect(g, '#e3b04f', dx - 3, y - 4 - hop, 6, 3);
    rect(g, '#e3b04f', dx - f * 3 - (f < 0 ? 1 : 0) + f * 6, y - 6 - hop, 2, 2);
    px(g, '#2a1c12', dx - 2, y - 1);
    px(g, '#2a1c12', dx + 2, y - 1);
    for (let k = 1; k < 5; k++) px(g, '#c8463a', x - f * k * 2, y - 8 + k);
  }
  person(g, x, y, L, skin, f, Math.floor(r.step) & 1, false);
}
