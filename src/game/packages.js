// Package physics: the throw, flight, bounces off the ground, house walls and
// windows, sliding, and coming to rest.
//
// `fx` receives what happens so the session can score it and play effects:
//   fx.impact(p, kind, info)  kind: 'ground' | 'wall' | 'window' | 'fence'
//   fx.rest(p)                the package has stopped moving

import { CONFIG } from '../config.js';
import { LAYOUT as L, groundHeight, onPorch } from './world.js';
import { lerp } from '../util.js';

const HALF = 3;   // half the package's footprint

export function throwPackage(s, charge, delivery) {
  const T = CONFIG.throw, van = s.van;
  const p = {
    u: van.u + CONFIG.van.width / 2 + 3,
    v: van.v + 6,
    h: T.releaseHeight,
    vu: lerp(T.tap.out, T.full.out, charge),
    vv: van.speed * T.inheritForward,
    vh: lerp(T.tap.up, T.full.up, charge),
    spin: 0,
    spinRate: 9 + charge * 12,
    charge,                     // how hard it was thrown, 0..1 (1 = top speed)
    state: 'flying',            // flying | sliding | rest | broken
    fragile: !!delivery?.fragile,
    delivery,
    byHand: false,
    touched: false,             // has hit anything yet
    age: 0,
    restAge: 0,
  };
  s.packages.push(p);
  return p;
}

// A package set down by hand: no flight, it simply rests where it is put.
export function placePackage(s, u, v, delivery) {
  const p = {
    u, v, h: groundHeight(s.world, u, v),
    vu: 0, vv: 0, vh: 0, spin: 0, spinRate: 0,
    charge: 0, state: 'rest', fragile: !!delivery?.fragile, delivery,
    byHand: true, touched: true, age: 0, restAge: 0,
  };
  s.packages.push(p);
  return p;
}

export function updatePackages(s, dt, fx) {
  for (const p of s.packages) {
    p.age += dt;
    if (p.state === 'flying' || p.state === 'sliding') stepPackage(s, p, dt, fx);
    else p.restAge += dt;
  }
}

// A package that stops on the ground with part of it over a porch it is not on
// is shifted clear, so it never looks as if it is on a porch that it does not
// score for. (The move is at most a couple of pixels.)
function settleBesidePorch(world, p) {
  const house = world.houseAt(p.v);
  if (!house || onPorch(house, p.u, p.v)) return;
  const po = house.porch, o = CONFIG.package.porchOverhang;
  const alongside = p.v >= po.v0 - o && p.v <= po.v1 + o;            // level with the porch front
  const abreast = p.u >= po.u0 - o && p.u <= house.front + 1;         // level with one of its ends
  if (alongside && p.u < po.u0 - o && p.u > po.u0 - o - HALF) p.u = po.u0 - o - HALF;
  else if (abreast && p.v < po.v0 - o && p.v > po.v0 - o - HALF) p.v = po.v0 - o - HALF;
  else if (abreast && p.v > po.v1 + o && p.v < po.v1 + o + HALF) p.v = po.v1 + o + HALF;
  else if (p.u > po.u0 - o - HALF && p.u < po.u0 - o && p.v > po.v0 - o - HALF && p.v < po.v1 + o + HALF) {
    p.u = po.u0 - o - HALF;                                           // off one of the street-side corners
  }
}

