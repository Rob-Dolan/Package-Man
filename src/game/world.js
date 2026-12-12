// Turns route data into the street the game plays on: house geometry,
// scoring zones, scenery positions, and the world-to-screen projection.

import { CONFIG } from '../config.js';
import { clamp, even, rng, vnoise } from '../util.js';

const W = CONFIG.world;

// Street cross-section boundaries (u), derived from config. Most of it is the
// same on every street, but a route can set its houses further back from the
// road (`setback`) and move the camera to keep them in view (`anchorX`), so
// frontU, fenceU and anchorX are set for the street in play by applyLayout().
// Only one street is ever in play at a time.
export const LAYOUT = (() => {
  const roadRight = W.laneWidth * 2;
  const sidewalkU0 = roadRight + W.curbWidth;
  const lawnU0 = sidewalkU0 + W.sidewalkWidth;
  return { roadRight, sidewalkU0, lawnU0, frontU: 0, houseDepth: 76, fenceU: 0, parkU: -22, anchorX: CONFIG.view.anchorX };
})();

export function applyLayout(route) {
  LAYOUT.frontU = LAYOUT.lawnU0 + W.frontYardDepth + (route?.setback || 0);
  LAYOUT.fenceU = LAYOUT.frontU + LAYOUT.houseDepth + W.backyardDepth;
  LAYOUT.anchorX = route?.anchorX ?? CONFIG.view.anchorX;
}
applyLayout(null);

const HOUSE_DEFAULTS = {
  lot: 150, body: 96, stories: 1,
  wall: '#ead9b0', material: 'siding', trim: '#f6f1e4', door: '#7b2d26', accent: null,
  roof: 'gableSide', roofColor: '#7a3b34',
  deck: '#b98f62', walk: 'stone', lawn: 0,
};
const ROOF_RISE = { gableSide: 16, gableFront: 18, hip: 14, flat: 0 };

// --- projection -------------------------------------------------------------
// World (u, v, h) to screen. Rows are snapped first so the whole scene moves in
// step with the camera and nothing shimmers while scrolling.
export const rowOf = (v) => Math.round(-0.5 * v);
export const screenX = (cam, u, v) => Math.round(u) + rowOf(v) - cam.x;
export const screenY = (cam, v, h = 0) => rowOf(v) - Math.round(h) - cam.y;

export function setCamera(cam, vanV) {
  cam.y = rowOf(vanV) - CONFIG.view.anchorY;
  cam.x = cam.y + CONFIG.view.anchorY - LAYOUT.anchorX;
}

// --- themes -------------------------------------------------------------------
// A route's `theme` restyles the street: what grows in the yards and what lies
// across the road. The renderer (render/ground.js) has the matching colours.
const SCENERY = {
  suburb: { yard: ['oak', 'pine', 'birch', 'oak'], field: ['oak', 'pine', 'birch', 'bush', 'bush'], far: 'park' },
  beach: { yard: ['palm', 'palm', 'bush', 'grass'], field: ['palm', 'grass', 'grass', 'bush', 'grass'], far: 'beach' },
  snow: { yard: ['snowpine', 'snowpine', 'bare', 'snowpine'], field: ['snowpine', 'bare', 'snowpine', 'snowman', 'bare'], far: 'park' },
  farm: { yard: ['oak', 'birch', 'oak', 'haybale'], field: ['haybale', 'oak', 'bush', 'haybale', 'cow'], far: 'fields' },
  haunted: { yard: ['autumn', 'dead', 'autumn', 'dead'], field: ['autumn', 'dead', 'leafpile', 'tombstone', 'pumpkin'], far: 'graveyard' },
};

// Beach theme: where the sea meets the sand across the road (u gets smaller
// toward the water).
export const shoreU = (v) => -104 + 14 * Math.sin(v / 120) + 5 * Math.sin(v / 41);

// --- park scenery on the far side of the street (shared with the renderer) --
export const parkPathCenter = (v) => -84 + 30 * Math.sin(v / 150) + 10 * Math.sin(v / 47);
export const parkPond = (u, v) => (u < -44 ? vnoise(u / 64 + 31.7, v / 128 + 9.3) : 0);
export const POND_LEVEL = 0.72;

