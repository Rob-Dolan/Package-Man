// The crowd on the street in Haunted Hollow.
//
// Trick-or-treaters go from door to door in small groups: along the sidewalk,
// up each front walk, sometimes across the lawns or over the road. Ghosts drift
// back and forth across the road, mummies shuffle across it, skeletons dash
// about on it. Mostly they are just in the way:
//   - the van that reaches one stalls and loses points (a kid always jumps
//     clear; a monster is knocked over and gets up again);
//   - a thrown package that hits one drops where it hit;
//   - on foot, a monster stuns the driver and kids block his way.
// A route places them with obstacles of type 'kids', 'ghost', 'mummy' and
// 'skeleton'; speeds, numbers and penalties are under `haunted` in config.js.

import { CONFIG } from '../config.js';
import { clamp } from '../util.js';
import { LAYOUT as L } from './world.js';
import { popup } from './deliveries.js';
import { burst } from './particles.js';

const KINDS = ['kids', 'ghost', 'mummy', 'skeleton'];
const seen = (du, dv) => Math.hypot(du, dv * 0.5);       // distance as drawn on screen
const SIDEWALK = () => L.sidewalkU0 + 6;
const FAR_SIDEWALK = -8;
// Where each kid stands relative to the middle of its group.
const SLOTS = [[0, 0], [-5, 9], [4, 15], [-3, -10], [5, -5]];
const CANDY = ['#ff5a8a', '#ffe36a', '#7ad8ff', '#8cf06a', '#ff9a3a'];

export function createWalkers(world, rand) {
  const X = CONFIG.haunted;
  const W = { all: [], groups: [], owl: X.owlSeconds[0], callRest: 0 };
  let n = 0;
  for (const o of world.obstacles) {
    if (!KINDS.includes(o.type)) continue;
    n++;
    // Crowd density: this many of each walker in the route's list (usually 0 or 1).
    const copies = Math.floor(n * X.crowd) - Math.floor((n - 1) * X.crowd);
    for (let c = 0; c < copies; c++) {
      if (o.type === 'kids') makeGroup(W, world, rand, o, c);
      else W.all.push(makeMonster(world, rand, o, n + c * 3, c));
    }
  }
  return W;
}

function makeGroup(W, world, rand, o, copy) {
  const X = CONFIG.haunted;
  const [few, many] = X.kidsPerGroup;
  const count = Math.min(SLOTS.length, few + Math.floor(rand() * (many - few + 1)));
  const group = {
    u: SIDEWALK(), v: o.v + copy * 64,
    dir: o.dir === -1 ? -1 : 1, cross: !!o.cross, lawns: !!o.lawns,
    path: [],               // where it is heading next: [{ u, v, knock }]
    wait: 0,                // seconds left standing at a door
    lastHouse: null,        // index of the house it last called at
    atDoor: false,          // still up by that house's door (a group that cuts across lawns)
    awake: false, kids: [],
  };
  for (let k = 0; k < count; k++) {
    const kid = {
      kind: 'kid', group, slot: SLOTS[k],
      u: group.u + SLOTS[k][0], v: group.v + SLOTS[k][1],
      look: Math.floor(rand() * 8), facing: group.dir, step: rand() * 2,
      state: 'wait',        // walk | wait | dodge | fist | yelp
      timer: 0, hop: 0, from: null, to: null,
    };
    group.kids.push(kid);
    W.all.push(kid);
  }
  W.groups.push(group);
}

function makeMonster(world, rand, o, index, copy) {
  const v = o.v + copy * 58;
  // (A skeleton keeps out of the kerb lane where a car is parked or a can stands.)
  const kerbBusy = world.obstacles.some((p) => (p.type === 'parkedCar' || p.type === 'trashCan') && Math.abs(p.v - v) < 80);
  const m = {
    kind: o.type, v, homeV: v, u: 0, tu: 0, tv: v,
    facing: 1, step: rand() * 2, bob: index * 1.3,
    state: 'walk',          // walk | down (knocked over, getting up)
    timer: 0, total: 1, pause: 0, rest: 0, moving: false,
    awake: false, heard: false, maxU: kerbBusy ? 64 : 90,
  };
  if (o.type === 'ghost') { m.u = index & 1 ? L.parkU - 30 : L.lawnU0 + 56; m.tu = m.u; }
  else if (o.type === 'mummy') { m.u = index & 1 ? SIDEWALK() - 1 : FAR_SIDEWALK; m.tu = m.u; }
  else { m.u = 10 + rand() * (m.maxU - 10); m.tu = m.u; }
  return m;
}

