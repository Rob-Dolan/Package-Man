// Boot, canvas scaling, the fixed-timestep main loop and the screen flow:
// title (tutorial, skip or sound test) -> level (pause with Esc) -> scorecard -> next level.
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
import { chasing } from './game/zombies.js';
import { drawScene } from './render/scene.js';
import { drawHud } from './render/hud.js';
import { drawDreamHaze } from './render/dream.js';
import { drawTitle, drawLesson, drawPause, drawScorecard, drawLevelBanner, drawSoundTest, scorecardTimes, TITLE_CHOICES, PAUSE_SLIDERS } from './render/screens.js';
import { buildSoundTest, soundTestMove } from './soundtest.js';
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

let screen = 'title';                 // title | play | paused | score | soundtest
let choice = save.played ? 1 : 0;     // title menu line: first timers start on the tutorial
let screenTime = 0;                   // seconds on the current screen
let session = null;                   // the level being played
let attract = newAttract();           // a driverless run behind the title screen
let rowsShown = 0;
let tally = { blip: 0, cheered: false, earned: false };      // the scorecard's sounds so far
let pauseRow = 0;                     // the pause menu's highlighted slider
const soundTest = buildSoundTest();   // the sound test screen's list, and where the cursor is

// The run: which level is being played and the points banked from the levels
// cleared so far. `card` describes the scorecard after a level ends.
const run = { level: 1, banked: 0, practice: false };      // practice: started from a shortcut link, never saved
let card = null;

function newAttract() {
  const s = createSession(TERRITORIES[0]);
  s.van.u = CONFIG.world.laneWidth + 8;       // down the middle, clear of every obstacle
  return s;
}

// --- music -----------------------------------------------------------------------
const NO_REACTION = { layer: false, onFoot: false, fast: false, chase: false };

// The song for whatever is being played: the bonus song, or the one the route names.
const trackFor = (s) => (s.bonus ? 'bonus' : s.route.music || CONFIG.music.defaultTown);

// The music follows the game: an extra layer during a streak, lead and harmony
// dropped while the driver is on foot, a faster tempo for the last few packages,
// and a faster, pounding version while a zombie is chasing the van.
function musicReactions() {
  const s = session, M = CONFIG.music;
  const streak = s.bonus && s.bonus.kind === 'pirates' ? s.bonus.multiplier : s.streak;
  const left = s.deliveries.filter((d) => d.status === 'pending').length;
  audio.react({
    layer: streak >= M.streakAt,
    onFoot: s.mode === 'onFoot',
    fast: !s.bonus && s.deliveries.length > M.finalStretch.packages && left <= M.finalStretch.packages,
    chase: chasing(s),             // a zombie is after the van
  });
}

// Change screen. Each screen has its own track, faded over to; the pause
// screen keeps the level's song going, muffled.
function go(next) {
  screen = next;
  screenTime = 0;
  audio.setPaused(next === 'paused');
  if (next === 'play' || next === 'paused') return;       // the level's own song (see the start functions)
  audio.react(NO_REACTION);
  if (next === 'title') audio.music('title');
  else if (next === 'score') audio.music('scorecard');
  else if (next === 'soundtest') audio.stopMusic();
}

// A level (or the tutorial) begins: its song, under the level-start jingle.
function beginLevelMusic() {
  audio.react(NO_REACTION);
  audio.music(trackFor(session));
  audio.jingle('levelStart');
}

function toTitle() {
  attract = newAttract();
  choice = save.played ? 1 : 0;
  go('title');
}

function startTutorial() {
  session = createSession(TUTORIAL);
  go('play');
  beginLevelMusic();
}

function startLevel(number) {
  run.level = number;
  session = createSession(routeForLevel(TERRITORIES, number));
  session.run = { level: number, banked: run.banked };
  go('play');
  beginLevelMusic();
}

