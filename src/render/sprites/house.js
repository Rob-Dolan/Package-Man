// House sprite. Drawn from the house's data (colours, roof type, porch, door,
// windows, driveway), so every house on a route looks different.
//
// (ox, oy) is the screen position of the house's near front corner at ground
// level. Local coordinates: du into the lot, dv along the street, h up.

import { CONFIG } from '../../config.js';
import { quad, tri, seg, rect, px, shade, box, makeP } from '../pixel.js';
import { rng } from '../../util.js';
import { drawPumpkin } from './halloween.js';

const MAX_PD = Math.max(...Object.values(CONFIG.porches).map((p) => p.depth));
const GLASS = '#84bde0', GLASS_HI = '#cdeaf8', GLASS_DK = '#4f88b0', HOLE = '#1a1f2e';
const FOUND = '#8d8b86';
// The glass of a haunted house's lit windows: sickly green, or violet.
const EERIE = [
  { glass: '#8cf06a', hi: '#dcffb8', dk: '#4a9a3a', light: '#8cff6a' },
  { glass: '#b88aff', hi: '#e6d4ff', dk: '#6a4ab0', light: '#c090ff' },
];
const PLANK = '#7a6248', PLANK_DK = '#4a3a2a';
const EAVE = 3;

// Size of the canvas a house needs, and where its origin sits inside it.
export function houseMetrics(h) {
  const half = Math.ceil(h.bodyLen / 2);
  const left = half + MAX_PD + 12;
  const top = half + h.wallH + h.roof.rise + 20 + (h.haunted ? 34 : 0);      // (room for a haunted house's tower)
  return { w: left + h.depth + 8, h: top + 6, ox: left, oy: top };
}

// What is left of a house that has been demolished: a scorched footprint, a
// heap of its own walls and roof, one jagged corner still standing, and the
// porch it used to have.
function drawRubble(g, ox, oy, h) {
  const P = makeP(ox, oy);
  const d = h.def, D = h.depth, Ln = h.bodyLen, PD = h.porch.depth, ph = h.porch.height;
  const rand = rng(4100 + h.index * 31);
  const lv = (v) => v - h.bv0;
  quad(g, '#3a3632', P(0, 0, 0), P(D, 0, 0), P(D, Ln, 0), P(0, Ln, 0));          // scorched ground
  quad(g, '#2a2724', P(6, 6, 0), P(D - 6, 6, 0), P(D - 6, Ln - 6, 0), P(6, Ln - 6, 0));
  // the porch survives, a little the worse for wear
  const p0 = lv(h.porch.v0), p1 = lv(h.porch.v1);
  box(g, P, -PD, p0, 0, PD, p1 - p0, ph, shade(h.porch.deck, 0.8), shade(h.porch.deck, 0.5), shade(h.porch.deck, 0.62));
  // a corner of the back wall still standing, with a ragged top
  for (let dv = Ln - 26; dv < Ln; dv += 4) {
    const top = 8 + Math.floor(rand() * 16);
    quad(g, shade(d.wall, 0.7), P(D - 3, dv, 0), P(D - 3, dv + 4, 0), P(D - 3, dv + 4, top), P(D - 3, dv, top));
  }
  for (let du = D - 22; du < D; du += 4) {
    const top = 6 + Math.floor(rand() * 14);
    quad(g, shade(d.wall, 0.55), P(du, Ln - 2, 0), P(du + 4, Ln - 2, 0), P(du + 4, Ln - 2, top), P(du, Ln - 2, top));
  }
  // heaps of wall, roof and timber
  const colors = [d.wall, shade(d.wall, 0.75), h.roof.color, shade(h.roof.color, 0.7), d.trim, '#5a4636', '#6a6870'];
  for (let i = 0; i < 34; i++) {
    const du = 4 + rand() * (D - 14), dv = 4 + rand() * (Ln - 14);
    const w = 4 + rand() * 9, len = 4 + rand() * 10, ht = 1 + rand() * 6;
    const col = colors[(rand() * colors.length) | 0];
    box(g, P, du, dv, 0, w, len, ht, shade(col, 1.12), shade(col, 0.62), shade(col, 0.78));
  }
  // a slab of roof lying across the heap
  const rc = h.roof.color;
  quad(g, shade(rc, 0.9), P(10, 14, 3), P(D * 0.55, 10, 9), P(D * 0.6, Ln * 0.5, 7), P(14, Ln * 0.55, 2));
  seg(g, shade(rc, 0.6), P(10, 14, 3), P(14, Ln * 0.55, 2));
  // scorch marks and embers
  for (let i = 0; i < 26; i++) {
    const q = P(4 + rand() * (D - 8), 4 + rand() * (Ln - 8), rand() * 4);
    px(g, i % 5 === 0 ? '#ff8a3a' : '#1c1a1e', q[0], q[1]);
  }
}

