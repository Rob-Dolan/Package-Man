// "Daydream": every bonus round. Fun and dreamlike on purpose, against the
// destruction on screen: a whistled tune with gentle vibrato, shimmering
// glockenspiel arpeggios, bell tones, a long echo and a bouncy swung beat.
// F lydian, the scale with the raised fourth that sounds like floating.

import { CONFIG } from '../../config.js';

export default {
  id: 'bonus',
  name: 'DAYDREAM',
  key: 'F lydian',
  tempo: CONFIG.music.songs.bonus.tempo,
  swing: 0.3,
  echo: { beats: 0.75, feedback: 0.4, mix: 0.34 },
  parts: {
    lead: { inst: 'whistle', octave: 5, step: 2, gate: 0.95, echo: 0.45 },
    harmony: { inst: 'glock', octave: 5, step: 1, gate: 1, vol: 0.6, echo: 0.6 },
    bass: { inst: 'triangle', octave: 2, step: 2, gate: 0.7 },
    layer: { inst: 'bell', octave: 5, step: 4, vol: 0.5, echo: 0.6 },
  },
  sections: {
    A: {
      chords: ['1', '2', '1', '2', '6', '3', '2', '5'],
      lead: [
        "5,:4 1 3 5:6 3",
        "4:4 2 4 6:6 4",
        "5:4 3 1 3:4 5:4",
        "6:4 4 2 4:8",
        "6:4 1' 6 3:4 1:4",
        "7:4 5 3 5:4 7:4",
        "6 4 2 4 6:4 2':4",
        "7:4 5:4 2:4 5,:4",
      ],
      harmony: ["r t f r' t' r' f t r t f r' t' r' f t"],
      bass: ["r:3 r':1 -:2 r':2 f:3 f:1 -:2 r:2"],
      layer: ["f t' r' f"],
      drums: ['bounce'],
    },
    B: {
      chords: ['6', '3', '2', '1', '6', '3', '2', '5'],
      inst: { lead: 'bell' },
      lead: [
        "6, 1 3 6 3:4 1:4",
        "3 5 7 5 3:8",
        "2 4 6 4 2':4 6:4",
        "1':4 5 3 5:8",
        "6 3 1 3 6:4 1':4",
        "7 5 3 5 7:8",
        "6 4 6 2' 6:4 4:4",
        "5 7 2' 7 5:4 5,:4",
      ],
      harmony: ["f r' t' r' f r' t' r' f r' t' r' f r' t' r'"],
      bass: ["r:3 r':1 -:2 r':2 f:3 f:1 -:2 r:2"],
      layer: ["t' f r' t'"],
      drums: ['bounceB'],
    },
  },
  order: ['A', 'B', { s: 'A', inst: { lead: 'musicBox' } }, 'B'],
};
