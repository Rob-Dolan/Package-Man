// "Porch Run": an original looping chiptune. Four voices (pulse lead, pulse
// arpeggio, triangle bass, noise drums) played by a small step sequencer.

const BPM = 134;
const STEP = 60 / BPM / 4;            // one sixteenth note
const STEPS_PER_BAR = 16;

// Melody: one array per bar of [note, length in sixteenths]. '-' is a rest.
const LEAD = [
  [['E5', 2], ['G5', 2], ['C6', 2], ['G5', 2], ['E5', 2], ['G5', 2], ['A5', 2], ['G5', 2]],
  [['E5', 2], ['A5', 2], ['C6', 2], ['A5', 2], ['E5', 4], ['-', 2], ['D5', 2]],
  [['F5', 2], ['A5', 2], ['C6', 2], ['A5', 2], ['F5', 2], ['A5', 2], ['G5', 2], ['F5', 2]],
  [['D5', 2], ['G5', 2], ['B5', 2], ['G5', 2], ['D5', 4], ['-', 2], ['G5', 2]],
  [['E5', 2], ['G5', 2], ['C6', 2], ['G5', 2], ['E6', 4], ['D6', 2], ['C6', 2]],
  [['A5', 2], ['C6', 2], ['E6', 2], ['C6', 2], ['A5', 4], ['-', 2], ['C6', 2]],
  [['A5', 2], ['F5', 2], ['A5', 2], ['C6', 2], ['B5', 2], ['G5', 2], ['B5', 2], ['D6', 2]],
  [['C6', 6], ['G5', 2], ['E5', 2], ['G5', 2], ['C6', 4]],
  [['A5', 3], ['C6', 3], ['F6', 2], ['E6', 2], ['C6', 2], ['A5', 4]],
  [['B5', 3], ['D6', 3], ['G6', 2], ['F6', 2], ['D6', 2], ['B5', 4]],
  [['G5', 2], ['B5', 2], ['E6', 4], ['D6', 2], ['B5', 2], ['G5', 2], ['B5', 2]],
  [['A5', 2], ['C6', 2], ['E6', 4], ['C6', 2], ['A5', 2], ['E5', 4]],
  [['F5', 2], ['A5', 2], ['C6', 2], ['F6', 2], ['E6', 2], ['C6', 2], ['A5', 2], ['C6', 2]],
  [['G5', 2], ['B5', 2], ['D6', 2], ['G6', 2], ['F6', 2], ['D6', 2], ['B5', 2], ['D6', 2]],
  [['E6', 3], ['D6', 3], ['C6', 2], ['G5', 4], ['E5', 2], ['G5', 2]],
  [['D6', 2], ['B5', 2], ['G5', 2], ['B5', 2], ['D6', 2], ['G6', 2], ['-', 2], ['G5', 2]],
];

// Chords per bar (two half-bar slots each).
const CHORDS = [
  ['C', 'C'], ['Am', 'Am'], ['F', 'F'], ['G', 'G'],
  ['C', 'C'], ['Am', 'Am'], ['F', 'G'], ['C', 'C'],
  ['F', 'F'], ['G', 'G'], ['Em', 'Em'], ['Am', 'Am'],
  ['F', 'F'], ['G', 'G'], ['C', 'C'], ['G', 'G'],
];
const CHORD_NOTES = {
  C: ['C', 'E', 'G'], Am: ['A', 'C', 'E'], F: ['F', 'A', 'C'], G: ['G', 'B', 'D'], Em: ['E', 'G', 'B'],
};

