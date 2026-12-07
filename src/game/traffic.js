// Obstacles: cars parked at the curb, trash cans in the gutter, oncoming
// traffic in the left lane, surfers crossing the road (beach town) and groups
// of carolers singing in the road (Christmas village), and in farm country a
// slow tractor in our lane and loose chickens and pigs. A collision stalls the van and costs points, but
// never ends the route.

import { CONFIG } from '../config.js';
import { popup } from './deliveries.js';
import { crashDebris, dustPuff } from './particles.js';
import { LAYOUT as L } from './world.js';

export function createTraffic(world) {
  const T = CONFIG.traffic;
  const obstacles = [], triggers = [], crossers = [], tractors = [];
  const F = CONFIG.farm;
  for (const o of world.obstacles) {
    if (o.type === 'parkedCar') {
      obstacles.push({ kind: 'car', oncoming: false, u: T.parkedU, v: o.v, w: T.carWidth, len: T.carLength, color: o.color, hit: false });
    } else if (o.type === 'trashCan') {
      obstacles.push({ kind: 'can', u: T.trashCanU, v: o.v, w: T.trashCanSize, len: T.trashCanSize * 2, hit: false, vu: 0, vv: 0 });
    } else if (o.type === 'oncoming') {
      triggers.push({ v: o.v, color: o.color, speed: o.speed ?? T.oncomingSpeed, fired: false });
    } else if (o.type === 'tractor') {
      tractors.push({ v: o.v, fired: false });
    } else if (o.type === 'chicken' || o.type === 'pig') {
      const pig = o.type === 'pig', n = obstacles.length;
      obstacles.push({
        kind: o.type, u: 14 + ((n * 37) % 70), v: o.v, homeV: o.v,
        w: pig ? 10 : 5, len: pig ? 14 : 6, hit: false,
        facing: n & 1 ? 1 : -1, step: 0, timer: 0, tu: 0, tv: o.v, moving: false, heard: false, variant: n,
      });
    } else if (o.type === 'carolers') {
      const X = CONFIG.christmas;
      obstacles.push({ kind: 'carolers', u: X.carolersU, v: o.v, w: X.carolersWidth, len: X.carolersLength, hit: false, heard: false, variant: obstacles.length });
    } else if (o.type === 'surfer') {
      crossers.push({ v: o.v, dir: o.dir === 1 ? 1 : -1, lead: o.lead ?? CONFIG.beach.surferLead, fired: false });
    }
  }
  triggers.sort((a, b) => a.v - b.v);
  crossers.sort((a, b) => a.v - b.v);
  tractors.sort((a, b) => a.v - b.v);
  return { obstacles, triggers, crossers, tractors };
}

function overlaps(van, o, slackU, slackV) {
  return Math.abs(van.u - o.u) < (CONFIG.van.width + o.w) / 2 - slackU
    && Math.abs(van.v - o.v) < (CONFIG.van.length + o.len) / 2 - slackV;
}

function crash(s, o) {
  const C = CONFIG.collision, van = s.van;
  van.stall = C.stallSeconds;
  van.grace = C.stallSeconds + C.graceSeconds;
  van.speed = 0;
  o.hit = true;
  s.charge.active = false;
  s.charge.t = 0;
  s.score.penalties += CONFIG.scoring.collision;
  s.score.collisions++;
  s.shake = Math.max(s.shake, 0.35);
  popup(s, `${CONFIG.scoring.collision} CRASH!`, '#ff8a7a', { u: van.u, v: van.v + 10, h: 26 });
  crashDebris(s, (van.u + o.u) / 2, (van.v + o.v) / 2);
  s.events.push({ type: 'crash' });
  if (o.kind === 'can') {
    o.vu = 55;
    o.vv = 90;
  } else if (o.oncoming || o.kind === 'surfer') {
    o.wait = C.stallSeconds + 0.4;
  } else if (o.kind === 'chicken' || o.kind === 'pig') {
    o.fled = true;                      // it bolts for the verge and stays out of the road
    s.events.push({ type: o.kind === 'pig' ? 'oink' : 'cluck' });
  }
}

// Chickens dart about in short bursts and stop to peck; pigs amble from one
// side of the road to the other. Once hit, either one bolts for the verge.
function moveAnimal(s, o, dt) {
  const F = CONFIG.farm, rand = s.fxRand, pig = o.kind === 'pig';
  const gap = o.v - s.van.v;
  if (gap > F.wakeDistance || gap < -160) return;                    // far away: leave it be
  if (!o.heard && gap < 230 && gap > 0) { o.heard = true; s.events.push({ type: pig ? 'oink' : 'cluck' }); }
  let speed = pig ? F.pigSpeed : F.chickenSpeed;
  if (o.fled) {                                                      // off to the right-hand verge, at a run
    o.tu = L.sidewalkU0 + 6;
    o.tv = o.homeV;
    o.moving = o.u < o.tu - 1;
    speed *= pig ? 5 : 2.4;
  } else {
    o.timer -= dt;
    if (o.timer <= 0) {
      if (pig) {
        o.tu = o.tu > 48 ? 8 + rand() * 14 : 74 + rand() * 14;       // over to the other side
        o.tv = o.homeV + (rand() - 0.5) * 16;
        o.moving = true;
        o.timer = 6 + rand() * 3;
      } else if (o.moving) {                                         // stop and peck
        o.moving = false;
        o.timer = 0.4 + rand() * 0.9;
      } else {                                                       // dart somewhere new
        o.tu = 8 + rand() * 80;
        o.tv = o.homeV + (rand() - 0.5) * 30;
        o.moving = true;
        o.timer = 0.3 + rand() * 0.5;
      }
    }
  }
  if (!o.moving) return;
  const du = o.tu - o.u, dv = o.tv - o.v, dist = Math.hypot(du, dv * 0.5);
  if (dist < 1.5) { o.moving = false; if (pig && !o.fled) o.timer = 1 + rand() * 1.5; return; }
  o.u += (du / dist) * speed * dt;
  o.v += ((dv * 0.5) / dist) * speed * 2 * dt;
  if (Math.abs(du) > 0.5) o.facing = du > 0 ? 1 : -1;
  o.step += dt * (pig ? 6 : 12);
}

