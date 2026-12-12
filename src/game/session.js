// One play-through of a route: owns all game state and advances it.
//
// Things that happen (throws, landings, crashes...) are pushed onto s.events
// so the caller can play sounds for them.

import { CONFIG } from '../config.js';
import { rng } from '../util.js';
import { LAYOUT as L, buildWorld, setCamera, zoneAt, parSeconds, screenY } from './world.js';
import { createVan, updateVan } from './van.js';
import { throwPackage, updatePackages } from './packages.js';
import {
  createDeliveries, createScore, currentDelivery, porchOnScreen,
  resolveDelivery, checkPassedHouses, closeOutDeliveries, popup,
} from './deliveries.js';
import { parkVan, updateFoot, createDogs, updateDogs } from './foot.js';
import { createTraffic, updateTraffic } from './traffic.js';
import { createTutor, updateTutor } from './lessons.js';
import { createGulls, updateGulls, gullSteals, gullBusy } from './gulls.js';
import { applyPatches } from './patches.js';
import { buryPackage } from './snow.js';
import { createBonus, updateBonusThrowing, bonusWindowBroken, bonusRest, updateResidents, updateWindowReminder } from './bonus.js';
import { updateGrenadeThrowing, updateGrenades, finishDemolition } from './demolition.js';
import { updateWrecking, swinging, finishWrecking } from './wrecking.js';
import { updatePirates, piratesRest, finishPirates } from './pirates.js';
import { createWalkers, updateWalkers } from './walkers.js';
import { planChases, createChase, updateChase, chasing } from './zombies.js';
import {
  updateParticles, landingPuff, wallChips, glassShatter, fragileShatter, successSparkle, exhaustPuff,
  stallSmoke, confetti, burst,
} from './particles.js';

export function createSession(route, seed = (Math.random() * 0x7fffffff) | 0) {
  const world = buildWorld(route);
  const rand = rng(seed);
  const s = {
    route, world, rand,
    fxRand: rng(seed ^ 0x5bd1e995),
    cam: { x: 0, y: 0 },
    time: 0,                 // seconds since the session was created
    clock: 0,                // route timer, stops at the finish line
    par: 0,
    // Parts of the game a route can start without and switch on later
    // (the tutorial level does this through its lessons).
    features: { throw: true, streak: true, park: true, timer: true, ...(route.features || {}) },
    tutor: createTutor(world),
    run: { level: 0, banked: 0 },   // level number and points from earlier levels (set by the caller)
    mode: 'driving',         // driving | onFoot | finishing | finished
    van: createVan(),
    driver: null,            // set while the driver is out of the van
    dogs: createDogs(world, rand),
    traffic: createTraffic(world),
    gulls: createGulls(world),
    bonus: createBonus(route),    // set on a bonus level, otherwise null
    walkers: { all: [], groups: [] },   // the crowd on the street (Haunted Hollow)
    chase: null,                  // zombie chases (Haunted Hollow)
    packages: [], particles: [], popups: [], events: [],
    charge: { active: false, t: 0, delivery: null },
    throwCooldown: 0,
    deliveries: createDeliveries(world, rand),
    nextIdx: 0,
    score: createScore(),
    streak: 0,
    shake: 0,
    notice: null,            // short message shown by the HUD
    puffTimer: 0,
  };
  if (route.zombies) {
    // Zombie chases must keep clear of the fragile deliveries. If this deal of
    // the packages leaves no room for them, deal again.
    let plan = planChases(world, s.deliveries, rand);
    for (let tries = 0; !plan && tries < 400; tries++) {
      s.deliveries = createDeliveries(world, rand);
      plan = planChases(world, s.deliveries, rand);
    }
    s.chase = createChase(plan || []);
  }
  s.walkers = createWalkers(world, rand);
  s.fx = makeFx(s);
  setCamera(s.cam, s.van.v);
  s.par = parSeconds(world, s.deliveries.filter((d) => d.fragile).length);
  if (!world.lessons.length) {
    notice(s, route.intro || `DELIVER ALL ${s.deliveries.length} PACKAGES TO CLEAR THE LEVEL`, '#ffe36a');
    s.notice.age = -2.5;                          // stays up a little longer than other notices
  }
  return s;
}

export function notice(s, text, color = '#ffffff') {
  s.notice = { text, color, age: 0 };
}

