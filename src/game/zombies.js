// Zombie chases (Haunted Hollow). A few times in a run a zombie lurches out of
// a yard behind the van and comes after it. The gap between them is one number,
// 0 (caught) to 1 (shaken off): it opens while the van is at or above a set
// share of its top speed and closes while it is slower. Caught, the van is held
// and points are lost. All the numbers are under `haunted.zombie` in config.js.
//
// The chases are planned when the level starts, so that none can overlap a
// fragile delivery: each is given a stretch of street with no fragile porch in
// reach, and a zombie still chasing at the end of its stretch gives up.

import { CONFIG } from '../config.js';
import { LAYOUT as L } from './world.js';
import { popup } from './deliveries.js';

// Where the chases start: [{ v, until }], or null if they cannot all be fitted
// round this run's fragile deliveries (the caller then deals the packages again).
export function planChases(world, deliveries, rand) {
  const Z = CONFIG.haunted.zombie, pad = 60;            // (pad: breathing space between two chases)
  // The stretches of street where a chase may be going on: everything from
  // `firstAfter` to just past the finish, less the ground round each fragile porch.
  const zones = deliveries.filter((d) => d.fragile)
    .map((d) => [d.house.porch.v0 - Z.fragileBefore, d.house.porch.v1 + Z.fragileAfter])
    .sort((a, b) => a[0] - b[0]);
  const free = [];
  let from = world.startLineV + Z.firstAfter;
  const end = world.finishV + Z.span * 0.15;
  for (const [a, b] of zones) {
    if (a > from) free.push([from, a]);
    from = Math.max(from, b);
  }
  if (end > from) free.push([from, end]);

  // How many chases each stretch has room for, then which of those places are used.
  const places = [];
  free.forEach(([a, b], i) => {
    const n = Math.floor((b - a + pad) / (Z.span + pad));
    for (let k = 0; k < n; k++) places.push(i);
  });
  if (places.length < Z.chases) return null;
  for (let i = places.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [places[i], places[j]] = [places[j], places[i]];
  }
  const used = free.map(() => 0);
  for (const i of places.slice(0, Z.chases)) used[i]++;

  // Within a stretch, share out the room left over at random.
  const plan = [];
  free.forEach(([a, b], i) => {
    const n = used[i];
    if (!n) return;
    const spare = (b - a) - n * Z.span - (n - 1) * pad;
    const cuts = Array.from({ length: n }, () => rand() * spare).sort((x, y) => x - y);
    cuts.forEach((cut, k) => {
      const v = a + cut + k * (Z.span + pad);
      plan.push({ v, until: v + Z.span });
    });
  });
  return plan.sort((x, y) => x.v - y.v);
}

export function createChase(plan) {
  return {
    plan, next: 0,
    active: false,          // a chase is on
    gap: 0,                 // 0 caught .. 1 shaken off
    fast: false,            // the van is at or above the speed it needs
    t: 0,                   // seconds since this chase began
    until: 0,               // where along the street the zombie gives up
    z: null,                // the zombie on screen: { u, v, facing, step, state, t }
    caught: 0, escaped: 0,
  };
}

export const chasing = (s) => !!s.chase && s.chase.active;

function begin(s, C, p) {
  const Z = CONFIG.haunted.zombie, van = s.van;
  C.active = true;
  C.gap = Z.startGap;
  C.t = 0;
  C.until = p.until;
  C.z = { u: L.lawnU0 + 18, v: van.v - CONFIG.van.length / 2 - Z.startGap * Z.trail, facing: -1, step: 0, state: 'rise', t: 0 };
  s.events.push({ type: 'zombieGroan' }, { type: 'chaseStart' });
}

function caught(s, C) {
  const Z = CONFIG.haunted.zombie, van = s.van;
  C.active = false;
  C.caught++;
  s.score.penalties += Z.penalty;
  s.score.zombies++;
  van.stall = Math.max(van.stall, Z.stopSeconds);
  van.grace = Z.stopSeconds + CONFIG.collision.graceSeconds;
  van.speed = 0;
  s.charge.active = false;
  s.charge.t = 0;
  s.shake = Math.max(s.shake, 0.45);
  popup(s, `${Z.penalty} THE ZOMBIE GOT YOU!`, '#9cff7a', { u: van.u, v: van.v + 10, h: 30 });
  Object.assign(C.z, { state: 'grab', t: 0, u: van.u, v: van.v - CONFIG.van.length / 2 - 3, facing: 1 });
  s.events.push({ type: 'chaseCaught' });
}

function shaken(s, C, gaveUp) {
  C.active = false;
  C.escaped++;
  C.z.state = 'fall';
  C.z.t = 0;
  popup(s, gaveUp ? 'THE ZOMBIE GAVE UP' : 'SHOOK IT OFF!', '#8ff0a0', { u: s.van.u, v: s.van.v + 10, h: 30 });
  s.events.push({ type: 'chaseEscaped' });
}

export function updateChase(s, dt) {
  const C = s.chase;
  if (!C) return;
  const Z = CONFIG.haunted.zombie, van = s.van, z = C.z;

  if (!C.active) {
    if (z) {                                        // one that is done: holding the van, or flat in the road behind
      z.t += dt;
      if (z.state === 'grab' && z.t >= Z.stopSeconds) { z.state = 'fall'; z.t = 0; }
      if (z.state === 'fall' && van.v - z.v > 320) C.z = null;
    }
    const p = C.plan[C.next];
    if (!p || s.mode !== 'driving' || van.stall > 0 || van.v < p.v) return;
    C.next++;
    if (van.v < p.until - Z.span * 0.5) begin(s, C, p);     // (held up too long on the way here: this one is skipped)
    return;
  }

  C.t += dt;
  const need = CONFIG.van.maxSpeed * Z.speedShare;
  C.fast = van.speed >= need;
  if (C.fast) C.gap += ((1 - Z.startGap) / Z.shakeSeconds) * dt;
  else C.gap -= (Z.startGap / Z.closeSeconds) * (1 - van.speed / need) * dt;

  z.t += dt * 1.6;
  if (z.state === 'rise' && z.t >= 1) z.state = 'run';
  z.u += (van.u - z.u) * Math.min(1, dt * 2.4);            // out of the yard and in behind the van
  z.v = van.v - CONFIG.van.length / 2 - Math.max(0, C.gap) * Z.trail;
  z.step += dt * 8;
  z.facing = van.u < z.u - 2 ? -1 : 1;

  if (C.gap <= 0) caught(s, C);
  else if (C.gap >= 1) shaken(s, C, false);
  else if (van.v >= C.until || s.mode !== 'driving') shaken(s, C, true);
}
