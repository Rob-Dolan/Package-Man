// The wrecking ball bonus round (Daydream Bonus Round: Wrecking Ball).
//
// The crane truck holds its cruising speed. Holding Space winds the ball back;
// letting go swings it out to the right, toward the houses. The wind-up sets
// how far the swing reaches, so a weak one stops short of the house fronts.
// Whatever stands in the ball's way is wrecked: mailboxes, trees, street lamps.
// A swing that reaches a house damages it, more with more power and more the
// nearer it lands to the middle of the house.

import { CONFIG } from '../config.js';
import { clamp, lerp } from '../util.js';
import { LAYOUT as L } from './world.js';
import { popup } from './deliveries.js';
import { burst, spawn } from './particles.js';

export function createWrecking(def) {
  return {
    def,
    kind: 'wrecking',
    swing: { state: 'idle', t: 0, power: 0, reach: 0, fromU: 0, toU: 0, hitHouse: false },   // idle | out | back
    ball: { u: 0, v: 0, h: 7 },      // where the ball is now
    queued: false,                   // Space was pressed for the next swing and is still held
    heldFull: 0,                     // seconds the ball has been held at full power
    swings: 0,
    hits: 0, hitPoints: 0,           // swings that hit a house, and what they scored
    objects: 0, objectPoints: 0,     // mailboxes, trees and so on wrecked
    demolished: 0, demolishedPoints: 0,
    damagePoints: 0,                 // the total-damage bonus, added at the finish
  };
}

// Where the ball hangs beside the truck, and the line along the street it swings in.
const restU = (van) => van.u + CONFIG.van.width / 2 + 7;
const swingV = (van) => van.v - 1;
const reachFor = (charge) => lerp(CONFIG.wrecking.minReach, CONFIG.wrecking.maxReach, charge);

// The standing house the ball would run into at this point along the street.
function houseAt(s, v) {
  const house = s.world.houseAt(v);
  return house && !house.demolished && v >= house.bv0 && v <= house.bv1 ? house : null;
}

// For the aiming line: how far the swing would reach if released now, and
// whether that is far enough to hit a house.
export function swingPreview(s) {
  const van = s.van, W = CONFIG.wrecking;
  const from = restU(van), wall = L.frontU - W.ballRadius;
  const reach = reachFor(s.charge.active ? s.charge.t : 0);
  const house = houseAt(s, swingV(van));
  const hits = !!house && from + reach >= wall;
  return { from, to: hits ? wall : from + reach, v: swingV(van), hits };
}

const DUST = ['#d8d0c0', '#c4bba8', '#b0a894', '#8f8a80'];

function endStreak(s, at) {
  if (s.streak >= 2) popup(s, 'STREAK LOST', '#c9c2d8', { ...at, h: at.h + 10 }, 0.25);
  s.streak = 0;
}

// Something other than a house is in the ball's way.
function wreckObject(s, d) {
  const W = CONFIG.wrecking, B = s.bonus;
  d.wrecked = true;
  B.objects++;
  B.objectPoints += W.objectPoints;
  s.score.delivery += W.objectPoints;
  const colors = d.kind === 'tree' ? ['#3f8a3c', '#58a848', '#5a3d28', '#8ccc64'] : ['#c9c2b2', '#8a8f99', '#6b4a30', '#e23b2e'];
  burst(s, 12, { u: d.u, v: d.v, h: 8, life: 0.7, gravity: 300, floor: 0 }, { speed: 60, up: 110, colors, sizes: [1, 2, 2, 3] });
  popup(s, `+${W.objectPoints}`, '#ffffff', { u: d.u, v: d.v, h: 18 });
  s.shake = Math.max(s.shake, 0.1);
  s.events.push({ type: 'smashObject' });
}

