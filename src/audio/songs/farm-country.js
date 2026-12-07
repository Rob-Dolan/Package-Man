// "Barnyard Breakdown": Farm Country, level 4. A hoedown in A: fiddle over a
// rolling banjo and a boom-chick bass, with woodblocks for the clip-clop.
// In the second half the banjo takes the tune and the fiddle holds chords.
// Second time round a whistle takes the fiddle's part.

import { CONFIG } from '../../config.js';

export default {
  id: 'farm-country',
  name: 'BARNYARD BREAKDOWN',
  key: 'A major',
  tempo: CONFIG.music.songs['farm-country'].tempo,
  parts: {
    lead: { inst: 'fiddle', octave: 4, step: 2, gate: 0.95 },
    harmony: { inst: 'banjo', octave: 4, step: 1, gate: 1, vol: 0.7 },
    bass: { inst: 'triangle', octave: 2, step: 4, gate: 0.6 },
    layer: { inst: 'whistle', octave: 4, step: 2, vol: 0.6 },
  },
  sections: {
    A: {
      chords: ['1', '1', '4', '1', '1', '1', '5', '1'],
      lead: [
        "1 3:1 5:1 6 5 3 5:1 6:1 1' 6",
        "5 3 1 3 5:4 -:2 5:1 6:1",
        "1' 6:1 1':1 2' 1' 6 4 6:4",
        "5 6:1 5:1 3 1 3:4 -:2 3:1 5:1",
        "1 3:1 5:1 6 5 3 5:1 6:1 1' 2'",
        "3' 2' 1' 6 5 6 1':4",
        "2' 7:1 2':1 3' 2' 7 5 7 2'",
        "1' 6 5 3 1:4 -:4",
      ],
      harmony: ["r t f r' t f r' f r t f r' t f r' f"],
      bass: ['r f, r f,'],
      layer: ["f:4 t':4 r':4 t':4"],
      drums: ['hoedown', 'hoedown', 'hoedown', 'hoedownFill'],
    },
    B: {
      chords: ['4', '1', '4', '5', '4', '1', '5', '1'],
      inst: { lead: 'banjo', harmony: 'fiddle' },
      lead: [
        "@1 4 6 1' 6 4 6 1' 6 4 6 1' 6 2' 1' 6 4",
        "@1 3 5 1' 5 3 5 1' 5 3 5 1' 5 6 5 3 1",
        "@1 4 6 1' 6 2' 1' 6 4 6 1' 4' 1' 2' 1' 6 4",
        "@1 5 7 2' 7 5 7 2' 7 3' 2' 7 5 7 5 2 5,",
        "@1 4 6 1' 6 4 6 1' 6 4 6 1' 6 2' 1' 6 4",
        "@1 1' 5 3 5 1' 5 3 5 6 5 3 5 6 5 3 1",
        "@1 2' 7 5 7 2' 7 5 7 3' 2' 7 2' 3' 2' 7 5",
        "1' 5 3 5 1:4 -:2 5,:1 6,:1",
      ],
      harmony: ['@8 r+f r+t'],
      bass: ['r f, r f,'],
      layer: ["r':4 f:4 t':4 f:4"],
      drums: ['stomp', 'stomp', 'stomp', 'stompFill'],
    },
  },
  order: ['A', 'B', { s: 'A', inst: { lead: 'whistle' } }, 'B'],
};
