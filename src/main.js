// Boot, canvas scaling, the fixed-timestep main loop and the screen flow:
// title (tutorial or skip) -> level (pause with Esc) -> scorecard -> next level.
// A run plays the levels in order. Clearing a level (every package scores)
// banks its points and moves on; otherwise the same level is played again.
// A level cleared with a high enough score is followed by a bonus level.
// The optional tutorial level leads into level 1.

import { CONFIG } from './config.js';
import { input, attachKeyboard } from './input.js';
import { TERRITORIES, TUTORIAL, BONUSES } from './routes/index.js';
import { createSession, updateSession } from './game/session.js';
import { totalScore } from './game/deliveries.js';
import { levelInfo, routeForLevel, levelCleared, levelCount } from './game/levels.js';
import { bonusForLevel, earnsBonus, makeBonusRoute } from './game/bonus.js';
import { drawScene } from './render/scene.js';
import { drawHud } from './render/hud.js';
import { drawTitle, drawLesson, drawPause, drawScorecard, drawLevelBanner, scorecardTimes, TITLE_CHOICES } from './render/screens.js';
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
const save = loadSave();

let screen = 'title';                 // title | play | paused | score
let choice = save.played ? 1 : 0;     // title menu line: first timers start on the tutorial
let screenTime = 0;                   // seconds on the current screen
let session = null;                   // the level being played
let attract = newAttract();           // a driverless run behind the title screen
let rowsShown = 0;
let tally = { blip: 0, cheered: false, earned: false };      // the scorecard's sounds so far

// The run: which level is being played and the points banked from the levels
// cleared so far. `card` describes the scorecard after a level ends.
const run = { level: 1, banked: 0, practice: false };      // practice: started from a shortcut link, never saved
let card = null;

