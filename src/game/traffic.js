// Obstacles: cars parked at the curb, trash cans in the gutter, oncoming
// traffic in the left lane, surfers crossing the road (beach town) and groups
// of carolers singing in the road (Christmas village). A collision stalls the van and costs points, but
// never ends the route.

import { CONFIG } from '../config.js';
import { popup } from './deliveries.js';
import { crashDebris, dustPuff } from './particles.js';
import { LAYOUT as L } from './world.js';

export function createTraffic(world) {
  const T = CONFIG.traffic;
  const obstacles = [], triggers = [], crossers = [];
  for (const o of world.obstacles) {
    if (o.type === 'parkedCar') {
      obstacles.push({ kind: 'car', oncoming: false, u: T.parkedU, v: o.v, w: T.carWidth, len: T.carLength, color: o.color, hit: false });
    } else if (o.type === 'trashCan') {
      obstacles.push({ kind: 'can', u: T.trashCanU, v: o.v, w: T.trashCanSize, len: T.trashCanSize * 2, hit: false, vu: 0, vv: 0 });
    } else if (o.type === 'oncoming') {
      triggers.push({ v: o.v, color: o.color, speed: o.speed ?? T.oncomingSpeed, fired: false });
    } else if (o.type === 'carolers') {
      const X = CONFIG.christmas;
      obstacles.push({ kind: 'carolers', u: X.carolersU, v: o.v, w: X.carolersWidth, len: X.carolersLength, hit: false, heard: false, variant: obstacles.length });
    } else if (o.type === 'surfer') {
      crossers.push({ v: o.v, dir: o.dir === 1 ? 1 : -1, lead: o.lead ?? CONFIG.beach.surferLead, fired: false });
    }
  }
  triggers.sort((a, b) => a.v - b.v);
  crossers.sort((a, b) => a.v - b.v);
  return { obstacles, triggers, crossers };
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
  }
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