function stepPackage(s, p, dt, fx) {
  const T = CONFIG.throw, K = CONFIG.package, world = s.world;
  let nh = p.h;

  if (p.state === 'flying') {
    p.vh -= T.gravity * dt;
    p.spin += p.spinRate * dt;
    nh = p.h + p.vh * dt;
  } else {
    const speed = Math.hypot(p.vu, p.vv), loss = K.slideFriction * dt;
    if (speed <= loss) {
      p.vu = p.vv = 0;
      settleBesidePorch(world, p);
      p.state = 'rest';
      fx.rest(p);
      return;
    }
    const keep = (speed - loss) / speed;
    p.vu *= keep;
    p.vv *= keep;
    p.spin += speed * 0.02 * dt;
  }
  let nu = p.u + p.vu * dt, nv = p.v + p.vv * dt;

  // The iron fence across a haunted house's front yard: anything lower than
  // its top is stopped by it, so only a lob gets over.
  const lot = world.houseAt(nv);
  if (lot && lot.fence && p.vu > 0 && nv >= lot.fence.v0 && nv <= lot.fence.v1) {
    const line = lot.fence.u - HALF;
    if (p.u <= line && nu > line && nh < lot.fence.height) {
      nu = line;
      p.vu = -p.vu * CONFIG.haunted.fenceBounce;
      p.vv *= 0.5;
      p.spinRate *= 0.5;
      fx.impact(p, 'fence', { house: lot, speed: Math.abs(p.vu) });
      p.touched = true;
      if (p.state === 'broken') { p.u = nu; p.v = nv; p.h = nh; return; }
    }
  }

  // Front wall of a house (and any window in it).
  const front = (lot ? lot.front : L.frontU) - HALF;
  if (p.vu > 0 && p.u <= front && nu > front) {
    const hs = lot;
    if (hs && nv >= hs.bv0 && nv <= hs.bv1) {
      // Any window on any house breaks, but only under a top-speed throw.
      // (In a window-smashing bonus level any throw will do.)
      const hard = p.bonus || p.charge >= K.windowBreakCharge;
      // From the far lane a top-speed throw arrives low, so any hit that is
      // still in flight and below the top of the window counts.
      const win = hard && p.state === 'flying'
        && hs.windows.find((w) => !w.broken && nv >= w.v0 - 1 && nv <= w.v1 + 1 && nh <= w.h1);
      nu = front;
      p.vu = -p.vu * (win ? K.windowBounce : K.wallBounce);
      p.vv *= 0.6;
      p.spinRate *= 0.6;
      fx.impact(p, win ? 'window' : 'wall', { house: hs, window: win, speed: Math.abs(p.vu) });
      p.touched = true;
      if (p.state === 'broken') { p.u = nu; p.v = nv; p.h = nh; return; }
    }
  }

  // Past the house fronts: side walls, then the back fence.
  if (nu > L.frontU) {
    const hs = world.houseAt(nv);
    if (hs && nv >= hs.bv0 && nv <= hs.bv1 && nu > hs.front && nu < hs.front + hs.depth) {
      nv = p.v;
      p.vv = -p.vv * 0.3;
    }
    if (nu > L.fenceU - HALF) {
      nu = L.fenceU - HALF;
      p.vu = -Math.abs(p.vu) * K.fenceBounce;
    }
  }
  if (nu < L.parkU + 6) {           // low wall across the street
    nu = L.parkU + 6;
    p.vu = Math.abs(p.vu) * 0.3;
  }

  // The lip of a porch: a package still in the air clips it and hops up onto
  // the deck, but one that is only sliding along the ground is stopped by it.
  // (A sliding package is stopped when its leading side reaches the porch, so
  // it comes to rest beside the deck and never half over it.)
  let gh = groundHeight(world, nu, nv);
  const ghOld = groundHeight(world, p.u, p.v);
  if (p.state === 'sliding' && gh <= ghOld) {
    gh = Math.max(gh, groundHeight(world, nu + Math.sign(p.vu) * HALF, nv), groundHeight(world, nu, nv + Math.sign(p.vv) * HALF));
  }
  if (gh > ghOld && nh < gh - 0.5) {
    if (p.state === 'flying') {
      nh = gh;
    } else {
      nu = p.u;
      nv = p.v;
      p.vu *= -0.2;
      p.vv *= 0.5;
      gh = ghOld;
    }
  }

  if (p.state === 'flying') {
    if (nh <= gh && p.vh < 0) {
      nh = gh;
      const speed = -p.vh;
      fx.impact(p, 'ground', { speed, first: !p.touched });
      p.touched = true;
      if (p.state === 'broken') { p.u = nu; p.v = nv; p.h = nh; p.vu = p.vv = p.vh = 0; return; }
      if (speed > K.minBounceSpeed) {
        p.vh = speed * K.bounceUp;
        p.vu *= K.bounceKeep;
        p.vv *= K.bounceKeep;
      } else {
        p.vh = 0;
        p.state = 'sliding';
      }
    }
  } else if (gh < p.h - 0.5) {
    p.state = 'flying';             // slid off the porch
    p.vh = 0;
  } else {
    nh = gh;
  }

  p.u = nu;
  p.v = nv;
  p.h = nh;
}