function newAttract() {
  const s = createSession(TERRITORIES[0]);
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

function startTutorial() {
  session = createSession(TUTORIAL);
  go('play');
}

function startLevel(number) {
  run.level = number;
  session = createSession(routeForLevel(TERRITORIES, number));
  session.run = { level: number, banked: run.banked };
  go('play');
}

// The bonus level earned by clearing `run.level`, built from that territory's houses.
function startBonus() {
  const def = bonusForLevel(BONUSES, run.level);
  session = createSession(makeBonusRoute(def, levelInfo(TERRITORIES, run.level).territory, run.level));
  session.run = { level: 0, banked: run.banked };
  go('play');
}

// Start whatever is being played over again (R on the pause screen). Points
// from this attempt are dropped; points banked on earlier levels are kept.
function restartCurrent() {
  if (session.route.tutorial) startTutorial();
  else if (session.bonus) startBonus();
  else startLevel(run.level);
}

function startRun() {
  run.banked = 0;
  run.practice = false;
  startLevel(1);
}

// Shortcut links for trying things out, skipping the title screen:
//   ?level=3   start on level 3
//   ?bonus=2   start on the bonus level that follows level 2
// A run started this way is practice: it never saves a high score.
function startFromLink() {
  const query = new URLSearchParams(window.location.search);
  const last = levelCount(TERRITORIES);
  const pick = (name, max) => {
    const n = Number(query.get(name));
    return Number.isInteger(n) && n >= 1 && n <= max ? n : 0;
  };
  const level = pick('level', last), bonus = pick('bonus', last);
  if (!level && !bonus) return;
  run.banked = 0;
  run.practice = true;
  if (bonus) { run.level = bonus; startBonus(); } else startLevel(level);
}

// The route has been driven to the end: work out what the scorecard says.
function finishRoute() {
  const saved = { ...save };
  save.played = true;
  if (session.route.tutorial) {
    card = { mode: 'tutorial', nextName: TERRITORIES[0].name };      // practice: never saved
  } else if (session.bonus) {
    // A bonus round always leads on to the next level, whatever it scored. The
    // one after the last level ends the run.
    run.banked += totalScore(session.score);
    const isNewHigh = run.banked > save.highScore;
    if (isNewHigh) save.highScore = run.banked;
    const last = levelInfo(TERRITORIES, run.level).isLast;
    card = {
      mode: last ? 'bonusFinal' : 'bonus', level: run.level, runTotal: run.banked, high: save.highScore, isNewHigh,
      nextName: last ? '' : levelInfo(TERRITORIES, run.level + 1).territory.name,
    };
  } else {
    const info = levelInfo(TERRITORIES, run.level);
    const cleared = levelCleared(session);
    const levelTotal = totalScore(session.score);
    if (cleared) run.banked += levelTotal;
    const bonus = cleared && earnsBonus(levelTotal) ? bonusForLevel(BONUSES, run.level) : null;       // the last level has one too
    const isNewHigh = cleared && run.banked > save.highScore;
    if (isNewHigh) save.highScore = run.banked;
    card = {
      mode: !cleared ? 'failed' : info.isLast && !bonus ? 'final' : 'cleared',
      level: run.level,
      runTotal: run.banked,
      high: save.highScore,
      isNewHigh,
      nextName: cleared && !info.isLast ? levelInfo(TERRITORIES, run.level + 1).territory.name : '',
      bonusName: bonus ? bonus.name : '',
    };
  }
  if (run.practice) {                      // a shortcut-link run leaves the saved data alone
    Object.assign(save, saved);
    card.high = save.highScore;
    card.isNewHigh = false;
  } else {
    writeSave();
  }
  rowsShown = 0;
  tally = { blip: 0, cheered: false, earned: false };
  go('score');
}

// Enter on the scorecard.
function afterScorecard() {
  if (card.mode === 'tutorial') startRun();
  else if (card.mode === 'cleared' && card.bonusName) startBonus();
  else if (card.mode === 'cleared' || card.mode === 'bonus') startLevel(run.level + 1);
  else if (card.mode === 'failed') startLevel(run.level);
  else toTitle();
}

// The scorecard's sounds: rising blips while the total counts up, a cheer when
// it lands, and a fanfare when the level has earned its bonus round. A level
// that was not cleared gets none of them.
function scorecardSounds() {
  if (card.mode === 'failed') return;
  const T = scorecardTimes(), t = screenTime;
  if (t >= T.countStart && t < T.countEnd) {
    tally.blip -= STEP;
    if (tally.blip <= 0) {
      tally.blip = CONFIG.scorecard.countTick;
      audio.sfx({ type: 'count', progress: (t - T.countStart) / (T.countEnd - T.countStart) });
    }
  }
  const earned = card.mode === 'cleared' && !!card.bonusName;
  if (earned && !tally.earned && t >= T.earnedAt) {
    tally.earned = tally.cheered = true;           // (skipped straight here: the fanfare alone)
    audio.sfx({ type: 'bonusEarned' });
  }
  if (!tally.cheered && t >= T.countEnd) {
    tally.cheered = true;
    audio.sfx({ type: 'tally' });
  }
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
      if (TITLE_CHOICES[choice].id === 'tutorial') startTutorial(); else startRun();
    }
  } else if (screen === 'play') {
    if (input.pressed('Escape')) {
      audio.sfx({ type: 'ui' });
      go('paused');
    } else {
      updateSession(session, input, STEP);
      for (const e of session.events) audio.sfx(e);
      session.events.length = 0;
      if (session.mode === 'finished') finishRoute();
    }
  } else if (screen === 'paused') {
    if (input.pressed('Escape')) {
      audio.sfx({ type: 'ui' });
      go('play');
    } else if (input.pressed('KeyR')) {
      audio.sfx({ type: 'ui' });
      restartCurrent();
    } else if (input.pressed('Enter')) {
      toTitle();
    }
  } else if (screen === 'score') {
    updateSession(session, NO_INPUT, STEP);
    session.events.length = 0;
    const skipTo = Math.max(CONFIG.scorecard.skipTo, scorecardTimes().earnedAt);
    if (input.pressed('Enter')) {
      if (screenTime < skipTo) screenTime = skipTo;    // first press skips the count-up
      else { audio.sfx({ type: 'ui' }); afterScorecard(); }
    } else if (input.pressed('Escape')) {
      toTitle();
    }
    if (screen === 'score') scorecardSounds();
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
  // The level name, unless the level opens with its own explanation card.
  const opensWithCard = session.world.lessons.length > 0;
  if (screen === 'play' && (session.run.level || session.bonus) && !opensWithCard && session.time < CONFIG.levels.bannerSeconds) {
    drawLevelBanner(g, session.bonus ? 'BONUS ROUND' : `LEVEL ${session.run.level}`, session.route.name, session.time);
  }
  if (screen === 'paused') {
    drawPause(g, screenTime, session.route.tutorial ? 'THE TUTORIAL' : session.bonus ? 'THE BONUS ROUND' : `LEVEL ${run.level}`);
  }
  if (screen === 'score') {
    const shown = drawScorecard(g, session, screenTime, card);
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
  get run() { return run; },
  get card() { return card; },
  startLevel,
  startBonus,
  input,
  CONFIG,
  audio,
  manual: false,
  step(n = 1) { for (let i = 0; i < n; i++) step(); render(); },
};

startFromLink();
requestAnimationFrame(frame);