// What packages do to the world when they hit things or stop.
function makeFx(s) {
  const S = CONFIG.scoring;
  return {
    impact(p, kind, info) {
      if (kind === 'window' && s.bonus && s.bonus.kind === 'windows') {
        bonusWindowBroken(s, p, info);
      } else if (kind === 'window' && s.bonus) {           // other bonus rounds: it breaks, and that is all
        info.window.broken = true;
        info.house.sprite = null;
        glassShatter(s, info.house.front - 2, p.v, p.h + 3);
        s.events.push({ type: 'window' });
      } else if (kind === 'window') {
        info.window.broken = true;
        info.house.sprite = null;
        s.score.penalties += S.windowBreak;
        s.score.windows++;
        popup(s, `${S.windowBreak} WINDOW`, '#ff8a7a', { u: p.u, v: p.v, h: p.h + 8 });
        glassShatter(s, info.house.front - 2, p.v, p.h + 3);
        s.events.push({ type: 'window' });
        s.shake = Math.max(s.shake, 0.18);
      } else if (kind === 'wall') {
        wallChips(s, p.u, p.v, p.h + 2);
        s.events.push({ type: 'thud', power: 0.5 });
      } else if (kind === 'fence') {                       // a haunted house's iron fence: too low, too hard
        burst(s, 7, { u: p.u, v: p.v, h: p.h + 2, vu: -34, life: 0.35, gravity: 300, floor: 0 }, { speed: 40, up: 60, colors: ['#ffe36a', '#ffffff', '#8a8aa0'] });
        popup(s, 'FENCE!', '#c4c8e0', { u: p.u, v: p.v, h: p.h + 10 });
        s.events.push({ type: 'clang' });
      } else {
        if (!p.fragile && buryPackage(s, p)) { p.state = 'rest'; return; }     // gone into a snowbank
        const power = Math.min(1, info.speed / 260);
        landingPuff(s, p.u, p.v, p.h, power);
        if (info.speed > 45) s.events.push({ type: 'thud', power });
      }
      if (p.fragile && !p.byHand && p.state !== 'broken') {
        p.state = 'broken';
        fragileShatter(s, p.u, p.v, p.h);
        resolveDelivery(s, p.delivery, 'broken', { u: p.u, v: p.v, h: p.h + 6 });
      }
    },
    rest(p) {
      if (s.bonus && s.bonus.kind === 'pirates') { piratesRest(s, p); return; }
      if (s.bonus) { bonusRest(s, p); return; }
      const d = p.delivery;
      if (!d || d.status === 'done') return;
      const zone = zoneAt(d.house, p.u, p.v);
      if (gullSteals(s, d, zone, p)) return;          // a seagull settles this one
      resolveDelivery(s, d, zone, { u: p.u, v: p.v, h: p.h + 6 });
      if (zone === 'porch') successSparkle(s, p.u, p.v, p.h, s.streak >= 3);
    },
  };
}

function updateThrowing(s, input, dt) {
  const T = CONFIG.throw;
  s.throwCooldown = Math.max(0, s.throwCooldown - dt);
  const d = currentDelivery(s);
  const c = s.charge;
  if (c.active) {
    c.t = Math.min(1, c.t + dt / T.chargeSeconds);
    if (c.delivery !== d) {                      // its house scrolled away mid-charge
      c.active = false;
      c.t = 0;
    } else if (!input.held('Space')) {
      throwPackage(s, c.t, d);
      d.status = 'out';
      s.nextIdx++;
      s.events.push({ type: 'throw', power: c.t });
      c.active = false;
      c.t = 0;
      s.throwCooldown = T.cooldown;
    }
  } else if (input.pressed('Space') && s.throwCooldown <= 0) {
    if (!d) {
      notice(s, 'ALL PACKAGES OUT - HEAD FOR THE FINISH');
    } else if (!porchOnScreen(s, d.house)) {
      notice(s, 'NEXT STOP IS STILL AHEAD');
      s.events.push({ type: 'deny' });
    } else {
      c.active = true;
      c.t = 0;
      c.delivery = d;
    }
  }
}

const NO_KEYS = { held: () => false, pressed: () => false };

// The same input with Up and Down taken away.
const STEER_ONLY = (input) => ({
  held: (code) => code !== 'ArrowUp' && code !== 'ArrowDown' && input.held(code),
  pressed: (code) => input.pressed(code),
});

