// Drum patterns shared by the songs: one row per drum, one character per step.
// 'x' is a hit, 'X' an accent, 'o' a soft hit, '.' nothing.
//   k kick   s snare   b brushed snare   h closed hat   o open hat   y crash
//   t high tom   l low tom   r rim click   c clap   a shaker   m tambourine
//   w / v woodblock high / low   j sleigh bells

export const DRUM_PATTERNS = {
  // --- title ---
  march:     { k: 'x.......x.......', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' },
  marchFill: { k: 'x.......x.......', s: '....x.....x.xxxx', h: 'x.x.x.x.x.......' },
  soft:      { k: 'x...............', r: '....x.......x...', h: 'o...o...o...o...' },
  // --- tutorial ---
  easy:      { k: 'x.........x.....', r: '....x.......x...', a: 'o.o.o.o.o.o.o.o.' },
  easyB:     { k: 'x...............', a: 'o.o.o.o.o.o.o.o.' },
  // --- scorecard (swung) ---
  swing:     { k: 'x.......o.......', r: '....x.......x...', h: 'x...x.o.x...x.o.' },
  swingB:    { k: 'x.....o.x.......', b: '....x.......x...', h: 'x...x.o.x...x.o.' },
  // --- Maple Heights ---
  rock:      { k: 'x.......x.x.....', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' },
  rockFill:  { k: 'x.......x.......', s: '....x.......xxxx', h: 'x.x.x.x.x.x.....' },
  drive:     { k: 'x..x..x.x..x..x.', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' },
  driveFill: { k: 'x..x..x.x..x....', s: '....x.....x.x.xx', h: 'x.x.x.x.x.......' },
  // --- Beach Town ---
  surf:      { k: 'x.......x.x.....', s: '....x.x.....x...', h: 'x.x.x.x.x.x.x.x.' },
  surfFill:  { k: 'x.......x.......', s: '....x.x.........', t: '........xxxx....', l: '............xxxx' },
  surfB:     { k: 'x.......x.......', s: '....x.......x.x.', o: 'x...x...x...x...', h: '..x...x...x...x.' },
  surfBFill: { k: 'x.......x.......', s: '....x.......xxxx', t: '........x.x.....', o: 'x...x...........' },
  // --- Christmas Village (12 steps: four beats of three) ---
  sleigh:     { j: 'x.ox.ox.ox.o', k: 'x.....x.....', b: '...x.....x..' },
  sleighSoft: { j: 'x..x..x..x..', k: 'x...........' },
  // --- Farm Country ---
  hoedown:     { k: 'x.......x.......', b: '....x.......x...', w: 'x...x...x...x...', v: '..x...x...x...x.' },
  hoedownFill: { k: 'x.......x.......', b: '....x.......x...', w: 'x...x...x...x...', v: '..x...x...x...x.', s: '............o.xx' },
  stomp:       { k: 'x.......x.......', c: '....x.......x...', m: 'x.o.x.o.x.o.x.o.' },
  stompFill:   { k: 'x.......x.x.....', c: '....x.......x.x.', m: 'x.o.x.o.x.o.x.o.' },
  // --- Haunted Hollow (12 steps: a waltz, three beats of four) ---
  bones:     { k: 'x...........', w: '....x...o...', v: '......o...o.', a: 'o...o...o...' },
  bonesB:    { k: 'x.....o.....', b: '....x...x...', w: '..o...o...o.' },
  bonesFill: { k: 'x...........', w: '....x.x.....', v: '........x.xx', l: '..........o.' },
  // --- bonus rounds ---
  bounce:  { k: 'x.....x.x.......', r: '....x.......x...', a: 'o.ooo.ooo.ooo.oo' },
  bounceB: { k: 'x.......x.....x.', r: '....x.......x...', a: 'o.ooo.ooo.ooo.oo', o: '..............o.' },
};
