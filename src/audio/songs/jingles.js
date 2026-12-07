// Jingles: short tunes played once over the music, which drops down under
// them. Written the same way as the songs.

import { CONFIG } from '../../config.js';

const J = CONFIG.music.jingles;

// A level begins: a quick run up to a held chord, with a snare roll.
const levelStart = {
  id: 'levelStart', name: 'LEVEL START', jingle: true,
  key: 'C major', tempo: J.levelStart.tempo,
  parts: {
    lead: { inst: 'pulse25', octave: 5, step: 2, gate: 0.9 },
    harmony: { inst: 'pulse50', octave: 4, step: 2, gate: 0.9, vol: 0.7 },
    bass: { inst: 'triangle', octave: 2, step: 2, gate: 0.9 },
  },
  drumPatterns: {
    roll: { s: 'o.o.oooo........', k: '................' },
    land: { s: 'X...............', k: 'x...............', y: 'x...............' },
  },
  sections: {
    A: {
      chords: ['5', '1'],
      lead: ["5, 7, 2 5 7 2' 5':4", "1'+3'+5':10 -:6"],
      harmony: ["5:8 7:4 2':4", "3+5+1':10 -:6"],
      bass: ['r:8 r:4 f:4', 'r:10 -:6'],
      drums: ['roll', 'land'],
    },
  },
  order: ['A'],
};

// A level or bonus round is done: a bright rising flourish.
const levelComplete = {
  id: 'levelComplete', name: 'LEVEL COMPLETE', jingle: true,
  key: 'C major', tempo: J.levelComplete.tempo,
  parts: {
    lead: { inst: 'pulse25', octave: 5, step: 1, gate: 0.95 },
    harmony: { inst: 'bell', octave: 5, step: 2, vol: 0.7 },
    bass: { inst: 'triangle', octave: 2, step: 2, gate: 0.9 },
  },
  drumPatterns: { hits: { k: 'x.......x.......', s: '....x.x.........', y: '........x.......' } },
  sections: {
    A: {
      chords: ['1'],
      lead: ["5, 1 3 5 1':2 5:2 1':2 3':2 5':4"],
      harmony: ['-:8 1+3+5:8'],
      bass: ['r:4 f:4 r:8'],
      drums: ['hits'],
    },
  },
  order: ['A'],
};

// A level that was not cleared: a short sigh, falling.
const levelFailed = {
  id: 'levelFailed', name: 'LEVEL NOT CLEARED', jingle: true,
  key: 'C minor', tempo: J.levelFailed.tempo,
  parts: {
    lead: { inst: 'whistle', octave: 4, step: 2, gate: 0.95 },
    harmony: { inst: 'pad', octave: 4, step: 2 },
    bass: { inst: 'triangle', octave: 2, step: 2, gate: 0.9 },
  },
  sections: {
    A: {
      chords: ['1'],
      lead: ['5 4 3 2 1:8'],
      harmony: ['-:8 r+t+f:8'],
      bass: ['-:8 r:8'],
    },
  },
  order: ['A'],
};

// Into a bonus round: a harp swirl up and down the daydream's scale, ending
// high, with the bonus song coming in under its last notes.
const bonusSwirl = {
  id: 'bonusSwirl', name: 'BONUS SWIRL', jingle: true,
  key: 'F lydian', tempo: J.bonusSwirl.tempo,
  echo: { beats: 0.75, feedback: 0.35, mix: 0.3 },
  parts: {
    lead: { inst: 'harp', octave: 4, step: 1, gate: 1, echo: 0.6 },
    harmony: { inst: 'bell', octave: 5, step: 2, vol: 0.6, echo: 0.5 },
  },
  sections: {
    A: {
      chords: ['1', '1', '1'],
      lead: [
        "1, 2, 3, 5, 6, 1 2 3 5 6 1' 2' 3' 5' 6' 1''",
        "6' 5' 3' 2' 1' 6 5 6 1' 2' 3' 5' 6' 1'' 2'' 3''",
        "5'':8 -:8",
      ],
      harmony: ['-:16', '-:16', "r+t+f+r':8 -:8"],
    },
  },
  order: ['A'],
};

export const JINGLES = { levelStart, levelComplete, levelFailed, bonusSwirl };