// A blast hole at a point on the house: a charred pit with a ragged glowing
// rim, broken timbers showing in the bigger ones, and soot around it.
function drawCrater(g, P, hit, index) {
  const [x, y] = P(hit.du, hit.dv, hit.h);
  const r = CONFIG.demolition.crater[hit.tier];
  const rand = rng(7700 + index * 13 + Math.round(hit.dv));
  // soot scorched across the surface around the hole
  for (let i = 0; i < r * 5; i++) {
    const a = rand() * 6.283, d = r * (0.9 + rand() * 0.9);
    px(g, rand() < 0.5 ? '#2f2a2a' : '#3f3838', x + Math.cos(a) * d, y + Math.sin(a) * d * 0.8);
  }
  for (let dy = -r; dy <= r; dy++) {
    for (let dx = -r; dx <= r; dx++) {
      const dist = Math.hypot(dx, dy * 1.25) + (rand() - 0.5) * (2 + r * 0.22);
      if (dist > r) continue;
      const rim = dist > r - 1.6, scorched = dist > r - 2.4 - r * 0.22;
      px(g, rim ? (rand() < 0.35 ? '#ff8a3a' : '#5a4636') : scorched ? '#2f2a2a' : dist > r * 0.45 ? '#1c1a1e' : '#100e12', x + dx, y + dy);
    }
  }
  // snapped rafters across the larger holes
  if (r >= 11) {
    for (let i = 0; i < Math.round(r / 5); i++) {
      const off = (i - (Math.round(r / 5) - 1) / 2) * 5, len = r * (0.5 + rand() * 0.35);
      const x0 = x - len + rand() * 3, y0 = y + off - len * 0.35;
      for (let k = 0; k < len * 1.5; k++) {
        if (k > len * 0.6 && k < len * 0.6 + 3) continue;                 // the break in it
        px(g, k % 4 === 0 ? '#3a2a1e' : '#6a4a32', x0 + k, y0 + k * 0.45);
      }
    }
    for (let i = 0; i < r; i++) px(g, rand() < 0.5 ? '#ff8a3a' : '#ffd23a', x + (rand() - 0.5) * r * 1.3, y + (rand() - 0.5) * r);   // embers
  }
}

// A point on the roof's street-facing slope: a across it (0 eave .. 1 ridge), b along it (0..1).
function roofPoint(P, h, a, b) {
  const D = h.depth, Ln = h.bodyLen, H = h.wallH, R = h.roof.rise;
  if (h.roof.type === 'gableFront') return P(a * D, Ln / 2 + (1 - b) * (Ln / 2), H + b * R * 0.9);
  if (h.roof.type === 'hip') return P(a * (D / 2) * 0.8, 10 + b * (Ln - 20), H + a * R * 0.8);
  return P(a * (D / 2), b * Ln, H + a * R);
}

// Push the whole picture over a little more with every few rows of height, so
// the house leans. Returns how far a given row was moved.
function crook(g, oy, dir) {
  const { width, height } = g.canvas;
  const src = g.getImageData(0, 0, width, height), out = g.createImageData(width, height);
  const shiftAt = (y) => dir * Math.max(0, Math.round((oy - y - 14) / 15));
  for (let y = 0; y < height; y++) {
    const sh = shiftAt(y), row = y * width * 4;
    for (let x = 0; x < width; x++) {
      const from = x - sh;
      if (from < 0 || from >= width) continue;
      const a = row + from * 4, b = row + x * 4;
      out.data[b] = src.data[a]; out.data[b + 1] = src.data[a + 1]; out.data[b + 2] = src.data[a + 2]; out.data[b + 3] = src.data[a + 3];
    }
  }
  g.putImageData(out, 0, 0);
  return shiftAt;
}

