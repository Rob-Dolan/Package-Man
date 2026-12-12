// The ground layer: road, sidewalks, lawns, walkways, yards, and whatever the
// route's theme puts across the street and behind the houses (a park and woods
// in the suburbs, a beach and dunes in the beach town, and all of it under snow
// in the Christmas village, and pasture, crops and gravel in farm country). It is drawn per pixel into
// cached tiles the first time each part of the street scrolls into view.
//
// Low walls, hedges and fences are painted here too. A vertical face of height
// h standing at (u, v) lands on the ground pixel (u + h, v + 2h), which is how
// the functions below find the face a ground pixel is hidden behind.

import { CONFIG } from '../config.js';
import { LAYOUT as L, parkPathCenter, parkPond, POND_LEVEL, shoreU, moonSpot, MOON_CELL } from '../game/world.js';
import { hash2, vnoise, mod } from '../util.js';
import { makeCanvas } from './pixel.js';

const TILE = 128;

// Pack #rrggbb into the 32-bit value an ImageData buffer expects.
function pack(hex) {
  const n = parseInt(hex.slice(1), 16);
  return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
}
const packAll = (list) => list.map(pack);

const C = Object.fromEntries(Object.entries({
  asphalt: '#4d515e', asphaltDark: '#454956', asphaltLight: '#5b5f6c', patch: '#414551', patchEdge: '#383c47',
  gutter: '#3b3e49', dash: '#ead781', dashDim: '#cfbd6e', white: '#eceadf', checkDark: '#2a2c36',
  curbFace: '#b3aea2', curbTop: '#e6e2d6',
  walk: '#cdc8bb', walkDark: '#c0bbad', walkLight: '#dad6cb', walkJoint: '#a7a294',
  wallFace: '#8f6c57', wallJoint: '#6b4f40', wallCap: '#b8967a', wallCapHi: '#d3b496',
  park: '#5cab48', parkDark: '#52a040', parkLight: '#68b752', parkTuft: '#3f8736', parkHi: '#8fd06a',
  water: '#3f8ac9', waterDeep: '#3276b4', waterHi: '#8ecbf0', waterEdge: '#6fb5e4',
  sand: '#dccb92', sandDark: '#c9b77c',
  path: '#d9c592', pathDark: '#c9b47f', pathEdge: '#b39d6a',
  yard: '#479040', yardTuft: '#39793a', yardHi: '#72b458',
  foundation: '#3b3a3f', underPorch: '#34332f',
  drive: '#bebeb8', driveJoint: '#9f9f98', driveStain: '#a3a39c', driveEdge: '#a9a9a2',
  mulch: '#6b4a34', mulchDark: '#583c2a', leaf: '#3f8a3c',
  hedgeTop: '#4c9a46', hedgeHi: '#6cba58', hedgeFace: '#2f6f38', hedgeMid: '#3b8440', hedgeDark: '#255a30',
  picket: '#f2efe6', picketShade: '#cfcbc0',
  patioA: '#c7b9a2', patioB: '#b6a78f',
  coping: '#e3e8ea', pool: '#4aa9e0', poolHi: '#9bdcf6', poolShade: '#348cc6',
  soil: '#6e4b33', soilDark: '#5a3c29', veg: '#58a844', vegHi: '#e2553c', planter: '#a8763f',
  fence: '#b28c5e', fenceDark: '#9a7750', fenceGap: '#7a5c3c', fencePost: '#8a6844', fenceTop: '#cfae80',
  woodsShadow: '#1f4a2e', woodsGap: '#1d4429',
}).map(([k, v]) => [k, pack(v)]));

// Beach theme colours.
const B = Object.fromEntries(Object.entries({
  sand: '#ead8a2', sandLight: '#f4e8bd', sandDark: '#d6c187', shell: '#fff6e4',
  wet: '#c8b07a', wetDark: '#b79d68',
  foam: '#f6fcff', foamShade: '#cdeaf4', shallow: '#72d2d6', sea: '#3fa8c8', seaDark: '#3697bb',
  seaDeep: '#2c86b2', seaHi: '#aeeaf0',
  tuft: '#7dad4c', tuftDark: '#5c8c3a', tuftHi: '#a6cc68',
  scrub: '#9bb45c', scrubDark: '#86a04c',
  plank: '#c8a676', plankDark: '#b08e60', plankJoint: '#8f7048', plankHi: '#dcbf92',
  wallFace: '#cdbf9e', wallJoint: '#a89a7a', wallCap: '#e6dcc0', wallCapHi: '#f3ecd6',
  roadSand: '#cdb98a', roadSandDark: '#b8a476',
}).map(([k, v]) => [k, pack(v)]));