// --- trick-or-treaters ------------------------------------------------------------
// Work out the group's way to the next door.
function planLeg(group, world, rand) {
  const X = CONFIG.haunted, houses = world.houses;
  let next;
  if (group.lastHouse == null) {
    const here = houses.findIndex((h) => group.v < h.v1);
    next = here < 0 ? houses.length - 1 : here;
  } else {
    next = group.lastHouse + group.dir;
    if (next < 0 || next >= houses.length) { group.dir = -group.dir; next = group.lastHouse + group.dir; }
  }
  const prev = group.lastHouse == null ? null : houses[group.lastHouse];
  const h = houses[next];
  const walkV = (h.walk.v0 + h.walk.v1) / 2;
  const doorU = (h.fence ? h.fence.u : h.porch.u0) - 6;          // as far as the porch, or the gate
  const side = SIDEWALK(), path = [];
  if (group.atDoor && group.lawns && !h.fence && prev && !prev.fence) {
    path.push({ u: doorU, v: walkV, knock: true });               // straight across the lawns
  } else {
    if (group.atDoor) path.push({ u: side, v: group.v });         // back down the walk
    if (group.cross && rand() < X.crossChance) {                  // over the road, along the far side, and back
      path.push({ u: FAR_SIDEWALK, v: group.v + group.dir * 12 }, { u: FAR_SIDEWALK, v: walkV - group.dir * 24 });
    }
    path.push({ u: side, v: walkV }, { u: doorU, v: walkV, knock: true });
  }
  group.path = path;
  group.lastHouse = next;
}

function updateGroup(s, W, group, dt) {
  const X = CONFIG.haunted, van = s.van;
  const gap = group.v - van.v;
  group.awake = gap < X.wakeDistance && gap > -240;
  if (!group.awake) return;
  if (group.wait > 0) {
    group.wait -= dt;
    return;
  }
  if (!group.path.length) planLeg(group, s.world, s.rand);
  const t = group.path[0];
  const du = t.u - group.u, dv = t.v - group.v, dist = seen(du, dv);
  if (dist < 1.5) {
    group.path.shift();
    group.atDoor = !!t.knock;
    if (t.knock) {
      group.wait = X.knockSeconds;
      if (W.callRest <= 0 && Math.abs(gap) < 330) { W.callRest = 2.6; s.events.push({ type: 'trickOrTreat' }); }
    }
    return;
  }
  const stride = Math.min(dist, X.kidSpeed * dt);
  group.u += (du / dist) * stride;
  group.v += ((dv * 0.5) / dist) * stride * 2;
}

function updateKid(s, kid, dt) {
  const X = CONFIG.haunted, group = kid.group;
  if (kid.state === 'dodge') {                        // jumping clear of the van
    kid.timer += dt / 0.36;
    const k = Math.min(1, kid.timer);
    kid.u = kid.from.u + (kid.to.u - kid.from.u) * k;
    kid.v = kid.from.v + (kid.to.v - kid.from.v) * k;
    kid.hop = Math.sin(k * Math.PI) * 9;
    kid.step += dt * 14;
    if (k >= 1) { kid.state = 'fist'; kid.timer = X.fistSeconds; kid.hop = 0; kid.facing = s.van.u > kid.u ? 1 : -1; }
    return;
  }
  if (kid.state === 'fist' || kid.state === 'yelp') {
    kid.timer -= dt;
    kid.hop = kid.state === 'yelp' ? Math.abs(Math.sin(kid.timer * 12)) * 4 : 0;
    if (kid.timer <= 0) { kid.state = 'wait'; kid.hop = 0; }
    return;
  }
  if (!group.awake) { kid.state = 'wait'; return; }
  // Keep its place in the group (catching up at a trot if it has fallen behind).
  const tu = group.u + kid.slot[0], tv = group.v + kid.slot[1];
  const du = tu - kid.u, dv = tv - kid.v, dist = seen(du, dv);
  if (dist < 1) { kid.state = 'wait'; return; }
  const stride = Math.min(dist, X.kidSpeed * (dist > 8 ? 1.5 : 1.05) * dt);
  kid.u += (du / dist) * stride;
  kid.v += ((dv * 0.5) / dist) * stride * 2;
  if (Math.abs(du) > 0.6) kid.facing = du > 0 ? 1 : -1;
  kid.state = 'walk';
  kid.step += dt * 9;
}

