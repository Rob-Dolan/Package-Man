// Full-screen overlays: title menu, tutorial cards, pause and the
// end-of-route scorecard. Each is drawn on top of the street scene.

import { CONFIG } from '../config.js';
import { rect, cached, pixmap } from './pixel.js';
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
];

// choice: index into TITLE_CHOICES of the highlighted line.
export function drawTitle(g, t, high, choice) {
  rect(g, 'rgba(21,19,29,0.5)', 0, 0, VW, VH);
  rect(g, 'rgba(21,19,29,0.55)', 0, 28, VW, 76);
  rect(g, EDGE, 0, 28, VW, 1);
  rect(g, EDGE, 0, 103, VW, 1);

  const scale = 4;
  const w1 = textWidth('PACKAGE', { scale }), w2 = textWidth('MAN', { scale });
  const x = Math.round((VW - (w1 + 16 + w2)) / 2), y = 42;
  bigText(g, 'PACKAGE', x, y, scale, '#fbf1d0', '#e6c88a');
  bigText(g, 'MAN', x + w1 + 16, y, scale, '#7fe6d8', '#2fa39a', '#0f3a36');

  const box = cached('title:box', () => pixmap(BIG_BOX, { k: '#5a3a1e', b: '#e8bd7c', d: '#c8944c', t: '#f6ecc8', s: '#2fa39a' }));
  const bob = Math.round(Math.sin(t * 3) * 2);
  g.drawImage(box, 14, 14 + bob, 40, 24);
  g.drawImage(box, VW - 54, 14 - bob, 40, 24);

  drawText(g, 'PORCH-PERFECT DELIVERY, ONE STREET AT A TIME', VW / 2, 84, '#d8d0ea', { align: 'center', font: 'small' });

  TITLE_CHOICES.forEach((c, i) => {
    const y = 114 + i * 17, picked = i === choice;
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
  drawText(g, 'ENTER: START', VW / 2, 150, '#d8d0ea', { align: 'center', font: 'small', outline: DARK });

  if (high > 0) {
    const label = `HIGH SCORE ${formatScore(high)}`;
    const w = textWidth(label);
    rect(g, 'rgba(21,19,29,0.85)', VW / 2 - w / 2 - 6, 163, w + 12, 13);
    drawText(g, label, VW / 2, 166, '#8ff0a0', { align: 'center' });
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

// `what` names the thing R would restart ('LEVEL 3', 'THE TUTORIAL', ...).
export function drawPause(g, t, what) {
  rect(g, 'rgba(12,11,18,0.6)', 0, 0, VW, VH);
  panel(g, VW / 2 - 100, 56, 200, 100);
  bigText(g, 'PAUSED', Math.round((VW - textWidth('PAUSED', { scale: 3 })) / 2), 66, 3, '#fbf1d0', '#e6c88a');
  if (blink(t)) drawText(g, 'ESC: RESUME', VW / 2, 100, GOLD, { align: 'center' });
  drawText(g, `R: RESTART ${what}`, VW / 2, 114, TEXT, { align: 'center' });
  drawText(g, 'ARROWS: DRIVE   SPACE: THROW   P: PARK', VW / 2, 132, DIM, { align: 'center', font: 'small' });
  drawText(g, 'ENTER: QUIT TO TITLE   M: MUTE', VW / 2, 142, DIM, { align: 'center', font: 'small' });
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
export function drawScorecard(g, s, t, info) {
  const sc = s.score, total = totalScore(sc);
  rect(g, 'rgba(12,11,18,0.55)', 0, 0, VW, VH);
  const px = 62, pw = VW - 124, py = 8, ph = VH - 16;
  panel(g, px, py, pw, ph);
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
  const shown = Math.max(0, Math.min(6, Math.floor((t - 0.4) / 0.38) + 1));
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
    const count = Math.min(1, Math.max(0, (t - 0.4 - 4 * 0.38) / 0.7));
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
    if (info.mode === 'cleared') {
      const line = info.bonusName
        ? `UNLOCKED: ${info.bonusName}`
        : `SCORE ${CONFIG.bonus.unlockScore} ON A LEVEL TO UNLOCK ITS BONUS ROUND`;
      drawText(g, line, VW / 2, py + ph - 34, info.bonusName ? '#8ff0a0' : DIM, { align: 'center', font: 'small' });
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
  return shown;
}