export function updateTraffic(s, dt) {
  const T = CONFIG.traffic, van = s.van, tr = s.traffic;

  // Oncoming cars appear ahead as the van reaches their trigger points.
  for (const t of tr.triggers) {
    if (t.fired || van.v < t.v) continue;
    t.fired = true;
    tr.obstacles.push({
      kind: 'car', oncoming: true, u: T.oncomingU, v: van.v + T.spawnAhead,
      w: T.carWidth, len: T.carLength, color: t.color, speed: t.speed, hit: false, wait: 0, honked: false,
    });
  }

  // Surfers set off across the road as the van comes near their crossing.
  const B = CONFIG.beach;
  tr.crossers.forEach((c, i) => {
    if (c.fired || van.v < c.v - c.lead) return;
    c.fired = true;
    tr.obstacles.push({
      kind: 'surfer', dir: c.dir, v: c.v,
      u: c.dir < 0 ? L.sidewalkU0 + 6 : L.parkU - 8,        // from the houses, or from the beach
      w: B.surferWidth, len: B.surferLength, hit: false, wait: 0, step: 0, variant: i,
    });
  });

  // A tractor pulls out ahead and crawls up our lane.
  const F = CONFIG.farm;
  for (const t of tr.tractors) {
    if (t.fired || van.v < t.v) continue;
    t.fired = true;
    tr.obstacles.push({ kind: 'tractor', u: F.tractorU, v: van.v + F.tractorAhead, w: F.tractorWidth, len: F.tractorLength, hit: false });
  }

  const vanStopped = s.mode === 'onFoot' || van.stall > 0;
  for (let i = tr.obstacles.length - 1; i >= 0; i--) {
    const o = tr.obstacles[i];
    if (o.oncoming) {
      if (o.wait > 0) o.wait -= dt;
      const gap = o.v - van.v;
      const inPath = Math.abs(van.u - o.u) < (CONFIG.van.width + o.w) / 2 + 2;
      const blocked = vanStopped && inPath && gap > 0 && gap < 95;   // waits behind a stopped van
      if (blocked && !o.honked) { o.honked = true; s.events.push({ type: 'honk' }); }
      o.braking = blocked || o.wait > 0;
      if (!o.braking) o.v -= o.speed * dt;
      if (gap < -420) { tr.obstacles.splice(i, 1); continue; }
    } else if (o.kind === 'surfer') {
      if (o.wait > 0) o.wait -= dt;
      else {
        o.u += o.dir * B.surferSpeed * dt;
        o.step += dt * 7;
      }
      if (o.u < L.parkU - 14 || o.u > L.lawnU0 + 2 || o.v < van.v - 300) { tr.obstacles.splice(i, 1); continue; }
    } else if (o.kind === 'tractor') {
      o.v += F.tractorSpeed * dt;
      const gap = o.v - van.v;
      if (gap < -420 || gap > 760) { tr.obstacles.splice(i, 1); continue; }
    } else if (o.kind === 'chicken' || o.kind === 'pig') {
      moveAnimal(s, o, dt);
    } else if (o.kind === 'carolers') {
      const gap = o.v - van.v;
      if (!o.heard && gap < 250 && gap > 0) { o.heard = true; s.events.push({ type: 'carol' }); }
      if (gap < 300 && gap > -140 && s.fxRand() < 0.05) {               // notes drifting up
        s.particles.push({
          u: o.u + (s.fxRand() - 0.5) * 16, v: o.v, h: 18, vu: (s.fxRand() - 0.5) * 10, vv: 0, vh: 16,
          gravity: 0, drag: 0, life: 1.1, age: 0, color: s.fxRand() < 0.5 ? '#ffe36a' : '#ffffff', fade: null, size: 2, floor: 0,
        });
      }
    } else if (o.kind === 'can' && (o.vu || o.vv)) {
      o.u += o.vu * dt;
      o.v += o.vv * dt;
      const sp = Math.hypot(o.vu, o.vv), loss = 260 * dt;
      if (sp <= loss) { o.vu = o.vv = 0; } else { o.vu *= (sp - loss) / sp; o.vv *= (sp - loss) / sp; }
      if (s.fxRand() < 0.3) dustPuff(s, o.u, o.v, 0, 1);
    }
    if (s.mode === 'driving' && van.stall <= 0 && van.grace <= 0 && !o.hit && overlaps(van, o, 2, 4)) crash(s, o);
  }
}