// Snow theme colours.
const S = Object.fromEntries(Object.entries({
  snow: '#f3f7fb', snowHi: '#ffffff', snowShade: '#dde7f1', snowBlue: '#c6d6e8', snowDeep: '#aebfd6',
  slush: '#a9b3bf', slushDark: '#8e98a6',
  ice: '#bfe2f1', iceHi: '#f2fbff', iceDark: '#9fcbe0', iceEdge: '#d4ecf5',
  rink: '#cfe9f3', rinkLine: '#eaf7fc', rinkDark: '#b4d6e6',
  path: '#b7b0a4', pathDark: '#a39c90',
  shrub: '#3f7a4a', firDark: '#1f4a3a', fir: '#2c6a4c', firGap: '#17382e',
}).map(([k, v]) => [k, pack(v)]));

// Farm theme colours.
const F = Object.fromEntries(Object.entries({
  grass: '#74ad4c', grassDark: '#629a40', grassLight: '#88c05c', tuft: '#4f8a36', dry: '#a9b65a',
  dirt: '#b08a5a', dirtDark: '#94724a', dirtLight: '#c6a374',
  gravel: '#c8bfad', gravelDark: '#a69d8c', gravelLight: '#dcd5c7',
  wheat: '#e2c25e', wheatDark: '#c9a746', wheatHi: '#f2dc86',
  corn: '#5b9a3c', cornDark: '#467f30', cornHi: '#7ab850',
  plow: '#8a6240', plowDark: '#73502f',
  rail: '#9a7850', railDark: '#6f5436',
}).map(([k, v]) => [k, pack(v)]));

// Haunted Hollow colours. (The night itself is added afterwards, in render/night.js.)
const H = Object.fromEntries(Object.entries({
  grass: '#6f7c40', grassAlt: '#677438', grassDark: '#58652f', grassHi: '#8a9650',
  dry: '#8a8444', dryAlt: '#807a3e',
  grave: '#5c6c3c', graveDark: '#50603a', graveTuft: '#42522e',
  water: '#27407a', waterDeep: '#1f3468', waterHi: '#6a8ad0', waterEdge: '#3a5a8a',
  moon: '#fbf6d8', moonEdge: '#d8d8c0',
  mud: '#5a4a3a', mudDark: '#4a3c30',
  fenceBase: '#22202a',
  bare: '#3a2c26', bareGap: '#241e1e',
}).map(([k, v]) => [k, pack(v)]));
const LEAVES = packAll(['#c8742a', '#a8522a', '#d8a23a', '#8a3a22']);
const AUTUMN_WOODS = [
  packAll(['#7a3a1e', '#b0562a', '#e08a34']),
  packAll(['#6a4a22', '#a07a2a', '#d8b03e']),
  packAll(['#5a2a22', '#8a3a26', '#b8522e']),
];

let TH = 'suburb';          // theme of the world being drawn

const LAWNS = [
  packAll(['#4f9c3f', '#58a748', '#3c7f33', '#7dc45e']),
  packAll(['#7ea64c', '#88b054', '#638b3d', '#a8c870']),
  packAll(['#3f8d49', '#489852', '#2f7340', '#6bb864']),
];
const WALKS = {
  stone: packAll(['#bfb8a8', '#9f988a', '#d0cabc']),
  brick: packAll(['#b56a50', '#8c4c39', '#c88068']),
  slate: packAll(['#8f96a3', '#6f7684', '#a5acb8']),
  gravel: packAll(['#c8bfad', '#a69d8c', '#dcd5c7']),
  plank: packAll(['#c8a676', '#94764e', '#dcbf92']),
};
const FLOWERS = packAll(['#e8493c', '#f4d03a', '#f08ab0', '#f6f2e6', '#9a6ad0']);
const WOODS = [
  packAll(['#245a34', '#2f7040', '#46904e']),
  packAll(['#2a6030', '#3a7c38', '#56a046']),
  packAll(['#215338', '#2b6a46', '#3e8858']),
];

// Darker, slightly bluer version of a packed colour (for cast shadows).
const darkCache = new Map();
function dark(c) {
  let d = darkCache.get(c);
  if (d === undefined) {
    const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
    d = (0xff000000 | (Math.round(b * 0.8) << 16) | (Math.round(g * 0.7) << 8) | Math.round(r * 0.66)) >>> 0;
    darkCache.set(c, d);
  }
  return d;
}

