// The music sequencer. It plays songs written as data (see notation.js),
// scheduling every note a little ahead on the Web Audio clock so the timing
// stays steady however busy the game is.
//
// A song being played is a "deck": its own set of part volumes feeding one
// fader. Changing track fades the old deck out while the new one fades in.
// Jingles are one-shot decks on a separate output.

import { CONFIG } from '../config.js';
import { compileSong, midiToFreq } from './notation.js';
import { createKit } from './instruments.js';
import { SONGS, JINGLES, DRUM_PATTERNS } from './songs/index.js';

const DECK_PARTS = ['lead', 'harmony', 'bass', 'drums', 'layer', 'chase'];

export function createSequencer(ctx, musicOut, jingleOut, noiseBuffer) {
  const M = CONFIG.music;
  const kit = createKit(ctx, noiseBuffer);
  const compiled = new Map();
  const dataFor = (song) => {
    if (!compiled.has(song.id)) compiled.set(song.id, compileSong(song, DRUM_PATTERNS));
    return compiled.get(song.id);
  };
  const settings = (song) => (song.jingle ? M.jingles : M.songs)[song.id] || {};

  const decks = [];
  let current = null;                            // the looping song now playing (or fading in)
  // How the music is reacting to play: the streak layer, the lead and harmony
  // dropped while on foot, the faster final stretch, and a zombie chase
  // (faster again, with the song's pounding chase part).
  const react = { layer: false, onFoot: false, fast: false, chase: false };

  // The level a part should be at right now.
  function partLevel(deck, part) {
    const mix = settings(deck.song).mix?.[part] ?? 1;
    if (!deck.reactive) return part === 'layer' || part === 'chase' ? 0 : mix;
    if (part === 'chase') return react.chase ? mix : 0;
    if (part === 'layer') return react.layer && !react.onFoot ? mix : 0;
    if ((part === 'lead' || part === 'harmony') && react.onFoot) return 0;
    return mix;
  }
  const tempoOf = (deck) => (settings(deck.song).tempo ?? deck.song.tempo)
    * (deck.reactive && react.fast ? M.finalStretch.tempoScale : 1) * (deck.reactive && react.chase ? M.chase.tempoScale : 1);

  function makeDeck(song, dest, startAt, loop) {
    const out = ctx.createGain();
    out.gain.value = 0;
    out.connect(dest);
    const deck = { song, data: dataFor(song), out, parts: {}, delay: null, idx: 0, nextTime: startAt, loop, reactive: loop, dead: false, stopAt: Infinity, layerUntil: 0, chaseUntil: 0 };
    if (song.echo) {                             // an echo the parts can send to
      const delay = ctx.createDelay(2), feedback = ctx.createGain(), wet = ctx.createGain();
      delay.delayTime.value = song.echo.beats * 60 / tempoOf(deck);
      feedback.gain.value = song.echo.feedback;
      wet.gain.value = song.echo.mix;
      delay.connect(feedback);
      feedback.connect(delay);
      delay.connect(wet);
      wet.connect(out);
      deck.delay = delay;
    }
    for (const part of DECK_PARTS) {
      const g = ctx.createGain();
      g.gain.value = partLevel(deck, part);
      g.connect(out);
      const send = song.parts[part]?.echo;
      if (deck.delay && send) {
        const s = ctx.createGain();
        s.gain.value = send;
        g.connect(s);
        s.connect(deck.delay);
      }
      deck.parts[part] = g;
    }
    decks.push(deck);
    return deck;
  }

  // Put one step of a deck's song on the clock at time t.
  function schedule(deck, t) {
    const { song, data } = deck;
    const stepDur = 60 / tempoOf(deck) / data.stepsPerBeat;
    // Swing pushes the off-beat half of each beat late.
    const late = song.swing && deck.idx % data.stepsPerBeat >= data.stepsPerBeat / 2 ? song.swing * stepDur * data.stepsPerBeat / 2 : 0;
    const at = t + late;
    const layerLive = !deck.reactive ? false : (react.layer && !react.onFoot) || at < deck.layerUntil;
    for (const ev of data.steps[deck.idx]) {
      if (ev.part === 'drums') {
        kit.drum(ev.drum, at, ev.vel * (song.drumVol ?? 1), deck.parts.drums);
        continue;
      }
      if (ev.part === 'layer' && !layerLive) continue;        // nobody would hear it
      if (ev.part === 'chase' && !(deck.reactive && (react.chase || at < deck.chaseUntil))) continue;
      const def = song.parts[ev.part];
      const dur = ev.len * stepDur * (def.gate ?? 0.9);
      for (const midi of ev.midi) kit.note(ev.inst, midiToFreq(midi), at, dur, (def.vol ?? 1) * ev.vel, deck.parts[ev.part]);
    }
    deck.nextTime += stepDur;
    if (++deck.idx >= data.totalSteps) {
      if (deck.loop) deck.idx = 0; else deck.dead = true;
    }
  }

  function retire(deck) {
    deck.dead = true;
    setTimeout(() => {                           // once its last notes have rung out
      deck.out.disconnect();
      const i = decks.indexOf(deck);
      if (i >= 0) decks.splice(i, 1);
    }, 4000);
  }

  function pump() {
    const now = ctx.currentTime;
    for (const deck of decks.slice()) {
      if (deck.retired) continue;
      if (!deck.dead && now > deck.stopAt) deck.dead = true;
      if (deck.dead) { deck.retired = true; retire(deck); continue; }
      // After the tab has been in the background, skip ahead rather than
      // play a burst of late notes.
      if (deck.nextTime < now - 0.2) deck.nextTime = now + 0.05;
      while (!deck.dead && deck.nextTime < now + M.lookahead) schedule(deck, deck.nextTime);
    }
  }
  const timer = setInterval(pump, M.tick * 1000);

  function fadeOut(deck, now, seconds) {
    const g = deck.out.gain;
    g.cancelScheduledValues(now);
    g.setValueAtTime(g.value, now);
    g.linearRampToValueAtTime(0, now + seconds);
    deck.stopAt = now + seconds;
  }

  function applyReact(deck, now, changed) {
    if (!deck) return;
    for (const part of DECK_PARTS) {
      const fade = part === 'layer' ? M.layerFade : part === 'chase' ? M.chase.fade : M.onFootFade;
      deck.parts[part].gain.setTargetAtTime(partLevel(deck, part), now, fade / 3);
    }
    if (changed.layer && !react.layer) deck.layerUntil = now + M.layerFade * 2;   // keep playing it while it fades
    if (changed.chase && !react.chase) deck.chaseUntil = now + M.chase.fade * 2;
    if ((changed.fast || changed.chase) && deck.delay) deck.delay.delayTime.setTargetAtTime(deck.song.echo.beats * 60 / tempoOf(deck), now, 0.1);
  }

  return {
    songs: Object.keys(SONGS),
    jingles: Object.keys(JINGLES),

    // Fade over to a song. delay: start it this many seconds from now.
    // restart: start it from the top even if it is already playing.
    play(id, { delay = 0, restart = false } = {}) {
      const song = SONGS[id];
      if (!song) return;
      if (current && current.song.id === id && !restart) return;
      const now = ctx.currentTime;
      if (current) fadeOut(current, now, M.crossfade);
      const startAt = now + Math.max(0.06, delay);
      current = makeDeck(song, musicOut, startAt, true);
      current.out.gain.setValueAtTime(0, startAt);
      current.out.gain.linearRampToValueAtTime(settings(song).volume ?? 1, startAt + M.crossfade);
    },
    stop() {
      if (current) fadeOut(current, ctx.currentTime, M.crossfade);
      current = null;
    },
    // Play a jingle once. Returns how long it lasts, in seconds.
    jingle(id) {
      const song = JINGLES[id];
      if (!song) return 0;
      const deck = makeDeck(song, jingleOut, ctx.currentTime + 0.04, false);
      deck.out.gain.value = settings(song).volume ?? 1;
      return 0.04 + deck.data.endStep * 60 / tempoOf(deck) / deck.data.stepsPerBeat;
    },
    // next: { layer, onFoot, fast }, any of them.
    setReact(next) {
      const changed = {};
      for (const key of Object.keys(react)) {
        if (key in next && !!next[key] !== react[key]) { react[key] = !!next[key]; changed[key] = true; }
      }
      if (Object.keys(changed).length) applyReact(current, ctx.currentTime, changed);
    },
    get react() { return { ...react }; },
    // What is playing, for the sound test screen.
    get playing() {
      if (!current) return null;
      const { song, data } = current;
      const bar = Math.floor(current.idx / data.stepsPerBar);
      return {
        id: song.id, name: song.name, key: song.key,
        bar: bar + 1, bars: data.totalSteps / data.stepsPerBar,
        section: data.bars[bar].section,
        beat: Math.floor((current.idx % data.stepsPerBar) / data.stepsPerBeat) + 1,
        tempo: Math.round(tempoOf(current)),
      };
    },
    shutdown() { clearInterval(timer); },
  };
}
