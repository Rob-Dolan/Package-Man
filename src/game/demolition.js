// The grenade bonus round (Daydream Bonus Round: Bomb Squad): throwing, flight, where a
// grenade lands on a house, the damage it does and what that scores.
//
// A house is a solid block under its roof. A grenade explodes on the first
// thing it touches. Where it touched decides the tier:
//   top   the top centre of the roof                              (most damage)
//   mid   door-top height up to the top of the roof: the upper front wall and
//         the front of the roof
//   low   the front wall below door-top height, or the back of the roof
// Damage adds up on a house until it reaches 100 percent and is demolished.

import { CONFIG } from '../config.js';
import { clamp, lerp } from '../util.js';
import { LAYOUT as L, groundHeight } from './world.js';
import { popup } from './deliveries.js';
import { spawn, burst } from './particles.js';

const DOOR_TOP = 19;          // height of a door above the porch deck

export function createDemolition(def) {
  return {
    def,
    kind: 'grenades',
    left: def.packages,          // grenades still to throw
    queued: false,               // Space was pressed for the next throw and is still held
    aim: CONFIG.demolition.startAim,     // tilt of the throw, 0 (flattest) to 1 (highest)
    grenades: [],                // in flight
    blasts: [],                  // fireballs still expanding: { u, v, h, radius, age, life }
    flash: 0,                    // the whole screen flaring white after a huge explosion (1 fading to 0)
    hits: 0, hitPoints: 0,       // grenades that hit a house, and what they scored
    demolished: 0, demolishedPoints: 0,
    damagePoints: 0,             // the total-damage bonus, added at the finish
  };
}

// --- the shape of a house -----------------------------------------------------
// Height of the house's top surface at a point inside its footprint.
// du: distance in from the front wall. dv: distance along from its near end.
export function roofHeight(house, du, dv) {
  if (house.demolished) return 5;                        // a heap of rubble
  const D = house.depth, Ln = house.bodyLen, H = house.wallH, R = house.roof.rise;
  const across = 1 - Math.abs(du - D / 2) / (D / 2);     // 0 at the eaves, 1 at the ridge
  switch (house.roof.type) {
    case 'gableSide': return H + R * across;
    case 'gableFront': return H + R * (1 - Math.abs(dv - Ln / 2) / (Ln / 2));
    case 'hip': {
      const ins = Math.min(D / 2, Ln / 2 - 8);
      return H + R * clamp(Math.min(across, Math.min(dv, Ln - dv) / ins), 0, 1);
    }
    default: return H + 3;                               // flat roof with a parapet
  }
}

// The house whose solid block contains this point, if any.
function houseAround(world, u, v, h) {
  if (u < L.frontU || u > L.frontU + L.houseDepth) return null;
  const house = world.houseAt(v);
  if (!house || v < house.bv0 || v > house.bv1) return null;
  return h <= roofHeight(house, u - L.frontU, v - house.bv0) ? house : null;
}

// Which tier a hit at this point of the house belongs to.
export function tierAt(house, du, dv, h) {
  const X = CONFIG.demolition, D = house.depth, Ln = house.bodyLen;
  const wall = du < 3 || dv < 2 || dv > Ln - 2;          // the front wall (or an end wall)
  if (wall && h < roofHeight(house, du, dv) - 2) {
    return h >= house.porch.height + DOOR_TOP ? 'mid' : 'low';
  }
  if (Math.abs(du - D / 2) <= X.topReachAcross && Math.abs(dv - Ln / 2) <= X.topReachAlong) return 'top';
  return du <= D / 2 ? 'mid' : 'low';                    // front of the roof, or the back of it
}

