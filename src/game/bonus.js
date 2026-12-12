// Bonus levels. A bonus level is a short street built from the houses of the
// territory just cleared, played under its own rules. This file builds that
// street and runs the 'windows' kind (Daydream Bonus Round: Window Break): throw at will, break
// windows for points, keep off the porches, and outrun the residents.

import { CONFIG } from '../config.js';
import { rng, clamp } from '../util.js';
import { LAYOUT as L, onPorch } from './world.js';
import { throwPackage } from './packages.js';
import { popup } from './deliveries.js';
import { glassShatter, successSparkle, crashDebris } from './particles.js';
import { createDemolition } from './demolition.js';
import { createWrecking } from './wrecking.js';
import { createPirates } from './pirates.js';

// Which bonus level fills the slot after `level`. Slots take the list in order
// and go round it again when it runs out.
export function bonusForLevel(bonuses, level) {
  if (!bonuses.length) return null;
  return bonuses[(level - 1) % bonuses.length];
}

// Does this finished level earn its bonus level?
export function earnsBonus(levelTotal) {
  return levelTotal >= CONFIG.bonus.unlockScore;
}

// The street for a bonus level: some of the territory's houses in a new order,
// with none of the territory's hazards. The window-smashing kind also gives
// every house three front windows.
export function makeBonusRoute(def, territory, level) {
  const rand = rng((territory.seed ?? 1) * 17 + level * 131 + 5);
  const pool = territory.houses.filter((h) => !h.building);          // houses only, no barns or silos
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const rules = { windows: CONFIG.bonus, grenades: CONFIG.demolition, wrecking: CONFIG.wrecking, pirates: CONFIG.pirates }[def.kind] || {};
  const values = { ...rules, packages: def.packages };     // numbers the card can quote
  // (A bonus street longer than the territory has houses takes them round again.)
  const picked = Array.from({ length: def.houses }, (_, i) => pool[i % pool.length]);
  const houses = picked.map((h, i) => {
    const copy = { ...h };
    for (const key of ['deliver', 'fragile', 'dog', 'gull', 'snowbank', 'fence']) delete copy[key];
    if (copy.haunted) copy.recess = 0;                       // (a haunted house keeps its looks, not its set-back)
    if (def.kind === 'windows') {
      // The door goes to one side so three windows fit along the front wall.
      const left = i % 2 === 0;
      delete copy.driveway;
      copy.porch = { ...(h.porch || {}), at: left ? 0.35 : 0.65 };
      copy.windows = left ? [0.1, 0.64, 0.9] : [0.1, 0.36, 0.9];
    }
    return copy;
  });
  return {
    id: `${def.id}-${territory.id}`,
    name: def.name,
    theme: territory.theme,
    seed: (territory.seed ?? 1) + 4441 * level,
    // The explanation card: a lesson with no position shows before anything
    // moves, and this one waits for Enter or Space.
    lessons: def.card ? [{
      title: def.card.title,
      subtitle: def.card.subtitle,
      text: def.card.text.map((line) => line.replace(/\{(\w+)\}/g, (_, key) => String(values[key] ?? '?'))),
      keys: ['Enter', 'Space'],
      tag: '',
      badge: 'BONUS',
      prompt: 'PRESS ENTER OR SPACE TO BEGIN',
    }] : [],
    // Nothing to carry and no clock. (The thief round has its own combo in place of streaks.)
    features: { park: false, timer: false, ...(def.kind === 'pirates' ? { streak: false } : {}) },
    bonus: def,
    houses,
    obstacles: [],
  };
}

