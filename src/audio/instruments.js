// The music's instruments, in the style of a 16-bit sound chip: pulse and
// triangle leads, filtered saws, bell tones and noise drums. Every note runs
// through an attack / decay / sustain / release envelope that starts and ends
// at silence, so nothing clicks or pops.
//
// An instrument:
//   wave      'pulse' | 'triangle' | 'sawtooth' | 'sine' (for the plain one-oscillator case)
//   duty      pulse width, for 'pulse'
//   partials  instead of wave: [[ratio, level, wave, detuneCents, decay]...], each an
//             oscillator at ratio x the note. A partial with its own decay (seconds)
//             dies away on its own, which is what makes a bell a bell.
//   a d s r   attack and decay times, sustain level (share of the peak), release time
//   ring      seconds: the note always sounds for at least this long (plucked and struck things)
//   filter    { type, freq, env, decay, q }: opens to freq + env, closes to freq over decay
//   vibrato   { rate, cents, delay }: pitch wobble, starting after delay
//   glide     { cents, time }: every note starts this far off pitch and slides onto it
//   vol       loudness against the other instruments

export const INSTRUMENTS = {
  // --- pulse and triangle ---
  pulse25: { wave: 'pulse', duty: 0.25, a: 0.005, d: 0.09, s: 0.65, r: 0.05, vol: 0.2 },
  pulse12: { wave: 'pulse', duty: 0.125, a: 0.004, d: 0.06, s: 0.5, r: 0.04, vol: 0.1 },
  pulse50: { wave: 'pulse', duty: 0.5, a: 0.006, d: 0.1, s: 0.6, r: 0.06, vol: 0.19 },
  chug: { wave: 'pulse', duty: 0.25, a: 0.003, d: 0.05, s: 0.12, r: 0.03, vol: 0.2, filter: { freq: 900, env: 1400, decay: 0.05, q: 1 } },
  triangle: { wave: 'triangle', a: 0.005, d: 0.1, s: 0.8, r: 0.05, vol: 0.32 },
  whistle: { partials: [[1, 1, 'triangle'], [2, 0.12, 'sine']], a: 0.03, d: 0.1, s: 0.85, r: 0.09, vol: 0.17, vibrato: { rate: 5.2, cents: 16, delay: 0.14 } },
  // A theremin: a pure tone that swoops up into each note and never stops wavering.
  theremin: { partials: [[1, 1, 'sine'], [2, 0.16, 'sine'], [3, 0.05, 'triangle']], a: 0.07, d: 0.12, s: 0.92, r: 0.16, vol: 0.2,
    vibrato: { rate: 5.7, cents: 34, delay: 0.03 }, glide: { cents: -150, time: 0.11 } },
  // --- filtered saws ---
  sawLead: { wave: 'sawtooth', a: 0.008, d: 0.12, s: 0.6, r: 0.06, vol: 0.15, filter: { freq: 1500, env: 2200, decay: 0.16, q: 2 } },
  twang: { partials: [[1, 1, 'sawtooth'], [1, 0.5, 'pulse']], duty: 0.25, a: 0.003, d: 0.2, s: 0.35, r: 0.08, vol: 0.17,
    filter: { freq: 1100, env: 3600, decay: 0.09, q: 4 }, vibrato: { rate: 6.2, cents: 14, delay: 0.16 } },
  fiddle: { partials: [[1, 1, 'sawtooth'], [1, 0.4, 'sawtooth', 7]], a: 0.03, d: 0.1, s: 0.85, r: 0.07, vol: 0.13,
    filter: { freq: 2600, env: 900, decay: 0.2, q: 1.5 }, vibrato: { rate: 5.6, cents: 18, delay: 0.1 } },
  banjo: { partials: [[1, 1, 'sawtooth'], [2, 0.35, 'pulse']], duty: 0.125, a: 0.002, d: 0.16, s: 0, r: 0.05, ring: 0.16, vol: 0.2,
    filter: { freq: 1400, env: 3200, decay: 0.05, q: 3 } },
  pad: { partials: [[1, 1, 'sawtooth', -6], [1, 1, 'sawtooth', 6]], a: 0.09, d: 0.3, s: 0.8, r: 0.25, vol: 0.05, filter: { freq: 1300, q: 0.7 } },
  organ: { partials: [[1, 1, 'sine'], [2, 0.5, 'sine'], [3, 0.22, 'sine'], [4, 0.1, 'sine']], a: 0.012, d: 0.1, s: 0.9, r: 0.06, vol: 0.085 },
  pipeOrgan: { partials: [[1, 1, 'sine'], [0.5, 0.45, 'sine'], [2, 0.6, 'sine'], [4, 0.32, 'sine'], [3, 0.18, 'triangle']], a: 0.02, d: 0.1, s: 0.95, r: 0.12, vol: 0.062 },
  // A kettle drum, for the chase.
  timp: { partials: [[1, 1, 'sine'], [1.5, 0.35, 'sine', 0, 0.09], [2, 0.2, 'triangle', 0, 0.05]], a: 0.003, d: 0.26, s: 0, r: 0.1, ring: 0.24, vol: 0.4,
    glide: { cents: 90, time: 0.05 } },
  // --- bells and plucks ---
  bell: { partials: [[1, 1, 'sine'], [2.76, 0.42, 'sine', 0, 0.35], [5.4, 0.22, 'sine', 0, 0.16], [8.93, 0.1, 'sine', 0, 0.08]],
    a: 0.002, d: 1.1, s: 0, r: 0.3, ring: 0.9, vol: 0.22 },
  glock: { partials: [[1, 1, 'sine'], [4, 0.3, 'sine', 0, 0.12], [9.2, 0.1, 'sine', 0, 0.05]], a: 0.002, d: 0.4, s: 0, r: 0.12, ring: 0.3, vol: 0.14 },
  musicBox: { partials: [[1, 1, 'sine'], [3, 0.3, 'sine', 0, 0.2], [6.3, 0.12, 'sine', 0, 0.07]], a: 0.002, d: 0.6, s: 0, r: 0.2, ring: 0.5, vol: 0.2 },
  harp: { partials: [[1, 1, 'triangle'], [2, 0.3, 'sine', 0, 0.3], [3, 0.12, 'sine', 0, 0.12]], a: 0.003, d: 0.8, s: 0, r: 0.3, ring: 0.8, vol: 0.2 },
};

