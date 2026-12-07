// The thief-chasing bonus round (Daydream Bonus Round: Porch Pirate Payback).
//
// The van drives and throws as in the main game, with unlimited packages.
// Masked thieves appear ahead, each running off with a parcel from a porch.
// A package that hits a thief sends them tumbling and the parcel flying back
// to its porch. Consecutive hits build a multiplier; a throw that hits nobody
// resets it, and so does hitting a bystander, which also costs points. The
// round ends a moment after the last thief has been stopped or has got away.

import { CONFIG } from '../config.js';
import { clamp, lerp, rng } from '../util.js';
import { LAYOUT as L, screenX, screenY } from './world.js';
import { throwPackage, placePackage } from './packages.js';
import { popup } from './deliveries.js';
import { burst } from './particles.js';

const { width: VW, height: VH } = CONFIG.view;

// Where the different paths run, across the street.
const SIDEWALK = () => L.sidewalkU0 + 6;
const LAWN = () => L.lawnU0 + 28;
const GUTTER = () => L.roadRight - 5;

const PATHS = ['with', 'against', 'lawn', 'street'];       // along the sidewalk with the van, against it, over the lawns, or toward the street
const BYSTANDERS = ['jogger', 'dogWalker', 'mailCarrier'];

export function createPirates(def) {
  const P = CONFIG.pirates;
  // The 20 thieves in a shuffled order, the same every time the round is played.
  const rand = rng(90210);
  const order = [];
  for (const [type, t] of Object.entries(P.types)) for (let i = 0; i < t.count; i++) order.push(type);
  for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  return {
    def,
    kind: 'pirates',
    rand,
    order: order.slice(0, P.thieves),
    spawned: 0,                  // thieves that have appeared so far
    nextAt: null,                // where along the street the next ones appear (set on the first step)
    step: 0,                     // distance between appearances
    thieves: [],                 // on the street now
    bystanders: [],
    bystandersLeft: P.bystanders,
    nextBystander: null,
    parcels: [],                 // stolen parcels flying back to their porches
    multiplier: 1, best: 1,
    stopped: 0, escaped: 0,      // thieves hit, and thieves that got away
    thiefPoints: 0,
    innocents: 0,                // bystanders hit
    queued: false,
    ending: false,               // the last thief is dealt with: the round is winding up
    endTimer: 0,
    done: false,                 // time to stop
  };
}

const onScreen = (s, u, v, margin = 0) => {
  const x = screenX(s.cam, u, v), y = screenY(s.cam, v);
  return x > -margin && x < VW + margin && y > 19 - margin && y < VH + margin;
};

// --- thieves --------------------------------------------------------------------
function spawnThief(s, k) {
  const P = CONFIG.pirates, B = s.bonus, rand = B.rand;
  const type = B.order[B.spawned++];
  // From the porch of a house a little way ahead (or the nearest one there is).
  const ahead = lerp(P.spawnAhead[0], P.spawnAhead[1], rand()) + k * 40;
  const at = s.van.v + ahead;
  const house = s.world.houseAt(at) || s.world.houses.reduce((best, h) => (Math.abs(h.v0 - at) < Math.abs(best.v0 - at) ? h : best));
  const home = { u: house.porch.u0 + house.porch.depth / 2, v: (house.porch.v0 + house.porch.v1) / 2 };
  const path = type === 'scooter' ? (rand() < 0.5 ? 'with' : 'against') : PATHS[Math.floor(rand() * PATHS.length)];
  B.thieves.push({
    type, path, house, home,
    u: home.u - 6, v: clamp(at, house.porch.v0, house.porch.v1),
    dir: path === 'against' ? -1 : path === 'lawn' ? (rand() < 0.5 ? 1 : -1) : 1,       // which way along the street
    lane: path === 'lawn' ? LAWN() : path === 'street' ? GUTTER() : SIDEWALK(),          // where across the street it heads for
    speed: P.types[type].speed,
    state: 'run',                // run | tumble | down
    t: 0, step: 0, facing: -1, seen: false,
    turn: lerp(P.zigzagSeconds[0], P.zigzagSeconds[1], rand()),
    look: B.spawned,
  });
  s.events.push({ type: 'thief' });
}

function moveRunner(s, r, dt) {
  const P = CONFIG.pirates;
  if (r.type === 'zigzagger') {                 // changes its mind, unpredictably
    r.turn -= dt;
    if (r.turn <= 0) {
      const rand = s.bonus.rand;
      r.turn = lerp(P.zigzagSeconds[0], P.zigzagSeconds[1], rand());
      r.lane = [SIDEWALK(), LAWN(), LAWN() + 22, GUTTER()][Math.floor(rand() * 4)];
      if (rand() < 0.35) r.dir = -r.dir;
    }
  }
  const du = r.lane - r.u;
  const across = Math.sign(du) * Math.min(Math.abs(du), r.speed * P.acrossSpeed * dt);
  r.u += across;
  r.v += r.dir * r.speed * dt;
  r.facing = Math.abs(du) > 1 ? Math.sign(du) : r.dir > 0 ? -1 : 1;
  r.step += dt * (4 + r.speed / 12);
}