// --- throwing -----------------------------------------------------------------
// Launch velocity for a throw of this power (0..1) and tilt (0..1).
export function launch(charge, aim, van) {
  const X = CONFIG.demolition;
  const speed = lerp(X.minSpeed, X.maxSpeed, charge);
  const angle = lerp(X.minAngle, X.maxAngle, aim) * Math.PI / 180;
  return {
    u: van.u + CONFIG.van.width / 2 + 3,
    v: van.v + 6,
    h: CONFIG.throw.releaseHeight,
    vu: speed * Math.cos(angle),
    vv: van.speed * CONFIG.throw.inheritForward,
    vh: speed * Math.sin(angle),
  };
}

// Advance a grenade one step. Returns null while it is still flying, or what
// it hit: { house, du, dv, h } for a house, { ground: true } otherwise.
function fly(world, g, dt) {
  const pu = g.u, pv = g.v, ph = g.h;
  g.vh -= CONFIG.throw.gravity * dt;
  g.u += g.vu * dt;
  g.v += g.vv * dt;
  g.h += g.vh * dt;
  let house = houseAround(world, g.u, g.v, g.h);
  if (house) {
    // Step back to the point where it first touched the house.
    let lo = 0, hi = 1;
    for (let i = 0; i < 7; i++) {
      const mid = (lo + hi) / 2;
      const inside = houseAround(world, lerp(pu, g.u, mid), lerp(pv, g.v, mid), lerp(ph, g.h, mid));
      if (inside) { hi = mid; house = inside; } else lo = mid;
    }
    g.u = lerp(pu, g.u, hi); g.v = lerp(pv, g.v, hi); g.h = lerp(ph, g.h, hi);
    return { house, du: g.u - L.frontU, dv: g.v - house.bv0, h: g.h };
  }
  const floor = groundHeight(world, g.u, g.v);
  if (g.h <= floor) { g.h = floor; return { ground: true }; }
  if (g.u > L.fenceU + 60 || g.u < L.parkU - 40) return { ground: true };
  return null;
}

// The path the next throw would take, for the aiming arc: a list of points,
// ending where it would land.
export function previewArc(s, charge) {
  const g = launch(charge, s.bonus.aim, s.van);
  const points = [];
  for (let i = 0; i < 90; i++) {
    const hit = fly(s.world, g, 1 / 30);
    points.push({ u: g.u, v: g.v, h: g.h });
    if (hit) break;
  }
  return points;
}

export function updateGrenadeThrowing(s, input, dt) {
  const T = CONFIG.throw, X = CONFIG.demolition, B = s.bonus, c = s.charge;
  // While Space is held, Up and Down tilt the throw. (They never change the
  // van's speed in this level, and do nothing when Space is not held.)
  if (c.active) {
    const tilt = (input.held('ArrowUp') ? 1 : 0) - (input.held('ArrowDown') ? 1 : 0);
    B.aim = clamp(B.aim + tilt * X.aimSpeed * dt, 0, 1);
  }

  s.throwCooldown = Math.max(0, s.throwCooldown - dt);
  if (c.active) {
    c.t = Math.min(1, c.t + dt / T.chargeSeconds);
    if (!input.held('Space')) {
      B.grenades.push({ ...launch(c.t, B.aim, s.van), spin: 0 });
      B.left--;
      s.events.push({ type: 'throw', power: c.t });
      c.active = false;
      c.t = 0;
      s.throwCooldown = X.cooldown;
      if (B.left === 0) s.notice = { text: 'THAT WAS THE LAST GRENADE - HEAD FOR THE FINISH', color: '#ffe36a', age: 0 };
    }
    return;
  }
  // The next throw can start at once, whatever is still in the air. A press
  // that lands in the brief pause after a throw is remembered, so holding
  // Space straight away starts the next charge as soon as the pause is over.
  if (input.pressed('Space')) {
    if (B.left > 0) {
      B.queued = true;
    } else {
      s.notice = { text: 'NO GRENADES LEFT - HEAD FOR THE FINISH', color: '#ffffff', age: 0 };
      s.events.push({ type: 'deny' });
    }
  }
  if (!input.held('Space')) B.queued = false;
  if (B.queued && s.throwCooldown <= 0) {
    B.queued = false;
    c.active = true;
    c.t = 0;
    c.delivery = null;
  }
}

