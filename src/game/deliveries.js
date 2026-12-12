// Deliveries, scoring and streaks.
//
// Each delivery house gets one package and one attempt. Deliveries are made in
// street order: the "current" delivery is the first one still pending.

import { CONFIG } from '../config.js';
import { LAYOUT as L, screenY, screenX } from './world.js';

export function createDeliveries(world, rand) {
  const n = world.deliveries.length;
  const fragile = new Set();
  if (world.deliveries.some((h) => h.def.fragile != null)) {
    // The route names its fragile houses itself.
    world.deliveries.forEach((h, i) => { if (h.def.fragile) fragile.add(i); });
  } else {
    const want = Math.min(CONFIG.deliveries.fragileCount, Math.max(0, n - 1));
    while (fragile.size < want) fragile.add(1 + Math.floor(rand() * (n - 1)));   // never the first
  }
  return world.deliveries.map((house, index) => ({
    index, house,
    fragile: fragile.has(index),
    status: 'pending',      // pending | out (thrown, still moving) | done
    result: null,           // porch | walkway | lawn | miss | broken | passed | stolen | buried
    points: 0,
    doneAt: 0,
  }));
}

export function createScore() {
  return {
    delivery: 0,        // points from deliveries
    streakBonus: 0,
    penalties: 0,       // negative: collisions, windows, broken fragile packages
    timeBonus: 0,
    delivered: 0,       // deliveries that scored
    collisions: 0, windows: 0, breaks: 0, zombies: 0,
    bestStreak: 0,
  };
}

export const totalScore = (sc) => sc.delivery + sc.streakBonus + sc.penalties + sc.timeBonus;

export const currentDelivery = (s) => s.deliveries[s.nextIdx] || null;

// Is the delivery house's porch on screen (so it can still be delivered to)?
export function porchOnScreen(s, house) {
  const { width, height } = CONFIG.view;
  const yFar = screenY(s.cam, house.porch.v1), yNear = screenY(s.cam, house.porch.v0);
  const xNear = screenX(s.cam, house.porch.u0, house.porch.v0);
  return yNear >= 22 && yFar <= height + 2 && xNear < width - 6;
}
const porchGone = (s, house) => screenY(s.cam, house.porch.v1) > CONFIG.view.height + 2;

const LABEL = {
  porch: 'PORCH!', walkway: 'WALKWAY', lawn: 'LAWN', miss: 'MISSED', passed: 'MISSED', broken: 'BROKEN!',
  stolen: 'STOLEN!', buried: 'LOST IN THE SNOW',
};

// Settle a delivery. `at` is a world position for the score pop-up; pass
// silent = true when the house is off screen and a pop-up would not be seen.
export function resolveDelivery(s, d, result, at, silent = false) {
  if (d.status === 'done') return;
  const S = CONFIG.scoring;
  d.status = 'done';
  d.result = result;
  d.doneAt = s.time;

  let points = 0;
  if (result === 'porch') points = d.fragile ? S.fragilePorch : S.porch;
  else if (result === 'walkway') points = S.walkway;
  else if (result === 'lawn') points = S.lawn;
  else if (result === 'broken') points = S.fragileBreak;
  d.points = points;

  const pos = at || { u: d.house.porch.u0 + 6, v: (d.house.porch.v0 + d.house.porch.v1) / 2, h: 8 };
  const say = (text, color, where, delay) => { if (!silent) popup(s, text, color, where, delay); };
  if (result === 'broken') {
    s.score.penalties += points;
    s.score.breaks++;
    say(`${points} ${LABEL.broken}`, '#ff6a5a', pos);
  } else {
    s.score.delivery += points;
    if (points > 0) s.score.delivered++;
    say(points > 0 ? `+${points} ${LABEL[result]}` : LABEL[result], points >= 100 ? '#ffe36a' : points > 0 ? '#ffffff' : '#ff8a7a', pos);
  }

  if (!s.features.streak) {
    // Streaks have not been introduced yet (tutorial level).
    s.events.push(result === 'porch' ? { type: 'porch', streak: 0, fragile: d.fragile } : { type: soundFor(result, points) });
  } else if (result === 'porch') {
    s.streak++;
    s.score.bestStreak = Math.max(s.score.bestStreak, s.streak);
    const bonus = Math.min(S.streakCap, S.streakStep * (s.streak - 1));
    if (bonus > 0) {
      s.score.streakBonus += bonus;
      say(`STREAK *${s.streak} +${bonus}`, '#7fe8ff', { ...pos, h: (pos.h || 0) + 10 }, 0.25);
    }
    s.events.push({ type: 'porch', streak: s.streak, fragile: d.fragile });
  } else {
    if (s.streak >= 2) say('STREAK LOST', '#c9c2d8', { ...pos, h: (pos.h || 0) + 10 }, 0.25);
    s.streak = 0;
    s.events.push({ type: soundFor(result, points) });
  }
}

const soundFor = (result, points) => (
  result === 'broken' ? 'fragileBreak' : result === 'stolen' ? 'stolen' : result === 'buried' ? 'buried'
    : points > 0 ? 'partial' : 'miss'
);

export function popup(s, text, color, pos, delay = 0) {
  s.popups.push({ text, color, u: pos.u, v: pos.v, h: pos.h || 0, age: -delay, life: 1.5 });
}

// A delivery house that scrolls away with no attempt is a miss.
export function checkPassedHouses(s) {
  let d = currentDelivery(s);
  while (d && d.status === 'pending' && porchGone(s, d.house)) {
    resolveDelivery(s, d, 'passed', null, true);
    s.notice = { text: 'DELIVERY MISSED', color: '#ff8a7a', age: 0 };
    s.nextIdx++;
    d = currentDelivery(s);
  }
}

// At the end of the route anything still undelivered is a miss.
export function closeOutDeliveries(s) {
  for (const d of s.deliveries) {
    if (d.status !== 'done') resolveDelivery(s, d, 'passed', null, true);
  }
  s.nextIdx = s.deliveries.length;
  const under = s.features.timer ? Math.max(0, Math.floor(s.par - s.clock)) : 0;    // no clock, no time bonus
  s.score.timeBonus = under * CONFIG.scoring.timeBonusPerSecond;
}