// lights: an optional list that is filled with the lights on the house, for
// the night levels: { x, y, kind: 'porch' | 'pumpkin' | 'window', color }.
export function drawHouse(g, ox, oy, h, lights = null) {
  if (h.demolished) { drawRubble(g, ox, oy, h); return; }
  const glow = (q, kind, color) => { if (lights) lights.push({ x: Math.round(q[0]), y: Math.round(q[1]), kind, color }); };
  const P = makeP(ox, oy);
  const d = h.def;
  const D = h.depth, Ln = h.bodyLen, H = h.wallH, R = h.roof.rise, type = h.roof.type;
  const wallF = d.wall, wallN = shade(d.wall, 0.8);
  const trim = d.trim, trimDk = shade(d.trim, 0.8);
  const accent = d.accent || d.door;
  const lv = (v) => v - h.bv0;
  const ph = h.porch.height, PD = h.porch.depth;

  // ---- walls ---------------------------------------------------------------
  quad(g, wallN, P(0, 0, 0), P(D, 0, 0), P(D, 0, H), P(0, 0, H));
  quad(g, wallF, P(0, 0, 0), P(0, Ln, 0), P(0, Ln, H), P(0, 0, H));
  if (type === 'gableSide') tri(g, wallN, P(0, 0, H), P(D, 0, H), P(D / 2, 0, H + R));
  if (type === 'gableFront') tri(g, wallF, P(0, 0, H), P(0, Ln, H), P(0, Ln / 2, H + R));

  if (d.material === 'siding') {
    const cF = shade(wallF, 0.93), cN = shade(wallN, 0.9);
    for (let k = 4; k < H + R; k += 4) {
      if (k <= H) {
        seg(g, cN, P(1, 0, k), P(D - 1, 0, k));
        seg(g, cF, P(0, 2, k), P(0, Ln, k));
      } else if (type === 'gableSide') {
        const a = ((k - H) / R) * (D / 2) + 2;
        seg(g, cN, P(a, 0, k), P(D - a, 0, k));
      } else if (type === 'gableFront') {
        const a = ((k - H) / R) * (Ln / 2) + 4;
        seg(g, cF, P(0, a, k), P(0, Ln - a, k));
      }
    }
  } else if (d.material === 'brick') {
    const mF = shade(wallF, 0.82), mN = shade(wallN, 0.84), hiF = shade(wallF, 1.1);
    for (let k = 3; k <= H; k += 3) {
      seg(g, mN, P(1, 0, k), P(D - 1, 0, k));
      seg(g, mF, P(0, 2, k), P(0, Ln, k));
      const off = (k / 3) & 1 ? 3 : 0;
      for (let x = 1 + off; x < D - 1; x += 6) rect(g, mN, ox + x, oy - k + 1, 1, 2);
      for (let dv = 4 + off * 2; dv < Ln; dv += 12) {
        const q = P(0, dv, k);
        rect(g, mF, q[0], q[1] + 1, 1, 2);
        if (((dv + k) & 7) === 0) px(g, hiF, q[0] + 2, q[1] + 2);
      }
    }
  } else {
    const rand = rng(900 + h.index);
    const cF = shade(wallF, 0.93), cN = shade(wallN, 0.9);
    for (let i = 0; i < 46; i++) px(g, cN, ox + 1 + rand() * (D - 2), oy - 2 - rand() * (H - 3));
    for (let i = 0; i < 60; i++) {
      const a = Math.floor(rand() * (Ln / 2 - 1));
      px(g, cF, ox - 1 - a, oy - 3 - a - rand() * (H - 3));
    }
  }

  // A haunted house: stained and split boards, moss creeping up from the ground.
  if (d.haunted) {
    const rand = rng(1300 + h.index * 7);
    const stainF = shade(wallF, 0.72), stainN = shade(wallN, 0.72);
    for (let i = 0; i < 14; i++) {                               // long streaks down the front
      const dv = 3 + rand() * (Ln - 6), top = H - 2 - rand() * 10, len = 6 + rand() * 18;
      seg(g, stainF, P(0, dv, top), P(0, dv, Math.max(2, top - len)));
    }
    for (let i = 0; i < 8; i++) {
      const x = ox + 2 + rand() * (D - 4), top = H - 2 - rand() * 8;
      rect(g, stainN, x, oy - top, 1, 5 + rand() * 14);
    }
    for (let i = 0; i < 5; i++) {                                // a few boards gone
      const dv = 4 + rand() * (Ln - 16), k = 6 + Math.floor(rand() * (H - 12) / 4) * 4;
      seg(g, '#1c1a22', P(0, dv, k), P(0, dv + 6 + rand() * 6, k));
    }
    for (let i = 0; i < 26; i++) {                               // moss
      const q = P(0, rand() * Ln, 2 + rand() * 5);
      px(g, rand() < 0.5 ? '#4a6a3a' : '#5c7c44', q[0], q[1]);
    }
  }

  // foundation, corner board, shade under the eaves
  quad(g, shade(FOUND, 0.86), P(0, 0, 0), P(D, 0, 0), P(D, 0, 2), P(0, 0, 2));
  quad(g, FOUND, P(0, 0, 0), P(0, Ln, 0), P(0, Ln, 2), P(0, 0, 2));
  if (type !== 'gableFront' && type !== 'flat') {
    quad(g, shade(wallF, 0.84), P(0, 0, H - 2), P(0, Ln, H - 2), P(0, Ln, H), P(0, 0, H));
  }
  if (type === 'gableFront' || type === 'hip') {
    quad(g, shade(wallN, 0.84), P(0, 0, H - 2), P(D, 0, H - 2), P(D, 0, H), P(0, 0, H));
  }
  seg(g, trim, P(0, 0, 1), P(0, 0, H));
  if (d.stories === 2) {
    seg(g, trimDk, P(1, 0, 24), P(D - 1, 0, 24));
    seg(g, trim, P(0, 2, 24), P(0, Ln, 24));
  }

  // ---- side windows (decorative) -------------------------------------------
  const sideWindow = (cx, h0, boarded = false) => {
    const x0 = ox + cx - 6, y0 = oy - h0 - 12;
    rect(g, trimDk, x0 - 1, y0 - 1, 14, 14);
    if (boarded) {                                    // dark behind a couple of planks, and something looking out
      rect(g, HOLE, x0, y0, 12, 12);
      px(g, '#ff4a3a', x0 + 4, y0 + 6);
      px(g, '#ff4a3a', x0 + 7, y0 + 6);
      rect(g, PLANK, x0 - 1, y0 + 2, 14, 2);
      rect(g, PLANK_DK, x0 - 1, y0 + 4, 14, 1);
      rect(g, PLANK, x0 - 1, y0 + 8, 14, 2);
      rect(g, PLANK_DK, x0 - 1, y0 + 10, 14, 1);
      return;
    }
    rect(g, GLASS_DK, x0, y0, 12, 12);
    rect(g, GLASS, x0, y0 + 7, 12, 5);
    seg(g, GLASS_HI, [x0 + 1, y0 + 5], [x0 + 5, y0 + 1]);
    seg(g, GLASS_HI, [x0 + 4, y0 + 6], [x0 + 8, y0 + 2]);
    rect(g, trimDk, x0 + 6, y0, 1, 12);
    rect(g, trimDk, x0, y0 + 6, 12, 1);
    rect(g, shade(trimDk, 0.85), x0 - 2, y0 + 13, 16, 1);
  };
  sideWindow(Math.round(D * 0.3), 10, !!d.haunted);
  sideWindow(Math.round(D * 0.7), 10);
  if (d.stories === 2) { sideWindow(Math.round(D * 0.3), 30); sideWindow(Math.round(D * 0.7), 30, !!d.haunted); }
  if (type === 'gableSide') {                       // attic vent
    rect(g, trimDk, ox + D / 2 - 3, oy - H - 7, 6, 5);
    rect(g, shade(wallN, 0.6), ox + D / 2 - 2, oy - H - 6, 4, 3);
  }

  // ---- front wall: windows, garage, door -----------------------------------
  // style: 'eerie' glows (a haunted house's lower windows), 'boarded' is nailed shut.
  const eerie = EERIE[h.index % EERIE.length];
  const frontWindow = (a, b, h0, h1, broken, style = null) => {
    const m = (a + b) / 2, hm = (h0 + h1) / 2;
    quad(g, trim, P(0, a - 2, h0 - 2), P(0, b + 2, h0 - 2), P(0, b + 2, h1 + 1), P(0, a - 2, h1 + 1));
    if (style === 'boarded') {
      quad(g, HOLE, P(0, a, h0), P(0, b, h0), P(0, b, h1), P(0, a, h1));
      for (const [k0, k1] of [[h0 + 2, h0 + 5], [h1 - 3, h1 - 6]]) {
        quad(g, PLANK, P(0, a - 3, k0), P(0, b + 3, k1), P(0, b + 3, k1 + 2), P(0, a - 3, k0 + 2));
        seg(g, PLANK_DK, P(0, a - 3, k0), P(0, b + 3, k1));
      }
      return;
    }
    const GL = style === 'eerie' ? eerie.glass : GLASS, GL_HI = style === 'eerie' ? eerie.hi : GLASS_HI, GL_DK = style === 'eerie' ? eerie.dk : GLASS_DK;
    quad(g, broken ? HOLE : GL, P(0, a, h0), P(0, b, h0), P(0, b, h1), P(0, a, h1));
    if (style === 'eerie' && !broken) glow(P(0, m, hm), 'window', eerie.light);
    if (broken) {
      for (const [dv, hh] of [[a + 2, h0 + 1], [a + 4, h0 + 2], [b - 2, h1 - 2], [b - 4, h1 - 1], [m, h1 - 1], [a + 2, h1 - 3], [b - 2, h0 + 2]]) {
        const q = P(0, dv, hh);
        px(g, GLASS_HI, q[0], q[1]);
      }
    } else {
      quad(g, GL_HI, P(0, m, hm), P(0, b, hm), P(0, b, h1), P(0, m, h1));
      quad(g, GL_DK, P(0, a, h0), P(0, m, h0), P(0, m, h0 + 3), P(0, a, h0 + 3));
      seg(g, trim, P(0, m + 1, h0 + 1), P(0, m + 1, h1));
      seg(g, trim, P(0, a + 2, hm + 1), P(0, b, hm + 1));
    }
    if (d.accent && b - a > 12) {                   // shutters (on a haunted house, one hangs by a hinge)
      const drop = d.haunted ? 3 : 0;
      quad(g, accent, P(0, a - 8, h0 - 1), P(0, a - 3, h0 - 1), P(0, a - 3, h1), P(0, a - 8, h1));
      quad(g, accent, P(0, b + 3, h0 - 1 - drop), P(0, b + 8, h0 - 3 - drop), P(0, b + 8, h1 - 2 - drop), P(0, b + 3, h1 - drop));
    }
    seg(g, shade(trim, 0.78), P(0, a - 2, h0 - 2), P(0, b + 4, h0 - 2));
  };
  for (const w of h.windows) frontWindow(lv(w.v0), lv(w.v1), w.h0, w.h1, w.broken, d.haunted ? 'eerie' : null);
  if (d.stories === 2) {
    h.windows.forEach((w, i) => frontWindow(lv(w.v0), lv(w.v1), 29, 41, false, d.haunted && i === 0 ? 'boarded' : null));
    const dc = lv((h.door.v0 + h.door.v1) / 2);
    frontWindow(dc - 6, dc + 6, 30, 41, false, d.haunted ? 'boarded' : null);
  }

  if (h.driveway) {
    const g0 = lv(h.driveway.v0), g1 = lv(h.driveway.v1);
    quad(g, trimDk, P(0, g0 - 2, 0), P(0, g1 + 2, 0), P(0, g1 + 2, 21), P(0, g0 - 2, 21));
    quad(g, '#ebe8de', P(0, g0, 0), P(0, g1, 0), P(0, g1, 19), P(0, g0, 19));
    for (const k of [5, 10, 15]) seg(g, '#c6c2b6', P(0, g0 + 2, k), P(0, g1, k));
    quad(g, GLASS_DK, P(0, g0 + 4, 15), P(0, g1 - 4, 15), P(0, g1 - 4, 18), P(0, g0 + 4, 18));
  }

  const d0 = lv(h.door.v0), d1 = lv(h.door.v1);
  quad(g, trim, P(0, d0 - 2, ph), P(0, d1 + 2, ph), P(0, d1 + 2, ph + 21), P(0, d0 - 2, ph + 21));
  quad(g, d.door, P(0, d0, ph), P(0, d1, ph), P(0, d1, ph + 19), P(0, d0, ph + 19));
  quad(g, shade(d.door, 0.78), P(0, d0 + 2, ph + 2), P(0, d1 - 2, ph + 2), P(0, d1 - 2, ph + 9), P(0, d0 + 2, ph + 9));
  quad(g, GLASS, P(0, d0 + 2, ph + 12), P(0, d1 - 2, ph + 12), P(0, d1 - 2, ph + 17), P(0, d0 + 2, ph + 17));
  { const q = P(0, d0 + 4, ph + 10); px(g, '#f4d76a', q[0], q[1]); }
  { const q = P(0, d1 + 6, ph + 16); px(g, '#fff0b0', q[0], q[1]); px(g, '#e8b84a', q[0], q[1] + 1); glow(P(-4, d1 + 4, ph + 10), 'porch', d.haunted ? eerie.light : '#ffd9a0'); }

  const aw0 = d0 - 4, aw1 = d1 + 4;
  if (d.haunted) {
    // No awning: light leaking round a door that does not quite shut, and a
    // board nailed crookedly above it.
    quad(g, eerie.glass, P(0, d0 + 2, ph + 12), P(0, d1 - 2, ph + 12), P(0, d1 - 2, ph + 17), P(0, d0 + 2, ph + 17));
    seg(g, eerie.glass, P(0, d0, ph), P(0, d1, ph));
    quad(g, PLANK, P(-1, aw0, ph + 21), P(-1, aw1, ph + 24), P(-1, aw1, ph + 26), P(-1, aw0, ph + 23));
  } else {
    // awning over the door
    quad(g, accent, P(-7, aw0, ph + 19), P(-7, aw1, ph + 19), P(0, aw1, ph + 24), P(0, aw0, ph + 24));
    for (let dv = aw0 + 4; dv < aw1; dv += 8) {
      quad(g, shade(accent, 1.45), P(-7, dv, ph + 19), P(-7, dv + 4, ph + 19), P(0, dv + 4, ph + 24), P(0, dv, ph + 24));
    }
    seg(g, shade(accent, 0.7), P(-7, aw0 + 2, ph + 19), P(-7, aw1, ph + 19));
  }

  // ---- porch ---------------------------------------------------------------
  const p0 = lv(h.porch.v0), p1 = lv(h.porch.v1), deck = h.porch.deck;
  const w0 = lv(h.walk.v0), w1 = lv(h.walk.v1);
  box(g, P, -PD - 4, w0, 0, 4, w1 - w0, 2, '#d8d3c8', '#a8a397', '#bcb7ab');
  box(g, P, -PD, p0, 0, PD, p1 - p0, ph, deck, shade(deck, 0.62), shade(deck, 0.76));
  for (let dv = p0 + 6; dv < p1; dv += 6) seg(g, shade(deck, 0.88), P(-PD + 1, dv, ph), P(-1, dv, ph));
  seg(g, shade(deck, 1.2), P(-PD, p0 + 2, ph), P(-PD, p1, ph));
  quad(g, accent, P(-9, d0 + 2, ph), P(-3, d0 + 2, ph), P(-3, d1 - 2, ph), P(-9, d1 - 2, ph));
  quad(g, shade(accent, 1.35), P(-8, d0 + 4, ph), P(-4, d0 + 4, ph), P(-4, d1 - 4, ph), P(-8, d1 - 4, ph));

  if (h.porch.rail) {
    for (const dv of [p1 - 1, p0 + 1]) {
      const a = P(-PD + 1, dv, ph), b = P(-1, dv, ph);
      rect(g, trimDk, a[0], a[1] - 7, b[0] - a[0] + 1, 1);
      for (let x = a[0] + 3; x < b[0]; x += 3) rect(g, trimDk, x, a[1] - 6, 1, 6);
      rect(g, trim, a[0], a[1] - 11, 2, 11);
      rect(g, shade(trim, 1.2), a[0], a[1] - 12, 2, 1);
    }
  } else if (p1 - p0 >= 36) {           // planters, where there is room beside the door
    for (const dv of [p1 - 9, p0 + 3]) {
      box(g, P, -PD + 2, dv, ph, 6, 6, 4, '#4a8f3e', shade(accent, 0.9), shade(accent, 0.7));
      const q = P(-PD + 5, dv + 3, ph + 6);
      rect(g, '#3f8a3c', q[0] - 2, q[1] - 2, 5, 3);
      rect(g, '#63b24e', q[0] - 1, q[1] - 3, 3, 2);
      px(g, '#f6d24a', q[0], q[1] - 3);
      px(g, '#f08ab0', q[0] + 2, q[1] - 1);
    }
  }

  // ---- Christmas decorations (festive houses) -------------------------------
  // Lights under the eaves, a wreath on the door, and a porch dressed in
  // garland and presents, which makes its edges harder to pick out.
  if (d.festive) {
    const LIGHTS = ['#ff4a3a', '#44d868', '#ffd23a', '#58b0ff'];
    for (let dv = 3, k = 0; dv < Ln - 1; dv += 4, k++) {
      const q = P(0, dv, H - 4 - (k & 1));
      px(g, LIGHTS[k % 4], q[0], q[1]);
    }
    for (let x = 4, k = 0; x < D - 2; x += 5, k++) px(g, LIGHTS[(k + 1) % 4], ox + x, oy - H + 4 + (k & 1));
    const wc = P(0, (d0 + d1) / 2, ph + 13);
    rect(g, '#2f7f42', wc[0] - 2, wc[1] - 2, 4, 4);
    px(g, d.door, wc[0] - 1, wc[1] - 1);
    px(g, d.door, wc[0], wc[1]);
    px(g, '#e23b2e', wc[0] - 1, wc[1] + 1);
    // garland along the front edge of the porch
    for (let dv = p0 + 1, k = 0; dv < p1; dv += 2, k++) {
      const q = P(-PD, dv, ph + (h.porch.rail ? 7 : 1));
      px(g, k % 4 === 3 ? '#e23b2e' : '#2f7f42', q[0], q[1]);
    }
    // presents by the door
    const gifts = [[-PD + 3, d0 - 5, '#d8342c', '#ffe36a'], [-PD + 4, d1 + 2, '#2f8f5a', '#f6f2e6'], [-4, d1 + 5, '#3f78c2', '#ffd23a']];
    for (const [du, dv, col, ribbon] of gifts) {
      if (dv < p0 + 1 || dv > p1 - 5) continue;
      box(g, P, du, dv, ph, 4, 4, 3, shade(col, 1.2), col, shade(col, 0.75));
      const q = P(du + 2, dv + 2, ph + 3);
      px(g, ribbon, q[0], q[1]);
    }
  }

  // ---- Halloween decorations (spooky houses) ----------------------------------
  // Orange and purple lights under the eaves, cobwebs in the corners, and
  // jack-o'-lanterns on the porch.
  if (d.spooky) {
    const LIGHTS = ['#ff8a2a', '#b45aff', '#ff8a2a', '#58e04a'];
    for (let dv = 3, k = 0; dv < Ln - 1; dv += 4, k++) {
      const q = P(0, dv, H - 4 - (k & 1));
      px(g, LIGHTS[k % 4], q[0], q[1]);
    }
    for (let x = 4, k = 0; x < D - 2; x += 5, k++) px(g, LIGHTS[(k + 1) % 4], ox + x, oy - H + 4 + (k & 1));
    const WEB = '#eef1f8';
    const web = (dv, hh, sv, sh) => {                // a quarter web in a corner: sv, sh are which way it opens
      const c = P(0, dv, hh);
      for (const [a, b] of [[9, 0], [0, 9], [7, 7]]) seg(g, WEB, c, P(0, dv + sv * a, hh + sh * b));
      for (const r of [4, 7]) { seg(g, WEB, P(0, dv + sv * r, hh), P(0, dv + sv * r * 0.7, hh + sh * r * 0.7)); seg(g, WEB, P(0, dv + sv * r * 0.7, hh + sh * r * 0.7), P(0, dv, hh + sh * r)); }
    };
    web(Ln - 1, H - 6, -1, -1);
    web(1, H - 6, 1, -1);
    if (p1 - p0 >= 28) web(p1 - 1, ph + 1, -1, 1);
    for (const dv of p1 - p0 >= 40 ? [p0 + 4, p1 - 5] : [p1 - 5]) {            // jack-o'-lanterns by the door
      if (Math.abs(dv - (d0 + d1) / 2) < 9) continue;
      const q = P(-PD + 4, dv, ph);
      drawPumpkin(g, Math.round(q[0]), Math.round(q[1]), (h.index + dv) & 1);
      glow([q[0], q[1] - 3], 'pumpkin', '#ff9a3a');
    }
  }

  // ---- roof ----------------------------------------------------------------
  const rc = h.roof.color;
  const lit = shade(rc, 1.14), mid = rc, drk = shade(rc, 0.74), ridge = shade(rc, 1.34);
  const litLn = shade(rc, 0.98), midLn = shade(rc, 0.86), drkLn = shade(rc, 0.62);
  const lerpP = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const e = EAVE;

  if (type === 'gableSide') {
    const s = R / (D / 2), He = H - e * s, top = H + R;
    quad(g, drk, P(D / 2, -e, top), P(D / 2, Ln + e, top), P(D + e, Ln + e, He), P(D + e, -e, He));
    quad(g, lit, P(-e, -e, He), P(-e, Ln + e, He), P(D / 2, Ln + e, top), P(D / 2, -e, top));
    for (let k = 1; k < 5; k++) {
      const t = k / 5;
      seg(g, litLn, P(-e + t * (D / 2 + e), 0, He + t * (top - He)), P(-e + t * (D / 2 + e), Ln + e, He + t * (top - He)));
      seg(g, drkLn, P(D / 2 + t * (D / 2 + e), 0, top - t * (top - He)), P(D / 2 + t * (D / 2 + e), Ln + e, top - t * (top - He)));
    }
    seg(g, ridge, P(D / 2, 0, top), P(D / 2, Ln + e, top));
    seg(g, trim, P(-e, -e, He), P(D / 2, -e, top));
    seg(g, trimDk, P(D / 2, -e, top), P(D + e, -e, He));
    seg(g, trim, P(-e, 0, He), P(-e, Ln + e, He));
    box(g, P, D / 2 + 8, Math.round(Ln * 0.62), H + R * 0.35, 8, 10, R * 0.65 + 8, '#3a3436', '#b06a52', '#8e5240');
  } else if (type === 'gableFront') {
    const s = R / (Ln / 2), He = H - e * s, top = H + R;
    quad(g, lit, P(-e, Ln / 2, top), P(D + e, Ln / 2, top), P(D + e, Ln + e, He), P(-e, Ln + e, He));
    box(g, P, Math.round(D * 0.62), Ln / 2 - 22, H + R * 0.4, 8, 10, R * 0.6 + 8, '#3a3436', '#b06a52', '#8e5240');
    quad(g, mid, P(-e, -e, He), P(D + e, -e, He), P(D + e, Ln / 2, top), P(-e, Ln / 2, top));
    for (let k = 1; k < 7; k++) {
      const t = k / 7;
      const a = P(-e + 1, -e + t * (Ln / 2 + e), He + t * (top - He)), b = P(D + e - 1, -e + t * (Ln / 2 + e), He + t * (top - He));
      seg(g, midLn, a, b);
      for (let x = Math.round(a[0]) + (k & 1 ? 2 : 5); x < b[0]; x += 6) px(g, midLn, x, Math.round(a[1]) - 1);
    }
    seg(g, ridge, P(-e + 1, Ln / 2, top), P(D + e - 1, Ln / 2, top));
    seg(g, trim, P(-e, -e, He), P(-e, Ln / 2, top));
    seg(g, trim, P(-e, Ln / 2, top), P(-e, Ln + e, He));
    seg(g, trimDk, P(-e, -e, He), P(D + e, -e, He));
  } else if (type === 'hip') {
    const ins = Math.min(D / 2, Ln / 2 - 8), He = H - 1, top = H + R;
    const A = P(-e, -e, He), B = P(D + e, -e, He), Cc = P(D + e, Ln + e, He), Dd = P(-e, Ln + e, He);
    const R1 = P(D / 2, ins, top), R2 = P(D / 2, Ln - ins, top);
    tri(g, lit, Dd, Cc, R2);
    quad(g, drk, B, Cc, R2, R1);
    quad(g, lit, A, Dd, R2, R1);
    tri(g, mid, A, B, R1);
    for (let k = 1; k < 5; k++) {
      const t = k / 5;
      seg(g, litLn, lerpP(A, R1, t), lerpP(Dd, R2, t));
      seg(g, midLn, lerpP(A, R1, t), lerpP(B, R1, t));
      seg(g, drkLn, lerpP(B, R1, t), lerpP(Cc, R2, t));
    }
    seg(g, ridge, A, R1);
    seg(g, ridge, R1, R2);
    seg(g, drkLn, B, R1);
    seg(g, trim, A, Dd);
    seg(g, trimDk, A, B);
    box(g, P, D / 2 + 2, Math.round(Ln / 2) - 4, top - 4, 8, 10, 11, '#3a3436', '#b06a52', '#8e5240');
  } else {
    const T = H + 3;
    quad(g, shade(wallF, 1.08), P(-1, -1, H), P(-1, Ln + 1, H), P(-1, Ln + 1, T), P(-1, -1, T));
    quad(g, shade(wallN, 1.06), P(-1, -1, H), P(D + 1, -1, H), P(D + 1, -1, T), P(-1, -1, T));
    seg(g, accent, P(-1, 1, H), P(-1, Ln + 1, H));
    seg(g, shade(accent, 0.8), P(0, -1, H), P(D + 1, -1, H));
    quad(g, shade(rc, 1.12), P(-1, -1, T), P(D + 1, -1, T), P(D + 1, Ln + 1, T), P(-1, Ln + 1, T));
    quad(g, shade(rc, 0.8), P(3, 3, T), P(D - 3, 3, T), P(D - 3, Ln - 3, T), P(3, Ln - 3, T));
    quad(g, GLASS, P(12, 18, T), P(28, 18, T), P(28, 44, T), P(12, 44, T));
    quad(g, GLASS_HI, P(12, 18, T), P(20, 18, T), P(20, 30, T), P(12, 30, T));
    box(g, P, Math.round(D * 0.55), Math.round(Ln * 0.58), T - 1, 13, 16, 6, '#cfd2d8', '#b1b5bd', '#8f939c');
    { const q = P(D * 0.55 + 6, Ln * 0.58 + 8, T + 5); rect(g, '#6c7078', q[0] - 2, q[1] - 2, 4, 3); }
  }

  // ---- a haunted house's roof and tower -----------------------------------------
  if (d.haunted) {
    const rand = rng(2100 + h.index * 11);
    for (let i = 0; i < 11; i++) {                    // missing shingles, the rafters showing
      const q = roofPoint(P, h, 0.12 + rand() * 0.72, 0.08 + rand() * 0.84), w = 2 + Math.floor(rand() * 3);
      rect(g, '#15131d', q[0], q[1], w, 2);
      px(g, '#5a4636', q[0] + 1, q[1] + 1);
    }
    // The tower, at the far end of the front.
    const tw = 18, t0 = Ln - 23, base = H - 2, tall = R + 24, top = base + tall;
    const wallT = shade(wallF, 0.92);
    box(g, P, 1, t0, base, tw, tw, tall, shade(rc, 0.8), wallT, shade(wallN, 0.9));
    for (let k = base + 4; k < top; k += 4) seg(g, shade(wallT, 0.9), P(1, t0 + 1, k), P(1, t0 + tw, k));
    const apex = P(1 + tw / 2, t0 + tw / 2, top + 20);
    tri(g, shade(rc, 1.2), P(-1, t0 - 2, top), P(-1, t0 + tw + 2, top), apex);              // the spire: lit side,
    tri(g, shade(rc, 0.8), P(-1, t0 - 2, top), P(tw + 3, t0 - 2, top), apex);               //   and the side toward us
    seg(g, shade(rc, 1.5), P(-1, t0 - 2, top), apex);
    rect(g, '#15131d', apex[0], apex[1] - 5, 1, 5);                                         // a weather vane
    rect(g, '#15131d', apex[0] - 2, apex[1] - 5, 5, 1);
    const wa = t0 + 5, wb = t0 + 13, w0 = top - 16, w1 = top - 5;                           // its one lit window
    quad(g, trimDk, P(1, wa - 1, w0 - 1), P(1, wb + 1, w0 - 1), P(1, wb + 1, w1 + 1), P(1, wa - 1, w1 + 1));
    quad(g, eerie.glass, P(1, wa, w0), P(1, wb, w0), P(1, wb, w1), P(1, wa, w1));
    quad(g, eerie.hi, P(1, wa + 4, w0 + 5), P(1, wb, w0 + 5), P(1, wb, w1), P(1, wa + 4, w1));
    seg(g, trimDk, P(1, wa + 4, w0), P(1, wa + 4, w1));
    glow(P(1, (wa + wb) / 2, (w0 + w1) / 2), 'window', eerie.light);
  }

  // ---- blast damage (grenade bonus level) ----------------------------------
  // (Drawn only over the house itself, so a hole near an edge never spills
  // into the air beside it.)
  if (h.hits) {
    g.save();
    g.globalCompositeOperation = 'source-atop';
    h.hits.forEach((hit, i) => drawCrater(g, P, hit, i));
    g.restore();
  }

  // A haunted house leans, one way or the other.
  if (d.haunted) {
    const shiftAt = crook(g, oy, h.index & 1 ? 1 : -1);
    if (lights) for (const l of lights) l.x += shiftAt(l.y);
  }
}
