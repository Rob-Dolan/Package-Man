// "Porch Run": Maple Heights, level 1. Upbeat suburban pop: a pulse lead over
// arpeggios, with a pushier second half. The second time round the lead
// changes instrument.

import { CONFIG } from '../../config.js';

export default {
  id: 'maple-heights',
  name: 'PORCH RUN',
  key: 'C major',
  tempo: CONFIG.music.songs['maple-heights'].tempo,
  parts: {
    lead: { inst: 'pulse25', octave: 5, step: 2, gate: 0.92 },
    harmony: { inst: 'pulse12', octave: 4, step: 1, gate: 0.8 },
    bass: { inst: 'triangle', octave: 2, step: 2, gate: 0.9 },
    layer: { inst: 'glock', octave: 5, step: 2 },
  },
  sections: {
    A: {
      chords: ['1', '6', '4', '5', '1', '6', '4|5', '1'],
      lead: [
        "3 5 1' 5 3 5 6 5",
        "3 6 1' 6 3:4 -:2 2",
        "4 6 1' 6 4 6 5 4",
        "2 5 7 5 2:4 -:2 5",
        "3 5 1' 5 3':4 2' 1'",
        "6 1' 3' 1' 6:4 -:2 1'",
        "6 4 6 1' 7 5 7 2'",
        "1':6 5 3 5 1':4",
      ],
      harmony: ["- t f r' - r t f - t f r' - r t f"],
      bass: ["r r' f r' r r' f r'"],
      layer: ["r:4 f t' r':4 f t"],
      drums: ['rock', 'rock', 'rock', 'rock', 'rock', 'rock', 'rock', 'rockFill'],
    },
    B: {
      chords: ['4', '5', '3', '6', '4', '5', '1', '5'],
      lead: [
        "6:3 1':3 4':2 3' 1' 6:4",
        "7:3 2':3 5':2 4' 2' 7:4",
        "5 7 3':4 2' 7 5 7",
        "6 1' 3':4 1' 6 3:4",
        "4 6 1' 4' 3' 1' 6 1'",
        "5 7 2' 5' 4' 2' 7 2'",
        "3':3 2':3 1':2 5:4 3 5",
        "2' 7 5 7 2' 5' - 5",
      ],
      harmony: ['r+t+f:3 r+t+f:3 r+t+f:2 r+t+f:3 r+t+f:3 r+t+f:2'],
      bass: ["r:3 r:3 r:2 f:3 f:3 r':2"],
      layer: ["t':4 r':4 f:4 r':4"],
      drums: ['drive', 'drive', 'drive', 'drive', 'drive', 'drive', 'drive', 'driveFill'],
    },
  },
  order: ['A', 'B', { s: 'A', inst: { lead: 'sawLead' } }, { s: 'B', inst: { lead: 'sawLead' } }],
};