// --- monsters ------------------------------------------------------------------------
function updateMonster(s, m, dt) {
  const X = CONFIG.haunted, rand = s.fxRand;
  if (m.rest > 0) m.rest -= dt;
  if (m.state === 'down') {
    m.timer -= dt;
    if (m.timer <= 0) { m.state = 'walk'; m.pause = 0.3; }
    return;
  }
  const gap = m.v - s.van.v;
  m.awake = gap < X.wakeDistance && gap > -220;
  if (!m.awake) return;
  if (!m.heard && gap < 250 && gap > 0) {
    m.heard = true;
    if (m.kind === 'ghost') s.events.push({ type: 'wail' });
    else if (m.kind === 'skeleton') s.events.push({ type: 'bones', soft: true });
  }
  if (m.pause > 0) { m.pause -= dt; m.moving = false; return; }

  const du = m.tu - m.u, dv = m.tv - m.v, dist = seen(du, dv);
  if (dist < 1.5) {
    // Arrived: pick where to go next.
    if (m.kind === 'ghost') {
      m.tu = m.u < 40 ? L.lawnU0 + 50 + rand() * 30 : L.parkU - 20 - rand() * 30;      // right across, through anything
      m.tv = m.homeV + (rand() - 0.5) * 90;
      m.pause = 0.4;
    } else if (m.kind === 'mummy') {
      m.tu = m.u < 40 ? SIDEWALK() - 1 : FAR_SIDEWALK;
      m.tv = m.homeV + (rand() - 0.5) * 14;
      m.pause = 1;
    } else {
      m.tu = 6 + rand() * (m.maxU - 6);
      m.tv = m.homeV + (rand() - 0.5) * 96;
      m.pause = X.skeletonPause[0] + rand() * (X.skeletonPause[1] - X.skeletonPause[0]);
    }
    m.moving = false;
    return;
  }
  const speed = m.kind === 'ghost' ? X.ghostSpeed : m.kind === 'mummy' ? X.mummySpeed : X.skeletonSpeed;
  const stride = Math.min(dist, speed * dt);
  m.u += (du / dist) * stride;
  m.v += ((dv * 0.5) / dist) * stride * 2;
  if (Math.abs(du) > 0.5) m.facing = du > 0 ? 1 : -1;
  m.moving = true;
  m.step += dt * (m.kind === 'skeleton' ? 13 : m.kind === 'mummy' ? 3 : 5);
}

const SOUND = { ghost: 'wail', skeleton: 'bones', mummy: 'moan' };

function knockOver(s, m, seconds) {
  m.state = 'down';
  m.timer = m.total = seconds;
  m.moving = false;
  s.events.push({ type: SOUND[m.kind] });
  if (m.kind === 'skeleton') {
    burst(s, 9, { u: m.u, v: m.v, h: 8, life: 0.6, gravity: 380, floor: 0 }, { speed: 46, up: 90, colors: ['#f2eede', '#b8b4a4'], sizes: [1, 2] });
  }
}

// --- the van ---------------------------------------------------------------------------
function stallVan(s, penalty, label) {
  const C = CONFIG.collision, van = s.van;
  van.stall = C.stallSeconds;
  van.grace = C.stallSeconds + C.graceSeconds;
  van.speed = 0;
  s.charge.active = false;
  s.charge.t = 0;
  s.score.penalties += penalty;
  s.score.collisions++;
  s.shake = Math.max(s.shake, 0.3);
  popup(s, `${penalty} ${label}`, '#ff8a7a', { u: van.u, v: van.v + 10, h: 26 });
  s.events.push({ type: 'bump' });
}

function vanReaches(s, w) {
  const X = CONFIG.haunted, van = s.van;
  if (w.kind === 'kid') {
    // Always clear of the bumper in one jump, then a shaken fist.
    const away = w.u >= van.u ? 1 : -1;
    w.state = 'dodge';
    w.timer = 0;
    w.from = { u: w.u, v: w.v };
    w.to = { u: clamp(van.u + away * (CONFIG.van.width / 2 + 11), FAR_SIDEWALK - 2, SIDEWALK() + 4), v: w.v + 4 };
    stallVan(s, X.kidPenalty, 'WATCH IT!');
    s.events.push({ type: 'kidAngry' });
  } else {
    knockOver(s, w, X.recoverSeconds);
    stallVan(s, X.monsterPenalty, 'BONK!');
  }
}

