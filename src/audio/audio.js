// All sound is synthesized with the Web Audio API: no audio files.
// Nothing is created until start() is called from the first key press.
//
// How it is wired:
//   songs -> pause filter -> pause level -> duck (drops under jingles) -+
//   jingles ------------------------------------------------------------+-> music volume -+
//   sound effects and the van's engine --------------------> effects volume -------------+-> master
// The two volumes are the pause menu's sliders; M mutes the master.

import { CONFIG } from '../config.js';
import { createSequencer } from './sequencer.js';

const VOLUME_KEY = CONFIG.storageKey + '.audio';

function loadVolumes() {
  const A = CONFIG.audio, clampStep = (v, d) => (Number.isInteger(v) && v >= 0 && v <= A.volumeSteps ? v : d);
  try {
    const data = JSON.parse(localStorage.getItem(VOLUME_KEY) || '{}');
    return { music: clampStep(data.music, A.musicDefault), sfx: clampStep(data.sfx, A.sfxDefault) };
  } catch { return { music: A.musicDefault, sfx: A.sfxDefault }; }
}

export function createAudio() {
  const A = CONFIG.audio, M = CONFIG.music;
  let ctx = null, master = null, sfxBus = null, musicBus = null, noiseBuffer = null;
  let pauseFilter = null, pauseGain = null, duck = null;
  let engine = null, seq = null, muted = false, paused = false;
  const volume = loadVolumes();                  // slider notches, 0..A.volumeSteps
  let wanted = null;                             // the song asked for before sound was allowed to start
  let wantedReact = {};
  const busLevel = (kind) => A[kind] * volume[kind] / A.volumeSteps;

  function start() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : A.master;
    master.connect(ctx.destination);
    sfxBus = ctx.createGain();
    sfxBus.gain.value = busLevel('sfx');
    sfxBus.connect(master);
    musicBus = ctx.createGain();
    musicBus.gain.value = busLevel('music');
    musicBus.connect(master);

    // The songs' path: a low-pass filter and level for the pause screen, then
    // the duck that drops them under a jingle. Jingles skip all three.
    duck = ctx.createGain();
    duck.connect(musicBus);
    pauseGain = ctx.createGain();
    pauseGain.gain.value = paused ? M.pause.level : 1;
    pauseGain.connect(duck);
    pauseFilter = ctx.createBiquadFilter();
    pauseFilter.type = 'lowpass';
    pauseFilter.Q.value = M.pause.q;
    pauseFilter.frequency.value = paused ? M.pause.cutoff : M.openCutoff;
    pauseFilter.connect(pauseGain);

    noiseBuffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;

    // Engine: two oscillators through a low-pass filter, pitched by speed.
    const osc = ctx.createOscillator(), sub = ctx.createOscillator();
    const filter = ctx.createBiquadFilter(), gain = ctx.createGain();
    osc.type = 'sawtooth';
    sub.type = 'square';
    filter.type = 'lowpass';
    filter.frequency.value = 300;
    gain.gain.value = 0;
    osc.connect(filter);
    sub.connect(filter);
    filter.connect(gain);
    gain.connect(sfxBus);
    osc.start();
    sub.start();
    engine = { osc, sub, filter, gain };

    seq = createSequencer(ctx, pauseFilter, musicBus, noiseBuffer);
    seq.setReact(wantedReact);
    if (wanted) seq.play(wanted);
  }

  // Drop the songs under a jingle that lasts `seconds`, then bring them back.
  function duckFor(seconds) {
    const t = ctx.currentTime, D = M.duck;
    duck.gain.cancelScheduledValues(t);
    duck.gain.setTargetAtTime(D.level, t, D.attack / 3);
    duck.gain.setTargetAtTime(1, t + seconds, D.release / 3);
  }

  // --- building blocks ------------------------------------------------------
  function tone(freq, dur, o = {}) {
    if (!ctx) return;
    const t = ctx.currentTime + (o.delay || 0);
    const osc = ctx.createOscillator(), gain = ctx.createGain();
    osc.type = o.type || 'square';
    osc.frequency.setValueAtTime(freq, t);
    if (o.slideTo) osc.frequency.exponentialRampToValueAtTime(o.slideTo, t + dur);
    const vol = o.vol ?? 0.2;
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(vol, t + (o.attack ?? 0.005));
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain);
    gain.connect(sfxBus);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  function noise(dur, o = {}) {
    if (!ctx) return;
    const t = ctx.currentTime + (o.delay || 0);
    const src = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), gain = ctx.createGain();
    src.buffer = noiseBuffer;
    src.loop = true;
    filter.type = o.filter || 'lowpass';
    filter.frequency.setValueAtTime(o.freq || 1000, t);
    if (o.slideTo) filter.frequency.exponentialRampToValueAtTime(o.slideTo, t + dur);
    filter.Q.value = o.q ?? 0.8;
    const vol = o.vol ?? 0.2;
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(vol, t + (o.attack ?? 0.004));
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(sfxBus);
    src.start(t, Math.random() * 0.5);
    src.stop(t + dur + 0.02);
  }

  const PENTA = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51, 1567.98, 1760, 2093];

  // --- sound effects --------------------------------------------------------
  const SFX = {
    throw(e) {
      const p = e.power ?? 0.5;
      noise(0.16 + p * 0.08, { filter: 'bandpass', freq: 500 + p * 500, slideTo: 1800 + p * 1400, vol: 0.14 + p * 0.1, q: 1.5 });
      tone(260 + p * 120, 0.09, { type: 'triangle', slideTo: 520 + p * 300, vol: 0.08 });
    },
    thud(e) {
      const p = e.power ?? 0.6;
      tone(150, 0.13, { type: 'sine', slideTo: 55, vol: 0.2 + p * 0.25 });
      noise(0.06, { freq: 500, vol: 0.08 + p * 0.1 });
    },
    setdown() {
      tone(120, 0.1, { type: 'sine', slideTo: 60, vol: 0.22 });
      noise(0.04, { freq: 700, vol: 0.06 });
    },
    porch(e) {
      const big = e.fragile;
      tone(783.99, 0.1, { vol: 0.12 });
      tone(1046.5, 0.12, { vol: 0.12, delay: 0.07 });
      tone(1318.51, 0.2, { vol: 0.13, delay: 0.14 });
      if (big) tone(1567.98, 0.3, { vol: 0.12, delay: 0.22, type: 'triangle' });
      if (e.streak >= 2) SFX.streak(e);
    },
    streak(e) {                                   // rises with the streak
      const i = Math.min(e.streak - 2, 5);
      for (let k = 0; k < 4; k++) {
        tone(PENTA[i + k], 0.14, { type: 'triangle', vol: 0.13, delay: 0.3 + k * 0.06 });
        tone(PENTA[i + k] * 2, 0.08, { type: 'sine', vol: 0.05, delay: 0.3 + k * 0.06 });
      }
    },
    partial() {
      tone(587.33, 0.09, { vol: 0.1 });
      tone(659.25, 0.12, { vol: 0.1, delay: 0.07 });
    },
    miss() {
      tone(330, 0.14, { type: 'triangle', vol: 0.16 });
      tone(220, 0.22, { type: 'triangle', vol: 0.16, delay: 0.12 });
    },
    fragileBreak() {
      noise(0.3, { filter: 'highpass', freq: 2500, vol: 0.28 });
      noise(0.12, { freq: 600, vol: 0.2 });
      for (let k = 0; k < 7; k++) {
        tone(2200 + Math.random() * 2600, 0.07, { type: 'sine', vol: 0.09, delay: 0.03 + k * 0.035 });
      }
      tone(196, 0.3, { type: 'triangle', slideTo: 98, vol: 0.18, delay: 0.1 });
    },
    window() {
      noise(0.28, { filter: 'highpass', freq: 3500, vol: 0.3 });
      for (let k = 0; k < 9; k++) {
        tone(2800 + Math.random() * 3200, 0.06, { type: 'sine', vol: 0.08, delay: k * 0.03 });
      }
    },
    crash() {
      noise(0.45, { freq: 1400, slideTo: 180, vol: 0.5 });
      tone(110, 0.3, { type: 'square', slideTo: 40, vol: 0.28 });
      tone(311, 0.08, { type: 'square', vol: 0.12, delay: 0.02 });
      tone(466, 0.1, { type: 'square', vol: 0.1, delay: 0.05 });
    },
    bark() {
      for (const d of [0, 0.13]) {
        tone(520, 0.08, { type: 'sawtooth', slideTo: 300, vol: 0.2, delay: d });
        noise(0.06, { filter: 'bandpass', freq: 1100, vol: 0.12, delay: d, q: 2 });
      }
    },
    caught() {
      SFX.bark();
      tone(90, 0.35, { type: 'sawtooth', slideTo: 70, vol: 0.18, delay: 0.28 });
      tone(440, 0.2, { type: 'triangle', slideTo: 220, vol: 0.14, delay: 0.05 });
    },
    door() {
      noise(0.03, { freq: 2000, vol: 0.16 });
      tone(170, 0.08, { type: 'sine', slideTo: 90, vol: 0.2, delay: 0.02 });
    },
    step() { noise(0.025, { filter: 'bandpass', freq: 1800, vol: 0.035, q: 1 }); },
    deny() { tone(110, 0.1, { vol: 0.12 }); },
    honk() {
      for (const f of [392, 494]) tone(f, 0.28, { type: 'square', vol: 0.09 });
    },
    finish() {
      [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((f, k) => tone(f, 0.22, { vol: 0.13, delay: k * 0.1 }));
      tone(1046.5, 0.6, { type: 'triangle', vol: 0.14, delay: 0.5 });
    },
    gull() {                                       // a seagull's cry
      for (const [d, f] of [[0, 1500], [0.14, 1700], [0.28, 1300]]) {
        tone(f, 0.12, { type: 'sawtooth', slideTo: f * 0.62, vol: 0.09, delay: d });
      }
    },
    stolen() {
      SFX.gull();
      tone(330, 0.14, { type: 'triangle', vol: 0.16, delay: 0.3 });
      tone(220, 0.22, { type: 'triangle', vol: 0.16, delay: 0.42 });
    },
    sand() { noise(0.35, { filter: 'bandpass', freq: 2600, slideTo: 900, vol: 0.12, q: 0.7 }); },
    ice() { noise(0.4, { filter: 'highpass', freq: 5200, slideTo: 2600, vol: 0.07, q: 0.6 }); },
    buried() {                                     // a soft whump
      noise(0.22, { freq: 420, slideTo: 140, vol: 0.3 });
      tone(160, 0.18, { type: 'sine', slideTo: 70, vol: 0.2 });
      tone(294, 0.18, { type: 'triangle', vol: 0.12, delay: 0.2 });
      tone(220, 0.26, { type: 'triangle', vol: 0.12, delay: 0.34 });
    },
    carol() {                                      // a few bars of bells (an original phrase)
      const bell = (f, d, len = 0.32) => {
        tone(f, len, { type: 'sine', vol: 0.12, delay: d });
        tone(f * 2.01, len * 0.6, { type: 'sine', vol: 0.045, delay: d });
        tone(f * 3.0, len * 0.3, { type: 'triangle', vol: 0.02, delay: d });
      };
      [[659.25, 0], [783.99, 0.16], [880, 0.32], [783.99, 0.56], [1046.5, 0.72, 0.5], [880, 1.04], [987.77, 1.2], [1046.5, 1.36, 0.7]]
        .forEach(([f, d, len]) => bell(f, d, len));
    },
    smash(e) { if (e.streak >= 2) SFX.streak(e); },    // a window in the bonus level
    yell() {                                       // an angry resident
      for (const d of [0, 0.11, 0.22]) {
        tone(240 - d * 300, 0.1, { type: 'sawtooth', slideTo: 150, vol: 0.13, delay: d });
        noise(0.07, { filter: 'bandpass', freq: 900, vol: 0.06, delay: d, q: 2 });
      }
    },
    furious() {
      SFX.yell();
      noise(0.5, { filter: 'bandpass', freq: 500, slideTo: 2200, vol: 0.16, q: 0.8, delay: 0.1 });   // whoosh of flame
      tone(330, 0.3, { type: 'sawtooth', slideTo: 110, vol: 0.14, delay: 0.3 });
    },
    boom(e) {                                      // a grenade going off
      const k = e.size ?? 1;
      noise(0.5 * k + 0.2, { freq: 1600, slideTo: 90, vol: 0.5 * k });
      tone(120, 0.4, { type: 'sine', slideTo: 34, vol: 0.4 * k });
      tone(70, 0.5, { type: 'triangle', slideTo: 28, vol: 0.3 * k, delay: 0.02 });
    },
    demolish() {                                   // a house coming down
      noise(1.3, { freq: 900, slideTo: 60, vol: 0.5, delay: 0.1 });
      for (let k = 0; k < 6; k++) tone(90 - k * 8, 0.3, { type: 'sawtooth', slideTo: 30, vol: 0.16, delay: 0.15 + k * 0.14 });
      tone(55, 1.0, { type: 'sine', slideTo: 26, vol: 0.4, delay: 0.1 });
    },
    swing(e) {                                     // the wrecking ball let go
      const p = e.power ?? 0.5;
      noise(0.3, { filter: 'bandpass', freq: 300 + p * 200, slideTo: 1400 + p * 900, vol: 0.16 + p * 0.12, q: 1.2 });
      tone(90, 0.25, { type: 'sawtooth', slideTo: 160 + p * 60, vol: 0.08 });
    },
    wreck(e) {                                     // ...and landing on a house
      const p = e.power ?? 0.5;
      noise(0.45 + p * 0.3, { freq: 1200, slideTo: 110, vol: 0.4 + p * 0.2 });
      tone(95, 0.4, { type: 'sine', slideTo: 30, vol: 0.4 });
      for (let k = 0; k < 4; k++) tone(180 - k * 26, 0.12, { type: 'square', slideTo: 60, vol: 0.09, delay: 0.05 + k * 0.07 });
    },
    slip() {                                       // the ball slipping back from full power
      tone(420, 0.18, { type: 'triangle', slideTo: 120, vol: 0.12 });
      noise(0.1, { filter: 'bandpass', freq: 700, vol: 0.06, q: 1.5 });
    },
    smashObject() {
      noise(0.16, { filter: 'bandpass', freq: 1500, slideTo: 500, vol: 0.2, q: 1 });
      tone(220, 0.1, { type: 'square', slideTo: 90, vol: 0.1 });
    },
    cluck() {
      for (const d of [0, 0.09, 0.2]) tone(900 + d * 900, 0.05, { type: 'square', slideTo: 600, vol: 0.07, delay: d });
    },
    oink() {
      for (const d of [0, 0.16]) {
        tone(190, 0.12, { type: 'sawtooth', slideTo: 120, vol: 0.14, delay: d });
        noise(0.1, { filter: 'bandpass', freq: 500, vol: 0.08, delay: d, q: 3 });
      }
    },
    thief() { tone(740, 0.07, { type: 'square', vol: 0.07 }); tone(988, 0.09, { type: 'square', vol: 0.07, delay: 0.07 }); },
    thiefHit(e) {                                  // rises with the multiplier
      const base = [523.25, 587.33, 659.25, 783.99, 880][Math.min(4, (e.multiplier || 2) - 2)] || 523.25;
      tone(base, 0.09, { vol: 0.13 });
      tone(base * 1.5, 0.14, { vol: 0.13, delay: 0.07 });
      tone(base * 2, 0.2, { type: 'triangle', vol: 0.12, delay: 0.14 });
      noise(0.08, { freq: 900, vol: 0.12 });
    },
    // --- Haunted Hollow ---
    zombieGroan() {                                // a long, low, rattling moan
      tone(84, 1.0, { type: 'sawtooth', slideTo: 56, vol: 0.2, attack: 0.09 });
      tone(126, 0.9, { type: 'square', slideTo: 82, vol: 0.05, attack: 0.12 });
      noise(1.0, { filter: 'bandpass', freq: 460, slideTo: 250, vol: 0.16, q: 3, attack: 0.1 });
      for (let k = 0; k < 6; k++) noise(0.05, { filter: 'bandpass', freq: 700, vol: 0.07, q: 4, delay: 0.2 + k * 0.11 });
    },
    wail() {                                       // a ghost: up, and a long way down
      for (const detune of [0, 7]) {
        tone(440 + detune, 0.5, { type: 'sine', slideTo: 900 + detune, vol: 0.085, attack: 0.16 });
        tone(900 + detune, 0.8, { type: 'sine', slideTo: 370 + detune, vol: 0.085, attack: 0.04, delay: 0.46 });
      }
      noise(1.1, { filter: 'bandpass', freq: 1800, slideTo: 900, vol: 0.03, q: 2, attack: 0.3 });
    },
    bones(e) {                                     // a skeleton coming apart: a clatter of dry knocks
      const vol = e.soft ? 0.05 : 0.13, n = e.soft ? 5 : 10;
      for (let k = 0; k < n; k++) {
        const d = k * 0.042 + Math.random() * 0.02;
        tone(650 + Math.random() * 1100, 0.035, { type: 'triangle', vol, delay: d });
        noise(0.02, { filter: 'bandpass', freq: 2400, vol: vol * 0.5, q: 2, delay: d });
      }
    },
    trickOrTreat() {                               // kids calling at a door: "trick or TREAT!", two voices
      const chant = [[0, 0.1, 660], [0.13, 0.08, 660], [0.23, 0.09, 587], [0.36, 0.34, 880]];
      for (const [shift, pitch] of [[0, 1], [0.03, 1.19]]) {
        for (const [d, len, f] of chant) {
          tone(f * pitch, len, { type: 'square', slideTo: f * pitch * (len > 0.2 ? 0.9 : 1.04), vol: 0.05, delay: d + shift, attack: 0.012 });
          noise(0.03, { filter: 'highpass', freq: 4200, vol: 0.02, delay: d + shift });
        }
      }
    },
    owl() {                                        // hoo ... hoo-hoo
      for (const [d, len, f] of [[0, 0.3, 392], [0.56, 0.15, 392], [0.78, 0.42, 370]]) {
        tone(f, len, { type: 'sine', slideTo: f * 0.88, vol: 0.1, attack: 0.07, delay: d });
        tone(f * 2, len, { type: 'sine', slideTo: f * 1.76, vol: 0.012, attack: 0.07, delay: d });
      }
    },
    moan() {                                       // a mummy
      tone(150, 0.55, { type: 'sawtooth', slideTo: 104, vol: 0.13, attack: 0.1 });
      noise(0.5, { filter: 'bandpass', freq: 600, slideTo: 380, vol: 0.08, q: 3, attack: 0.08 });
    },
    bump() {                                       // the van stopping short of a walker
      tone(130, 0.16, { type: 'sine', slideTo: 60, vol: 0.3 });
      noise(0.12, { freq: 800, slideTo: 300, vol: 0.2 });
      tone(880, 0.25, { type: 'sawtooth', slideTo: 660, vol: 0.06, delay: 0.02 });      // tyres
    },
    kidAngry() {                                   // "hey!"
      tone(620, 0.11, { type: 'sawtooth', slideTo: 780, vol: 0.09 });
      tone(780, 0.2, { type: 'sawtooth', slideTo: 520, vol: 0.09, delay: 0.11 });
    },
    yelp() {                                       // a kid hit by a package, and candy scattering
      tone(900, 0.14, { type: 'square', slideTo: 1500, vol: 0.07 });
      for (let k = 0; k < 5; k++) tone(2400 + Math.random() * 1800, 0.04, { type: 'sine', vol: 0.05, delay: 0.12 + k * 0.05 });
    },
    clang() {                                      // a package off the iron fence
      for (const [f, len, vol] of [[523, 0.35, 0.12], [1318, 0.28, 0.08], [1975, 0.2, 0.05], [2790, 0.14, 0.03]]) tone(f, len, { type: 'triangle', vol });
      tone(523, 0.06, { type: 'square', vol: 0.1 });
      noise(0.05, { filter: 'highpass', freq: 3000, vol: 0.14 });
    },
    spooked() { tone(880, 0.22, { type: 'triangle', slideTo: 220, vol: 0.14 }); },
    chaseStart() {                                 // three rising stabs over a thump
      [392, 466.16, 554.37].forEach((f, k) => {
        tone(f, 0.12, { type: 'square', vol: 0.1, delay: k * 0.1 });
        tone(f / 2, 0.12, { type: 'sawtooth', vol: 0.08, delay: k * 0.1 });
      });
      tone(70, 0.4, { type: 'sine', slideTo: 40, vol: 0.3 });
    },
    chaseCaught() {
      noise(0.4, { freq: 900, slideTo: 150, vol: 0.4 });
      tone(98, 0.5, { type: 'sawtooth', slideTo: 50, vol: 0.25 });
      SFX.zombieGroan();
    },
    chaseEscaped() {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, k) => tone(f, 0.14, { type: 'triangle', vol: 0.13, delay: k * 0.07 }));
    },
    lesson() {
      [659.25, 880, 1174.66].forEach((f, k) => tone(f, 0.14, { type: 'triangle', vol: 0.14, delay: k * 0.08 }));
    },
    ui() { tone(880, 0.06, { vol: 0.1 }); tone(1174.66, 0.08, { vol: 0.1, delay: 0.05 }); },
    // --- interface: one sound each for moving, confirming, going back, pausing and resuming ---
    uiMove() { tone(1318.51, 0.035, { type: 'triangle', vol: 0.11 }); },
    uiConfirm() {                                  // two notes up, bright
      tone(880, 0.07, { vol: 0.1 });
      tone(1318.51, 0.13, { vol: 0.1, delay: 0.06 });
      tone(1760, 0.1, { type: 'triangle', vol: 0.06, delay: 0.06 });
    },
    uiBack() {                                     // two notes down, soft
      tone(783.99, 0.07, { type: 'triangle', vol: 0.13 });
      tone(523.25, 0.14, { type: 'triangle', vol: 0.13, delay: 0.07 });
    },
    uiPause() {                                    // three notes sinking, with a breath of noise
      [783.99, 587.33, 392].forEach((f, k) => tone(f, 0.1, { type: 'triangle', vol: 0.13, delay: k * 0.07 }));
      noise(0.2, { freq: 2400, slideTo: 300, vol: 0.05 });
    },
    uiResume() {                                   // the same three, rising
      [392, 587.33, 783.99].forEach((f, k) => tone(f, 0.1, { type: 'triangle', vol: 0.13, delay: k * 0.07 }));
      noise(0.2, { freq: 300, slideTo: 2400, vol: 0.05 });
    },
    uiSlider(e) {                                  // a volume slider notch: higher is higher
      tone(392 * Math.pow(2, (e.level ?? 0) / CONFIG.audio.volumeSteps), 0.07, { type: 'square', vol: 0.09 });
    },
    tick() { tone(1318.51, 0.03, { vol: 0.05 }); },
    reminder() {                                   // the window round's nudge: three quick pips
      for (let k = 0; k < 3; k++) tone(k === 2 ? 1174.66 : 880, 0.09, { vol: 0.1, delay: k * 0.11 });
    },
    // --- the scorecard ---
    count(e) { tone(520 + 900 * (e.progress || 0), 0.04, { vol: 0.045 }); },      // the total counting up
    tally() {                                      // the total lands: ta-da!
      [523.25, 659.25, 783.99].forEach((f, k) => tone(f, 0.09, { vol: 0.11, delay: k * 0.07 }));
      for (const f of [1046.5, 1318.51, 1567.98]) tone(f, 0.6, { type: 'triangle', vol: 0.11, delay: 0.21 });
      tone(2093, 0.3, { vol: 0.035, delay: 0.21 });
      noise(0.35, { filter: 'highpass', freq: 6000, vol: 0.04, delay: 0.21 });
    },
    bonusEarned() {                                // a bonus round is earned: a full fanfare
      const tune = [[0, 392], [0.11, 523.25], [0.22, 659.25], [0.33, 783.99], [0.5, 659.25], [0.61, 783.99]];
      for (const [d, f] of tune) {
        tone(f, 0.13, { vol: 0.12, delay: d });
        tone(f / 2, 0.13, { type: 'triangle', vol: 0.1, delay: d });
      }
      for (const f of [523.25, 659.25, 783.99, 1046.5]) tone(f, 1.1, { type: 'triangle', vol: 0.1, delay: 0.74 });
      tone(1046.5, 0.9, { vol: 0.06, delay: 0.74 });
      noise(0.7, { filter: 'highpass', freq: 5500, vol: 0.05, delay: 0.74 });
      for (let k = 0; k < 10; k++) {               // sparkles over the last chord
        tone([2093, 2637.02, 3135.96, 4186.01][k % 4], 0.06, { type: 'triangle', vol: 0.05, delay: 0.8 + k * 0.07 });
      }
    },
  };

  return {
    start,
    get started() { return !!ctx; },
    get muted() { return muted; },
    toggleMute() {
      muted = !muted;
      if (ctx) master.gain.setTargetAtTime(muted ? 0 : A.master, ctx.currentTime, 0.02);
      return muted;
    },
    sfx(event) {
      const fn = SFX[event.type];
      if (fn) fn(event);
    },
    // speed: van speed (or null for silence); stalled: sputter.
    setEngine(speed, stalled) {
      if (!ctx) return;
      const t = ctx.currentTime;
      if (speed == null) { engine.gain.gain.setTargetAtTime(0, t, 0.08); return; }
      const f = 46 + speed * 0.42 + (stalled ? Math.sin(t * 40) * 9 : 0);
      engine.osc.frequency.setTargetAtTime(f, t, 0.05);
      engine.sub.frequency.setTargetAtTime(f / 2, t, 0.05);
      engine.filter.frequency.setTargetAtTime(240 + speed * 3.2, t, 0.08);
      const vol = stalled ? (Math.sin(t * 23) > 0 ? 0.5 : 0.1) : 0.55 + Math.min(0.45, speed / 300);
      engine.gain.gain.setTargetAtTime(CONFIG.audio.engine * vol, t, 0.04);
    },
    // --- music ---
    // Fade over to a song (see sequencer.play). Asked for before sound has
    // started, it begins with the first key press.
    music(id, opts) {
      wanted = id;
      if (seq) seq.play(id, opts);
    },
    stopMusic() {
      wanted = null;
      if (seq) seq.stop();
    },
    // Play a jingle over the music, which drops down under it. Returns its length in seconds.
    jingle(id) {
      if (!seq) return 0;
      const seconds = seq.jingle(id);
      if (seconds) duckFor(seconds);
      return seconds;
    },
    // Into a bonus round: the harp swirl, with the bonus song arriving under its last notes.
    bonusIntro(id) {
      const seconds = this.jingle('bonusSwirl');
      this.music(id, { delay: Math.max(0, seconds - M.bonusLeadIn), restart: true });
    },
    // How the music reacts to play: { layer, onFoot, fast, chase }, any of them.
    react(next) {
      wantedReact = { ...wantedReact, ...next };
      if (seq) seq.setReact(next);
    },
    get reacting() { return seq ? seq.react : { layer: false, onFoot: false, fast: false, chase: false, ...wantedReact }; },
    // Paused: the song carries on, muffled and quieter.
    setPaused(on) {
      if (on === paused) return;
      paused = on;
      if (!ctx) return;
      const t = ctx.currentTime, P = M.pause;
      pauseFilter.frequency.setTargetAtTime(on ? P.cutoff : M.openCutoff, t, P.fade / 3);
      pauseGain.gain.setTargetAtTime(on ? P.level : 1, t, P.fade / 3);
    },
    get playing() { return seq ? seq.playing : null; },
    get songs() { return seq ? seq.songs : []; },
    // --- the two volume sliders (notches, 0..CONFIG.audio.volumeSteps), saved between visits ---
    volume(kind) { return volume[kind]; },
    setVolume(kind, notches) {
      volume[kind] = Math.max(0, Math.min(A.volumeSteps, Math.round(notches)));
      try { localStorage.setItem(VOLUME_KEY, JSON.stringify(volume)); } catch { /* storage unavailable */ }
      if (ctx) (kind === 'music' ? musicBus : sfxBus).gain.setTargetAtTime(busLevel(kind), ctx.currentTime, 0.02);
      return volume[kind];
    },
  };
}
