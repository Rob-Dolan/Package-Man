// Full-screen overlays: title menu, tutorial cards, pause and the
// end-of-route scorecard. Each is drawn on top of the street scene.

import { CONFIG } from '../config.js';
import { rect, cached, pixmap, tri } from './pixel.js';
import { drawText, textWidth } from './font.js';
import { formatScore, formatTime } from './hud.js';
import { totalScore } from '../game/deliveries.js';
import { streetDamage } from '../game/demolition.js';

const { width: VW, height: VH } = CONFIG.view;
const DARK = '#15131d', EDGE = '#3a3650', DIM = '#8f8aa6', TEXT = '#f4f0e6', GOLD = '#ffe36a';

function panel(g, x, y, w, h) {
  rect(g, 'rgba(12,11,18,0.5)', x + 3, y + 3, w, h);
  rect(g, 'rgba(21,19,29,0.94)', x, y, w, h);
  rect(g, EDGE, x, y, w, 1);
  rect(g, EDGE, x, y + h - 1, w, 1);
  rect(g, EDGE, x, y, 1, h);
  rect(g, EDGE, x + w - 1, y, 1, h);
  rect(g, '#54506e', x + 1, y + 1, w - 2, 1);
}

// Large two-tone lettering with an outline and drop shadow.
function bigText(g, text, x, y, scale, top, bottom, outline = '#2a1a10') {
  const w = textWidth(text, { scale });
  drawText(g, text, x + scale, y + scale, '#0c0b12', { scale });
  for (const [dx, dy] of [[-2, 0], [2, 0], [0, -2], [0, 2], [-2, -2], [2, -2], [-2, 2], [2, 2]]) {
    drawText(g, text, x + dx, y + dy, outline, { scale });
  }
  drawText(g, text, x, y, top, { scale });
  g.save();
  g.beginPath();
  g.rect(x, y + scale * 4, w, scale * 3);
  g.clip();
  drawText(g, text, x, y, bottom, { scale });
  g.restore();
  return w;
}

const blink = (t, rate = 2.2) => Math.floor(t * rate) % 2 === 0;

const BIG_BOX = [
  '....kkkkkkkkkkkk....',
  '...kbbbbbttbbbbbk...',
  '..kbbbbbbttbbbbbbk..',
  '.kkkkkkkkkkkkkkkkkk.',
  '.kddddddttttddddddk.',
  '.kddddddttttddddddk.',
  '.kddddddddddddddddk.',
  '.kddddddddddddsdddk.',
  '.kdddddddddddsssddk.',
  '.kddddddddddddsdddk.',
  '.kddddddddddddddddk.',
  '.kkkkkkkkkkkkkkkkkk.',
];

// The two choices offered on the title screen, in menu order.
export const TITLE_CHOICES = [
  { id: 'tutorial', label: 'OPTIONAL TUTORIAL LEVEL -- FIRST TIMERS' },
  { id: 'skip', label: "SKIP TUTORIAL -- I'M NO ROOKIE" },
  { id: 'soundtest', label: 'SOUND TEST' },
];