function updateThieves(s, dt) {
  const P = CONFIG.pirates, B = s.bonus;
  for (let i = B.thieves.length - 1; i >= 0; i--) {
    const t = B.thieves[i];
    t.t += dt;
    if (t.state === 'run') {
      moveRunner(s, t, dt);
      const visible = onScreen(s, t.u, t.v, 6);
      if (visible) t.seen = true;
      // Off the screen (or left far behind without ever being seen): gone for good.
      if ((t.seen && !onScreen(s, t.u, t.v, 14)) || t.v < s.van.v - 220) {
        B.thieves.splice(i, 1);
        B.escaped++;
        s.notice = { text: 'A THIEF GOT AWAY', color: '#ff8a7a', age: 0 };
        s.events.push({ type: 'deny' });
      }
    } else if (t.state === 'tumble') {
      t.v += t.dir * t.speed * 0.4 * dt * Math.max(0, 1 - t.t / P.tumbleSeconds);      // rolls to a stop
      t.step += dt * 16;
      if (t.t >= P.tumbleSeconds) { t.state = 'down'; t.t = 0; }
    } else if (t.v < s.van.v - 200) {
      B.thieves.splice(i, 1);                    // lying where they fell, long since passed
    }
  }
}

function hitThief(s, t) {
  const P = CONFIG.pirates, B = s.bonus;
  const points = P.types[t.type].points * B.multiplier;
  B.thiefPoints += points;
  B.stopped++;
  s.score.delivery += points;
  const at = { u: t.u, v: t.v, h: 20 };
  popup(s, `+${points}${B.multiplier > 1 ? ' *' + B.multiplier : ''}`, B.multiplier >= 3 ? '#ffe36a' : '#ffffff', at);
  B.multiplier = Math.min(P.maxMultiplier, B.multiplier + 1);
  B.best = Math.max(B.best, B.multiplier);
  t.state = 'tumble';
  t.t = 0;
  // The stolen parcel flies back to the porch it came from.
  B.parcels.push({ from: { u: t.u, v: t.v, h: 12 }, to: { u: t.home.u, v: t.home.v, h: t.house.porch.height }, t: 0 });
  burst(s, 10, { u: t.u, v: t.v, h: 10, life: 0.5, gravity: 220, floor: 0 }, { speed: 50, up: 90, colors: ['#ffe36a', '#ffffff', '#dcab66'], sizes: [1, 2] });
  s.shake = Math.max(s.shake, 0.12);
  s.events.push({ type: 'thiefHit', multiplier: B.multiplier });
}

// --- bystanders -----------------------------------------------------------------
function spawnBystander(s) {
  const P = CONFIG.pirates, B = s.bonus, rand = B.rand;
  const dir = rand() < 0.5 ? 1 : -1;
  B.bystandersLeft--;
  B.bystanders.push({
    type: BYSTANDERS[Math.floor(rand() * BYSTANDERS.length)],
    u: SIDEWALK() + (rand() - 0.5) * 4,
    v: s.van.v + (dir > 0 ? 190 : 280),          // walking away up the street, or coming toward the van
    dir, lane: SIDEWALK(), speed: P.bystanderSpeed,
    state: 'run', t: 0, step: 0, facing: dir > 0 ? -1 : 1, seen: false, look: B.bystandersLeft,
  });
}

function updateBystanders(s, dt) {
  const B = s.bonus;
  for (let i = B.bystanders.length - 1; i >= 0; i--) {
    const b = B.bystanders[i];
    b.t += dt;
    if (b.state === 'run') moveRunner(s, b, dt);
    else if (b.t > 1.4) { b.state = 'run'; b.t = 0; }          // picks themselves up and carries on
    if (onScreen(s, b.u, b.v, 6)) b.seen = true;
    if ((b.seen && !onScreen(s, b.u, b.v, 16)) || b.v < s.van.v - 220) B.bystanders.splice(i, 1);
  }
}

function resetMultiplier(s, at) {
  const B = s.bonus;
  if (B.multiplier > 1 && at) popup(s, 'MULTIPLIER LOST', '#c9c2d8', { ...at, h: (at.h || 0) + 10 }, 0.2);
  B.multiplier = 1;
}

function hitBystander(s, b) {
  const P = CONFIG.pirates, B = s.bonus;
  B.innocents++;
  s.score.penalties += P.bystanderPenalty;
  const at = { u: b.u, v: b.v, h: 20 };
  popup(s, `${P.bystanderPenalty} NOT A THIEF!`, '#ff8a7a', at);
  resetMultiplier(s, at);
  b.state = 'tumble';
  b.t = 0;
  s.shake = Math.max(s.shake, 0.15);
  s.events.push({ type: 'miss' });
}