// Haunted Hollow: the full moon, reflected in the graveyard pond. One spot per
// stretch of street, where the pond is deepest (null if that stretch has no pond).
export const MOON_CELL = 460;
const moonSpots = new Map();
export function moonSpot(cell) {
  if (!moonSpots.has(cell)) {
    let best = null, depth = POND_LEVEL + 0.07;
    for (let v = cell * MOON_CELL + 60; v <= (cell + 1) * MOON_CELL - 60; v += 20) {
      for (let u = -70; u >= -210; u -= 14) {
        const d = parkPond(u, v);
        if (d > depth) { depth = d; best = { u, v }; }
      }
    }
    moonSpots.set(cell, best);
  }
  return moonSpots.get(cell);
}

// --- world building ---------------------------------------------------------
export function buildWorld(route) {
  applyLayout(route);
  const rand = rng(route.seed ?? 1);
  const houses = [];
  const lots = [];             // the stretch of street each entry of route.houses takes up
  const buildings = [];        // barns, silos and the like standing on lots of their own
  let v = W.startGap;

  route.houses.forEach((raw, index) => {
    if (raw.building) {
      // Not a house: a farm building on its own lot. It is scenery only.
      const lot = raw.lot ?? 150;
      lots.push({ v0: v, v1: v + lot });
      buildings.push({
        kind: raw.building, silo: !!raw.silo, variant: index,
        u: LAYOUT.lawnU0 + (raw.back ?? 110), v: even(v + (raw.at ?? 0.2) * lot),
      });
      v += lot;
      return;
    }
    const def = { ...HOUSE_DEFAULTS, ...raw };
    const v0 = v, v1 = v + def.lot;
    // A haunted house stands further back from the road than its neighbours.
    const front = LAYOUT.frontU + (raw.recess ?? (raw.haunted ? CONFIG.haunted.recess : 0));
    const bv0 = even(v0 + (def.lot - def.body) / 2);
    const bv1 = bv0 + def.body;

    // The porch type sets its size: width along the street, depth out from the wall.
    const porchDef = { at: 0.5, type: 'standard', rail: true, ...(raw.porch || {}) };
    const size = CONFIG.porches[porchDef.type];
    if (!size) throw new Error(`Route "${route.id}", house ${index}: unknown porch type "${porchDef.type}"`);
    const pv0 = clamp(even(bv0 + porchDef.at * def.body - size.width / 2), bv0 + 2, bv1 - size.width - 2);
    const porch = {
      type: porchDef.type,
      v0: pv0, v1: pv0 + size.width,
      u0: front - size.depth, depth: size.depth,
      rail: porchDef.rail, deck: def.deck, height: 3,
    };

    const doorC = even((porch.v0 + porch.v1) / 2);
    const door = { v0: doorC - 6, v1: doorC + 6 };
    const walk = { v0: door.v0 - 2, v1: door.v1 + 2, style: def.walk };

    let driveway = null;
    if (def.driveway === 'near') driveway = { v0: bv0 + 4, v1: bv0 + 32 };
    if (def.driveway === 'far') driveway = { v0: bv1 - 32, v1: bv1 - 4 };

    const overlaps = (a0, a1, b) => b && a0 < b.v1 + 3 && a1 > b.v0 - 3;
    const windows = (raw.windows || [0.15, 0.85])
      .map((f) => {
        const c = clamp(even(bv0 + f * def.body), bv0 + 12, bv1 - 12);
        return { v0: c - 8, v1: c + 8, h0: 11, h1: 24, broken: false };
      })
      .filter((w) => !overlaps(w.v0, w.v1, door) && !overlaps(w.v0, w.v1, driveway));

    // An iron fence across the front yard, with a gate at the front walk.
    const fence = raw.fence === 'iron'
      ? { u: LAYOUT.lawnU0 + CONFIG.haunted.fenceBack, v0: v0 + 2, v1: v1 - 2, height: CONFIG.haunted.fenceHeight, gate: { v0: walk.v0 - 2, v1: walk.v1 + 2 } }
      : null;

    houses.push({
      index, def, v0, v1, bv0, bv1, front, fence,
      bodyLen: def.body,
      depth: LAYOUT.houseDepth,
      wallH: def.stories === 2 ? 46 : 30,
      roof: { type: def.roof, rise: ROOF_RISE[def.roof] ?? 16, color: def.roofColor },
      porch, door, walk, driveway, windows,
      deliver: !!raw.deliver,
      dog: !!raw.dog,
      gull: !!raw.gull,
      snowbank: !!raw.snowbank,
      dogSide: raw.dog === 'left' || raw.dog === 'right' ? raw.dog : null,   // null: picked at random each run
      deliveryIndex: -1,
      haunted: !!raw.haunted,
      sprite: null,          // cached drawing, cleared when a window breaks
    });
    lots.push({ v0, v1 });
    v = v1;
  });

  const lastHouseV = v;
  const finishV = even(lastHouseV + W.finishGap);
  const endV = finishV + W.endGap;
  const startLineV = even(W.vanStartV + 70);

  const deliveries = houses.filter((h) => h.deliver);
  deliveries.forEach((h, i) => { h.deliveryIndex = i; });

  const obstacles = (route.obstacles || []).map((o) => {
    const lot = lots[o.house];
    return { ...o, v: even(lot.v0 + o.along * (lot.v1 - lot.v0)) };
  });

  // Sand drifts and sheets of ice lie on the road itself: an oval patch
  // filling one lane, or (lane: 'both') the whole road.
  const lane = W.laneWidth;
  const PATCH_KIND = { sandDrift: 'sand', ice: 'ice' };
  const patches = obstacles.filter((o) => PATCH_KIND[o.type]).map((o) => ({
    kind: PATCH_KIND[o.type],
    v: o.v,
    u: o.lane === 'both' ? lane : o.lane === 'left' ? lane / 2 : lane * 1.5,
    ru: o.lane === 'both' ? lane - 4 : lane / 2 - 3,
    rv: (o.length ?? 84) / 2,
  }));
  const drifts = patches.filter((p) => p.kind === 'sand');
  const theme = SCENERY[route.theme] ? route.theme : 'suburb';

  // Tutorial cards, in the order the van reaches them.
  const lessons = (route.lessons || []).map((l) => {
    const lot = l.house == null ? null : lots[l.house];
    return { ...l, v: lot ? even(lot.v0 + (l.along ?? 0) * (lot.v1 - lot.v0)) : 0 };
  }).sort((a, b) => a.v - b.v);

  function houseAt(vv) {
    let lo = 0, hi = houses.length - 1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      const h = houses[mid];
      if (vv < h.v0) hi = mid - 1;
      else if (vv >= h.v1) lo = mid + 1;
      else return h;
    }
    return null;
  }

  return {
    route, theme, houses, deliveries, obstacles, lessons, patches, drifts,
    decor: buildDecor(houses, rand, lastHouseV, endV, theme, buildings),
    startLineV, finishV, endV, lastHouseV,
    length: finishV - W.vanStartV,
    houseAt,
  };
}

