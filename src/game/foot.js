// On-foot delivery: parking, walking, setting a package down, getting back in
// the van, and the neighbourhood dogs.

import { CONFIG } from '../config.js';
import { clamp } from '../util.js';
import { LAYOUT as L, rowOf, zoneAt } from './world.js';
import { placePackage } from './packages.js';
import { currentDelivery, porchOnScreen, resolveDelivery, popup } from './deliveries.js';
import { fragileShatter, successSparkle, dustPuff } from './particles.js';
import { gullSteals } from './gulls.js';
import { buryPackage } from './snow.js';
import { crowdDriver } from './walkers.js';

const { width: VW, height: VH } = CONFIG.view;

// P: stop the van at once and step out carrying the current package.
export function parkVan(s) {
  const van = s.van, d = currentDelivery(s);
  van.speed = 0;
  van.braking = true;
  s.charge.active = false;
  s.charge.t = 0;
  s.driver = {
    u: van.u + CONFIG.van.width / 2 + CONFIG.foot.exitOffset,
    v: van.v,
    facing: 'right',          // right | left | up | down
    step: 0,                  // walk animation phase
    moving: false,
    carrying: d && d.status === 'pending' ? d : null,
    stun: 0,
    stunBy: null,             // what stunned him last, if not a dog ('ghost' | 'mummy' | 'skeleton')
  };
  s.mode = 'onFoot';
  s.events.push({ type: 'door' });
}

function touchingVan(s, dr) {
  const van = s.van, m = CONFIG.foot.reenterMargin;
  return Math.abs(dr.u - van.u) < CONFIG.van.width / 2 + m && Math.abs(dr.v - van.v) < CONFIG.van.length / 2 + m;
}

function setDown(s, dr) {
  const d = dr.carrying;
  if (!porchOnScreen(s, d.house)) {
    s.notice = { text: 'THAT STOP IS NOT IN REACH FROM HERE', color: '#ffffff', age: 0 };
    s.events.push({ type: 'deny' });
    return;
  }
  const p = placePackage(s, dr.u, dr.v, d);
  dr.carrying = null;
  s.nextIdx++;
  const zone = zoneAt(d.house, p.u, p.v);
  const at = { u: p.u, v: p.v, h: p.h + 10 };
  s.events.push({ type: 'setdown' });
  if (d.fragile && zone !== 'porch') {
    p.state = 'broken';
    fragileShatter(s, p.u, p.v, p.h);
    resolveDelivery(s, d, 'broken', at);
  } else if (!buryPackage(s, p) && !gullSteals(s, d, zone, p)) {
    resolveDelivery(s, d, zone, at);
    if (zone === 'porch') successSparkle(s, p.u, p.v, p.h, d.fragile || s.streak >= 3);
  }
}

export function updateFoot(s, input, dt) {
  const dr = s.driver, F = CONFIG.foot;
  if (dr.stun > 0) {
    dr.stun = Math.max(0, dr.stun - dt);
    dr.moving = false;
    return;
  }
  const du = (input.held('ArrowRight') ? 1 : 0) - (input.held('ArrowLeft') ? 1 : 0);
  const dv = (input.held('ArrowUp') ? 1 : 0) - (input.held('ArrowDown') ? 1 : 0);
  const u0 = dr.u, v0 = dr.v;
  dr.moving = du !== 0 || dv !== 0;
  if (dr.moving) {
    const k = du && dv ? 0.78 : 1;
    dr.u += du * F.speedAcross * k * dt;
    dr.v += dv * F.speedAlong * k * dt;
    dr.facing = du > 0 ? 'right' : du < 0 ? 'left' : dv > 0 ? 'up' : 'down';
    const before = Math.floor(dr.step);
    dr.step += dt * 9;
    if (Math.floor(dr.step) !== before && (before & 1)) {
      dustPuff(s, dr.u, dr.v, 0, 1);
      s.events.push({ type: 'step' });
    }
  }

  // Stay on the street side of the houses and on screen.
  dr.v = clamp(dr.v, -2 * (s.cam.y + VH - 6), -2 * (s.cam.y + 34));
  // A haunted house stands further back, behind an iron fence: its yard can
  // only be entered and left through the gate at the front walk.
  const lot0 = s.world.houseAt(v0);
  let lot = s.world.houseAt(dr.v);
  const frontOf = (h) => (h ? h.front : L.frontU) - 3;
  const behind = (h, u) => !!h && !!h.fence && u > h.fence.u;
  if (lot !== lot0 && (behind(lot0, u0) || behind(lot, dr.u) || dr.u > frontOf(lot))) { dr.v = v0; lot = lot0; }
  if (lot && lot.fence && (u0 > lot.fence.u) !== (dr.u > lot.fence.u)
    && !(dr.v > lot.fence.gate.v0 && dr.v < lot.fence.gate.v1)) dr.u = u0;
  const shift = rowOf(dr.v) - s.cam.x;
  dr.u = clamp(dr.u, Math.max(3, 8 - shift), Math.min(frontOf(lot), VW - 8 - shift));
  crowdDriver(s, dr, u0, v0);

  if (input.pressed('Space') && dr.carrying) setDown(s, dr);

  if (touchingVan(s, dr)) {
    s.driver = null;
    s.mode = 'driving';
    s.van.braking = false;
    s.events.push({ type: 'door' });
  }
}

