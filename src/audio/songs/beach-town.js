// "Sandbar Shuffle": Beach Town, level 2. Surf: a twangy guitar with a
// spring-tank echo, tremolo-picked runs, chugging rhythm guitar and a
// tom-heavy beat, in E minor. The second half lifts into the relative major.

import { CONFIG } from '../../config.js';

export default {
  id: 'beach-town',
  name: 'SANDBAR SHUFFLE',
  key: 'E minor',
  tempo: CONFIG.music.songs['beach-town'].tempo,
  echo: { beats: 0.5, feedback: 0.28, mix: 0.3 },
  parts: {
    lead: { inst: 'twang', octave: 4, step: 2, gate: 0.85, echo: 0.6 },
    harmony: { inst: 'chug', octave: 3, step: 2, gate: 0.6 },
    bass: { inst: 'triangle', octave: 2, step: 2, gate: 0.8 },
    layer: { inst: 'organ', octave: 4, step: 2, echo: 0.3 },
  },
  sections: {
    A: {
      chords: ['1', '1', '7', '7', '6', '6', '5M', '5M'],
      lead: [
        "1 1 3 5 1':4 7 5",
        "3' 1' 7 5 3:4 -:2 5",
        "7, 7, 2 4 7:4 6 4",
        "2' 7 6 4 2:4 -:2 4",
        "6, 6, 1 3 6:4 5 3",
        "1' 6 5 3 1:4 -:2 3",
        "@1 5' 5' 4' 4' 3' 3' 2' 2' 1' 1' #7 #7 6 6 5 5",
        "5:4 #7 2' 5':4 -:4",
      ],
      harmony: ['r+f r+f r+f r+f r+f r+f r+f r+f'],
      bass: ['r r r r r r f r'],
      layer: ["t:4 f:4 r':4 f:4"],
      drums: ['surf', 'surf', 'surf', 'surf', 'surf', 'surf', 'surf', 'surfFill'],
    },
    B: {
      chords: ['3', '7', '6', '5M', '3', '7', '6|5M', '1'],
      inst: { harmony: 'organ' },
      lead: [
        "5:6 7 3':8",
        "2':6 7 4:8",
        "1':6 6 3:4 5:4",
        "#7:4 2':4 5:4 #7:4",
        "5 7 3':4 2' 7 5:4",
        "4 7 2':4 1' 7 4:4",
        "3 6 1' 3' 2' #7 5 #7",
        "1':6 5 3 5 1:4",
      ],
      harmony: ["r'+t'+f':8 r'+t'+f':8"],
      bass: ["r:4 f r' r:4 f r'"],
      layer: ["r':2 t':2 f':4 t':2 r':2 f:4"],
      drums: ['surfB', 'surfB', 'surfB', 'surfB', 'surfB', 'surfB', 'surfB', 'surfBFill'],
    },
  },
  order: ['A', 'B', 'A', { s: 'B', shift: { lead: 1 } }],
};
