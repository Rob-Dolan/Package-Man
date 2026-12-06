// Neighbourhood dogs. (x, y) is the point under the dog's body.

import { pixmap, cached, blit, ellipse, px } from '../pixel.js';

const COATS = [
  { k: '#2a1c12', f: '#b9783e', w: '#e6c79a', e: '#1a120c', n: '#1a120c' },
  { k: '#1c1c22', f: '#f1ede2', w: '#ffffff', e: '#1a120c', n: '#1a120c' },
  { k: '#2a1c12', f: '#e3b04f', w: '#f6dc9a', e: '#1a120c', n: '#1a120c' },
  { k: '#15151a', f: '#55555f', w: '#9a9aa6', e: '#f6dc9a', n: '#15151a' },
];

// All frames face right.
const RUN_A = [
  '.........k.k.',
  'k.......kfkfk',
  'fk......kffek',
  '.kkkkkkkkfffn',
  '.kfffffffffk.',
  '.kffwwwwfffk.',
  '.kfkkkkkkfk..',
  '.kfk....kfk..',
  '.kk.....kk...',
];
const RUN_B = [
  '.........k.k.',
  '........kfkfk',
  'kk......kffek',
  'ffkkkkkkkfffn',
  '.kfffffffffk.',
  '.kffwwwwfffk.',
  'kfkkkkkkkkfk.',
  'kk........kfk',
  '...........kk',
];
const SIT = [
  '......k.k....',
  '.....kfkfk...',
  '.....kffek...',
  '.....kfffn...',
  '....kffffk...',
  '...kfffwwk...',
  '..kffffwwk...',
  'k.kfffkfwk...',
  'fkkkkkkkkk...',
];

const frame = (name, rows, coat) => cached(`dog:${name}:${coat}`, () => pixmap(rows, COATS[coat]));

// facing: 1 right, -1 left. state: idle | chase | rest | return.
export function drawDog(g, x, y, dog, t) {
  const coat = dog.coat % COATS.length;
  ellipse(g, 'rgba(12,14,26,0.3)', x, y, 5, 1);
  let sprite;
  if (dog.moving) sprite = Math.floor(dog.step) & 1 ? frame('runA', RUN_A, coat) : frame('runB', RUN_B, coat);
  else sprite = frame('sit', SIT, coat);
  const hop = dog.state === 'rest' && Math.floor(t * 6) % 2 === 0 ? 1 : 0;
  blit(g, sprite, x - 6, y - 8 - hop, dog.facing < 0);
  if (dog.state === 'chase' || dog.state === 'rest') {       // bark lines
    if (Math.floor(t * 8) % 2 === 0) {
      const fx = x + dog.facing * 9;
      px(g, '#ffffff', fx, y - 8);
      px(g, '#ffffff', fx + dog.facing * 2, y - 6);
      px(g, '#ffffff', fx, y - 4);
    }
  }
}