// --- session state ------------------------------------------------------------
export function createBonus(route) {
  if (!route.bonus) return null;
  if (route.bonus.kind === 'grenades') return createDemolition(route.bonus);
  if (route.bonus.kind === 'wrecking') return createWrecking(route.bonus);
  if (route.bonus.kind === 'pirates') return createPirates(route.bonus);
  return {
    def: route.bonus,
    kind: 'windows',
    left: route.bonus.packages,                 // packages still to throw
    porches: 0,                                 // packages that ended up on a porch
    caught: 0,                                  // times a resident reached the van
    residents: [],
    said: false,                                // "no packages left" has been shown
    remind: 0,                                  // seconds the "break windows" reminder still has to show
    remindAt: CONFIG.bonus.reminderAfterHouses, // houses passed when it next shows, if no window is broken by then
  };
}

// Throwing in a bonus level: no delivery houses, just throw whenever you like
// while packages remain.
export function updateBonusThrowing(s, input, dt) {
  const T = CONFIG.throw, B = s.bonus, c = s.charge;
  s.throwCooldown = Math.max(0, s.throwCooldown - dt);
  if (c.active) {
    c.t = Math.min(1, c.t + dt / T.chargeSeconds);
    if (!input.held('Space')) {
      const p = throwPackage(s, c.t, null);
      p.bonus = true;
      B.left--;
      s.events.push({ type: 'throw', power: c.t });
      c.active = false;
      c.t = 0;
      s.throwCooldown = T.cooldown;
      if (B.left === 0) s.notice = { text: 'THAT WAS THE LAST PACKAGE - HEAD FOR THE FINISH', color: '#ffe36a', age: 0 };
    }
  } else if (input.pressed('Space') && s.throwCooldown <= 0) {
    if (B.left > 0) {
      c.active = true;
      c.t = 0;
      c.delivery = null;
    } else {
      s.notice = { text: 'NO PACKAGES LEFT - HEAD FOR THE FINISH', color: '#ffffff', age: 0 };
      s.events.push({ type: 'deny' });
    }
  }
}

// A player who has driven past the first few houses without breaking a window
// gets a flashing reminder of what the round is for, repeated every few houses
// until one breaks.
export function updateWindowReminder(s, dt) {
  const X = CONFIG.bonus, B = s.bonus;
  B.remind = Math.max(0, B.remind - dt);
  if (s.score.windows > 0 || B.left <= 0 || s.mode !== 'driving') { B.remind = 0; return; }
  const passed = s.world.houses.filter((h) => h.v1 < s.van.v).length;
  if (passed >= B.remindAt) {
    B.remind = X.reminderSeconds;
    B.remindAt = passed + X.reminderEveryHouses;
    s.events.push({ type: 'reminder' });
  }
}

// A package has smashed a window.
export function bonusWindowBroken(s, p, info) {
  const B = s.bonus, S = CONFIG.scoring, house = info.house;
  info.window.broken = true;
  house.sprite = null;
  p.scored = true;
  s.score.windows++;
  s.score.delivery += CONFIG.bonus.windowPoints;
  s.streak++;
  s.score.bestStreak = Math.max(s.score.bestStreak, s.streak);
  const at = { u: p.u, v: p.v, h: p.h + 8 };
  popup(s, `+${CONFIG.bonus.windowPoints} SMASH!`, '#ffe36a', at);
  const bonus = Math.min(S.streakCap, S.streakStep * (s.streak - 1));
  if (bonus > 0) {
    s.score.streakBonus += bonus;
    popup(s, `STREAK *${s.streak} +${bonus}`, '#7fe8ff', { ...at, h: at.h + 10 }, 0.25);
  }
  glassShatter(s, L.frontU - 2, p.v, p.h + 3);
  successSparkle(s, L.frontU - 4, p.v, p.h, s.streak >= 3);
  s.shake = Math.max(s.shake, 0.18);
  s.events.push({ type: 'window' });
  s.events.push({ type: 'smash', streak: s.streak });

  house.smashed = (house.smashed || 0) + 1;
  angerResident(s, house);
}