// --- regions ----------------------------------------------------------------
function road(w, u, v, n) {
  const ds = v - w.startLineV, df = v - w.finishV;
  if (ds >= 0 && ds < 6 && u >= 3 && u < L.roadRight - 3) return C.white;
  if (df >= 0 && df < 24) return (((u >> 3) + Math.floor(df / 8)) & 1) ? C.white : C.checkDark;
  if (u < 2 || u >= L.roadRight - 2) return TH === 'farm' ? F.dirtDark : C.gutter;
  if (TH === 'farm') {                  // a country road: dirt creeping in from the verges
    const e = Math.min(u - 2, L.roadRight - 3 - u);
    if (e < 6 && n < 80 - e * 13) return n < 24 ? F.dirtDark : F.dirt;
  }
  // sand drifts and sheets of ice lying across the road
  for (const d of w.patches) {
    const dv = (v - d.v) / d.rv;
    if (dv < -1.25 || dv > 1.25) continue;
    const du = (u - d.u) / d.ru;
    const q = du * du + dv * dv + (vnoise(u / 7 + d.v, v / 13) - 0.5) * 0.55;
    if (d.kind === 'ice') {
      if (q < 0.85) {
        if (mod(v - u * 2, 46) < 3 || hash2(u >> 3, v >> 4) < 9) return S.iceHi;      // glare streaks
        return n < 26 ? S.iceDark : S.ice;
      }
      if (q < 1.05 && n < 170) return S.iceEdge;
      continue;
    }
    if (q < 0.8) {
      if (mod(v + (u >> 1), 9) < 2) return B.sandDark;
      return n > 232 ? B.sandLight : B.sand;
    }
    if (q < 1.05 && n < 150) return n < 60 ? B.roadSandDark : B.roadSand;
  }
  if (TH === 'snow') {                  // ploughed snow and slush along the edges
    const e = Math.min(u - 2, L.roadRight - 3 - u);
    if (e < 4) return n < 60 ? S.snowShade : S.snow;
    if (e < 10 && n < 120 - e * 11) return n < 30 ? S.slushDark : S.slush;
  }
  if (TH === 'haunted') {               // fallen leaves blown to the edges of the road
    const e = Math.min(u - 2, L.roadRight - 3 - u);
    if (e < 9 && n < 84 - e * 9) return LEAVES[n & 3];
    if (n < 3) return LEAVES[(u + v) & 3];
  }
  if (TH === 'beach') {                 // sand dusting the edges of the road
    const e = Math.min(u - 2, L.roadRight - 3 - u);
    if (e < 7 && n < 76 - e * 10) return n < 20 ? B.roadSandDark : B.roadSand;
  }
  if (u >= 47 && u < 49 && mod(v, 56) < 30) return n < 30 ? C.dashDim : C.dash;
  // occasional repair patches
  const ph = hash2((u >> 5) + 91, Math.floor(v / 96) * 7 + 13);
  if (ph < 24) {
    const lu = u & 31, lv = mod(v, 96), a = 4 + (ph & 7), b = 12 + (ph & 15);
    if (lu >= a && lu < a + 17 && lv >= b && lv < b + 42) {
      return lu === a || lv < b + 2 || n < 24 ? C.patchEdge : C.patch;
    }
  }
  if (n < 22) return C.asphaltDark;
  if (n > 240) return C.asphaltLight;
  return C.asphalt;
}

// --- snow theme ---------------------------------------------------------------
function snow(u, v, n) {
  if (n < 3) return S.snowHi;
  const t = vnoise(u / 26 + 1.9, v / 52 + 6.3);        // soft drifts
  if (t > 0.7) return S.snowHi;
  if (t < 0.3) return n < 90 ? S.snowBlue : S.snowShade;
  return n < 26 ? S.snowShade : S.snow;
}

// --- farm theme ---------------------------------------------------------------
function pasture(tone, u, v, n) {
  if (n < 9) return F.tuft;
  if (n > 248) return F.grassLight;
  if (tone === 1 && vnoise(u / 18 + 3.1, v / 34 + 8.2) > 0.55) return F.dry;      // a sun-baked patch
  return vnoise(u / 34 + 6.6, v / 70 + 2.4) > 0.55 ? F.grassDark : F.grass;
}