function updateDriving(s, input, dt) {
  const van = s.van;
  if (input.pressed('KeyP') && s.features.park) {
    if (chasing(s)) {                              // no getting out with a zombie on the bumper
      notice(s, 'NO TIME TO PARK - THE ZOMBIE IS RIGHT BEHIND YOU', '#9cff7a');
      s.events.push({ type: 'deny' });
    } else {
      parkVan(s);
      return;
    }
  }
  if (s.world.patches.length) applyPatches(s, dt);
  const grenades = s.bonus && s.bonus.kind === 'grenades', wrecking = s.bonus && s.bonus.kind === 'wrecking';
  // In the grenade and wrecking ball rounds the van (or crane truck) just cruises.
  updateVan(van, grenades || wrecking ? STEER_ONLY(input) : input, dt);
  const pirates = s.bonus && s.bonus.kind === 'pirates';
  if (wrecking) updateWrecking(s, input, dt);
  else if (grenades) updateGrenadeThrowing(s, input, dt);
  else if (pirates) { /* thrown from updatePirates, with the rest of that round */ }
  else if (s.bonus) updateBonusThrowing(s, input, dt);
  else if (s.features.throw) updateThrowing(s, input, dt);

  s.puffTimer -= dt * (0.4 + van.speed / CONFIG.van.cruiseSpeed);
  if (s.puffTimer <= 0 && van.stall <= 0) {
    s.puffTimer = 0.14;
    exhaustPuff(s, van.u - 5, van.v - CONFIG.van.length / 2 - 2);
  }
  if (van.stall > 0 && s.fxRand() < 0.35) stallSmoke(s, van.u, van.v + CONFIG.van.length / 2 - 8);

  if (pirates && s.bonus.done) {                 // every thief is dealt with: the round ends here
    s.mode = 'finishing';
    s.charge.active = false;
    s.events.push({ type: 'finish' });
    return;
  }
  if (van.v >= s.world.finishV) {
    s.mode = 'finishing';
    s.charge.active = false;
    s.events.push({ type: 'finish' });
    confetti(s, L.roadRight / 2, van.v + 30);
  }
}

function updateFinishing(s, dt) {
  const van = s.van;
  van.braking = true;
  van.speed = Math.max(0, van.speed - CONFIG.van.brake * 0.5 * dt);
  van.v += van.speed * dt;
  const wrecking = s.bonus && s.bonus.kind === 'wrecking';
  if (wrecking) updateWrecking(s, NO_KEYS, dt);              // let a swing in progress finish
  const inFlight = (s.bonus && s.bonus.kind === 'grenades' && s.bonus.grenades.length > 0) || (wrecking && swinging(s));
  const moving = inFlight || s.packages.some((p) => p.state === 'flying' || p.state === 'sliding');
  if (van.speed === 0 && !moving && !gullBusy(s)) {
    if (s.bonus && s.bonus.kind === 'grenades') finishDemolition(s);
    if (wrecking) finishWrecking(s);
    if (s.bonus && s.bonus.kind === 'pirates') finishPirates(s);
    closeOutDeliveries(s);
    s.mode = 'finished';
  }
}

export function updateSession(s, input, dt) {
  if (updateTutor(s, input, dt)) return;          // frozen while a tutorial card is up
  s.time += dt;
  if (s.features.timer && (s.mode === 'driving' || s.mode === 'onFoot')) s.clock += dt;

  if (s.mode === 'driving') updateDriving(s, input, dt);
  else if (s.mode === 'onFoot') updateFoot(s, input, dt);
  else if (s.mode === 'finishing') updateFinishing(s, dt);
  updateDogs(s, dt);
  updateTraffic(s, dt);
  updateWalkers(s, dt);
  updateChase(s, dt);
  updateGulls(s, dt);
  if (s.bonus && s.bonus.kind === 'windows') { updateResidents(s, dt); updateWindowReminder(s, dt); }
  if (s.bonus && s.bonus.kind === 'grenades') updateGrenades(s, dt);

  updatePackages(s, dt, s.fx);
  if (s.bonus && s.bonus.kind === 'pirates') updatePirates(s, input, dt);
  setCamera(s.cam, s.van.v);
  if (s.mode === 'driving') checkPassedHouses(s);

  // Forget packages that have scrolled well off the bottom of the screen.
  const limit = CONFIG.view.height + 40;
  for (let i = s.packages.length - 1; i >= 0; i--) {
    const p = s.packages[i];
    if (p.state !== 'flying' && p.state !== 'sliding' && screenY(s.cam, p.v) > limit) s.packages.splice(i, 1);
  }

  updateParticles(s, dt);
  for (let i = s.popups.length - 1; i >= 0; i--) {
    const pop = s.popups[i];
    pop.age += dt;
    if (pop.age > pop.life) s.popups.splice(i, 1);
  }
  if (s.notice && (s.notice.age += dt) > 2.2) s.notice = null;
  if (s.shake > 0) s.shake = Math.max(0, s.shake - dt);
}