// --- explosions ---------------------------------------------------------------
const FIRE = ['#fff6c0', '#ffe36a', '#ffb02e', '#ff6a2a', '#e23b2e'];
const SMOKE = ['#4a4850', '#6a6870', '#8a8890', '#2f2e36'];

// An explosion of the given size (see CONFIG.demolition.blast): a fireball that
// swells and fades, a shower of burning fragments, rolling smoke, a shake of
// the screen and, for the biggest, a white flash.
function blast(s, u, v, h, size) {
  const chunks = size < 1.6 ? [2, 2, 3] : size < 3 ? [2, 3, 4] : [3, 4, 5, 6];
  burst(s, Math.round(20 * size), { u, v, h: h + 2, life: 0.5 + 0.1 * size, gravity: 200, floor: 0 },
    { speed: 60 + 34 * size, up: 110 + 44 * size, colors: FIRE, sizes: chunks });
  burst(s, Math.round(10 * size), { u, v, h: h + 4, life: 1.0 + 0.2 * size, gravity: -30, drag: 2, floor: 0 },
    { speed: 30 + 16 * size, up: 36, colors: SMOKE, sizes: size < 3 ? [2, 3, 3] : [3, 4, 5] });
  s.bonus.blasts.push({ u, v, h: h + 3, radius: 8 * size, age: 0, life: 0.3 + 0.07 * size });
  s.shake = Math.max(s.shake, Math.min(0.8, 0.15 * size));
  if (size >= 3) s.bonus.flash = 1;
}

function endStreak(s, at) {
  if (s.streak >= 2) popup(s, 'STREAK LOST', '#c9c2d8', { ...at, h: at.h + 10 }, 0.25);
  s.streak = 0;
}

function hitHouse(s, hit) {
  const X = CONFIG.demolition, B = s.bonus, house = hit.house;
  const at = { u: L.frontU + hit.du, v: house.bv0 + hit.dv, h: hit.h };
  if (house.demolished) {                               // nothing left to blow up
    blast(s, at.u, at.v, at.h, X.blast.rubble);
    popup(s, 'ALREADY FLATTENED', '#c9c2d8', { ...at, h: at.h + 8 });
    endStreak(s, { ...at, h: at.h + 12 });
    s.events.push({ type: 'boom', size: 0.6 });
    return;
  }
  const tier = tierAt(house, hit.du, hit.dv, hit.h);
  const points = X[tier + 'Points'];
  house.damage = Math.min(100, (house.damage || 0) + X[tier + 'Damage']);
  (house.hits || (house.hits = [])).push({ du: hit.du, dv: hit.dv, h: hit.h, tier });
  for (const w of house.windows) w.broken = true;      // the blast takes the glass out
  house.sprite = null;                                 // redraw it with the new hole

  B.hits++;
  B.hitPoints += points;
  s.score.delivery += points;
  s.streak++;
  s.score.bestStreak = Math.max(s.score.bestStreak, s.streak);
  const label = { top: 'ROOF TOP!', mid: 'DIRECT HIT', low: 'HIT' }[tier];
  popup(s, `+${points} ${label}`, tier === 'top' ? '#ffe36a' : '#ffffff', { ...at, h: at.h + 8 });
  const streakBonus = Math.min(X.streakCap, X.streakStep * (s.streak - 1));
  if (streakBonus > 0) {
    s.score.streakBonus += streakBonus;
    popup(s, `STREAK *${s.streak} +${streakBonus}`, '#7fe8ff', { ...at, h: at.h + 18 }, 0.25);
  }
  blast(s, at.u, at.v, at.h, X.blast[tier]);
  s.events.push({ type: 'boom', size: tier === 'top' ? 1 : 0.8 });
  s.events.push({ type: 'smash', streak: s.streak });

  if (house.damage >= 100) {
    house.demolished = true;
    B.demolished++;
    B.demolishedPoints += X.demolishedBonus;
    s.score.delivery += X.demolishedBonus;
    const mid = { u: L.frontU + house.depth / 2, v: (house.bv0 + house.bv1) / 2, h: 20 };
    popup(s, `DEMOLISHED! +${X.demolishedBonus}`, '#ff8a3a', { ...mid, h: 44 }, 0.4);
    // The whole house comes down in a cloud of its own colours.
    const bits = [house.def.wall, house.roof.color, house.def.trim, '#6a6870', '#4a4850'];
    for (let i = 0; i < 5; i++) {
      const bu = L.frontU + 8 + s.fxRand() * (house.depth - 16), bv = house.bv0 + 8 + s.fxRand() * (house.bodyLen - 16);
      burst(s, 12, { u: bu, v: bv, h: 10 + s.fxRand() * 20, life: 1.0, gravity: 260, floor: 0 },
        { speed: 80, up: 150, colors: bits, sizes: [2, 3, 3] });
    }
    blast(s, mid.u, mid.v, 12, X.blast.demolished);
    s.shake = Math.max(s.shake, 0.5);
    s.events.push({ type: 'demolish' });
  }
}