// Crops across the road and behind the houses, in blocks along the street
// with a dirt track between them. `du` runs across the rows.
function crops(du, v, n) {
  const block = Math.floor(v / 380), lv = mod(v, 380);
  if (lv < 12) return n < 60 ? F.dirtDark : F.dirt;                  // the track between two fields
  const row = mod(du, 7) < 3;
  switch (mod(block, 3)) {
    case 0: return n > 236 ? F.wheatHi : row ? F.wheat : F.wheatDark;
    case 1: return n > 240 ? F.cornHi : row ? F.corn : F.cornDark;
    default: return row ? F.plow : F.plowDark;
  }
}

function verge(n) {                     // the strip between road and yards: dirt, gravel and weeds
  if (n < 36) return F.tuft;
  if (n < 110) return F.dirtLight;
  return n > 230 ? F.gravel : F.dirt;
}

// --- haunted theme --------------------------------------------------------------
// An autumn lawn: tired grass under drifts of fallen leaves.
function autumnLawn(tone, u, v, n) {
  const drift = vnoise(u / 14 + 4.2, v / 30 + 1.7);
  if (n < (drift > 0.64 ? 150 : drift > 0.48 ? 40 : 9)) return LEAVES[hash2(u * 3, v * 5) & 3];
  if (n > 248) return H.grassHi;
  if (tone === 1) return ((u - L.lawnU0) >> 3) & 1 ? H.dry : H.dryAlt;
  return ((u - L.lawnU0) >> 3) & 1 ? H.grass : H.grassAlt;
}

// The graveyard across the street: rough grass, a pond with the moon in it.
function graveyard(u, v, n) {
  const pond = parkPond(u, v);
  if (pond > POND_LEVEL) {
    if (pond < POND_LEVEL + 0.014) return H.waterEdge;
    const m = moonSpot(Math.floor(v / MOON_CELL));
    if (m) {
      const dx = (u - m.u) - 0.5 * (v - m.v), dy = 0.5 * (v - m.v), q = dx * dx + dy * dy;
      if (q < 54) return mod(v, 8) < 2 && q > 12 ? H.waterHi : q < 34 ? H.moon : H.moonEdge;      // the moon, cut by ripples
      // its light, broken up on the water toward the viewer
      if (dy > 0 && dy < 26 && mod(v, 10) < 3 && Math.abs(dx + ((v >> 3) & 3) - 1) < 7 - dy * 0.24) return H.moonEdge;
    }
    if (hash2(u >> 2, v >> 2) < 20 && ((u + (v >> 1)) & 3) < 2 && (v & 6) === 0) return H.waterHi;
    return pond > POND_LEVEL + 0.07 ? H.waterDeep : H.water;
  }
  if (pond > POND_LEVEL - 0.03) return n < 40 ? H.mudDark : H.mud;
  const d = Math.abs(u - parkPathCenter(v));
  if (d < 6) return d > 4.6 ? C.pathEdge : n < 30 ? C.pathDark : C.path;
  if (n < 16) return LEAVES[hash2(u * 3, v * 5) & 3];
  if (n < 30) return H.graveTuft;
  return vnoise(u / 40 + 3.3, v / 80 + 7.7) > 0.5 ? H.graveDark : H.grave;
}

function sidewalk(v, n) {
  if (TH === 'farm') return verge(n);
  if (TH === 'haunted' && n < 15) return LEAVES[n & 3];
  if (TH === 'snow' && n < 70) return n < 22 ? S.snowShade : S.snow;      // shovelled, not swept
  if (mod(v, 28) < 2) return C.walkJoint;
  if (n < 18) return C.walkDark;
  if (n > 244) return C.walkLight;
  return C.walk;
}

// --- beach theme --------------------------------------------------------------
function sand(u, v, n) {
  if (n < 4) return B.shell;
  const r = vnoise(u / 9 + 7.7, v / 50 + 3.1);        // long ripples running along the street
  if (r > 0.68) return B.sandLight;
  if (r < 0.3 || n < 22) return B.sandDark;
  return B.sand;
}

function tufted(u, v, n, amount) {
  if (vnoise(u / 12 + 2.2, v / 26 + 5.5) > 1 - amount && n < 110) {
    return n < 30 ? B.tuftDark : n > 95 ? B.tuftHi : B.tuft;
  }
  return sand(u, v, n);
}