function hitHouse(s, house, v, power) {
  const W = CONFIG.wrecking, B = s.bonus;
  const mid = (house.bv0 + house.bv1) / 2;
  const off = clamp(Math.abs(v - mid) / (house.bodyLen / 2), 0, 1);       // 0 in the middle, 1 at an end
  const damage = W.maxDamage * lerp(W.weakShare, 1, power) * lerp(1, W.edgeShare, off);
  const points = Math.round(damage * W.pointsPerDamage / 5) * 5;
  house.damage = Math.min(100, (house.damage || 0) + damage);
  (house.hits || (house.hits = [])).push({ du: 0.5, dv: v - house.bv0, h: 13, tier: damage >= 50 ? 'top' : damage >= 30 ? 'mid' : 'low' });
  for (const w of house.windows) w.broken = true;
  house.sprite = null;

  B.hits++;
  B.hitPoints += points;
  s.score.delivery += points;
  s.streak++;
  s.score.bestStreak = Math.max(s.score.bestStreak, s.streak);
  const at = { u: L.frontU - 4, v, h: 16 };
  const label = off < 0.2 && power > 0.9 ? 'DEAD CENTRE!' : off < 0.45 ? 'SOLID HIT' : 'GLANCING BLOW';
  popup(s, `+${points} ${label}`, off < 0.2 && power > 0.9 ? '#ffe36a' : '#ffffff', { ...at, h: 26 });
  const streakBonus = Math.min(W.streakCap, W.streakStep * (s.streak - 1));
  if (streakBonus > 0) {
    s.score.streakBonus += streakBonus;
    popup(s, `STREAK *${s.streak} +${streakBonus}`, '#7fe8ff', { ...at, h: 36 }, 0.25);
  }
  // Bricks, boards and dust thrown back out of the wall.
  const bits = [house.def.wall, house.def.trim, '#6a6870', '#8a8890'];
  burst(s, Math.round(16 + 26 * power), { u: at.u, v, h: 12, vu: -50, life: 0.8, gravity: 300, floor: 0 },
    { speed: 60 + 50 * power, up: 120, colors: bits, sizes: [2, 2, 3, 4] });
  burst(s, 12, { u: at.u, v, h: 8, vu: -20, life: 1.0, gravity: -24, drag: 2.4, floor: 0 }, { speed: 40, up: 30, colors: DUST, sizes: [2, 3, 3] });
  s.shake = Math.max(s.shake, 0.2 + 0.4 * power);
  s.events.push({ type: 'wreck', power });
  s.events.push({ type: 'smash', streak: s.streak });

  if (house.damage >= 100) {
    house.demolished = true;
    B.demolished++;
    B.demolishedPoints += W.demolishedBonus;
    s.score.delivery += W.demolishedBonus;
    popup(s, `DEMOLISHED! +${W.demolishedBonus}`, '#ff8a3a', { u: L.frontU + house.depth / 2, v: mid, h: 46 }, 0.4);
    const rubble = [house.def.wall, house.roof.color, house.def.trim, '#6a6870', '#4a4850'];
    for (let i = 0; i < 6; i++) {
      const bu = L.frontU + 6 + s.fxRand() * (house.depth - 12), bv = house.bv0 + 6 + s.fxRand() * (house.bodyLen - 12);
      burst(s, 12, { u: bu, v: bv, h: 8 + s.fxRand() * 24, life: 1.0, gravity: 260, floor: 0 }, { speed: 80, up: 150, colors: rubble, sizes: [2, 3, 3, 4] });
      burst(s, 5, { u: bu, v: bv, h: 6, life: 1.4, gravity: -30, drag: 2, floor: 0 }, { speed: 46, up: 34, colors: DUST, sizes: [3, 4, 5] });
    }
    s.shake = Math.max(s.shake, 0.6);
    s.events.push({ type: 'demolish' });
  }
}