// choice: index into TITLE_CHOICES of the highlighted line.
export function drawTitle(g, t, high, choice) {
  rect(g, 'rgba(21,19,29,0.5)', 0, 0, VW, VH);
  rect(g, 'rgba(21,19,29,0.55)', 0, 28, VW, 76);
  rect(g, EDGE, 0, 28, VW, 1);
  rect(g, EDGE, 0, 103, VW, 1);

  const scale = 4;
  const w1 = textWidth('PACKAGE', { scale }), w2 = textWidth('GUY', { scale });
  const x = Math.round((VW - (w1 + 16 + w2)) / 2), y = 42;
  bigText(g, 'PACKAGE', x, y, scale, '#fbf1d0', '#e6c88a');
  bigText(g, 'GUY', x + w1 + 16, y, scale, '#7fe6d8', '#2fa39a', '#0f3a36');

  const box = cached('title:box', () => pixmap(BIG_BOX, { k: '#5a3a1e', b: '#e8bd7c', d: '#c8944c', t: '#f6ecc8', s: '#2fa39a' }));
  const bob = Math.round(Math.sin(t * 3) * 2);
  g.drawImage(box, 14, 14 + bob, 40, 24);
  g.drawImage(box, VW - 54, 14 - bob, 40, 24);

  drawText(g, 'PORCH-PERFECT DELIVERY, ONE STREET AT A TIME', VW / 2, 84, '#d8d0ea', { align: 'center', font: 'small' });

  TITLE_CHOICES.forEach((c, i) => {
    const y = 110 + i * 16, picked = i === choice;
    const w = textWidth(c.label), bw = 258, bx = Math.round((VW - bw) / 2);
    rect(g, picked ? 'rgba(21,19,29,0.95)' : 'rgba(21,19,29,0.7)', bx, y - 4, bw, 15);
    if (picked) {
      rect(g, GOLD, bx, y - 4, bw, 1);
      rect(g, GOLD, bx, y + 10, bw, 1);
      rect(g, GOLD, bx, y - 4, 1, 15);
      rect(g, GOLD, bx + bw - 1, y - 4, 1, 15);
      if (blink(t, 3)) {
        drawText(g, '>', bx + 5, y, GOLD);
        drawText(g, '<', bx + bw - 10, y, GOLD);
      }
    }
    drawText(g, c.label, Math.round((VW - w) / 2), y, picked ? '#fff6c0' : DIM);
  });
  drawText(g, 'UP / DOWN: CHOOSE   ENTER: START', VW / 2, 158, '#d8d0ea', { align: 'center', font: 'small', outline: DARK });

  if (high > 0) {
    const label = `HIGH SCORE ${formatScore(high)}`;
    const w = textWidth(label);
    rect(g, 'rgba(21,19,29,0.85)', VW / 2 - w / 2 - 6, 169, w + 12, 13);
    drawText(g, label, VW / 2, 172, '#8ff0a0', { align: 'center' });
  }
  const foot = 'ARROWS: DRIVE   SPACE: THROW   P: PARK   ESC: PAUSE   M: MUTE';
  const fw = textWidth(foot, { font: 'small' });
  rect(g, 'rgba(21,19,29,0.85)', VW / 2 - fw / 2 - 5, VH - 16, fw + 10, 10);
  drawText(g, foot, VW / 2, VH - 13, DIM, { align: 'center', font: 'small' });
}

// A tutorial card: the game is frozen behind it. `a` is s.tutor.active.
export function drawLesson(g, a) {
  rect(g, 'rgba(12,11,18,0.4)', 0, 0, VW, VH);
  const w = 344, x = Math.round((VW - w) / 2);
  // A lesson can have a subtitle: a second, smaller line under the title.
  const sub = a.lesson.subtitle, drop = sub ? 14 : 0;
  const h = 54 + drop + a.lines.length * 11, y = sub ? 24 : 30;
  panel(g, x, y, w, h);

  // A lesson can supply its own corner tag, badge and prompt (the bonus level's card does).
  const tag = a.lesson.tag ?? `LESSON ${a.number} OF ${a.total}`;
  if (tag) drawText(g, tag, x + 10, y + 7, DIM, { font: 'small' });
  const badge = a.lesson.badge || 'NEW', bw = textWidth(badge, { font: 'small' }) + 7;
  rect(g, '#2fa39a', x + w - bw - 9, y + 5, bw, 9);
  drawText(g, badge, x + w - bw - 6, y + 7, '#eafffb', { font: 'small' });
  bigText(g, a.lesson.title, Math.round((VW - textWidth(a.lesson.title, { scale: 2 })) / 2), y + 13, 2, '#fbf1d0', '#e6c88a');
  if (sub) {
    const sw = textWidth(sub);
    rect(g, '#2fa39a', Math.round((VW - sw) / 2) - 5, y + 31, sw + 10, 11);
    drawText(g, sub, VW / 2, y + 33, '#eafffb', { align: 'center' });
  }

  a.lines.forEach((line, i) => drawText(g, line, VW / 2, y + 35 + drop + i * 11, TEXT, { align: 'center' }));

  // The card stays up until Enter is pressed.
  if (blink(a.t)) drawText(g, a.lesson.prompt || 'PRESS ENTER TO CONTINUE', VW / 2, y + h - 12, GOLD, { align: 'center' });
}