function beach(u, v, n) {
  const d = u - shoreU(v);              // how far up the beach from the waterline
  if (d < -9) {
    const wave = hash2(u >> 2, v >> 3) < 24 && ((u + (v >> 1)) & 7) < 3 && (v & 6) === 0;
    if (wave) return B.seaHi;
    if (d < -34) return n < 40 ? B.seaDark : B.seaDeep;
    return n < 30 ? B.seaDark : B.sea;
  }
  if (d < -3) return n < 40 ? B.sea : B.shallow;
  if (d < 0) return n < 70 ? B.foamShade : B.foam;
  if (d < 8) return n < 50 ? B.wetDark : B.wet;
  return sand(u, v, n);
}

function beachYard(tone, u, v, n) {
  if (tone === 2) {                     // scrubby lawn over sand
    if (vnoise(u / 16 + 9.1, v / 30 + 1.3) < 0.3) return sand(u, v, n);
    return n < 14 ? B.tuftDark : ((u - L.lawnU0) >> 3) & 1 ? B.scrub : B.scrubDark;
  }
  return tufted(u, v, n, tone === 1 ? 0.42 : 0.2);
}

function meadow(u, v, n) {
  if (TH === 'farm') {
    if (vnoise(u / 22 + 50.5, v / 44 + 9.1) > 0.76 && n < 26) return FLOWERS[hash2(u >> 1, v >> 2) % 5];
    return pasture(0, u, v, n);
  }
  if (TH === 'beach') return tufted(u, v, n, 0.34);
  if (TH === 'snow') return snow(u, v, n);
  if (TH === 'haunted') return autumnLawn(1, u, v, n);
  if (vnoise(u / 22 + 50.5, v / 44 + 9.1) > 0.72 && n < 34) return FLOWERS[hash2(u >> 1, v >> 2) % 5];
  if (n < 12) return C.parkTuft;
  if (n > 247) return C.parkHi;
  const tone = vnoise(u / 40 + 3.3, v / 80 + 7.7);
  return tone > 0.6 ? C.parkLight : tone < 0.36 ? C.parkDark : C.park;
}

function park(u, v, n) {
  const pond = parkPond(u, v);
  if (TH === 'snow') {                  // the pond is a skating rink, the path is shovelled
    if (pond > POND_LEVEL) {
      if (pond < POND_LEVEL + 0.014) return S.snowBlue;
      if (mod(u * 3 + v, 61) < 2 || mod(u - v * 2, 97) < 2) return S.rinkLine;       // skate marks
      return n < 30 ? S.rinkDark : S.rink;
    }
    const dp = Math.abs(u - parkPathCenter(v));
    if (dp < 6) return dp > 4.6 ? S.snowShade : n < 40 ? S.pathDark : S.path;
    return snow(u, v, n);
  }
  if (pond > POND_LEVEL) {
    if (pond < POND_LEVEL + 0.014) return C.waterEdge;
    if (hash2(u >> 2, v >> 2) < 26 && ((u + (v >> 1)) & 3) < 2 && (v & 6) === 0) return C.waterHi;
    return pond > POND_LEVEL + 0.07 ? C.waterDeep : C.water;
  }
  if (pond > POND_LEVEL - 0.03) return n < 40 ? C.sandDark : C.sand;
  const d = Math.abs(u - parkPathCenter(v));
  if (d < 6) return d > 4.6 ? C.pathEdge : n < 30 ? C.pathDark : C.path;
  return meadow(u, v, n);
}

function oppositeSide(u, v, n) {
  if (TH === 'farm') {
    // A grass verge, a post-and-rail fence, and fields beyond it.
    if (u >= -CONFIG.world.curbWidth) return n < 90 ? F.dirt : F.dirtLight;
    if (u >= -17) return verge(n);
    if (u >= L.parkU) {
      const h = u - L.parkU, vv = v - 2 * h;
      if (mod(vv, 18) < 2) return F.railDark;                        // posts
      if (h === 1 || h === 3) return F.rail;                         // two rails
      return pasture(0, u, v, n);
    }
    return crops(-u, v, n);
  }
  const beachy = TH === 'beach', W = beachy ? B : C;
  if (TH === 'snow' && u < -14 && u >= -17) return u === -17 ? S.snowHi : S.snow;      // snow lying on the wall
  if (u >= -CONFIG.world.curbWidth) return C.curbTop;
  if (u >= -14) {
    if (!beachy) return u === -14 ? C.walkDark : sidewalk(v, n);
    if (u === -14 || mod(v, 10) < 1) return B.plankJoint;         // a boardwalk
    return n < 26 ? B.plankDark : n > 236 ? B.plankHi : B.plank;
  }
  if (u >= -17) {                       // top of the low wall
    if (u === -17) return W.wallCapHi;
    return mod(v - 10, 16) < 2 ? W.wallJoint : W.wallCap;
  }
  if (u >= L.parkU) {                   // face of the wall
    const h = u - L.parkU, vv = v - 2 * h;
    if (h === 4) return W.wallCap;
    if (h === 2) return W.wallJoint;
    return mod(vv + (h > 2 ? 8 : 0), 16) < 2 ? W.wallJoint : W.wallFace;
  }
  return beachy ? beach(u, v, n) : TH === 'haunted' ? graveyard(u, v, n) : park(u, v, n);
}