export function createKit(ctx, noiseBuffer) {
  const pulses = new Map();
  function pulseWave(duty) {
    if (!pulses.has(duty)) {
      const n = 24, real = new Float32Array(n), imag = new Float32Array(n);
      for (let k = 1; k < n; k++) imag[k] = (2 / (k * Math.PI)) * Math.sin(k * Math.PI * duty);
      pulses.set(duty, ctx.createPeriodicWave(real, imag));
    }
    return pulses.get(duty);
  }

  // Shape a gain over a note: up to `peak` in the attack, down toward the
  // sustain level, then to silence at the end. Returns when it is over.
  function envelope(param, t, hold, I, peak) {
    const attackEnd = t + I.a, end = Math.max(t + hold, attackEnd + 0.01);
    param.setValueAtTime(0, t);
    param.linearRampToValueAtTime(peak, attackEnd);
    param.setTargetAtTime(peak * I.s, attackEnd, Math.max(0.005, I.d / 3));
    param.setTargetAtTime(0, end, Math.max(0.004, I.r / 5));
    return end + I.r * 1.3 + 0.02;
  }

  // Play one note of an instrument into `dest`. t: when (on the audio clock).
  function note(name, freq, t, dur, vol, dest) {
    const I = INSTRUMENTS[name];
    if (!I) throw new Error(`no instrument "${name}"`);
    const peak = I.vol * vol;
    if (peak <= 0) return;
    const amp = ctx.createGain();
    const stop = envelope(amp.gain, t, I.ring ? Math.max(dur, I.ring) : dur, I, peak);
    amp.connect(dest);

    let head = amp;
    if (I.filter) {
      const f = ctx.createBiquadFilter(), F = I.filter;
      f.type = F.type || 'lowpass';
      f.Q.value = F.q ?? 1;
      f.frequency.setValueAtTime(Math.min(18000, F.freq + (F.env || 0)), t);
      if (F.env) f.frequency.setTargetAtTime(F.freq, t, (F.decay || 0.1) / 3);
      f.connect(amp);
      head = f;
    }

    let wobble = null;
    if (I.vibrato) {
      const lfo = ctx.createOscillator(), V = I.vibrato;
      wobble = ctx.createGain();
      lfo.frequency.value = V.rate;
      wobble.gain.setValueAtTime(0, t);
      wobble.gain.setValueAtTime(0, t + V.delay);
      wobble.gain.linearRampToValueAtTime(V.cents, t + V.delay + 0.12);
      lfo.connect(wobble);
      lfo.start(t);
      lfo.stop(stop);
    }

    for (const [ratio, level, wave, cents, decay] of I.partials || [[1, 1, I.wave]]) {
      const osc = ctx.createOscillator();
      if (wave === 'pulse') osc.setPeriodicWave(pulseWave(I.duty ?? 0.5)); else osc.type = wave;
      osc.frequency.value = freq * ratio;
      if (cents) osc.detune.value = cents;
      if (I.glide) {
        osc.detune.setValueAtTime((cents || 0) + I.glide.cents, t);
        osc.detune.linearRampToValueAtTime(cents || 0, t + I.glide.time);
      }
      if (wobble) wobble.connect(osc.detune);
      if (level !== 1 || decay) {
        const g = ctx.createGain();
        g.gain.setValueAtTime(level, t);
        if (decay) g.gain.setTargetAtTime(0, t, decay / 3);
        osc.connect(g);
        g.connect(head);
      } else {
        osc.connect(head);
      }
      osc.start(t);
      osc.stop(stop);
    }
  }

  // --- drums: all noise and swept tones ---------------------------------------
  function hit(t, dur, vol, dest, o) {           // a burst of filtered noise
    const src = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), gain = ctx.createGain();
    src.buffer = noiseBuffer;
    src.loop = true;
    filter.type = o.type || 'highpass';
    filter.frequency.value = o.freq;
    filter.Q.value = o.q ?? 0.8;
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(vol, t + (o.attack ?? 0.002));
    gain.gain.setTargetAtTime(0, t + (o.attack ?? 0.002), dur / 4);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    src.start(t, Math.random() * 0.5);
    src.stop(t + dur * 1.6 + 0.03);
  }
  function thump(t, from, to, dur, vol, dest, wave = 'sine') {   // a tone that drops in pitch
    const osc = ctx.createOscillator(), gain = ctx.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(from, t);
    osc.frequency.exponentialRampToValueAtTime(to, t + dur * 0.7);
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(vol, t + 0.002);
    gain.gain.setTargetAtTime(0, t + 0.002, dur / 4);
    osc.connect(gain);
    gain.connect(dest);
    osc.start(t);
    osc.stop(t + dur * 1.6 + 0.03);
  }

  const DRUMS = {
    k(t, v, d) { thump(t, 150, 45, 0.16, 0.6 * v, d); hit(t, 0.02, 0.1 * v, d, { type: 'lowpass', freq: 1800 }); },          // kick
    s(t, v, d) { hit(t, 0.13, 0.32 * v, d, { type: 'bandpass', freq: 1900, q: 0.7 }); thump(t, 210, 150, 0.07, 0.18 * v, d, 'triangle'); },  // snare
    b(t, v, d) { hit(t, 0.11, 0.16 * v, d, { type: 'bandpass', freq: 2600, q: 0.6, attack: 0.012 }); },                     // brushed snare
    h(t, v, d) { hit(t, 0.035, 0.1 * v, d, { freq: 7500 }); },                                                              // closed hat
    o(t, v, d) { hit(t, 0.2, 0.09 * v, d, { freq: 6500 }); },                                                               // open hat
    y(t, v, d) { hit(t, 0.7, 0.13 * v, d, { freq: 5200 }); },                                                               // crash
    t(t, v, d) { thump(t, 260, 170, 0.18, 0.4 * v, d); },                                                                   // high tom
    l(t, v, d) { thump(t, 170, 100, 0.22, 0.45 * v, d); },                                                                  // low tom
    r(t, v, d) { thump(t, 1700, 1500, 0.03, 0.16 * v, d, 'triangle'); thump(t, 420, 380, 0.03, 0.1 * v, d); },              // rim click
    c(t, v, d) { for (const lag of [0, 0.011, 0.023]) hit(t + lag, lag === 0.023 ? 0.11 : 0.02, 0.2 * v, d, { type: 'bandpass', freq: 1300, q: 1 }); },   // clap
    a(t, v, d) { hit(t, 0.05, 0.07 * v, d, { type: 'bandpass', freq: 5200, q: 1, attack: 0.012 }); },                       // shaker
    m(t, v, d) { hit(t, 0.08, 0.09 * v, d, { freq: 8000 }); thump(t, 4200, 4100, 0.05, 0.03 * v, d); },                     // tambourine
    w(t, v, d) { thump(t, 1150, 1050, 0.05, 0.22 * v, d); },                                                                // woodblock, high
    v(t, v, d) { thump(t, 820, 760, 0.06, 0.22 * v, d); },                                                                  // woodblock, low
    j(t, v, d) {                                                                                                            // sleigh bells: two quick shakes
      for (const lag of [0, 0.018]) {
        hit(t + lag, 0.07, 0.085 * v, d, { type: 'bandpass', freq: 8800, q: 2.5 });
        for (const f of [2350, 3480, 4900]) thump(t + lag, f, f * 0.99, 0.07, 0.022 * v, d);
      }
    },
  };

  return {
    note,
    drum(letter, t, vol, dest) {
      const fn = DRUMS[letter];
      if (!fn) throw new Error(`no drum "${letter}"`);
      fn(t, vol, dest);
    },
    drums: Object.keys(DRUMS),
  };
}