// The pause menu's two volume sliders, top to bottom.
export const PAUSE_SLIDERS = [
  { kind: 'music', label: 'MUSIC' },
  { kind: 'sfx', label: 'SOUND FX' },
];

// `what` names the thing R would restart ('LEVEL 3', 'THE TUTORIAL', ...).
// vol: { row, music, sfx }: the highlighted slider and both settings, in notches.
export function drawPause(g, t, what, vol) {
  rect(g, 'rgba(12,11,18,0.6)', 0, 0, VW, VH);
  const px = VW / 2 - 112, pw = 224, py = 36;
  panel(g, px, py, pw, 142);
  bigText(g, 'PAUSED', Math.round((VW - textWidth('PAUSED', { scale: 3 })) / 2), py + 9, 3, '#fbf1d0', '#e6c88a');
  if (blink(t)) drawText(g, 'ESC: RESUME', VW / 2, py + 39, GOLD, { align: 'center' });
  drawText(g, `R: RESTART ${what}`, VW / 2, py + 51, TEXT, { align: 'center' });

  rect(g, EDGE, px + 12, py + 63, pw - 24, 1);
  const steps = CONFIG.audio.volumeSteps;
  PAUSE_SLIDERS.forEach((slider, i) => {
    const y = py + 69 + i * 13, picked = i === vol.row, level = vol[slider.kind];
    if (picked) {
      rect(g, 'rgba(255,227,106,0.12)', px + 8, y - 3, pw - 16, 13);
      drawText(g, '>', px + 12, y, GOLD);
    }
    drawText(g, slider.label, px + 22, y, picked ? '#fff6c0' : TEXT);
    const bx = px + 84;
    for (let k = 0; k < steps; k++) rect(g, k < level ? (picked ? GOLD : '#7fe6d8') : '#34303f', bx + k * 10, y, 8, 7);
    drawText(g, level === 0 ? 'OFF' : String(level), px + pw - 14, y, picked ? '#fff6c0' : DIM, { align: 'right' });
  });
  drawText(g, 'UP / DOWN: CHOOSE   LEFT / RIGHT: VOLUME', VW / 2, py + 98, '#b8b2cc', { align: 'center', font: 'small' });
  rect(g, EDGE, px + 12, py + 108, pw - 24, 1);

  drawText(g, 'IN PLAY   ARROWS: DRIVE   SPACE: THROW   P: PARK', VW / 2, py + 114, DIM, { align: 'center', font: 'small' });
  drawText(g, 'ENTER: QUIT TO TITLE   M: MUTE', VW / 2, py + 126, DIM, { align: 'center', font: 'small' });
}

