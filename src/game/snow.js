// Snowbanks (Christmas village). A house flagged `snowbank` has deep snow piled
// on either side of its front walk. A package that lands in it sinks out of
// sight and the delivery scores nothing. The shovelled walk and the porch are
// safe.

import { CONFIG } from '../config.js';
import { LAYOUT as L } from './world.js';
import { resolveDelivery } from './deliveries.js';
import { burst } from './particles.js';

// The two mounds at a house, as ovals on the ground: { u, v, ru, rv }.
// (The ground renderer draws exactly these, so what you see is what swallows.)
export function bankShapes(house) {
  const u0 = L.lawnU0 + 9, u1 = house.porch.u0 - 2 - CONFIG.package.porchOverhang;      // clear of the porch edge
  const u = (u0 + u1) / 2, ru = (u1 - u0) / 2, rv = 15;
  return [
    { u, v: house.walk.v0 - 3 - rv, ru, rv },
    { u, v: house.walk.v1 + 3 + rv, ru, rv },
  ];
}

export const inBank = (bank, u, v) => {
  const du = (u - bank.u) / bank.ru, dv = (v - bank.v) / bank.rv;
  return du * du + dv * dv < 1;
};

// The snowbank house whose mound covers this spot, if any.
export function snowbankAt(world, u, v) {
  if (u < L.lawnU0 || u > L.frontU) return null;
  const house = world.houseAt(v);
  if (!house || !house.snowbank) return null;
  return bankShapes(house).some((b) => inBank(b, u, v)) ? house : null;
}

// Does the next house have snowbanks (for the HUD hint)?
export const hasSnowbank = (house) => !!house.snowbank;

// The package vanishes into the snow. Returns true if it was swallowed.
export function buryPackage(s, p) {
  if (!p.delivery || p.delivery.status === 'done' || !snowbankAt(s.world, p.u, p.v)) return false;
  const i = s.packages.indexOf(p);
  if (i >= 0) s.packages.splice(i, 1);
  burst(s, 14, { u: p.u, v: p.v, h: 2, life: 0.6, gravity: 240, floor: 0 },
    { speed: 34, up: 70, colors: ['#ffffff', '#e4edf6', '#c9d8ea'], sizes: [1, 2, 2] });
  resolveDelivery(s, p.delivery, 'buried', { u: p.u, v: p.v, h: 10 });
  return true;
}
