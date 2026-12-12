// Heads-up display: score, streak, packages, timer against par, next package
// type, charge meter and short notices.

import { CONFIG } from '../config.js';
import { rect } from './pixel.js';
import { drawText, textWidth } from './font.js';
import { totalScore, currentDelivery, porchOnScreen } from '../game/deliveries.js';
import { drawPackageIcon, drawFlameIcon, drawFragileBadge } from './sprites/marker.js';
import { gullWatching } from '../game/gulls.js';
import { hasSnowbank } from '../game/snow.js';
import { streetDamage } from '../game/demolition.js';
import { chasing } from '../game/zombies.js';

const { width: VW, height: VH } = CONFIG.view;
export const HUD_HEIGHT = 19;

const LABEL = '#8f8aa6', VALUE = '#f4f0e6', DARK = '#15131d';

export function formatTime(seconds) {
  const t = Math.max(0, Math.floor(seconds));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
}

export function formatScore(n) {
  return n < 0 ? '-' + String(-n).padStart(5, '0') : String(n).padStart(6, '0');
}

function field(g, x, label, value, color = VALUE) {
  drawText(g, label, x, 2, LABEL, { font: 'small' });
  drawText(g, value, x, 9, color);
}

export function drawHud(g, s, opts = {}) {
  rect(g, DARK, 0, 0, VW, HUD_HEIGHT - 1);
  rect(g, '#3a3650', 0, HUD_HEIGHT - 1, VW, 1);

  // Fields appear as their feature is switched on (always, outside the tutorial).
  const F = s.features;
  const d = currentDelivery(s);
  if (F.throw) {
    field(g, 6, 'SCORE', formatScore(s.run.banked + totalScore(s.score)));
    if (s.bonus && s.bonus.kind === 'pirates') {
      // Thief round: the score multiplier and thieves stopped.
      const B = s.bonus, P = CONFIG.pirates;
      field(g, 60, 'COMBO', '*' + B.multiplier, B.multiplier >= 3 ? '#ffd23a' : B.multiplier > 1 ? VALUE : LABEL);
      field(g, 106, 'THIEVES', `${String(B.stopped).padStart(2, '0')}/${P.thieves}`, VALUE);
      drawText(g, 'BONUS', 300, 2, '#ffe36a', { font: 'small' });
    } else if (s.bonus && s.bonus.kind === 'wrecking') {
      // Wrecking ball round: houses flattened, and how much of the street is wrecked.
      field(g, 106, 'FLATTENED', String(s.bonus.demolished).padStart(2, '0'), VALUE);
      field(g, 236, 'DAMAGE', `${Math.round(streetDamage(s))}%`, '#ff8a3a');
      drawText(g, 'BONUS', 300, 2, '#ffe36a', { font: 'small' });
    } else if (s.bonus && s.bonus.kind === 'grenades') {
      // Grenade bonus level: grenades left, and how much of the street is wrecked.
      field(g, 106, 'GRENADES', String(s.bonus.left).padStart(2, '0'), s.bonus.left ? VALUE : LABEL);
      field(g, 236, 'DAMAGE', `${Math.round(streetDamage(s))}%`, '#ff8a3a');
      drawText(g, 'BONUS', 300, 2, '#ffe36a', { font: 'small' });
    } else if (s.bonus) {
      // Bonus level: packages left to throw, and windows broken so far.
      field(g, 106, 'PACKAGES', String(s.bonus.left).padStart(2, '0'), s.bonus.left ? VALUE : LABEL);
      field(g, 236, 'WINDOWS', String(s.score.windows).padStart(2, '0'), '#ffe36a');
      drawText(g, 'BONUS', 300, 2, '#ffe36a', { font: 'small' });
    } else {
    const total = s.deliveries.length;
    field(g, 106, 'PACKAGES', `${String(s.score.delivered).padStart(2, '0')}/${total}`);

    drawText(g, 'NEXT', 236, 2, LABEL, { font: 'small' });
    if (d) {
      drawPackageIcon(g, 236, 9, d.fragile);
      if (d.fragile) drawFragileBadge(g, 248, 8, Math.floor(s.time * 3) % 2 === 0);
      else drawText(g, 'REGULAR', 248, 9, VALUE);
    } else {
      drawText(g, 'ALL OUT', 236, 9, LABEL);
    }
    if (s.run.level) drawText(g, `LEVEL ${s.run.level}`, 300, 2, '#ffe36a', { font: 'small' });
    }
  } else {
    field(g, 6, 'TUTORIAL', s.route.name, '#ffe36a');
  }
  if (F.streak) {
    drawText(g, 'STREAK', 60, 2, LABEL, { font: 'small' });
    drawFlameIcon(g, 60, 8, s.streak >= 2);
    drawText(g, '*' + s.streak, 69, 9, s.streak >= 2 ? '#ffd23a' : s.streak === 1 ? VALUE : LABEL);
  }
  if (F.timer) {
    const over = s.clock > s.par;
    field(g, 160, 'TIME', formatTime(s.clock), over ? '#ff9a5a' : '#8ff0a0');
    field(g, 196, 'PAR', formatTime(s.par), LABEL);
  }

  drawText(g, opts.muted ? 'MUTED' : 'M: MUTE', VW - 5, 2, opts.muted ? '#ff9a5a' : '#5f5a74', { font: 'small', align: 'right' });
  drawText(g, 'ESC: PAUSE', VW - 5, 10, '#5f5a74', { font: 'small', align: 'right' });

  // charge meter
  if (s.mode === 'driving' && F.throw) {
    const x = 6, y = VH - 11, w = 54;
    rect(g, DARK, x - 2, y - 9, w + 4, 18);
    drawText(g, 'POWER', x, y - 7, LABEL, { font: 'small' });
    rect(g, '#34303f', x, y, w, 5);
    const t = s.charge.active ? s.charge.t : 0;
    const fill = Math.round(t * w);
    if (fill > 0) {
      rect(g, '#5ad15a', x, y, Math.min(fill, w * 0.4), 5);
      if (fill > w * 0.4) rect(g, '#f2c43a', x + w * 0.4, y, Math.min(fill, w * 0.75) - w * 0.4, 5);
      if (fill > w * 0.75) rect(g, '#f0553a', x + w * 0.75, y, fill - w * 0.75, 5);
      rect(g, 'rgba(255,255,255,0.35)', x, y, fill, 1);
    }
    for (const k of [0.25, 0.5, 0.75]) rect(g, DARK, x + Math.round(w * k), y + 3, 1, 2);

    // tilt of the throw (grenade bonus level): a needle swinging from flat to steep
    if (s.bonus && s.bonus.kind === 'grenades') {
      const tx = x + w + 8, ty = y - 9;
      rect(g, DARK, tx - 2, ty, 34, 18);
      drawText(g, 'TILT', tx, ty + 2, LABEL, { font: 'small' });
      const X = CONFIG.demolition;
      const angle = (X.minAngle + (X.maxAngle - X.minAngle) * s.bonus.aim) * Math.PI / 180;
      const bx = tx + 2, by = y + 6;
      rect(g, '#34303f', bx, by, 16, 1);
      for (let k = 1; k <= 13; k++) rect(g, '#ffe36a', bx + Math.round(Math.cos(angle) * k), by - Math.round(Math.sin(angle) * k), 1, 1);
      drawText(g, '^_', tx + 21, ty + 9, '#5f5a74', { font: 'big' });
    }
  }

  // hint line and notices
  let hint = null, hintColor = '#f4f0e6';
  if (s.notice) { hint = s.notice.text; hintColor = s.notice.color; }
  else if (s.mode === 'onFoot') {
    const dr = s.driver;
    if (dr.stun > 0 && dr.stunBy) { hint = `A ${dr.stunBy.toUpperCase()} SPOOKED YOU!`; hintColor = '#c4e2ff'; }
    else if (dr.stun > 0) { hint = 'THE DOG GOT YOU!'; hintColor = '#ffb02e'; }
    else if (dr.carrying) hint = dr.carrying.fragile ? 'CARRY IT TO THE PORCH - SPACE: SET DOWN' : 'ARROWS: WALK - SPACE: SET DOWN';
    else hint = 'WALK BACK TO THE VAN';
  } else if (chasing(s)) {
    hint = s.chase.fast ? 'KEEP IT FLOORED - THE ZOMBIE IS FALLING BEHIND' : 'HOLD UP: GO FASTER OR THE ZOMBIE CATCHES YOU';
    hintColor = s.chase.fast ? '#8ff0a0' : '#ff9a8a';
  } else if (s.mode === 'driving' && d && d.fragile && porchOnScreen(s, d.house)) {
    hint = 'FRAGILE! PRESS P TO PARK AND CARRY IT';
    hintColor = '#ff9a8a';
  } else if (s.mode === 'driving' && d && porchOnScreen(s, d.house) && gullWatching(s, d.house)) {
    hint = 'SEAGULL! ONLY THE PORCH IS SAFE HERE';
    hintColor = '#bfe8ff';
  } else if (s.mode === 'driving' && d && porchOnScreen(s, d.house) && d.house.fence) {
    hint = 'IRON FENCE! LOB IT OVER FROM THE RIGHT LANE';
    hintColor = '#d8d0ff';
  } else if (s.mode === 'driving' && d && porchOnScreen(s, d.house) && hasSnowbank(d.house)) {
    hint = 'DEEP SNOW! AIM FOR THE PORCH OR THE WALK';
    hintColor = '#d8ecff';
  }
  if (!hint && s.bonus && s.mode === 'driving') {
    if (s.bonus.kind === 'pirates') hint = 'HIT THE MASKED THIEVES - NOT THE BYSTANDERS';
    else if (s.bonus.kind === 'wrecking') hint = 'HOLD SPACE TO WIND UP - LET GO TO SWING - HIT THE MIDDLE';
    else if (s.bonus.kind === 'grenades') hint = s.bonus.left ? 'HOLD SPACE: POWER - UP / DOWN WHILE HOLDING: TILT' : 'NO GRENADES LEFT - HEAD FOR THE FINISH';
    else hint = s.bonus.left ? 'SMASH THE WINDOWS - KEEP OFF THE PORCHES - KEEP MOVING' : 'NO PACKAGES LEFT - HEAD FOR THE FINISH';
    hintColor = '#ffe36a';
  }
  if (hint) {
    const w = textWidth(hint, { font: 'small' });
    const cx = VW / 2 + 20;
    rect(g, 'rgba(21,19,29,0.82)', cx - w / 2 - 4, VH - 12, w + 8, 9);
    drawText(g, hint, cx, VH - 10, hintColor, { font: 'small', align: 'center' });
  }

  // A zombie chase: the gap meter, and a flashing warning as it starts.
  if (chasing(s)) {
    const C = s.chase, Z = CONFIG.haunted.zombie;
    const w = 132, x = Math.round((VW - w) / 2), y = HUD_HEIGHT + 5;
    rect(g, 'rgba(21,19,29,0.86)', x - 22, y - 3, w + 44, 15);
    rect(g, C.fast ? '#3f8a52' : '#a8342a', x - 22, y - 3, w + 44, 1);
    // zombie at the left end, van at the right: the bar between them is the gap
    rect(g, '#7fae62', x - 17, y, 5, 5);
    rect(g, '#5a4a6a', x - 17, y + 5, 5, 4);
    rect(g, '#ff4a3a', x - 14, y + 2, 1, 1);
    rect(g, '#b8843f', x + w + 6, y + 2, 11, 6);
    rect(g, '#dcab66', x + w + 6, y + 2, 11, 2);
    rect(g, '#15131d', x + w + 7, y + 8, 2, 1);
    rect(g, '#15131d', x + w + 14, y + 8, 2, 1);
    rect(g, '#34303f', x, y + 2, w, 5);
    const fill = Math.round(Math.max(0, Math.min(1, C.gap)) * w);
    const low = C.gap < 0.25;
    rect(g, low ? (Math.floor(s.time * 8) % 2 ? '#ff4a3a' : '#ffb0a0') : C.fast ? '#8ff0a0' : '#f2c43a', x, y + 2, fill, 5);
    rect(g, 'rgba(255,255,255,0.35)', x, y + 2, fill, 1);
    rect(g, DARK, x + Math.round(Z.startGap * w), y + 1, 1, 7);
    drawText(g, 'GAP', x + w / 2, y - 1 + 11, LABEL, { font: 'small', align: 'center' });
    if (C.t < Z.warnSeconds && Math.floor(C.t * 6) % 2 === 0) {
      const color = Math.floor(C.t * 3) % 2 === 0 ? '#9cff7a' : '#ffffff';
      rect(g, 'rgba(21,19,29,0.78)', 0, 44, VW, 26);
      rect(g, color, 0, 44, VW, 1);
      rect(g, color, 0, 69, VW, 1);
      drawText(g, 'ZOMBIE! FLOOR IT!', VW / 2, 50, color, { scale: 2, align: 'center', outline: '#1a2a10' });
    }
  }

  // The window round's reminder: big, flashing, across the top of the street.
  if (s.bonus && s.bonus.kind === 'windows' && s.bonus.remind > 0) {
    const X = CONFIG.bonus, flash = Math.floor((X.reminderSeconds - s.bonus.remind) * X.reminderFlashes * 2);
    if (flash % 2 === 0) {
      const color = flash % 4 === 0 ? '#ffe36a' : '#ffffff';
      const lines = ['BREAK AS MANY WINDOWS', 'AS YOU CAN!'];
      rect(g, 'rgba(21,19,29,0.78)', 0, 26, VW, 44);
      rect(g, color, 0, 26, VW, 1);
      rect(g, color, 0, 69, VW, 1);
      lines.forEach((text, k) => drawText(g, text, VW / 2, 31 + k * 19, color, { scale: 2, align: 'center', outline: '#2a1a10' }));
    }
  }
}