function buildDecor(houses, rand, lastHouseV, endV, theme, buildings) {
  const out = [];
  for (const b of buildings) out.push(b);
  const S = SCENERY[theme];
  const pick = (list) => list[(rand() * list.length) | 0];
  const tree = (type, u, v) => out.push({ kind: 'tree', type, variant: (rand() * 4) | 0, u: Math.round(u), v: even(v) });

  for (const h of houses) {
    for (const t of h.def.trees || []) tree(t.type, t.u, h.v0 + t.at * (h.v1 - h.v0));
    out.push({ kind: 'mailbox', house: h, u: LAYOUT.lawnU0 + 3, v: h.walk.v1 + 8 });
    if (rand() < 0.75) {
      tree(pick(S.yard), h.front + h.depth + 16 + rand() * 24, h.v0 + 4 + rand() * 12);
    }
  }

  // Open fields before the first house and after the last one.
  const field = (from, to) => {
    for (let v = from; v < to; v += 26 + rand() * 30) {
      tree(pick(S.field), LAYOUT.lawnU0 + 14 + rand() * 170, v);
    }
  };
  field(-240, W.startGap - 24);
  field(lastHouseV + 24, endV);

  if (S.far === 'fields') {
    // Farmland across the road: hay bales and cattle out in the fields.
    for (let v = -300; v < endV; v += 34 + rand() * 40) {
      const u = LAYOUT.parkU - 16 - rand() * 190;
      tree(pick(['haybale', 'haybale', 'cow', 'cow', 'bush']), u, v);
    }
  } else if (S.far === 'beach') {
    // The beach across the street: umbrellas, towels and surfboards on the dry sand.
    for (let v = -300; v < endV; v += 16 + rand() * 20) {
      const shore = shoreU(v);
      const u = LAYOUT.parkU - 8 - rand() * (LAYOUT.parkU - 16 - shore);
      if (u < shore + 10) continue;
      const kind = pick(['umbrella', 'umbrella', 'towel', 'towel', 'board', 'grass']);
      if (kind === 'grass') tree('grass', u, v);
      else out.push({ kind, variant: (rand() * 5) | 0, u: Math.round(u), v: even(v) });
    }
  } else {
    // Park across the street (in Haunted Hollow, a graveyard).
    const parkTrees = theme === 'snow' ? ['snowpine', 'snowpine', 'bare', 'snowman', 'snowpine']
      : theme === 'haunted' ? ['tombstone', 'tombstone', 'dead', 'tombstone', 'autumn', 'tombstone', 'dead']
        : ['oak', 'oak', 'pine', 'birch', 'bush'];
    for (let v = -300; v < endV; v += 20 + rand() * 22) {
      const u = LAYOUT.parkU - 12 - rand() * 200;
      if (parkPond(u, v) > POND_LEVEL - 0.08) continue;
      if (Math.abs(u - parkPathCenter(v)) < 13) continue;
      tree(pick(parkTrees), u, v);
    }
  }

  // Street furniture (a country road has none).
  if (theme === 'farm') {
    out.sort((a, b) => a.v - b.v);
    return out;
  }
  // (At night there are more lamps, so the road is never wholly dark.)
  const lampGap = theme === 'haunted' ? CONFIG.night.lampEvery : 330;
  for (let v = 130; v < endV; v += lampGap) {
    out.push({ kind: 'lamp', u: LAYOUT.sidewalkU0 + 2, v: even(v) });
    out.push({ kind: 'lamp', u: -7, v: even(v + lampGap / 2) });
  }
  for (let v = 300; v < endV; v += 610) out.push({ kind: 'bench', u: -11, v: even(v) });
  for (let v = 470; v < endV; v += 780) out.push({ kind: 'hydrant', u: LAYOUT.sidewalkU0 + 3, v: even(v) });

  out.sort((a, b) => a.v - b.v);
  return out;
}