// The bonus level earned by clearing `run.level`, built from that territory's houses.
function startBonus() {
  const def = bonusForLevel(BONUSES, run.level);
  session = createSession(makeBonusRoute(def, levelInfo(TERRITORIES, run.level).territory, run.level));
  session.run = { level: 0, banked: run.banked };
  go('play');
  audio.react(NO_REACTION);
  audio.bonusIntro(trackFor(session));       // a harp swirl leads into the bonus song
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
  audio.jingle(card.mode === 'failed' ? 'levelFailed' : 'levelComplete');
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
    const move = (input.pressed('ArrowDown') ? 1 : 0) - (input.pressed('ArrowUp') ? 1 : 0);
    if (move) {
      choice = (choice + move + TITLE_CHOICES.length) % TITLE_CHOICES.length;
      audio.sfx({ type: 'uiMove' });
    } else if (input.pressed('Enter') || input.pressed('Space')) {
      audio.sfx({ type: 'uiConfirm' });
      const picked = TITLE_CHOICES[choice].id;
      if (picked === 'tutorial') startTutorial();
      else if (picked === 'soundtest') go('soundtest');
      else startRun();
    }
  } else if (screen === 'play') {
    if (input.pressed('Escape')) {
      audio.sfx({ type: 'uiPause' });
      go('paused');
    } else {
      updateSession(session, input, STEP);
      for (const e of session.events) audio.sfx(e);
      session.events.length = 0;
      musicReactions();
      if (session.mode === 'finished') finishRoute();
    }
  } else if (screen === 'paused') {
    const move = (input.pressed('ArrowDown') ? 1 : 0) - (input.pressed('ArrowUp') ? 1 : 0);
    const turn = (input.pressed('ArrowRight') ? 1 : 0) - (input.pressed('ArrowLeft') ? 1 : 0);
    if (input.pressed('Escape')) {
      audio.sfx({ type: 'uiResume' });
      go('play');
    } else if (input.pressed('KeyR')) {
      audio.sfx({ type: 'uiConfirm' });
      restartCurrent();
    } else if (input.pressed('Enter')) {
      audio.sfx({ type: 'uiBack' });
      toTitle();
    } else if (move) {                           // the two volume sliders
      pauseRow = (pauseRow + move + PAUSE_SLIDERS.length) % PAUSE_SLIDERS.length;
      audio.sfx({ type: 'uiMove' });
    } else if (turn) {
      const kind = PAUSE_SLIDERS[pauseRow].kind;
      audio.sfx({ type: 'uiSlider', level: audio.setVolume(kind, audio.volume(kind) + turn) });
    }
  } else if (screen === 'score') {
    updateSession(session, NO_INPUT, STEP);
    session.events.length = 0;
    const skipTo = Math.max(CONFIG.scorecard.skipTo, scorecardTimes().earnedAt);
    if (input.pressed('Enter')) {
      if (screenTime < skipTo) { screenTime = skipTo; audio.sfx({ type: 'uiMove' }); }    // first press skips the count-up
      else { audio.sfx({ type: 'uiConfirm' }); afterScorecard(); }
    } else if (input.pressed('Escape')) {
      audio.sfx({ type: 'uiBack' });
      toTitle();
    }
    if (screen === 'score') scorecardSounds();
  } else if (screen === 'soundtest') {
    updateSession(attract, NO_INPUT, STEP);
    attract.events.length = 0;
    if (attract.mode !== 'driving') attract = newAttract();
    if (input.pressed('Escape')) {
      audio.sfx({ type: 'uiBack' });
      toTitle();
    } else if (soundTestMove(soundTest, input)) {
      audio.sfx({ type: 'uiMove' });
    } else if (input.pressed('Enter') || input.pressed('Space')) {
      soundTest.items[soundTest.at].run(audio);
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
  if (screen === 'soundtest') {
    drawScene(g, attract);
    drawSoundTest(g, screenTime, soundTest, audio);
    return;
  }
  drawScene(g, session);
  if (session.bonus) drawDreamHaze(g, performance.now() / 1000);       // the bonus rounds are daydreams
  drawHud(g, session, { muted: audio.muted });
  if (session.tutor.active) drawLesson(g, session.tutor.active);
  // The level name, unless the level opens with its own explanation card.
  const opensWithCard = session.world.lessons.length > 0;
  if (screen === 'play' && (session.run.level || session.bonus) && !opensWithCard && session.time < CONFIG.levels.bannerSeconds) {
    drawLevelBanner(g, session.bonus ? 'BONUS ROUND' : `LEVEL ${session.run.level}`, session.route.name, session.time);
  }
  if (screen === 'paused') {
    const what = session.route.tutorial ? 'THE TUTORIAL' : session.bonus ? 'THE BONUS ROUND' : `LEVEL ${run.level}`;
    drawPause(g, screenTime, what, { row: pauseRow, music: audio.volume('music'), sfx: audio.volume('sfx') });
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
  get soundTest() { return soundTest; },
  startLevel,
  startBonus,
  input,
  CONFIG,
  audio,
  manual: false,
  step(n = 1) { for (let i = 0; i < n; i++) step(); render(); },
};

audio.music('title');                      // heard from the first key press
startFromLink();
requestAnimationFrame(frame);