export function updateWrecking(s, input, dt) {
  const W = CONFIG.wrecking, B = s.bonus, c = s.charge, van = s.van, sw = B.swing;
  const rest = restU(van), v = swingV(van);

  // A press made while the ball is still swinging is remembered, so holding
  // Space starts the next wind-up the moment the ball is back.
  if (input.pressed('Space')) B.queued = true;
  if (!input.held('Space')) B.queued = false;

  if (sw.state === 'idle') {
    if (c.active) {
      c.t = Math.min(1, c.t + dt / CONFIG.throw.chargeSeconds);
      // Full power cannot be held for long: the ball slips back and the
      // wind-up starts again from nothing.
      B.heldFull = c.t >= 1 ? B.heldFull + dt : 0;
      if (B.heldFull > W.fullHoldSeconds && input.held('Space')) {
        c.t = 0;
        B.heldFull = 0;
        s.events.push({ type: 'slip' });
      }
      if (!input.held('Space')) {                         // let go: the swing starts
        Object.assign(sw, { state: 'out', t: 0, power: c.t, reach: reachFor(c.t), fromU: rest - 30 * c.t, hitHouse: false, wrecked: 0 });
        B.swings++;
        B.heldFull = 0;
        c.active = false;
        c.t = 0;
        s.events.push({ type: 'swing', power: sw.power });
      }
    } else if (B.queued) {
      B.queued = false;
      c.active = true;
      c.t = 0;
      c.delivery = null;
    }
    if (sw.state === 'idle') {                            // hanging, or drawn back over the truck
      B.ball.u = rest - 30 * (c.active ? c.t : 0);
      B.ball.v = v;
      B.ball.h = 7 + 16 * (c.active ? c.t : 0);
      return;
    }
  }

  if (sw.state === 'out') {
    const before = B.ball.u;
    sw.t = Math.min(1, sw.t + dt / W.outSeconds);
    const ease = Math.sin(sw.t * Math.PI / 2);
    let u = lerp(sw.fromU, rest + sw.reach, ease);
    const house = houseAt(s, v), wall = L.frontU - W.ballRadius;

    // Everything standing between where the ball was and where it is now.
    const stop = house ? Math.min(u, wall) : u;
    for (const d of s.world.decor) {
      if (d.wrecked || d.kind === 'towel' || d.kind === 'barn' || d.kind === 'silo' || d.u < Math.max(before, rest) - W.ballRadius || d.u > stop + W.ballRadius) continue;
      if (Math.abs(d.v - v) > W.objectReach) continue;
      wreckObject(s, d);
      sw.wrecked++;
    }
    if (house && u >= wall) {                             // into the front of a house
      u = wall;
      sw.hitHouse = true;
      hitHouse(s, house, v, sw.power);
    }
    B.ball.u = u;
    B.ball.v = v;
    B.ball.h = lerp(7 + 16 * sw.power, 6, ease);
    if (sw.hitHouse || sw.t >= 1) {
      if (!sw.hitHouse) {                                 // it never reached a house
        const at = { u, v, h: 14 };
        popup(s, house ? 'FELL SHORT' : 'NO HOUSE THERE', '#c9c2d8', at);
        endStreak(s, at);
        spawn(s, { u, v, h: 2, vu: 20, vh: 20, gravity: 60, life: 0.5, color: DUST[0], size: 2 });
        s.events.push({ type: 'miss' });
      }
      Object.assign(sw, { state: 'back', t: 0, toU: u });
    }
    return;
  }

  // Swinging back to hang beside the truck.
  sw.t = Math.min(1, sw.t + dt / W.backSeconds);
  const ease = sw.t * sw.t * (3 - 2 * sw.t);
  B.ball.u = lerp(sw.toU, rest, ease);
  B.ball.v = v;
  B.ball.h = lerp(6, 7, ease) + Math.sin(sw.t * Math.PI) * 6;
  if (sw.t >= 1) sw.state = 'idle';
}

// Where to draw the ball. While it simply hangs it is worked out from the
// truck, so it is in the right place even before the round has started moving.
export function ballPosition(s) {
  const B = s.bonus;
  if (B.swing.state === 'idle' && !s.charge.active) return { u: restU(s.van), v: swingV(s.van), h: 7 };
  return B.ball;
}

// Is the ball in the middle of a swing (the round cannot end until it is back)?
export const swinging = (s) => s.bonus.swing.state !== 'idle';

// At the finish: the bonus for the damage done in total.
export function finishWrecking(s) {
  const total = s.world.houses.reduce((sum, h) => sum + (h.damage || 0), 0);
  s.bonus.damagePoints = Math.round(total * CONFIG.wrecking.damageBonus);
  s.score.delivery += s.bonus.damagePoints;
}
