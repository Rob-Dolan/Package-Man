// "Tally Up": the scorecard. Laid back and swung: an easy tune over seventh
// chords and a walking bass, then a warmer section of long notes. C major.

import { CONFIG } from '../../config.js';

export default {
  id: 'scorecard',
  name: 'TALLY UP',
  key: 'C major',
  tempo: CONFIG.music.songs.scorecard.tempo,
  swing: 0.33,
  parts: {
    lead: { inst: 'pulse50', octave: 5, step: 2, gate: 0.85 },
    harmony: { inst: 'organ', octave: 4, step: 2, gate: 0.5, vol: 0.75 },
    bass: { inst: 'triangle', octave: 2, step: 4, gate: 0.8, vol: 0.9 },
    layer: { inst: 'glock', octave: 5, step: 4, vol: 0.8 },
  },
  sections: {
    A: {
      chords: ['17', '67', '27', '57', '17', '67', '27|57', '1'],
      lead: [
        "- 5, 1 3 5:4 3:4",
        "- 3 1 6, 1:4 -:4",
        "- 6, 2 4 6:4 4:4",
        "- 4 2 7, 2:4 5,:4",
        "- 5, 1 3 5 6 5:4",
        "3:4 1 6, 5, 6, 1:4",
        "2 4 6 4 2 7, 5, 7,",
        "1:10 - 5,:4",
      ],
      harmony: ['-:4 t+f+s:4 -:4 t+f+s:4'],
      bass: ['r t f t'],
      layer: ["f' r' t' r'"],
      drums: ['swing'],
    },
    B: {
      chords: ['4', '3', '2', '5', '4', '3', '2', '57'],
      inst: { lead: 'whistle', harmony: 'pad' },
      lead: [
        "6:4 1':4 6:4 4:4",
        "5:4 7:4 5:4 3:4",
        "4:4 6 4 2:8",
        "2 5, 7, 2 5:8",
        "6 4 6 1' 6:8",
        "5 3 5 7 5:8",
        "4 2 4 6 1':4 6:4",
        "7:4 2':4 4' 2' 7 5",
      ],
      harmony: ['r+t+f:16'],
      bass: ["r f r' f"],
      layer: ["t' f' r'' f'"],
      drums: ['swingB'],
    },
  },
  order: ['A', 'B'],
};
