// Seagulls (beach town).
//
// A seagull sits on the mailbox of a house flagged `gull`. A package that comes
// to rest on that house's lawn or walkway is out in the open: the gull swoops
// down and carries it off, and the delivery scores nothing. A package on the
// porch is safe. A driver on foot who walks close scares the gull away for good.

import { CONFIG } from '../config.js';
import { LAYOUT as L } from './world.js';
import { resolveDelivery } from './deliveries.js';
import { spawn } from './particles.js';

const seen = (du, dv) => Math.hypot(du, dv * 0.5);        // distance as drawn on screen

export function createGulls(world) {
  return world.houses.filter((h) => h.gull).map((h) => ({
    house: h,
    u: L.lawnU0 + 4, v: h.walk.v1 + 8, h: 11,              // on top of the mailbox
    state: 'perch',          // perch | swoop | carry | flee | gone
    facing: -1,
    target: null,            // the package it is after
    cargo: null,             // { fragile } once it has one
  }));
}

const perchedAt = (s, house) => s.gulls.find((g) => g.house === house && g.state === 'perch');

// Is there a seagull watching this house?
export function gullWatching(s, house) {
  return !!perchedAt(s, house);
}

// Called when a package stops at a delivery house. Returns true if a seagull
// is going for it, in which case the delivery is settled when the gull arrives.
export function gullSteals(s, delivery, zone, p) {
  if (zone !== 'walkway' && zone !== 'lawn') return false;
  const gull = perchedAt(s, delivery.house);
  if (!gull) return false;
  gull.state = 'swoop';
  gull.target = p;
  delivery.status = 'out';
  s.events.push({ type: 'gull' });
  return true;
}

function flyOff(gull, dt) {
  const speed = CONFIG.beach.gullFlySpeed;
  gull.u -= speed * dt;                  // out over the beach
  gull.v += speed * 0.7 * dt;
  gull.h += 34 * dt;
  gull.facing = -1;
  if (gull.u < -120 || gull.h > 150) gull.state = 'gone';
}

export function updateGulls(s, dt) {
  const B = CONFIG.beach;
  const dr = s.mode === 'onFoot' ? s.driver : null;
  for (const gull of s.gulls) {
    switch (gull.state) {
      case 'perch':
        if (dr) gull.facing = dr.u > gull.u ? 1 : -1;
        if (dr && seen(dr.u - gull.u, dr.v - gull.v) < B.gullScareRadius) {
          gull.state = 'flee';
          s.events.push({ type: 'gull' });
          for (let i = 0; i < 4; i++) {
            spawn(s, { u: gull.u, v: gull.v, h: gull.h, vu: (s.fxRand() - 0.5) * 40, vv: (s.fxRand() - 0.5) * 60, vh: 20, gravity: 60, life: 0.6, color: '#f6f6f2' });
          }
        }
        break;
      case 'swoop': {
        const p = gull.target;
        const du = p.u - gull.u, dv = p.v - gull.v, dh = p.h + 4 - gull.h;
        const dist = Math.hypot(du, dv, dh);
        gull.facing = du > 0 ? 1 : -1;
        const move = B.gullSwoopSpeed * dt;
        if (dist <= move) {
          const at = { u: p.u, v: p.v, h: p.h + 8 };
          const i = s.packages.indexOf(p);
          if (i >= 0) s.packages.splice(i, 1);
          gull.cargo = { fragile: p.fragile };
          gull.target = null;
          gull.state = 'carry';
          resolveDelivery(s, p.delivery, 'stolen', at);
        } else {
          gull.u += (du / dist) * move;
          gull.v += (dv / dist) * move;
          gull.h += (dh / dist) * move;
        }
        break;
      }
      case 'carry':
      case 'flee':
        flyOff(gull, dt);
        break;
    }
  }
}

// A seagull is in the middle of taking a package (the route cannot be closed
// out until it has settled that delivery).
export const gullBusy = (s) => s.gulls.some((g) => g.state === 'swoop');
