// Turns a song written as data into a list of timed events for the sequencer.
// Nothing here touches Web Audio, so songs can be checked without a browser.
//
// A song is written relative to its key, so changing `key` transposes it (or
// moves it to another scale) without touching the patterns.
//
//   key        'G major', 'E minor', 'F lydian', ... (root note, then a scale below)
//   tempo      beats per minute
//   stepsPerBeat, beatsPerBar   4 and 4 unless given (12/8 is 3 and 4)
//   swing      0..0.5: how far the off-beat half of each beat is pushed late
//   parts      { lead, harmony, bass, layer, chase }: each { inst, octave, step, gate, vol, echo }
//              (layer is only heard during a streak, chase only during a zombie chase)
//              inst     an instrument from instruments.js
//              octave   the octave of scale degree 1
//              step     the length of a note that does not give one, in steps
//              gate     how much of its length a note sounds for (1 = joined up)
//   sections   { A: { chords, lead, harmony, bass, layer, drums, inst }, B: ... }
//              chords   one per bar ('1', '5', '6'...); 'a|b' gives a bar two chords
//              lead...  one string per bar; a short list repeats to fill the section
//              drums    names of drum patterns, one per bar, repeating
//              inst     instruments to swap in for this section only, by part
//   order      the sections in playing order; the song loops back from the end
//
// A bar is notes separated by spaces: PITCH or PITCH:LENGTH, with ! for an
// accent. Lengths are in steps and must add up to the bar. '-' is a rest.
// '@1' at the start of a bar makes 1 the default length for that bar.
//   1 2 3 4 5 6 7     scale degrees; ' raises an octave, a comma lowers one,
//                     b or # in front flattens or sharpens
//   r t f s           the bar's chord: root, third, fifth, seventh
//   1+3+5             notes joined with + sound together
// Chords are scale degrees too: '4' is the chord on the fourth degree, built
// from the scale. 'M' or 'm' forces major or minor ('5M'), '7' adds a seventh.