// --- dogs -------------------------------------------------------------------
// Each dog lives on one side of its house's front walk: 'right' (the side the
// van reaches first) or 'left' (the far side), as seen on screen. The route
// can fix the side; otherwise it is picked at random for each run.
export function createDogs(world, rand) {
  return world.houses.filter((h) => h.dog).map((h, i) => {
    const side = h.dogSide || (rand() < 0.5 ? 'left' : 'right');
    // The front walk is a line the dog never crosses: it keeps to the side of
    // the yard it lives on, however close the driver comes on the other side.
    const m = CONFIG.dog.walkwayMargin;
    const fence = side === 'right' ? { min: -Infinity, max: h.walk.v0 - m } : { min: h.walk.v1 + m, max: Infinity };
    const wanted = side === 'right' ? h.walk.v0 - 22 : h.walk.v1 + 22;
    const home = { u: L.lawnU0 + 24, v: clamp(clamp(wanted, h.v0 + 12, h.v1 - 12), fence.min, fence.max) };
    return {
      house: h, side, home, fence, u: home.u, v: home.v,
      state: 'idle',          // idle | chase | rest | return
      timer: 0, bark: 0, facing: -1, step: 0, moving: false,
      coat: i % 4,
    };
  });
}

const seen = (du, dv) => Math.hypot(du, dv * 0.5);   // distance as drawn on screen

function moveToward(dog, u, v, dt, pace = 1) {
  const D = CONFIG.dog;
  const du = u - dog.u, dv = v - dog.v, dist = seen(du, dv);
  if (dist < 2) { dog.moving = false; return true; }
  const u0 = dog.u, v0 = dog.v;
  dog.u += (du / dist) * D.speedAcross * pace * dt;
  dog.v += ((dv * 0.5) / dist) * D.speedAlong * pace * dt;
  dog.u = clamp(dog.u, L.roadRight + 3, L.frontU - 4);
  dog.v = clamp(dog.v, dog.fence.min, dog.fence.max);       // never across the front walk
  if (Math.abs(du) > 1) dog.facing = du > 0 ? 1 : -1;
  // Held at the walk with nowhere to go, it stands and barks instead of running on the spot.
  dog.moving = Math.abs(dog.u - u0) + Math.abs(dog.v - v0) > 0.05;
  if (dog.moving) dog.step += dt * 12;
  return false;
}

export function updateDogs(s, dt) {
  const D = CONFIG.dog;
  const dr = s.mode === 'onFoot' ? s.driver : null;
  for (const dog of s.dogs) {
    dog.timer = Math.max(0, dog.timer - dt);
    const reachable = !!dr && dr.u > L.roadRight - 6;       // dogs stay out of the road
    const dist = dr ? seen(dr.u - dog.u, dr.v - dog.v) : Infinity;
    switch (dog.state) {
      case 'idle':
        dog.moving = false;
        if (dr && Math.abs(dr.u - dog.u) > 1) dog.facing = dr.u > dog.u ? 1 : -1;
        if (reachable && dist < D.alertRadius && dog.timer <= 0) {
          dog.state = 'chase';
          dog.bark = 0;
        }
        break;
      case 'chase':
        if (!reachable || dist > D.giveUpRadius) { dog.state = 'return'; break; }
        moveToward(dog, dr.u, dr.v, dt);
        dog.bark -= dt;
        if (dog.bark <= 0) { dog.bark = 0.42; s.events.push({ type: 'bark' }); }
        if (dist < D.catchRadius && dr.stun <= 0) {
          dr.stun = CONFIG.foot.stunSeconds;
          dr.stunBy = null;
          dog.state = 'rest';
          dog.timer = D.restSeconds;
          dog.moving = false;
          s.shake = Math.max(s.shake, 0.15);
          s.events.push({ type: 'caught' });
          popup(s, 'WOOF! WOOF!', '#ffb02e', { u: dog.u, v: dog.v, h: 14 });
        }
        break;
      case 'rest':
        dog.moving = false;
        if (dog.timer <= 0) dog.state = 'return';
        break;
      case 'return':
        if (moveToward(dog, dog.home.u, dog.home.v, dt, 0.75)) {
          dog.state = 'idle';
          dog.timer = 1.5;
        }
        break;
    }
  }
}
