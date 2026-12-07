// "Snowfall Lane": Christmas Village, level 3. A lilting 12/8 (four beats of
// three) with sleigh bells on every beat, a bell lead over rippling
// glockenspiel, and a quieter music-box middle section. D major.

import { CONFIG } from '../../config.js';

export default {
  id: 'christmas-village',
  name: 'SNOWFALL LANE',
  key: 'D major',
  tempo: CONFIG.music.songs['christmas-village'].tempo,
  stepsPerBeat: 3,
  parts: {
    lead: { inst: 'bell', octave: 5, step: 1, gate: 1, vol: 0.8 },
    harmony: { inst: 'glock', octave: 4, step: 1, gate: 1, vol: 0.7 },
    bass: { inst: 'triangle', octave: 2, step: 3, gate: 0.9 },
    layer: { inst: 'musicBox', octave: 5, step: 3, vol: 0.8 },
  },
  sections: {
    A: {
      chords: ['1', '4', '1', '5', '1', '4', '5', '1'],
      lead: [
        "3:2 5 1':3 5:2 3 5:3",
        "4:2 6 1':3 6:2 4 6:3",
        "3:2 5 1':3 3':3 2':2 1'",
        "2':3 7:2 5 7:3 -:2 5",
        "3:2 5 1':3 5:2 3 5:3",
        "6:2 1' 4':3 3':2 1' 6:3",
        "5:2 7 2':3 3':2 2' 7:3",
        "1':6 5:3 3:3",
      ],
      harmony: ["r t f r' f t r t f r' f t"],
      bass: ['r:5 r:1 f:5 f:1'],
      layer: ["f r' t' f"],
      drums: ['sleigh'],
    },
    B: {
      chords: ['6', '4', '1', '5', '6', '4', '2', '5'],
      inst: { lead: 'musicBox', harmony: 'pad' },
      lead: [
        "6:3 1':2 6 3':6",
        "4':3 3':2 1' 6:6",
        "5:3 1':2 5 3':3 1':3",
        "2':3 7:2 5 7:6",
        "6:2 7 1':3 3':2 1' 6:3",
        "6:2 4 6:3 1':2 6 4:3",
        "2:2 4 6:3 2':3 6:3",
        "5:3 7:3 2':3 5:2 5",
      ],
      harmony: ["r'+t'+f':12"],
      bass: ['r:6 f:6'],
      layer: ["t' f' r'' f'"],
      drums: ['sleighSoft'],
    },
  },
  order: ['A', 'B', { s: 'A', shift: { lead: 1 }, inst: { lead: 'glock' } }, 'B'],
};