// --- scoring zones ----------------------------------------------------------
// Where a package came to rest, relative to a delivery house.
// Is this spot on the house's porch? A package half over an open edge of the
// deck (the street side or either end) counts: it is sitting on the porch.
export function onPorch(house, u, v) {
  const p = house.porch, o = CONFIG.package.porchOverhang;
  return u >= p.u0 - o && u <= house.front + 1 && v >= p.v0 - o && v <= p.v1 + o;
}

export function zoneAt(house, u, v) {
  const p = house.porch;
  if (onPorch(house, u, v)) return 'porch';
  // (Behind an iron fence, only what lands inside the fence counts.)
  const yardU = house.fence ? house.fence.u : LAYOUT.lawnU0;
  if (u >= yardU && u < p.u0 && v >= house.walk.v0 && v <= house.walk.v1) return 'walkway';
  if (u >= yardU && u <= house.front + 1 && v >= house.v0 && v <= house.v1) {
    // Distance to the porch as the eye sees it (v is drawn at half scale).
    const du = u < p.u0 ? p.u0 - u : 0;
    const dv = v < p.v0 ? p.v0 - v : v > p.v1 ? v - p.v1 : 0;
    if (Math.hypot(du, dv * 0.5) <= CONFIG.scoring.lawnNearRadius) return 'lawn';
  }
  return 'miss';
}

// Height of the ground a package or the driver stands on.
export function groundHeight(world, u, v) {
  if (u < LAYOUT.lawnU0) return 0;
  const h = world.houseAt(v);
  return h && onPorch(h, u, v) ? h.porch.height : 0;
}

// Par for the whole route, or (fromV given) for the rest of it from that point.
export function parSeconds(world, fragileCount, fromV = null) {
  const P = CONFIG.par;
  const override = P.overrideSeconds[world.route.id];
  if (override && fromV == null) return override;
  const distance = fromV == null ? world.length : world.finishV - fromV;
  const drifts = world.drifts.filter((d) => fromV == null || d.v > fromV).length;
  // (parExtra: a route's own allowance, for example for long walks up farm driveways.)
  return Math.round(distance / CONFIG.van.cruiseSpeed + P.secondsPerFragile * fragileCount
    + CONFIG.beach.driftParSeconds * drifts + P.bufferSeconds + (world.route.parExtra || 0));
}