// --- throwing and hits ------------------------------------------------------------
function updateThrowing(s, input, dt) {
  const T = CONFIG.throw, B = s.bonus, c = s.charge;
  s.throwCooldown = Math.max(0, s.throwCooldown - dt);
  if (c.active) {
    c.t = Math.min(1, c.t + dt / T.chargeSeconds);
    if (!input.held('Space')) {
      const p = throwPackage(s, c.t, null);
      p.pirate = true;                           // this package is looking for a thief
      s.events.push({ type: 'throw', power: c.t });
      c.active = false;
      c.t = 0;
      s.throwCooldown = CONFIG.pirates.reloadSeconds;
    }
    return;
  }
  // A press during the reload is remembered, so holding Space starts the next throw as soon as it can.
  if (input.pressed('Space')) B.queued = true;
  if (!input.held('Space')) B.queued = false;
  if (B.queued && s.throwCooldown <= 0) {
    B.queued = false;
    c.active = true;
    c.t = 0;
    c.delivery = null;
  }
}

function checkHits(s) {
  const P = CONFIG.pirates, B = s.bonus;
  const near = (p, o) => Math.abs(p.u - o.u) < P.hitAcross && Math.abs(p.v - o.v) < P.hitAlong && p.h < P.hitHeight;
  for (let i = s.packages.length - 1; i >= 0; i--) {
    const p = s.packages[i];
    if (!p.pirate || p.spent || (p.state !== 'flying' && p.state !== 'sliding')) continue;
    let hit = false;
    const thief = B.thieves.find((t) => t.state === 'run' && near(p, t));
    if (thief) { hitThief(s, thief); hit = true; }
    if (!hit) {
      const by = B.bystanders.find((b) => b.state === 'run' && near(p, b));
      if (by) { hitBystander(s, by); hit = true; }
    }
    if (hit) {
      p.spent = true;
      s.packages.splice(i, 1);
    }
  }
}

// A thrown package has come to rest having hit nobody: that is a miss.
export function piratesRest(s, p) {
  if (!p.pirate || p.spent) return;
  p.spent = true;
  resetMultiplier(s, { u: p.u, v: p.v, h: p.h + 6 });
}

export function updatePirates(s, input, dt) {
  const P = CONFIG.pirates, B = s.bonus;
  if (s.mode === 'driving') {
    updateThrowing(s, input, dt);
    // Thieves and bystanders appear at even steps along the street.
    if (B.nextAt === null) {
      const span = (s.world.finishV - s.van.v) * P.spawnSpan;
      B.step = span / P.thieves;
      B.nextAt = s.van.v + 60;
      B.nextBystander = s.van.v + span / (P.bystanders + 1);
      B.bystanderStep = span / (P.bystanders + 1);
    }
    // (None while the screen already has its fill: the turn waits, it is not lost.)
    let running = B.thieves.filter((t) => t.state === 'run').length;
    while (B.spawned < P.thieves && s.van.v >= B.nextAt && running < P.maxAtOnce) {
      const pair = B.spawned < P.thieves - 1 && running < P.maxAtOnce - 1 && B.rand() < P.pairChance;
      spawnThief(s, 0);
      if (pair) spawnThief(s, 1);
      running += pair ? 2 : 1;
      B.nextAt += B.step * (pair ? 2 : 1);
    }
    if (B.bystandersLeft > 0 && s.van.v >= B.nextBystander) {
      spawnBystander(s);
      B.nextBystander += B.bystanderStep;
    }
    // Every thief is dealt with: the round winds up.
    if (!B.ending && B.spawned >= P.thieves && !B.thieves.some((t) => t.state === 'run')) {
      B.ending = true;
      B.endTimer = P.endSeconds;
    }
  }

  updateThieves(s, dt);
  updateBystanders(s, dt);
  checkHits(s);

  // Stolen parcels flying home.
  for (let i = B.parcels.length - 1; i >= 0; i--) {
    const q = B.parcels[i];
    q.t += dt / P.returnSeconds;
    if (q.t >= 1) {
      placePackage(s, q.to.u, q.to.v, null);
      B.parcels.splice(i, 1);
      s.events.push({ type: 'setdown' });
    }
  }

  if (B.ending && !B.done) {
    B.endTimer -= dt;
    if (B.endTimer <= 0) B.done = true;
  }
}

// The round is over. Any thief still running (the van reached the end of the
// street first) has got away.
export function finishPirates(s) {
  const B = s.bonus;
  B.escaped += B.thieves.filter((t) => t.state === 'run').length;
}

// Where a parcel flying back to its porch is right now.
export function parcelPosition(q) {
  const t = q.t;
  return { u: lerp(q.from.u, q.to.u, t), v: lerp(q.from.v, q.to.v, t), h: lerp(q.from.h, q.to.h, t) + Math.sin(t * Math.PI) * 34 };
}
