// Patches lying on the road: sand drifts (beach town) drag the van down to a
// crawl, and sheets of ice (Christmas village) make it slide. Called before the
// van is moved each step, so the van knows what it is driving on.

import { CONFIG } from '../config.js';
import { spawn } from './particles.js';

function under(s, kind) {
  const van = s.van;
  for (const p of s.world.patches) {
    if (p.kind !== kind) continue;
    const du = (van.u - p.u) / (p.ru + 4), dv = (van.v - p.v) / p.rv;
    if (du * du + dv * dv < 1) return true;
  }
  return false;
}

export function applyPatches(s, dt) {
  const van = s.van, rand = s.fxRand;
  const inSand = under(s, 'sand'), onIce = under(s, 'ice');

  if (inSand) {
    const B = CONFIG.beach;
    if (van.speed > B.driftSpeed) van.speed = Math.max(B.driftSpeed, van.speed - B.driftDrag * dt);
    if (van.speed > 6 && rand() < 0.6) {
      spawn(s, {
        u: van.u + (rand() - 0.5) * 16, v: van.v - CONFIG.van.length / 2 + rand() * 8, h: 1,
        vu: (rand() - 0.5) * 30, vv: -20 - rand() * 30, vh: 20 + rand() * 25,
        gravity: 160, life: 0.45, color: rand() < 0.5 ? '#ead8a2' : '#d6c187',
      });
    }
  }
  if (onIce && van.speed > 6 && Math.abs(van.slide) > 12 && rand() < 0.5) {     // sliding sideways
    spawn(s, {
      u: van.u - Math.sign(van.slide) * 10, v: van.v - 14 + rand() * 28, h: 1,
      vu: -van.slide * 0.4, vv: -10, vh: 12 + rand() * 14, gravity: 120, life: 0.4,
      color: rand() < 0.5 ? '#ffffff' : '#cfe6f4',
    });
  }

  if (inSand && !van.inSand) s.events.push({ type: 'sand' });
  if (onIce && !van.onIce) s.events.push({ type: 'ice' });
  van.inSand = inSand;
  van.onIce = onIce;
}