// --- thrown packages -------------------------------------------------------------------
function blockThrows(s, W) {
  const X = CONFIG.haunted;
  for (const p of s.packages) {
    if (p.state !== 'flying' || p.blocked || p.byHand || p.h > X.hitHeight) continue;
    const w = W.all.find((o) => (o.kind === 'kid' ? o.state !== 'dodge' : o.state === 'walk')
      && Math.abs(p.u - o.u) < X.hitAcross && Math.abs(p.v - o.v) < X.hitAlong);
    if (!w) continue;
    p.blocked = true;                                 // it drops where it hit
    p.vu *= 0.06;
    p.vv *= 0.3;
    p.vh = Math.min(p.vh, 0);
    p.spinRate *= 0.4;
    s.events.push({ type: 'thud', power: 0.5 });
    popup(s, 'BLOCKED!', '#ffd0a0', { u: p.u, v: p.v, h: p.h + 10 });
    if (w.kind === 'kid') {                           // a yelp, and candy everywhere
      if (w.state !== 'fist') { w.state = 'yelp'; w.timer = 0.7; }
      burst(s, 8, { u: w.u, v: w.v, h: 6, life: 0.7, gravity: 360, floor: 0 }, { speed: 34, up: 80, colors: CANDY, sizes: [1, 1, 2] });
      s.events.push({ type: 'yelp' });
    } else {
      knockOver(s, w, w.kind === 'skeleton' ? X.recoverSeconds : X.recoverSeconds * 0.6);
    }
  }
}

export function updateWalkers(s, dt) {
  const W = s.walkers;
  if (!W.all.length) return;
  const X = CONFIG.haunted, van = s.van;
  if (W.callRest > 0) W.callRest -= dt;
  if (s.mode === 'driving' || s.mode === 'onFoot') {  // an owl, somewhere in the trees
    W.owl -= dt;
    if (W.owl <= 0) {
      W.owl = X.owlSeconds[0] + s.fxRand() * (X.owlSeconds[1] - X.owlSeconds[0]);
      s.events.push({ type: 'owl' });
    }
  }
  for (const group of W.groups) updateGroup(s, W, group, dt);
  for (const w of W.all) {
    if (w.kind === 'kid') updateKid(s, w, dt); else updateMonster(s, w, dt);
  }
  blockThrows(s, W);

  if (s.mode !== 'driving' || van.stall > 0 || van.grace > 0) return;
  const reachU = CONFIG.van.width / 2 + 2, reachV = CONFIG.van.length / 2 + 1;
  for (const w of W.all) {
    if (w.kind === 'kid' ? (w.state === 'dodge' || w.state === 'fist') : w.state !== 'walk') continue;
    if (Math.abs(van.u - w.u) < reachU && Math.abs(van.v - w.v) < reachV) { vanReaches(s, w); break; }
  }
}

// --- the driver on foot ------------------------------------------------------------------
// Called after the driver has moved from (u0, v0). Kids stand their ground: he
// cannot walk into one. A monster that touches him stuns him.
export function crowdDriver(s, dr, u0, v0) {
  const W = s.walkers;
  if (!W.all.length) return;
  const X = CONFIG.haunted;
  for (const w of W.all) {
    const d = seen(dr.u - w.u, dr.v - w.v);
    if (w.kind === 'kid') {
      if (w.state !== 'dodge' && d < X.kidBlockRadius && d < seen(u0 - w.u, v0 - w.v)) {
        dr.u = u0;
        dr.v = v0;
      }
    } else if (w.state === 'walk' && w.rest <= 0 && d < X.touchRadius && dr.stun <= 0) {
      dr.stun = CONFIG.foot.stunSeconds;
      dr.stunBy = w.kind;
      w.rest = X.touchRest;
      s.shake = Math.max(s.shake, 0.15);
      s.events.push({ type: 'spooked' }, { type: SOUND[w.kind] });
      popup(s, 'BOO!', '#c4e2ff', { u: w.u, v: w.v, h: 18 });
    }
  }
}
