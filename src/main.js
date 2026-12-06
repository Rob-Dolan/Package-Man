// Boot, canvas scaling, the fixed-timestep main loop and the screen flow:
// title (tutorial or skip) -> route (pause with Esc) -> scorecard -> play again.
// The optional tutorial level leads into the first regular route.

import { CONFIG } from './config.js';
import { input, attachKeyboard } from './input.js';
import { ROUTES, TUTORIAL } from './routes/index.js';
import { createSession, updateSession } from './game/session.js';
import { totalScore } from './game/deliveries.js';
import { drawScene } from './render/scene.js';
import { drawHud } from './render/hud.js';
import { drawTitle, drawLesson, drawPause, drawScorecard, TITLE_CHOICES } from './render/screens.js';
import { createAudio } from './audio/audio.js';

const { width: VW, height: VH } = CONFIG.view;
const canvas = document.getElementById('game');
canvas.width = VW;
canvas.height = VH;
const g = canvas.getContext('2d');
g.imageSmoothingEnabled = false;

function fit() {
  const scale = Math.max(1, Math.floor(Math.min(window.innerWidth / VW, window.innerHeight / VH)));
  canvas.style.width = VW * scale + 'px';
  canvas.style.height = VH * scale + 'px';
}
window.addEventListener('resize', fit);
fit();

const audio = createAudio();
attachKeyboard(() => audio.start());       // browsers only allow sound after a key press

// --- saved data: high score, and whether a route has ever been finished --------
function loadSave() {
  try {
    const data = JSON.parse(localStorage.getItem(CONFIG.storageKey) || '{}');
    return { highScore: Number(data.highScore) || 0, played: !!data.played };
  } catch { return { highScore: 0, played: false }; }
}
function writeSave() {
  try { localStorage.setItem(CONFIG.storageKey, JSON.stringify(save)); } catch { /* storage unavailable */ }
}

// --- screens ------------------------------------------------------------------
const STEP = 1 / 60;
const NO_INPUT = { held: () => false, pressed: () => false };
const route = ROUTES[0];
const save = loadSave();

let screen = 'title';                 // title | play | paused | score
let choice = save.played ? 1 : 0;     // title menu line: first timers start on the tutorial
let screenTime = 0;                   // seconds on the current screen
let session = null;                   // the route being played
let attract = newAttract();           // a driverless run behind the title screens
let isNewHigh = false;
let rowsShown = 0;

function newAttract() {
  const s = createSession(route);
  s.van.u = CONFIG.world.laneWidth + 8;       // down the middle, clear of every obstacle
  return s;
}

function go(next) {
  screen = next;
  screenTime = 0;
  audio.setMusicLevel(next === 'paused' ? 0.35 : next === 'play' ? 1 : 0.8);
}

function toTitle() {
  attract = newAttract();
  choice = save.played ? 1 : 0;
  go('title');
}

function startRoute(which) {
  session = createSession(which);
  go('play');
}

function step() {
  screenTime += STEP;
  if (input.pressed('KeyM')) audio.toggleMute();

  if (screen === 'title') {
    updateSession(attract, NO_INPUT, STEP);
    attract.events.length = 0;
    if (attract.mode !== 'driving') attract = newAttract();
    if (input.pressed('ArrowUp') || input.pressed('ArrowDown')) {
      choice = (choice + 1) % TITLE_CHOICES.length;
      audio.sfx({ type: 'tick' });
    } else if (input.pressed('Enter') || input.pressed('Space')) {
      audio.sfx({ type: 'ui' });
      startRoute(TITLE_CHOICES[choice].id === 'tutorial' ? TUTORIAL : route);
    }
  } else if (screen === 'play') {
    if (input.pressed('Escape')) {
      audio.sfx({ type: 'ui' });
      go('paused');
    } else {
      updateSession(session, input, STEP);
      for (const e of session.events) audio.sfx(e);
      session.events.length = 0;
      if (session.mode === 'finished') {
        // The tutorial level is practice: its score is never saved.
        const total = totalScore(session.score);
        isNewHigh = !session.route.tutorial && total > save.highScore;
        if (isNewHigh) save.highScore = total;
        save.played = true;
        writeSave();
        rowsShown = 0;
        go('score');
      }
    }
  } else if (screen === 'paused') {
    if (input.pressed('Escape')) {
      audio.sfx({ type: 'ui' });
      go('play');
    } else if (input.pressed('Enter')) {
      toTitle();
    }
  } else if (screen === 'score') {
    updateSession(session, NO_INPUT, STEP);
    session.events.length = 0;
    if (input.pressed('Enter')) {
      if (screenTime < 3.2) screenTime = 3.2;          // first press skips the count-up
      else { audio.sfx({ type: 'ui' }); startRoute(route); }     // after the tutorial too
    } else if (input.pressed('Escape')) {
      toTitle();
    }
  }

  // The engine is only heard while the route is running.
  if (screen === 'play' && session.mode !== 'finished' && !session.tutor.active) {
    const stopped = session.mode === 'onFoot';
    audio.setEngine(stopped ? 0 : session.van.speed, session.van.stall > 0);
  } else {
    audio.setEngine(null);
  }
  input.endStep();
}

function render() {
  if (screen === 'title') {
    drawScene(g, attract);
    drawTitle(g, screenTime, save.highScore, choice);
    return;
  }
  drawScene(g, session);
  drawHud(g, session, { muted: audio.muted });
  if (session.tutor.active) drawLesson(g, session.tutor.active);
  if (screen === 'paused') drawPause(g, screenTime);
  if (screen === 'score') {
    const shown = drawScorecard(g, session, screenTime, { high: save.highScore, isNewHigh, nextName: route.name });
    if (shown > rowsShown) { rowsShown = shown; audio.sfx({ type: 'tick' }); }
  }
}

let last = performance.now(), acc = 0;
function frame(now) {
  acc += Math.min(0.1, (now - last) / 1000);
  last = now;
  if (window.__pp.manual) acc = 0;           // automated checks drive the steps themselves
  while (acc >= STEP) { step(); acc -= STEP; }
  render();
  requestAnimationFrame(frame);
}

// Handle for automated checks: advance the game without waiting on real time.
window.__pp = {
  get session() { return session; },
  get screen() { return screen; },
  get high() { return save.highScore; },
  get choice() { return choice; },
  input,
  CONFIG,
  audio,
  manual: false,
  step(n = 1) { for (let i = 0; i < n; i++) step(); render(); },
};

requestAnimationFrame(frame);