function lawn(tone, u, v, n) {
  if (TH === 'farm') return pasture(tone, u, v, n);
  if (TH === 'beach') return beachYard(tone, u, v, n);
  if (TH === 'snow') return snow(u, v, n);
  if (TH === 'haunted') return autumnLawn(tone, u, v, n);
  const pal = LAWNS[tone] || LAWNS[0];
  if (n < 10) return pal[2];
  if (n > 248) return pal[3];
  return ((u - L.lawnU0) >> 3) & 1 ? pal[1] : pal[0];
}

function divider(hs, u, v, n) {
  const dv = v - hs.v0;
  if (dv < 0 || dv >= 16) return 0;
  const uA = L.lawnU0 + 5, uB = L.frontU - 9;
  if (hs.def.divider === 'hedge') {
    if (dv >= 12) {
      const uu = u - 6;
      if (uu >= uA && uu < uB && TH === 'snow') return n < 40 ? S.snowShade : S.snowHi;     // snow-capped
      if (uu >= uA && uu < uB) return n < 70 ? C.hedgeHi : C.hedgeTop;
    } else {
      const h = dv >> 1, uu = u - h;
      if (uu >= uA && uu < uB) return n < 46 ? C.hedgeDark : h >= 4 ? C.hedgeMid : C.hedgeFace;
      if (uu >= uA - 1 && uu < uA) return C.hedgeMid;
    }
  } else if (hs.def.divider === 'rail') {                      // a post-and-rail fence
    if (dv < 10) {
      const h = dv >> 1, uu = u - h;
      if (uu >= uA && uu < uB) {
        if (mod(uu, 14) < 2) return F.railDark;
        if (h === 1 || h === 3) return F.rail;
      }
    }
  } else if (dv < 10) {
    const h = dv >> 1, uu = u - h;
    if (uu >= uA && uu < uB) {
      if (h === 3) return C.picketShade;                       // rail
      if (mod(uu, 3) !== 0) return h === 4 ? C.picket : (uu & 1 ? C.picket : C.picketShade);
    }
  }
  return 0;
}

function frontYard(hs, u, v, n) {
  if (hs.def.divider) {
    const c = divider(hs, u, v, n);
    if (c) return c;
  }
  if (u >= hs.porch.u0 && v >= hs.porch.v0 && v < hs.porch.v1) return C.underPorch;
  if (hs.fence && (u === hs.fence.u || u === hs.fence.u + 1) && v >= hs.fence.v0 && v < hs.fence.v1) return H.fenceBase;
  const wk = hs.walk;
  if (u < hs.porch.u0 && v >= wk.v0 && v < wk.v1) {
    const pal = WALKS[wk.style] || WALKS.stone;
    const dv = v - wk.v0;
    if (wk.style === 'gravel') {                               // a long gravel drive
      if (dv === 0 || v >= wk.v1 - 1) return F.dirtDark;
      return n < 56 ? pal[1] : n > 206 ? pal[2] : pal[0];
    }
    if (TH === 'snow' && (dv < 2 || v >= wk.v1 - 2 || n < 26)) return dv === 0 ? S.snowShade : S.snow;
    if (dv === 0 || v >= wk.v1 - 2) return pal[1];
    if (mod(dv, 8) === 0) return pal[1];
    if (mod(u - L.lawnU0 + ((dv >> 3) & 1) * 3, 6) === 0) return pal[1];
    return n > 232 ? pal[2] : pal[0];
  }
  const dw = hs.driveway;
  if (dw && v >= dw.v0 && v < dw.v1) {
    if (TH === 'snow' && n < 150) return n < 40 ? S.snowShade : S.snow;
    if (v === dw.v0 || v >= dw.v1 - 2) return C.driveEdge;
    if (mod(u - L.lawnU0, 25) === 24) return C.driveJoint;
    if (vnoise(u / 9 + hs.index * 3.1, v / 18) > 0.8) return C.driveStain;
    return n > 244 ? C.walkLight : C.drive;
  }
  if (u >= hs.front - 7 && v >= hs.bv0 && v < hs.bv1) {
    const fh = hash2(u >> 1, (v >> 2) + hs.index * 17);
    if (TH === 'haunted') return fh < 70 ? LEAVES[fh & 3] : n < 60 ? C.mulchDark : C.mulch;      // dead beds full of leaves
    if (TH === 'snow') return fh < 96 ? ((n & 1) ? S.snowHi : S.shrub) : S.snowShade;      // shrubs under snow
    if (fh < 96) return (n & 1) ? FLOWERS[(fh + hs.index) % 5] : C.leaf;
    return n < 60 ? C.mulchDark : C.mulch;
  }
  return lawn(hs.def.lawn, u, v, n);
}