export function updateGrenades(s, dt) {
  const B = s.bonus;
  for (let i = B.blasts.length - 1; i >= 0; i--) {
    B.blasts[i].age += dt;
    if (B.blasts[i].age >= B.blasts[i].life) B.blasts.splice(i, 1);
  }
  B.flash = Math.max(0, B.flash - dt * 3.5);
  for (let i = B.grenades.length - 1; i >= 0; i--) {
    const g = B.grenades[i];
    g.spin += dt * 14;
    const hit = fly(s.world, g, dt);
    if (!hit) continue;
    B.grenades.splice(i, 1);
    if (hit.house) {
      hitHouse(s, hit);
    } else {
      blast(s, g.u, g.v, g.h, CONFIG.demolition.blast.miss);
      popup(s, 'MISSED', '#c9c2d8', { u: g.u, v: g.v, h: g.h + 8 });
      endStreak(s, { u: g.u, v: g.v, h: g.h + 8 });
      s.events.push({ type: 'boom', size: 0.6 });
    }
  }

  // Damaged houses near the van keep smoking.
  for (const house of s.world.houses) {
    if (!house.damage || Math.abs(house.v0 - s.van.v) > 420) continue;
    if (s.fxRand() < (house.demolished ? 0.1 : 0.04 + house.damage * 0.0012)) {
      const src = house.demolished || !house.hits.length
        ? { du: 8 + s.fxRand() * (house.depth - 16), dv: 8 + s.fxRand() * (house.bodyLen - 16), h: 6 }
        : house.hits[(s.fxRand() * house.hits.length) | 0];
      spawn(s, {
        u: L.frontU + src.du, v: house.bv0 + src.dv, h: src.h + 3,
        vu: 6 + s.fxRand() * 10, vv: (s.fxRand() - 0.5) * 10, vh: 20 + s.fxRand() * 14,
        gravity: -10, drag: 0.6, life: 1.6, color: SMOKE[(s.fxRand() * 3) | 0], fade: '#9a98a0',
        size: s.fxRand() < 0.5 ? 2 : 3,
      });
    }
  }
}

// Total damage along the street, as a percentage of flattening every house.
export function streetDamage(s) {
  const houses = s.world.houses;
  return houses.reduce((sum, h) => sum + (h.damage || 0), 0) / houses.length;
}

// At the finish: the bonus for the damage done in total.
export function finishDemolition(s) {
  const total = s.world.houses.reduce((sum, h) => sum + (h.damage || 0), 0);
  s.bonus.damagePoints = Math.round(total * CONFIG.demolition.damageBonus);
  s.score.delivery += s.bonus.damagePoints;
}
