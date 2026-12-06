// Heads-up display: score, streak, packages, timer against par, next package
// type, charge meter and short notices.

import { CONFIG } from '../config.js';
import { rect } from './pixel.js';
import { drawText, textWidth } from './font.js';
import { totalScore, currentDelivery, porchOnScreen } from '../game/deliveries.js';
import { drawPackageIcon, drawFlameIcon, drawFragileBadge } from './sprites/marker.js';
import { gullWatching } from '../game/gulls.js';
import { hasSnowbank } from '../game/snow.js';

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
    if (s.bonus) {
      // Bonus level: packages left to throw, and windows broken so far.
      field(g, 106, 'PACKAGES', String(s.bonus.left).padStart(2, '0'), s.bonus.left ? VALUE : LABEL);
      field(g, 236, 'WINDOWS', `${String(s.score.windows).padStart(2, '0')}/${s.bonus.windowsTotal}`, '#ffe36a');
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
  }

  // hint line and notices
  let hint = null, hintColor = '#f4f0e6';
  if (s.notice) { hint = s.notice.text; hintColor = s.notice.color; }
  else if (s.mode === 'onFoot') {
    const dr = s.driver;
    if (dr.stun > 0) { hint = 'THE DOG GOT YOU!'; hintColor = '#ffb02e'; }
    else if (dr.carrying) hint = dr.carrying.fragile ? 'CARRY IT TO THE PORCH - SPACE: SET DOWN' : 'ARROWS: WALK - SPACE: SET DOWN';
    else hint = 'WALK BACK TO THE VAN';
  } else if (s.mode === 'driving' && d && d.fragile && porchOnScreen(s, d.house)) {
    hint = 'FRAGILE! PRESS P TO PARK AND CARRY IT';
    hintColor = '#ff9a8a';
  } else if (s.mode === 'driving' && d && porchOnScreen(s, d.house) && gullWatching(s, d.house)) {
    hint = 'SEAGULL! ONLY THE PORCH IS SAFE HERE';
    hintColor = '#bfe8ff';
  } else if (s.mode === 'driving' && d && porchOnScreen(s, d.house) && hasSnowbank(d.house)) {
    hint = 'DEEP SNOW! AIM FOR THE PORCH OR THE WALK';
    hintColor = '#d8ecff';
  }
  if (!hint && s.bonus && s.mode === 'driving') {
    hint = s.bonus.left ? 'SMASH THE WINDOWS - KEEP OFF THE PORCHES - KEEP MOVING' : 'NO PACKAGES LEFT - HEAD FOR THE FINISH';
    hintColor = '#ffe36a';
  }
  if (hint) {
    const w = textWidth(hint, { font: 'small' });
    const cx = VW / 2 + 20;
    rect(g, 'rgba(21,19,29,0.82)', cx - w / 2 - 4, VH - 12, w + 8, 9);
    drawText(g, hint, cx, VH - 10, hintColor, { font: 'small', align: 'center' });
  }
}