function yardGrass(n) {
  if (TH === 'farm') return n < 12 ? F.tuft : n > 246 ? F.grassLight : F.grass;
  if (TH === 'beach') return n < 14 ? B.sandDark : n > 244 ? B.sandLight : B.sand;
  if (TH === 'snow') return n < 30 ? S.snowShade : n > 244 ? S.snowHi : S.snow;
  if (TH === 'haunted') return n < 22 ? LEAVES[n & 3] : n > 246 ? H.grassHi : H.grassDark;
  if (n < 12) return C.yardTuft;
  if (n > 247) return C.yardHi;
  return C.yard;
}

function backYard(hs, u, v, n, back) {
  if (u < back + 14 && v >= hs.bv0 + 14 && v < hs.bv1 - 14) {
    return ((Math.floor((u - back) / 7) + Math.floor((v - hs.bv0) / 14)) & 1) ? C.patioA : C.patioB;
  }
  const yard = hs.def.yard;
  if (yard === 'pool') {
    const u0 = back + 20, u1 = back + 44, v0 = hs.bv0 + 18, v1 = hs.bv0 + 72;
    if (u >= u0 && u < u1 && v >= v0 && v < v1) {
      if (u < u0 + 2 || u >= u1 - 2 || v < v0 + 4 || v >= v1 - 4) return C.coping;
      if (u < u0 + 4 || v >= v1 - 8) return C.poolShade;
      return hash2(u >> 1, v >> 2) < 34 && ((u + (v >> 1)) & 3) === 0 ? C.poolHi : C.pool;
    }
  } else if (yard === 'garden') {
    const u0 = back + 20, u1 = back + 44, v0 = hs.bv0 + 20, v1 = hs.bv0 + 64;
    if (u >= u0 && u < u1 && v >= v0 && v < v1) {
      if (u < u0 + 1 || u >= u1 - 1 || v < v0 + 2 || v >= v1 - 2) return C.planter;
      if (mod(u - u0, 6) < 3) {
        const vh = hash2(u >> 1, v >> 2);
        return vh < 110 ? (vh < 18 ? C.vegHi : C.veg) : C.soil;
      }
      return C.soilDark;
    }
  }
  return yardGrass(n);
}

function woods(u, v) {
  const X = u - v * 0.5, Y = -v * 0.5, S = 13;
  const cx = Math.floor(X / S), cy = Math.floor(Y / S);
  let best = 1e9, bx = 0, by = 0, bh = 0;
  for (let j = -1; j <= 1; j++) {
    for (let i = -1; i <= 1; i++) {
      const hh = hash2(cx + i, cy + j);
      const px = (cx + i + 0.2 + (hh & 15) / 26) * S, py = (cy + j + 0.2 + (hh >> 4) / 26) * S;
      const d = (X - px) * (X - px) + (Y - py) * (Y - py);
      if (d < best) { best = d; bx = X - px; by = Y - py; bh = hh; }
    }
  }
  if (TH === 'snow') {                  // firs with snow on the lit side of each crown
    if (best > 48) return S.firGap;
    if (bx + by < -3) return best < 20 ? S.snowHi : S.snow;
    return bx + by > 5 || best > 30 ? S.firDark : S.fir;
  }
  if (TH === 'haunted') {               // autumn woods, with bare trees among them
    if (best > 48) return H.bareGap;
    if (bh % 4 === 3) return best < 9 || Math.abs(bx - by) < 1.2 || Math.abs(bx + by) < 1.2 ? H.bare : H.bareGap;
    const pal = AUTUMN_WOODS[bh % 3];
    if (bx + by < -4) return pal[2];
    if (bx + by > 5 || best > 30) return pal[0];
    return pal[1];
  }
  if (best > 48) return C.woodsGap;
  const pal = WOODS[bh % 3];
  if (bx + by < -4) return pal[2];
  if (bx + by > 5 || best > 30) return pal[0];
  return pal[1];
}

