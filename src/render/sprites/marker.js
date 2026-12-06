// Markers that show which houses get a delivery, plus small HUD icons.

import { pixmap, cached, blit, rect, disc, line } from '../pixel.js';
import { drawText, textWidth } from '../font.js';

const ARROW = [
  '..kkkkk..',
  '..khyyk..',
  '..khyyk..',
  '..khyyk..',
  'kkkhyykkk',
  'khhyyyyyk',
  '.khyyyyk.',
  '..khyyk..',
  '...khk...',
  '....k....',
];
const SMALL_ARROW = [
  '.kkk.',
  '.kyk.',
  'kkykk',
  'kyyyk',
  '.kyk.',
  '..k..',
];
const ARROW_PAL = {
  regular: { k: '#3a2a10', y: '#ffd23a', h: '#fff2a0' },
  fragile: { k: '#4a0f0c', y: '#ff4a3a', h: '#ffa08e' },
  dim: { k: '#2a2a34', y: '#d8d2c0', h: '#ffffff' },
  dimFragile: { k: '#4a0f0c', y: '#ff8a7a', h: '#ffffff' },
};

// The red FRAGILE badge, used on houses and in the HUD. (x, y) is its top-left.
export function drawFragileBadge(g, x, y, blink) {
  const w = textWidth('FRAGILE', { font: 'small' }) + 6;
  rect(g, '#4a0f0c', x - 1, y - 1, w + 2, 11);
  rect(g, blink ? '#ff4a3a' : '#d0281e', x, y, w, 9);
  rect(g, '#ffffff', x, y, w, 1);
  rect(g, '#ffffff', x, y + 8, w, 1);
  drawText(g, 'FRAGILE', x + 3, y + 2, '#ffffff', { font: 'small' });
  return w;
}
export const FRAGILE_BADGE_W = textWidth('FRAGILE', { font: 'small' }) + 6;

// Marker over the next delivery house: a bobbing arrow, with a FRAGILE badge
// above it when the package must be carried. (x, y) is the arrow's tip.
export function drawTargetMarker(g, x, y, t, fragile) {
  const bob = Math.round(Math.sin(t * 7) * 2);
  const kind = fragile ? 'fragile' : 'regular';
  const sprite = cached(`arrow:${kind}`, () => pixmap(ARROW, ARROW_PAL[kind]));
  blit(g, sprite, x - 4, y - 10 + bob);
  if (fragile) drawFragileBadge(g, x - Math.floor(FRAGILE_BADGE_W / 2), y - 23 + bob, Math.floor(t * 4) % 2 === 0);
}

// Marker over delivery houses further up the street.
export function drawUpcomingMarker(g, x, y, fragile) {
  const kind = fragile ? 'dimFragile' : 'dim';
  const sprite = cached(`arrowSmall:${kind}`, () => pixmap(SMALL_ARROW, ARROW_PAL[kind]));
  blit(g, sprite, x - 2, y - 6);
}

// Tick or cross left over a house once its delivery is settled.
export function drawResultMarker(g, x, y, good) {
  disc(g, '#15131d', x, y - 5, 5);
  if (good) {
    line(g, '#5fe06a', x - 3, y - 5, x - 1, y - 3);
    line(g, '#5fe06a', x - 1, y - 3, x + 3, y - 7);
    line(g, '#b6ffbc', x - 3, y - 6, x - 1, y - 4);
  } else {
    line(g, '#ff5a4a', x - 2, y - 7, x + 2, y - 3);
    line(g, '#ff5a4a', x + 2, y - 7, x - 2, y - 3);
  }
}

// --- HUD icons --------------------------------------------------------------
const PKG_ICON = [
  '.kkkkkk.',
  'kbbttbbk',
  'kbbttbbk',
  'kddttddk',
  'kddttddk',
  'kddttddk',
  '.kkkkkk.',
];
const FLAME = [
  '...o...',
  '..oo...',
  '..oyo..',
  '.oyyo.o',
  '.oyyyoo',
  'oyywyyo',
  'oywwyyo',
  '.oyyyo.',
];

export function drawPackageIcon(g, x, y, fragile) {
  const pal = fragile
    ? { k: '#7a2a22', b: '#f6f2e8', d: '#d3cdbf', t: '#e23b2e' }
    : { k: '#5a3a1e', b: '#dcab66', d: '#b8843f', t: '#f3e6bc' };
  blit(g, cached(`icon:pkg:${fragile ? 1 : 0}`, () => pixmap(PKG_ICON, pal)), x, y);
}

export function drawFlameIcon(g, x, y, lit) {
  const pal = lit
    ? { o: '#ff7a1a', y: '#ffd23a', w: '#fff6c0' }
    : { o: '#4a4658', y: '#5c586c', w: '#6e6a80' };
  blit(g, cached(`icon:flame:${lit ? 1 : 0}`, () => pixmap(FLAME, pal)), x, y);
}
