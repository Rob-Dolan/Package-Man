// The delivery driver on foot. (x, y) is the point between the feet.

import { pixmap, cached, blit, ellipse, px } from '../pixel.js';

const PAL = {
  k: '#2a1c12', c: '#7a4b26', C: '#55331a', s: '#f0c090', e: '#3a2616',
  u: '#8a5a30', U: '#6a4222', a: '#2fa39a', p: '#5a3a1e', w: '#f2efe6', b: '#2b2b33',
};
const BOX = {
  regular: { k: '#5a3a1e', b: '#dcab66', d: '#b8843f', t: '#f3e6bc' },
  fragile: { k: '#7a2a22', b: '#f6f2e8', d: '#d3cdbf', t: '#e23b2e' },
};

const TORSO = {
  side: [
    '..kkkk...',
    '.kcccck..',
    '.kccccCCk',
    '.kssssk..',
    '.ksssek..',
    '..ksssk..',
    '.kuuuuk..',
    '.kuUuuk..',
    '.kuUuuk..',
    '.kuuuuk..',
    '.kppppk..',
    '.kppppk..',
  ],
  down: [
    '..kkkkk..',
    '.kccccck.',
    '.kCCCCCk.',
    '.ksssssk.',
    '.ksesesk.',
    '..ksssk..',
    '.kuuuuuk.',
    'kuuuuuuuk',
    'kuuuuuuuk',
    '.kuuuuuk.',
    '.kpppppk.',
    '.kpppppk.',
  ],
  up: [
    '..kkkkk..',
    '.kccccck.',
    '.kccccck.',
    '.kCCCCCk.',
    '.ksssssk.',
    '..ksssk..',
    '.kuuuuuk.',
    'kuuaaauuk',
    'kuuaaauuk',
    '.kuuuuuk.',
    '.kpppppk.',
    '.kpppppk.',
  ],
};

const LEGS = {
  side: [
    ['..ss.ss..', '..ww.ww..', '..bb.bbb.'],
    ['.ss...ss.', '.ww...ww.', '.bb...bbb'],
    ['...sss...', '...www...', '...bbbb..'],
  ],
  front: [
    ['..ss.ss..', '..ww.ww..', '..bb.bb..'],
    ['..ss.ss..', '..ww.bb..', '..bb.....'],
    ['..ss.ss..', '..bb.ww..', '.....bb..'],
  ],
};

const BOX_ROWS = [
  'kkkkkk',
  'kbbtbk',
  'kbbtbk',
  'kddtdk',
  'kkkkkk',
];

function body(view, frame) {
  return cached(`driver:${view}:${frame}`, () => {
    const legs = (view === 'side' ? LEGS.side : LEGS.front)[frame];
    return pixmap([...TORSO[view], ...legs], PAL);
  });
}
const boxSprite = (fragile) => cached(`driver:box:${fragile ? 1 : 0}`, () => pixmap(BOX_ROWS, BOX[fragile ? 'fragile' : 'regular']));

// facing: right | left | up | down. carrying: null | 'regular' | 'fragile'.
export function drawDriver(g, x, y, facing, step, moving, carrying, stunned, t) {
  const view = facing === 'up' ? 'up' : facing === 'down' ? 'down' : 'side';
  const frame = moving ? 1 + (Math.floor(step) & 1) : 0;
  const sprite = body(view, frame);
  const top = y - 15 - (moving && frame === 2 ? 1 : 0);
  ellipse(g, 'rgba(12,14,26,0.32)', x, y, 4, 1);

  const box = carrying ? boxSprite(carrying === 'fragile') : null;
  if (box && view === 'up') blit(g, box, x - 1, top + 4);          // peeks over the shoulder
  blit(g, sprite, x - 4, top, facing === 'left');
  if (box && view === 'side') blit(g, box, facing === 'left' ? x - 8 : x + 2, top + 6);
  if (box && view === 'down') blit(g, box, x - 3, top + 7);

  if (stunned) {
    for (let i = 0; i < 3; i++) {
      const a = t * 9 + (i * Math.PI * 2) / 3;
      px(g, i === 0 ? '#ffffff' : '#ffe36a', x + Math.cos(a) * 6, top - 3 + Math.sin(a) * 2);
    }
  }
}