function beyondFence(u, v, n) {
  const h = u - L.fenceU;
  if (h < 9) {
    const vv = v - 2 * h;
    if (h >= 7) return TH === 'snow' ? S.snowHi : C.fenceTop;
    if (mod(vv, 24) < 4) return C.fencePost;
    if (mod(vv, 6) === 0) return C.fenceGap;
    return n < 30 ? C.fenceDark : C.fence;
  }
  if (TH === 'farm') return h < 12 ? F.dirtDark : crops(u - L.fenceU, v + 190, n);       // fields behind the houses
  if (TH === 'beach') {                 // dunes behind the houses
    if (h < 12) return B.wetDark;
    const rise = vnoise(u / 30 + 4.4, v / 64 + 8.8);
    if (rise > 0.5 && vnoise(u / 10 + 1.7, v / 22 + 6.1) > 0.6 && n < 150) return n < 40 ? B.tuftDark : n > 120 ? B.tuftHi : B.tuft;
    if (rise > 0.66) return B.sandLight;
    return sand(u, v, n);
  }
  if (h < 12) return TH === 'snow' ? S.snowDeep : C.woodsShadow;
  return woods(u, v);
}

const inBody = (hs, u, v) => u >= hs.front && u < hs.front + hs.depth && v >= hs.bv0 && v < hs.bv1;

let rowV = NaN, rowHouse = null;
function houseSide(w, u, v, n) {
  if (u < L.sidewalkU0) {
    if (TH === 'farm') return n < 90 ? F.dirt : F.dirtLight;         // no curb on a country road
    return u === L.roadRight ? C.curbFace : C.curbTop;
  }
  if (u < L.lawnU0) return sidewalk(v, n);
  if (u >= L.fenceU) return beyondFence(u, v, n);
  if (v !== rowV) { rowV = v; rowHouse = w.houseAt(v); }
  const hs = rowHouse;
  if (!hs) return meadow(u, v, n);
  if (u < hs.front) return frontYard(hs, u, v, n);
  const back = hs.front + hs.depth;
  if (u < back && v >= hs.bv0 && v < hs.bv1) return C.foundation;
  const c = u < back ? yardGrass(n) : backYard(hs, u, v, n, back);
  // the house's cast shadow falls toward the viewer and to the right
  return inBody(hs, u - 10, v + 14) || inBody(hs, u - 5, v + 8) ? dark(c) : c;
}

function groundPixel(w, u, v) {
  const n = hash2(u, v);
  if (u < 0) return oppositeSide(u, v, n);
  if (u < L.roadRight) return road(w, u, v, n);
  return houseSide(w, u, v, n);
}

// --- tiles ------------------------------------------------------------------
const tiles = new Map();
let tileWorld = null;

function makeTile(world, tx, ty) {
  TH = world.theme;
  const { canvas, g } = makeCanvas(TILE, TILE);
  const img = g.createImageData(TILE, TILE);
  const buf = new Uint32Array(img.data.buffer);
  let i = 0;
  for (let py = 0; py < TILE; py++) {
    const Y = ty * TILE + py, v = -2 * Y;
    for (let px = 0; px < TILE; px++) buf[i++] = groundPixel(world, tx * TILE + px - Y, v);
  }
  g.putImageData(img, 0, 0);
  return { canvas, ty };
}

export function drawGround(g, world, cam) {
  if (tileWorld !== world) { tiles.clear(); tileWorld = world; rowV = NaN; }
  const { width, height } = CONFIG.view;
  const tx0 = Math.floor(cam.x / TILE), tx1 = Math.floor((cam.x + width - 1) / TILE);
  const ty0 = Math.floor(cam.y / TILE), ty1 = Math.floor((cam.y + height - 1) / TILE);
  for (let ty = ty0; ty <= ty1; ty++) {
    for (let tx = tx0; tx <= tx1; tx++) {
      const key = tx + ',' + ty;
      let t = tiles.get(key);
      if (!t) { t = makeTile(world, tx, ty); tiles.set(key, t); }
      g.drawImage(t.canvas, tx * TILE - cam.x, ty * TILE - cam.y);
    }
  }
  // The van never reverses, so tiles that have scrolled off the bottom can go.
  if (tiles.size > 40) {
    for (const [key, t] of tiles) if (t.ty > ty1 + 1) tiles.delete(key);
  }
}