// The sound test: every song, jingle and interface sound, and the switches
// for how the music reacts to play. test: { items, at } from soundtest.js.
export function drawSoundTest(g, t, test, audio) {
  rect(g, 'rgba(12,11,18,0.9)', 0, 0, VW, VH);
  bigText(g, 'SOUND TEST', 10, 5, 2, '#fbf1d0', '#e6c88a');
  drawText(g, 'ARROWS: CHOOSE   ENTER: PLAY   ESC: BACK   M: MUTE', VW - 10, 10, DIM, { align: 'right', font: 'small' });
  rect(g, EDGE, 0, 22, VW, 1);

  const playing = audio.playing;
  const columns = [{ x: 5, w: 122 }, { x: 133, w: 120 }, { x: 259, w: 120 }];
  const y = [26, 26, 26];
  let group = [null, null, null];
  test.items.forEach((item, index) => {
    const c = item.column, col = columns[c], picked = index === test.at;
    if (item.group !== group[c]) {               // a heading above each group
      group[c] = item.group;
      if (y[c] > 26) y[c] += 3;
      drawText(g, item.group, col.x, y[c], '#7fe6d8', { font: 'small' });
      rect(g, '#2a4a52', col.x + textWidth(item.group, { font: 'small' }) + 4, y[c] + 2, col.w - textWidth(item.group, { font: 'small' }) - 4, 1);
      y[c] += 8;
    }
    const tall = item.kind === 'song';           // songs get a second line saying where they play
    const h = tall ? 15 : 10;
    const live = item.kind === 'song' && playing && playing.id === item.id;
    if (picked) {
      rect(g, 'rgba(255,227,106,0.14)', col.x, y[c] - 2, col.w, h);
      rect(g, GOLD, col.x, y[c] - 2, 1, h);
      if (blink(t, 3)) drawText(g, '>', col.x + 3, y[c], GOLD);
    }
    drawText(g, item.label, col.x + 11, y[c], live ? '#8ff0a0' : picked ? '#fff6c0' : TEXT);
    if (tall) drawText(g, live ? 'NOW PLAYING' : item.note, col.x + 11, y[c] + 8, live ? '#8ff0a0' : DIM, { font: 'small' });
    else if (item.note) drawText(g, item.note, col.x + col.w - 3, y[c] + 2, DIM, { align: 'right', font: 'small' });
    if (item.kind === 'switch') {
      const on = item.on(audio);
      rect(g, on ? '#2fa39a' : '#34303f', col.x + col.w - 25, y[c] - 1, 22, 9);
      drawText(g, on ? 'ON' : 'OFF', col.x + col.w - 14, y[c] + 1, on ? '#eafffb' : DIM, { align: 'center', font: 'small' });
    }
    y[c] += h;
  });

  // What is playing now: name, key, tempo, and where in the song it is.
  rect(g, 'rgba(21,19,29,0.95)', 0, VH - 24, VW, 24);
  rect(g, EDGE, 0, VH - 24, VW, 1);
  if (!audio.started) {
    if (blink(t)) drawText(g, 'PRESS A KEY TO START THE SOUND', VW / 2, VH - 15, GOLD, { align: 'center' });
  } else if (playing) {
    drawText(g, 'NOW PLAYING', 8, VH - 20, '#7fe6d8', { font: 'small' });
    drawText(g, playing.name, 8, VH - 12, '#8ff0a0');
    const info = `${playing.key}   ${playing.tempo} BPM   SECTION ${playing.section}   BAR ${playing.bar} OF ${playing.bars}`;
    drawText(g, info, VW - 34, VH - 20, DIM, { align: 'right', font: 'small' });
    for (let k = 0; k < 4; k++) rect(g, k + 1 === playing.beat ? GOLD : '#34303f', VW - 28 + k * 6, VH - 21, 4, 5);
    const bw = VW - 16 - textWidth(playing.name) - 14, bx = VW - 8 - bw;
    rect(g, '#34303f', bx, VH - 9, bw, 3);
    rect(g, '#8ff0a0', bx, VH - 9, Math.round(bw * (playing.bar - 1 + (playing.beat - 1) / 4) / playing.bars), 3);
  } else {
    drawText(g, 'NOTHING PLAYING - CHOOSE A SONG AND PRESS ENTER', VW / 2, VH - 15, DIM, { align: 'center' });
  }
}

// The level name, shown for a moment when a level starts. `head` is the big
// line ('LEVEL 3', 'BONUS ROUND'), `name` the line under it.
export function drawLevelBanner(g, head, name, t) {
  const fade = t < 0.15 ? t / 0.15 : 1;
  const w = Math.round(230 * fade), x = Math.round((VW - w) / 2);
  rect(g, 'rgba(21,19,29,0.82)', x, 58, w, 44);
  rect(g, EDGE, x, 58, w, 1);
  rect(g, EDGE, x, 101, w, 1);
  if (fade < 1) return;
  bigText(g, head, Math.round((VW - textWidth(head, { scale: 3 })) / 2), 64, 3, '#fbf1d0', '#e6c88a');
  drawText(g, name, VW / 2, 90, '#7fe6d8', { align: 'center' });
}

