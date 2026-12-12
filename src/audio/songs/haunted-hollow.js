// "Witching Hour": Haunted Hollow, level 5. A slow-turning waltz in D minor:
// a theremin that swoops up into every note and wavers on it, a pipe organ
// playing oom-pah-pah underneath, and bones for percussion. The second half
// lifts into the relative major before sinking back.
//
// It has one part the other songs do not: `chase`, pounding drums that are
// only heard while a zombie is after the van (when the song also speeds up).

import { CONFIG } from '../../config.js';

export default {
  id: 'haunted-hollow',
  name: 'WITCHING HOUR',
  key: 'D minor',
  tempo: CONFIG.music.songs['haunted-hollow'].tempo,
  beatsPerBar: 3,
  echo: { beats: 1, feedback: 0.3, mix: 0.28 },
  parts: {
    lead: { inst: 'theremin', octave: 4, step: 4, gate: 0.96, echo: 0.5 },
    harmony: { inst: 'pipeOrgan', octave: 3, step: 4, gate: 0.62 },
    bass: { inst: 'triangle', octave: 2, step: 4, gate: 0.85 },
    layer: { inst: 'glock', octave: 5, step: 2, echo: 0.4 },
    chase: { inst: 'timp', octave: 2, step: 2, gate: 0.9 },
  },
  sections: {
    A: {
      chords: ['1', '1', '4', '4', '5M', '5M', '1', '1', '6', '6', '4', '4', '2', '5M', '1', '5M'],
      lead: [
        "1 3 5",
        "1':8 5",
        "4 6 1'",
        "3':8 2'",
        "5 #7 2'",
        "4':8 2'",
        "3':6 2':2 1'",
        "5:12",
        "6 1' 3'",
        "5':8 3'",
        "4' 3' 1'",
        "6:8 4",
        "2 4 6",
        "#7 2' 4'",
        "5':6 3':2 1'",
        "#7:8 -",
      ],
      harmony: ["- t+f+r' t+f+r'"],
      bass: ['r:8 f', 'r:8 t'],
      layer: ["r t f r' f t"],
      chase: ['r! r r r! r r'],
      drums: ['bones', 'bones', 'bones', 'bonesB', 'bones', 'bones', 'bones', 'bonesFill'],
    },
    B: {
      chords: ['3', '3', '7', '7', '6', '6', '5M', '5M', '4', '4', '1', '1', '2', '5M', '1', '1'],
      lead: [
        "3 5 7",
        "3':8 7",
        "7 2' 4'",
        "2':8 7",
        "3' 1' 6",
        "1':8 6",
        "5 #7:2 2':2 4'",
        "5':12",
        "4':6 3':2 1'",
        "6:8 1'",
        "5 1' 3'",
        "5':8 3'",
        "4' 2' 6",
        "5 #7 2'",
        "1':12",
        "1 -:8",
      ],
      harmony: ["r+t+f:12", "r+t+f:8 t+f+r'"],
      bass: ['r t f', "r f r'"],
      layer: ["f r' t' r' f r'"],
      chase: ["r! r f r! r f"],
      drums: ['bonesB', 'bonesB', 'bonesB', 'bones', 'bonesB', 'bonesB', 'bonesB', 'bonesFill'],
    },
  },
  order: ['A', 'B', { s: 'A', inst: { harmony: 'organ' } }, 'B'],
};
