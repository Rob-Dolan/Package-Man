// "Front Porch Overture": the title screen. A bright march on a pulse lead,
// answered by a quieter section on bells over held chords. G major.

import { CONFIG } from '../../config.js';

export default {
  id: 'title',
  name: 'FRONT PORCH OVERTURE',
  key: 'G major',
  tempo: CONFIG.music.songs.title.tempo,
  parts: {
    lead: { inst: 'pulse25', octave: 4, step: 2, gate: 0.9 },
    harmony: { inst: 'pulse12', octave: 4, step: 1, gate: 0.8 },
    bass: { inst: 'triangle', octave: 2, step: 2, gate: 0.85 },
    layer: { inst: 'glock', octave: 4, step: 4 },
  },
  sections: {
    A: {
      chords: ['1', '1', '4', '5', '1', '6', '4|5', '1'],
      lead: [
        "1 3 5:4 5 6 5:4",
        "1':4 7 6 5:4 3:4",
        "4 6 1':4 1' 7 6:4",
        "5 7 2':4 7 6 5:4",
        "1 3 5:4 5 6 1':4",
        "3':4 2' 1' 6:4 1':4",
        "6 1' 4' 3' 2' 7 5 7",
        "1':6 5 3 5 1':4",
      ],
      harmony: ['- r t f - r t f - r t f - r t f'],
      bass: ["r r' f r' r r' f r'"],
      layer: ["r' f' t'' f'"],
      drums: ['march', 'march', 'march', 'marchFill'],
    },
    B: {
      chords: ['6', '4', '1', '5', '6', '4', '2', '5'],
      inst: { lead: 'bell', harmony: 'pad' },
      lead: [
        "6:6 1' 3':8",
        "4':6 3' 1':8",
        "5:6 1' 3':4 2':4",
        "2':6 7 5:8",
        "6:4 7:4 1':4 3':4",
        "4':4 3':4 1':4 6:4",
        "2':4 4':4 6:4 2':4",
        "7:4 2':4 5':4 -:2 5",
      ],
      harmony: ['r+t+f:16'],
      bass: ['r:6 r f:4 r:4'],
      layer: ["t' r' f' r'"],
      drums: ['soft'],
    },
  },
  order: ['A', 'B'],
};
