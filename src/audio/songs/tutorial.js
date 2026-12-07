// "First Day": Rookie Row, the tutorial street (it stands in for a how-to-play
// screen). Unhurried and friendly: a music box over soft organ chords and a
// shaker, then a whistled middle section in the relative minor. F major.

import { CONFIG } from '../../config.js';

export default {
  id: 'tutorial',
  name: 'FIRST DAY',
  key: 'F major',
  tempo: CONFIG.music.songs.tutorial.tempo,
  parts: {
    lead: { inst: 'musicBox', octave: 5, step: 2, gate: 1 },
    harmony: { inst: 'organ', octave: 4, step: 2, gate: 0.6, vol: 0.7 },
    bass: { inst: 'triangle', octave: 2, step: 2, gate: 0.85, vol: 0.85 },
    layer: { inst: 'glock', octave: 4, step: 4, vol: 0.8 },
  },
  sections: {
    A: {
      chords: ['1', '4', '1', '5', '1', '4', '2|5', '1'],
      lead: [
        "5, 1 3:4 1 3 5:4",
        "6:4 4 6 1':4 6:4",
        "5 3 1:4 3 5 3:4",
        "2:4 5, 7, 2:4 -:4",
        "5, 1 3:4 1 3 5:4",
        "6:4 1' 6 4:4 6:4",
        "4 2 4 6 5 2 7, 2",
        "1:6 3 1:8",
      ],
      harmony: ['- r+t+f - r+t+f - r+t+f - r+t+f'],
      bass: ['r:6 f, r:4 f,:4'],
      layer: ["t' f' r'' f'"],
      drums: ['easy'],
    },
    B: {
      chords: ['6', '2', '5', '1', '6', '2', '4', '5'],
      inst: { lead: 'whistle', harmony: 'pad' },
      lead: [
        "6,:4 1 3 6:6 3",
        "4:4 2 4 6:4 4:4",
        "5:4 7 5 2:4 7,:4",
        "1:4 3 5 3:8",
        "6,:4 1 3 6:6 1'",
        "6:4 4 2 4:4 2:4",
        "4 6 1':4 6 4 6:4",
        "5:4 2:4 7,:4 5,:4",
      ],
      harmony: ['r+t+f:8 r+t+f:8'],
      bass: ['r:8 f,:8'],
      layer: ["r' t' f' t'"],
      drums: ['easyB'],
    },
  },
  order: ['A', 'B'],
};