export const SCALES = {
  major: [0, 2, 4, 5, 7, 9, 11],
  minor: [0, 2, 3, 5, 7, 8, 10],
  dorian: [0, 2, 3, 5, 7, 9, 10],
  mixolydian: [0, 2, 4, 5, 7, 9, 10],
  lydian: [0, 2, 4, 6, 7, 9, 11],
};
const ROOTS = { C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, F: 5, 'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11 };

export const PARTS = ['lead', 'harmony', 'bass', 'layer', 'chase'];

export function parseKey(key) {
  const [root, scale] = key.split(' ');
  if (!(root in ROOTS) || !SCALES[scale]) throw new Error(`unknown key "${key}"`);
  return { root: ROOTS[root], scale: SCALES[scale] };
}

export const midiToFreq = (midi) => 440 * Math.pow(2, (midi - 69) / 12);

// '5M7' -> the chord's root (semitones above the key note) and its four tones.
function parseChord(text, scale) {
  const m = /^([b#]?)([1-7])([Mm]?)(7?)$/.exec(text);
  if (!m) throw new Error(`bad chord "${text}"`);
  const degree = Number(m[2]) - 1;
  const root = scale[degree] + (m[1] === 'b' ? -1 : m[1] === '#' ? 1 : 0);
  if (m[3]) return { root, tones: [0, m[3] === 'M' ? 4 : 3, 7, 10] };
  // Built from the scale: every other note, counted up from the root.
  const up = (k) => { const i = degree + k; return scale[i % 7] + 12 * Math.floor(i / 7) - scale[degree]; };
  return { root, tones: [0, up(2), up(4), up(6)] };
}

const CHORD_TONE = { r: 0, t: 1, f: 2, s: 3 };

// One note name -> semitones above the key note in the part's own octave.
function noteSemis(text, scale, chord) {
  const m = /^([b#]?)([1-7rtfs])([',]*)$/.exec(text);
  if (!m) throw new Error(`bad note "${text}"`);
  let octaves = 0;
  for (const c of m[3]) octaves += c === "'" ? 1 : -1;
  const bend = m[1] === 'b' ? -1 : m[1] === '#' ? 1 : 0;
  const base = m[2] in CHORD_TONE ? chord.root + chord.tones[CHORD_TONE[m[2]]] : scale[Number(m[2]) - 1];
  return base + bend + 12 * octaves;
}

// A bar's text -> [{ at, len, notes: [text...], accent }], checked to fill the bar.
function parseBar(text, steps, defaultLen) {
  const out = [];
  let at = 0;
  for (const token of text.trim().split(/\s+/)) {
    if (token[0] === '@') { defaultLen = Number(token.slice(1)); continue; }
    const m = /^(.+?)(?::(\d+))?(!?)$/.exec(token);
    const len = m[2] ? Number(m[2]) : defaultLen;
    if (m[1] !== '-') out.push({ at, len, notes: m[1].split('+'), accent: m[3] === '!' });
    at += len;
  }
  if (at !== steps) throw new Error(`bar "${text}" is ${at} steps long, not ${steps}`);
  return out;
}

// song -> { steps: [[event...]...], bars: [{ section, bar }...], stepsPerBar, stepsPerBeat, totalSteps, endStep }
// An event is { part, inst, midi: [...], len, vel } or { part: 'drums', drum, vel }.
export function compileSong(song, drumPatterns = {}) {
  const key = parseKey(song.key);
  const stepsPerBeat = song.stepsPerBeat || 4;
  const stepsPerBar = stepsPerBeat * (song.beatsPerBar || 4);
  const steps = [], bars = [];
  let endStep = 0;                               // where the last note stops ringing (for jingles)

  for (const entry of song.order) {
    const name = typeof entry === 'string' ? entry : entry.s;
    const vary = typeof entry === 'string' ? {} : entry;
    const section = song.sections[name];
    if (!section) throw new Error(`${song.id}: no section "${name}"`);
    const count = section.bars || section.chords.length;
    for (let b = 0; b < count; b++) {
      const base = steps.length;
      for (let i = 0; i < stepsPerBar; i++) steps.push([]);
      bars.push({ section: name, bar: b });
      const chords = section.chords[b % section.chords.length].split('|').map((c) => parseChord(c, key.scale));
      const chordAt = (at) => chords[Math.min(chords.length - 1, Math.floor((at / stepsPerBar) * chords.length))];

      for (const part of PARTS) {
        const pattern = section[part], def = song.parts[part];
        if (!pattern || !def || (vary.mute || []).includes(part)) continue;
        const inst = vary.inst?.[part] || section.inst?.[part] || def.inst;
        const octave = def.octave + (vary.shift?.[part] || 0);
        let notes;
        try {
          notes = parseBar(pattern[b % pattern.length], stepsPerBar, def.step || 2);
          for (const n of notes) {
            const midi = n.notes.map((t) => 12 * (octave + 1) + key.root + noteSemis(t, key.scale, chordAt(n.at)));
            steps[base + n.at].push({ part, inst, midi, len: n.len, vel: n.accent ? 1.3 : 1 });
            endStep = Math.max(endStep, base + n.at + n.len);
          }
        } catch (err) {
          throw new Error(`${song.id}, section ${name}, ${part}, bar ${b + 1}: ${err.message}`);
        }
      }

      const drumName = section.drums && section.drums[b % section.drums.length];
      if (drumName && !(vary.mute || []).includes('drums')) {
        const pattern = (song.drumPatterns && song.drumPatterns[drumName]) || drumPatterns[drumName];
        if (!pattern) throw new Error(`${song.id}: no drum pattern "${drumName}"`);
        for (const [drum, row] of Object.entries(pattern)) {
          if (row.length !== stepsPerBar) throw new Error(`${song.id}: drum pattern "${drumName}" row ${drum} is ${row.length} steps, not ${stepsPerBar}`);
          for (let i = 0; i < stepsPerBar; i++) {
            const c = row[i];
            if (c === '.') continue;
            steps[base + i].push({ part: 'drums', drum, vel: c === 'X' ? 1.3 : c === 'o' ? 0.5 : 1 });
            endStep = Math.max(endStep, base + i + 1);
          }
        }
      }
    }
  }
  return { steps, bars, stepsPerBar, stepsPerBeat, totalSteps: steps.length, endStep };
}