// The end-of-route scorecard. t is seconds since it appeared. info:
//   mode      'tutorial' | 'cleared' | 'failed' | 'final' | 'bonus' | 'bonusFinal'
//             (bonusFinal: the bonus round after the last level, which ends the run)
//   level     level number (not for the tutorial; for a bonus level, the level before it)
//   bonusName on a cleared level: the bonus level it unlocked, if any
//   runTotal  points banked over the run, including this level if it was cleared
//   high, isNewHigh
//   nextName  what Enter starts next
// Returns how many rows are showing, so the caller can tick as they appear.
// When things happen on the scorecard: the total starts counting, lands, and
// (after a level that earned its bonus round) the celebration starts.
export function scorecardTimes() {
  const C = CONFIG.scorecard;
  const countStart = C.firstRow + 4 * C.rowStep, countEnd = countStart + C.countSeconds;
  return { countStart, countEnd, earnedAt: countEnd + C.earnedDelay };
}

const PARTY = ['#ffe36a', '#ff6a8a', '#7fe8ff', '#8ff0a0', '#ffffff', '#ff9a3a', '#c79aff'];
const frac = (x) => x - Math.floor(x);
const hash = (i, k) => frac(Math.sin(i * 127.1 + k * 311.7) * 43758.5453);

// Confetti falling down the whole screen, in front of the card. tt: seconds since it started.
function drawConfetti(g, tt) {
  const n = CONFIG.scorecard.confettiPieces;
  for (let i = 0; i < n; i++) {
    const speed = 34 + hash(i, 1) * 46;
    const fallen = tt * speed - hash(i, 2) * (VH + 30);        // each piece starts above the screen, staggered
    if (fallen < 0) continue;
    const y = (fallen % (VH + 16)) - 8;
    const x = hash(i, 3) * VW + Math.sin(tt * (2 + hash(i, 4) * 3) + i) * 6;
    const flip = Math.sin(tt * (7 + hash(i, 5) * 6) + i) > 0;  // tumbling: wide, then edge on
    rect(g, PARTY[i % PARTY.length], Math.round(x), Math.round(y), flip ? 3 : 1, flip ? 2 : 3);
  }
}

// A four-pointed twinkle.
function twinkle(g, x, y, size, color) {
  rect(g, color, x - size, y, size * 2 + 1, 1);
  rect(g, color, x, y - size, 1, size * 2 + 1);
}

// BONUS ROUND EARNED: a gold ribbon that unfurls across the card, with the
// round's name on it, twinkles round it and a burst of sparks out of it.
// tt: seconds since it started. (cx, y): the middle of its top edge.
function drawEarnedRibbon(g, cx, y, halfWidth, name, tt) {
  const C = CONFIG.scorecard, h = 36;
  const open = Math.min(1, tt / C.earnedPop);
  const hw = Math.round(halfWidth * (1 - Math.pow(1 - open, 3)));
  if (hw < 4) return;
  const pulse = Math.floor(tt * 6) % 2 === 0;
  // tails behind the ends, then the band itself
  for (const d of [-1, 1]) {
    const x0 = cx + d * (hw - 4), x1 = cx + d * (hw + 12);
    g.fillStyle = '#b8791e';
    g.beginPath();
    g.moveTo(x0, y + 5); g.lineTo(x1, y + 5); g.lineTo(x1 - d * 6, y + 5 + h / 2); g.lineTo(x1, y + 5 + h); g.lineTo(x0, y + 5 + h);
    g.fill();
    tri(g, '#7a4c12', [x0, y + h], [x0, y + h + 5], [cx + d * hw, y + h]);
  }
  rect(g, '#2a1a10', cx - hw - 1, y - 1, hw * 2 + 2, h + 2);
  rect(g, '#f2b838', cx - hw, y, hw * 2, h);
  rect(g, '#ffe58a', cx - hw, y, hw * 2, 2);
  rect(g, '#c98a22', cx - hw, y + h - 3, hw * 2, 3);
  if (tt < 0.12) rect(g, 'rgba(255,255,255,0.85)', cx - hw, y, hw * 2, h);       // the flash as it opens

  if (open >= 1) {
    const text = 'BONUS ROUND EARNED!';
    const since = tt - C.earnedPop;
    const bounce = since < 0.3 ? Math.round(Math.sin((since / 0.3) * Math.PI) * -3) : 0;
    bigText(g, text, Math.round(cx - textWidth(text, { scale: 2 }) / 2), y + 6 + bounce, 2, pulse ? '#ffffff' : '#fff6c0', pulse ? '#ffe36a' : '#ffffff', '#7a2a10');
    drawText(g, name, cx, y + 26, '#3a1c08', { align: 'center', font: 'small' });
    // twinkles round the band
    for (let i = 0; i < 9; i++) {
      const phase = frac(tt * 1.3 + hash(i, 9));
      const size = phase < 0.25 ? 1 : phase < 0.5 ? 2 : phase < 0.75 ? 1 : 0;
      // (at the two ends, clear of the card's figures)
      const sx = cx + (i % 2 ? 1 : -1) * (hw - 8 + Math.round(hash(i, 6) * 26)), sy = y - 7 + Math.round(hash(i, 7) * (h + 14));
      twinkle(g, sx, sy, size, i % 3 ? '#fff6c0' : '#ffffff');
    }
  }
  // sparks thrown out as it opens
  if (tt < C.burstSeconds) {
    const fade = tt / C.burstSeconds;
    for (let i = 0; i < C.burstPieces; i++) {
      if (hash(i, 14) < fade - 0.35) continue;                 // they wink out one by one
      const angle = hash(i, 11) * Math.PI * 2, speed = 60 + hash(i, 12) * 130;
      const x = cx + (hash(i, 13) * 2 - 1) * halfWidth * 0.8 + Math.cos(angle) * speed * tt;
      const yy = y + h / 2 + Math.sin(angle) * speed * tt * 0.7 + 90 * tt * tt;
      const big = hash(i, 15) < 0.4;
      rect(g, PARTY[i % PARTY.length], Math.round(x), Math.round(yy), big ? 2 : 1, big ? 2 : 1);
    }
  }
}