// A package has stopped. One that broke a window has already scored; any other
// ends the streak, and one lying on a porch costs points as well.
export function bonusRest(s, p) {
  if (p.scored) return;
  const house = s.world.houseAt(p.v);
  const landedOnPorch = !!house && onPorch(house, p.u, p.v);
  const at = { u: p.u, v: p.v, h: p.h + 6 };
  if (landedOnPorch) {
    s.bonus.porches++;
    s.score.penalties += CONFIG.bonus.porchPenalty;
    popup(s, `${CONFIG.bonus.porchPenalty} DELIVERED! OOPS`, '#ff8a7a', at);
    s.events.push({ type: 'miss' });
  } else {
    popup(s, 'NO WINDOW', '#c9c2d8', at);
  }
  if (s.streak >= 2) popup(s, 'STREAK LOST', '#c9c2d8', { ...at, h: at.h + 10 }, 0.25);
  s.streak = 0;
}

// --- residents ----------------------------------------------------------------
// The first broken window brings the resident out of the front door to chase
// the van. At the second they are too furious to run: they stop and yell.
function angerResident(s, house) {
  const X = CONFIG.bonus;
  let r = s.bonus.residents.find((x) => x.house === house);
  if (!r) {
    r = {
      house,
      u: L.frontU - 4, v: (house.door.v0 + house.door.v1) / 2,
      state: 'chase',          // chase | furious | caught | tired
      facing: -1, step: 0, moving: false, yell: 0,
      look: s.bonus.residents.length,
    };
    s.bonus.residents.push(r);
    s.events.push({ type: 'yell' });
  }
  if (house.smashed >= X.furiousAt && r.state !== 'furious') {
    r.state = 'furious';
    r.moving = false;
    r.yell = 0;
    s.events.push({ type: 'furious' });
    popup(s, 'FURIOUS!', '#ff6a3a', { u: r.u, v: r.v, h: 26 }, 0.15);
  }
}

const seen = (du, dv) => Math.hypot(du, dv * 0.5);        // distance as drawn on screen

export function updateResidents(s, dt) {
  const X = CONFIG.bonus, van = s.van;
  for (const r of s.bonus.residents) {
    r.facing = van.u < r.u ? -1 : 1;
    if (r.state === 'furious') {
      r.yell -= dt;
      if (r.yell <= 0 && Math.abs(van.v - r.v) < 320) { r.yell = 0.9; s.events.push({ type: 'yell' }); }
      continue;
    }
    if (r.state !== 'chase') continue;

    if (van.v - r.v > X.residentGiveUp || s.mode !== 'driving') {       // the van is long gone
      r.state = 'tired';
      r.moving = false;
      continue;
    }
    // Run for the van: down the yard to the road, then after it.
    const du = van.u - r.u, dv = van.v - r.v, dist = seen(du, dv);
    if (dist > 1) {
      r.u += (du / dist) * X.residentSpeedAcross * dt;
      r.v += ((dv * 0.5) / dist) * X.residentSpeedAlong * dt;
      r.u = clamp(r.u, 4, L.frontU - 3);
      r.step += dt * 11;
      r.moving = true;
    }
    const reach = Math.abs(van.u - r.u) < CONFIG.van.width / 2 + 3 && Math.abs(van.v - r.v) < CONFIG.van.length / 2 + 3;
    if (reach && van.stall <= 0 && van.grace <= 0) {
      const C = CONFIG.collision;
      van.stall = C.stallSeconds;
      van.grace = C.stallSeconds + C.graceSeconds;
      van.speed = 0;
      s.charge.active = false;
      s.charge.t = 0;
      s.bonus.caught++;
      s.score.collisions++;
      s.score.penalties += X.caughtPenalty;
      s.shake = Math.max(s.shake, 0.3);
      popup(s, `${X.caughtPenalty} CAUGHT!`, '#ff8a7a', { u: van.u, v: van.v + 10, h: 26 });
      crashDebris(s, (van.u + r.u) / 2, (van.v + r.v) / 2);
      s.events.push({ type: 'crash' });
      s.events.push({ type: 'yell' });
      r.state = 'caught';                        // they have said their piece
      r.moving = false;
    }
  }
}