const SEMITONE = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 };
function freq(name) {
  const m = /^([A-G]#?)(\d)$/.exec(name);
  const midi = 12 * (Number(m[2]) + 1) + SEMITONE[m[1]];
  return 440 * Math.pow(2, (midi - 69) / 12);
}

// Flatten the melody to one entry per sixteenth: { note, len } on note starts.
const LEAD_STEPS = [];
for (const bar of LEAD) {
  for (const [note, len] of bar) {
    LEAD_STEPS.push(note === '-' ? null : { note, len });
    for (let i = 1; i < len; i++) LEAD_STEPS.push(null);
  }
}
const TOTAL_STEPS = LEAD.length * STEPS_PER_BAR;

function pulseWave(ctx, duty) {
  const n = 24, real = new Float32Array(n), imag = new Float32Array(n);
  for (let k = 1; k < n; k++) imag[k] = (2 / (k * Math.PI)) * Math.sin(k * Math.PI * duty);
  return ctx.createPeriodicWave(real, imag);
}

export function createMusic(ctx, bus, noiseBuffer) {
  const lead = pulseWave(ctx, 0.25), arp = pulseWave(ctx, 0.125);
  let step = 0, nextTime = 0, timer = null;

  function voice(wave, f, t, dur, vol) {
    const osc = ctx.createOscillator(), gain = ctx.createGain();
    if (typeof wave === 'string') osc.type = wave; else osc.setPeriodicWave(wave);
    osc.frequency.value = f;
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(vol, t + 0.006);
    gain.gain.setValueAtTime(vol * 0.7, t + Math.max(0.02, dur * 0.5));
    gain.gain.linearRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain);
    gain.connect(bus);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  function drum(kind, t) {
    if (kind === 'kick') {
      const osc = ctx.createOscillator(), gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(150, t);
      osc.frequency.exponentialRampToValueAtTime(45, t + 0.1);
      gain.gain.setValueAtTime(0.5, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
      osc.connect(gain);
      gain.connect(bus);
      osc.start(t);
      osc.stop(t + 0.14);
      return;
    }
    const src = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), gain = ctx.createGain();
    src.buffer = noiseBuffer;
    filter.type = kind === 'snare' ? 'bandpass' : 'highpass';
    filter.frequency.value = kind === 'snare' ? 1800 : 7000;
    const dur = kind === 'snare' ? 0.11 : 0.035;
    gain.gain.setValueAtTime(kind === 'snare' ? 0.3 : 0.1, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(bus);
    src.start(t, Math.random() * 0.5);
    src.stop(t + dur + 0.02);
  }

  function schedule(i, t) {
    const bar = Math.floor(i / STEPS_PER_BAR), s = i % STEPS_PER_BAR;
    const chord = CHORD_NOTES[CHORDS[bar][s < 8 ? 0 : 1]];

    const n = LEAD_STEPS[i];
    if (n) voice(lead, freq(n.note), t, n.len * STEP * 0.92, 0.2);

    // bass: root, octave, fifth, octave in eighth notes
    if (s % 2 === 0) {
      const k = (s / 2) % 4;
      const name = k === 2 ? chord[2] + '2' : chord[0] + (k === 0 ? '2' : '3');
      voice('triangle', freq(name), t, STEP * 1.8, 0.34);
    }

    // arpeggio: chord tones in sixteenths, resting on the beat
    if (s % 4 !== 0) {
      const tones = [chord[0] + '4', chord[1] + '4', chord[2] + '4', chord[0] + '5'];
      voice(arp, freq(tones[(s + bar) % 4]), t, STEP * 0.8, 0.07);
    }

    // drums, with a snare fill at the end of each eight-bar section
    const fill = (bar % 8 === 7) && s >= 12;
    if (s === 0 || s === 8 || (s === 10 && bar % 2 === 1)) drum('kick', t);
    if (s === 4 || s === 12 || fill) drum('snare', t);
    if (s % 2 === 0) drum('hat', t);
  }

  function pump() {
    while (nextTime < ctx.currentTime + 0.15) {
      schedule(step, nextTime);
      step = (step + 1) % TOTAL_STEPS;
      nextTime += STEP;
    }
  }

  return {
    start() {
      if (timer) return;
      step = 0;
      nextTime = ctx.currentTime + 0.1;
      timer = setInterval(() => {
        // After the tab has been in the background, skip ahead instead of
        // playing a burst of late notes.
        if (nextTime < ctx.currentTime - 0.2) nextTime = ctx.currentTime + 0.05;
        pump();
      }, 25);
    },
    stop() {
      clearInterval(timer);
      timer = null;
    },
  };
}