export function drawScorecard(g, s, t, info) {
  const sc = s.score, total = totalScore(sc);
  const C = CONFIG.scorecard, times = scorecardTimes();
  // A level that earned its bonus round gets a celebration once the total has landed.
  const earned = info.mode === 'cleared' && !!info.bonusName;
  const party = earned ? t - times.earnedAt : -1;
  rect(g, 'rgba(12,11,18,0.55)', 0, 0, VW, VH);
  const px = 62, pw = VW - 124, py = 8, ph = VH - 16;
  panel(g, px, py, pw, ph);
  if (party >= 0) {                              // the card's border lights up gold
    const c = Math.floor(party * 6) % 2 === 0 ? '#ffe36a' : '#f2b838';
    rect(g, c, px, py, pw, 1); rect(g, c, px, py + ph - 1, pw, 1); rect(g, c, px, py, 1, ph); rect(g, c, px + pw - 1, py, 1, ph);
  }
  const failed = info.mode === 'failed';
  const heading = {
    tutorial: 'TUTORIAL COMPLETE',
    cleared: `LEVEL ${info.level} CLEARED`,
    failed: `LEVEL ${info.level} NOT CLEARED`,
    final: 'ALL LEVELS CLEARED',
    bonus: 'BONUS ROUND COMPLETE',
    bonusFinal: 'BONUS ROUND COMPLETE',
  }[info.mode];
  bigText(g, heading, Math.round((VW - textWidth(heading, { scale: 2 })) / 2), py + 8, 2,
    failed ? '#ffd0c8' : '#fbf1d0', failed ? '#f08a78' : '#e6c88a', failed ? '#3a1410' : '#2a1a10');
  const under = info.mode === 'tutorial' || info.mode === 'bonus' || info.mode === 'bonusFinal' ? s.route.name : `${s.route.name} - LEVEL ${info.level}`;
  drawText(g, under, VW / 2, py + 28, DIM, { align: 'center', font: 'small' });

  const lx = px + 14, rx = px + pw - 14;
  const shown = Math.max(0, Math.min(6, Math.floor((t - C.firstRow) / C.rowStep) + 1));
  let y = py + 40;
  const row = (i, label, detail, value, color = TEXT, detailColor = DIM) => {
    if (i < shown) {
      drawText(g, label, lx, y, TEXT);
      if (detail) drawText(g, detail, lx + textWidth(label) + 8, y + 2, detailColor, { font: 'small' });
      drawText(g, value, rx, y, color, { align: 'right' });
    }
    y += 13;
  };
  const pens = [];
  if (sc.collisions) pens.push(`${sc.collisions} CRASH`);
  if (sc.zombies) pens.push(`${sc.zombies} ZOMBIE`);
  if (sc.windows) pens.push(`${sc.windows} WINDOW`);
  if (sc.breaks) pens.push(`${sc.breaks} BROKEN`);
  const bonusCard = info.mode === 'bonus' || info.mode === 'bonusFinal';
  if (bonusCard && s.bonus.kind === 'pirates') {
    const B = s.bonus, P = CONFIG.pirates;
    row(0, 'THIEVES STOPPED', `${B.stopped} OF ${P.thieves}`, String(B.thiefPoints), TEXT, '#ffe36a');
    row(1, 'BEST MULTIPLIER', '', `*${B.best}`, '#7fe8ff');
    row(2, 'BYSTANDERS HIT', String(B.innocents), String(B.innocents * P.bystanderPenalty), B.innocents ? '#ff8a7a' : TEXT);
  } else if (bonusCard && s.bonus.kind === 'wrecking') {
    const B = s.bonus;
    row(0, 'SMASHED', `${B.hits} HOUSE HIT${B.hits === 1 ? '' : 'S'}, ${B.objects} OTHER`, String(B.hitPoints + B.objectPoints), TEXT, '#ffe36a');
    row(1, 'STREAK BONUS', `BEST *${sc.bestStreak}`, `+${sc.streakBonus}`, '#7fe8ff');
    row(2, 'DEMOLISHED', `${B.demolished} HOUSE${B.demolished === 1 ? '' : 'S'}`, `+${B.demolishedPoints}`, '#ff8a3a');
    row(3, 'TOTAL DAMAGE', `${Math.round(streetDamage(s))}% OF THE STREET`, `+${B.damagePoints}`, '#8ff0a0');
  } else if (bonusCard && s.bonus.kind === 'grenades') {
    const B = s.bonus;
    row(0, 'HOUSE HITS', `${B.hits} OF ${B.def.packages} GRENADES`, String(B.hitPoints), TEXT, '#ffe36a');
    row(1, 'STREAK BONUS', `BEST *${sc.bestStreak}`, `+${sc.streakBonus}`, '#7fe8ff');
    row(2, 'DEMOLISHED', `${B.demolished} HOUSE${B.demolished === 1 ? '' : 'S'}`, `+${B.demolishedPoints}`, '#ff8a3a');
    row(3, 'TOTAL DAMAGE', `${Math.round(streetDamage(s))}% OF THE STREET`, `+${B.damagePoints}`, '#8ff0a0');
  } else if (bonusCard) {
    const B = s.bonus, X = CONFIG.bonus;
    const porchCost = B.porches * X.porchPenalty, caughtCost = B.caught * X.caughtPenalty;
    row(0, 'WINDOWS', `${sc.windows} BROKEN`, String(sc.delivery), TEXT, '#ffe36a');
    row(1, 'STREAK BONUS', `BEST *${sc.bestStreak}`, `+${sc.streakBonus}`, '#7fe8ff');
    row(2, 'ON A PORCH', `${B.porches} PACKAGE${B.porches === 1 ? '' : 'S'}`, String(porchCost), porchCost < 0 ? '#ff8a7a' : TEXT);
    row(3, 'CAUGHT', `${B.caught} TIME${B.caught === 1 ? '' : 'S'}`, String(caughtCost), caughtCost < 0 ? '#ff8a7a' : TEXT);
  } else {
    const all = sc.delivered === s.deliveries.length;
    row(0, 'DELIVERIES', `${sc.delivered} OF ${s.deliveries.length}`, String(sc.delivery), TEXT, all ? '#8ff0a0' : '#ff8a7a');
    row(1, 'STREAK BONUS', `BEST *${sc.bestStreak}`, `+${sc.streakBonus}`, '#7fe8ff');
    row(2, 'TIME BONUS', `${formatTime(s.clock)} / PAR ${formatTime(s.par)}`, `+${sc.timeBonus}`, '#8ff0a0');
    row(3, 'PENALTIES', pens.join(' ') || 'NONE', String(sc.penalties), sc.penalties < 0 ? '#ff8a7a' : TEXT);
  }

  rect(g, EDGE, lx, y - 2, pw - 28, 1);
  y += 4;
  if (shown > 4) {
    drawText(g, info.mode === 'tutorial' ? 'TOTAL' : info.mode === 'bonus' || info.mode === 'bonusFinal' ? 'BONUS TOTAL' : 'LEVEL TOTAL', lx, y + 4, TEXT);
    const count = Math.min(1, Math.max(0, (t - times.countStart) / C.countSeconds));
    const shownTotal = formatScore(Math.round(total * count));
    bigText(g, shownTotal, rx - textWidth(shownTotal, { scale: 2 }), y, 2,
      failed ? '#c9c2d8' : '#fff6c0', failed ? '#8f8aa6' : GOLD);
  }
  y += 22;
  if (shown > 5) {
    if (info.mode === 'tutorial') {
      drawText(g, 'PRACTICE RUN - SCORE NOT SAVED', VW / 2, y + 4, DIM, { align: 'center' });
    } else {
      if (failed) {
        const missing = s.deliveries.length - sc.delivered;
        const why = `${missing} PACKAGE${missing === 1 ? '' : 'S'} DID NOT SCORE - ALL ${s.deliveries.length} ARE NEEDED`;
        drawText(g, why, VW / 2, y - 3, '#ff8a7a', { align: 'center', font: 'small' });
        drawText(g, 'THIS ATTEMPT IS NOT ADDED TO YOUR RUN', VW / 2, y + 4, DIM, { align: 'center', font: 'small' });
      }
      const yr = failed ? y + 13 : y;
      drawText(g, 'RUN TOTAL', lx, yr, TEXT);
      drawText(g, formatScore(info.runTotal), rx, yr, failed ? TEXT : '#fff6c0', { align: 'right' });
      drawText(g, 'HIGH SCORE', lx, yr + 11, DIM);
      drawText(g, formatScore(info.high), rx, yr + 11, info.isNewHigh ? '#8ff0a0' : DIM, { align: 'right' });
      if (info.isNewHigh && blink(t, 4)) drawText(g, 'NEW!', rx - 44, yr + 11, GOLD, { align: 'right' });
    }
    // Whether this level opened its bonus level, and what it takes if it did not.
    // (A level that did earn it gets the ribbon, drawn last of all.)
    if (info.mode === 'cleared' && !earned) {
      drawText(g, `SCORE ${CONFIG.bonus.unlockScore} ON A LEVEL TO UNLOCK ITS BONUS ROUND`, VW / 2, py + ph - 34, DIM, { align: 'center', font: 'small' });
    }
    const prompt = {
      tutorial: `ENTER: START ${info.nextName}`,
      cleared: info.bonusName ? 'ENTER: PLAY THE BONUS ROUND' : `ENTER: LEVEL ${info.level + 1} - ${info.nextName}`,
      bonus: `ENTER: LEVEL ${info.level + 1} - ${info.nextName}`,
      failed: `ENTER: TRY LEVEL ${info.level} AGAIN`,
      final: 'ENTER: BACK TO THE TITLE SCREEN',
      bonusFinal: 'ENTER: BACK TO THE TITLE SCREEN',
    }[info.mode];
    if (blink(t)) drawText(g, prompt, VW / 2, py + ph - 22, GOLD, { align: 'center' });
    drawText(g, info.mode === 'final' || info.mode === 'bonusFinal' ? 'ALL LEVELS CLEARED - MORE TERRITORIES ARE ON THE WAY' : 'ESC: TITLE SCREEN', VW / 2, py + ph - 10, DIM, { align: 'center', font: 'small' });
  }
  if (party >= 0) {
    drawConfetti(g, party);
    drawEarnedRibbon(g, VW / 2, py + 139, pw / 2 + 6, info.bonusName, party);
  }
  return shown;
}
