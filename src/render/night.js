// Night, for Haunted Hollow. The street is drawn exactly as in daylight; this
// then darkens it to moonlight everywhere a light does not reach, and lays
// drifting fog over it.
//
// How: a second canvas is filled with the moonlight colour, every light is
// added to it as a soft pool of its own colour, and the result is multiplied
// over the picture. Where the pools add up to white the daylight colours show
// through untouched; everywhere else they sink toward dark blue.
//
// A light is { x, y, r, color, squash, beam, glow }:
//   r       radius in pixels;  squash: how flat the pool is (1 round, 0.55 lying on the ground)
//   beam    1 for the van's headlights (shining up the street), -1 for a car coming the other way
//   glow    also draw a faint halo over the finished picture (lamps, pumpkins, windows)

import { CONFIG } from '../config.js';
import { makeCanvas, rgb } from './pixel.js';

const { width: VW, height: VH } = CONFIG.view;
const BANDS = 7;                 // lights fall off in steps, like everything else in the picture

const sprites = new Map();
function poolSprite(r, color, squash) {
  const key = `${r}|${color}|${squash}`;
  let s = sprites.get(key);
  if (!s) {
    const ry = Math.max(1, Math.round(r * squash));
    const { canvas, g } = makeCanvas(r * 2 + 1, ry * 2 + 1);
    const img = g.createImageData(canvas.width, canvas.height);
    const [cr, cg, cb] = rgb(color);
    for (let y = 0; y < canvas.height; y++) {
      for (let x = 0; x < canvas.width; x++) {
        const d = Math.hypot((x - r) / r, (y - ry) / ry);
        if (d >= 1) continue;
        const a = Math.ceil(Math.pow(1 - d, 1.25) * BANDS) / BANDS;
        const i = (y * canvas.width + x) * 4;
        img.data[i] = cr; img.data[i + 1] = cg; img.data[i + 2] = cb; img.data[i + 3] = Math.round(255 * a);
      }
    }
    g.putImageData(img, 0, 0);
    s = { canvas, ax: r, ay: ry };
    sprites.set(key, s);
  }
  return s;
}

// A headlight beam shining up the street (up and to the left on screen).
// On screen, a point `along` the street and `across` it from the lamp sits at
// (across - along / 2, -along / 2).
let beam = null;
function beamSprite() {
  if (beam) return beam;
  const N = CONFIG.night, len = N.headlightLength, half = 8 + len * N.headlightSpread;
  const w = Math.ceil(len / 2 + half) + 4, h = Math.ceil(len / 2) + 6;
  const ax = w - Math.ceil(half) - 2, ay = h - 3;
  const { canvas, g } = makeCanvas(w, h);
  const img = g.createImageData(w, h);
  const [cr, cg, cb] = rgb('#fff4d6');
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const along = -2 * (y - ay), across = (x - ax) - (y - ay);
      if (along < -4 || along > len) continue;
      const width = 9 + Math.max(0, along) * N.headlightSpread;
      const side = Math.abs(across) / width;
      if (side >= 1) continue;
      const reach = Math.pow(1 - Math.max(0, along) / len, 0.7);
      const a = Math.ceil(reach * (1 - side * side) * BANDS) / BANDS;
      const i = (y * w + x) * 4;
      img.data[i] = cr; img.data[i + 1] = cg; img.data[i + 2] = cb; img.data[i + 3] = Math.round(235 * a);
    }
  }
  g.putImageData(img, 0, 0);
  beam = { canvas, ax, ay };
  return beam;
}

// --- fog: a sheet of mist that tiles in both directions -------------------------
const FOG_W = 256, FOG_H = 128;
const smooth = (t) => t * t * (3 - 2 * t);
const frac = (x) => x - Math.floor(x);
const hash = (i, k) => frac(Math.sin(i * 127.1 + k * 311.7) * 43758.5453);
function cloud(x, y, cell, px, py, seed) {
  const gx = x / cell, gy = y / cell, x0 = Math.floor(gx), y0 = Math.floor(gy);
  const at = (cx, cy) => hash(((cx % px) + px) % px + seed * 17, ((cy % py) + py) % py + seed * 5);
  const fx = smooth(gx - x0), fy = smooth(gy - y0);
  const a = at(x0, y0), b = at(x0 + 1, y0), c = at(x0, y0 + 1), d = at(x0 + 1, y0 + 1);
  return (a + (b - a) * fx) * (1 - fy) + (c + (d - c) * fx) * fy;
}
let fog = null;
function fogSheet() {
  if (fog) return fog;
  const { canvas, g } = makeCanvas(FOG_W, FOG_H);
  const img = g.createImageData(FOG_W, FOG_H);
  const [cr, cg, cb] = rgb(CONFIG.night.fogColor);
  for (let y = 0; y < FOG_H; y++) {
    for (let x = 0; x < FOG_W; x++) {
      // long, low banks: stretched along the screen
      const n = cloud(x, y, 64, 4, 2, 1) * 0.6 + cloud(x, y, 32, 8, 4, 2) * 0.28 + cloud(x, y, 16, 16, 8, 3) * 0.12;
      const a = Math.max(0, n - 0.42) / 0.58;
      const i = (y * FOG_W + x) * 4;
      img.data[i] = cr; img.data[i + 1] = cg; img.data[i + 2] = cb; img.data[i + 3] = Math.round(255 * Math.min(1, a * 1.5));
    }
  }
  g.putImageData(img, 0, 0);
  fog = canvas;
  return fog;
}

function drawFog(g, cam, t) {
  const N = CONFIG.night;
  if (N.fog <= 0) return;
  const sheet = fogSheet();
  g.save();
  // Two banks: one lying on the street (it scrolls with it), one drifting over the top.
  for (const [alpha, drift, follow] of [[N.fog, N.fogDrift, 1], [N.fog * 0.6, -N.fogDrift * 0.6, 0.6]]) {
    g.globalAlpha = alpha;
    const ox = -((((cam.x * follow + t * drift) % FOG_W) + FOG_W) % FOG_W);
    const oy = -((((cam.y * follow) % FOG_H) + FOG_H) % FOG_H);
    for (let y = Math.round(oy); y < VH; y += FOG_H) {
      for (let x = Math.round(ox); x < VW; x += FOG_W) g.drawImage(sheet, x, y);
    }
  }
  g.restore();
}

let dark = null;

export function drawNight(g, lights, cam, t) {
  const N = CONFIG.night;
  dark ||= makeCanvas(VW, VH);
  const d = dark.g;
  d.globalCompositeOperation = 'source-over';
  d.globalAlpha = 1;
  d.fillStyle = N.ambient;
  d.fillRect(0, 0, VW, VH);
  d.globalCompositeOperation = 'lighter';
  for (const l of lights) {
    if (l.beam) {
      const b = beamSprite();
      if (l.beam > 0) d.drawImage(b.canvas, l.x - b.ax, l.y - b.ay);
      else {                                       // a car coming the other way: the same beam, turned round
        d.save();
        d.translate(l.x, l.y);
        d.scale(-1, -1);
        d.globalAlpha = 0.7;
        d.drawImage(b.canvas, -b.ax, -b.ay);
        d.restore();
      }
      continue;
    }
    if (l.x < -l.r || l.x > VW + l.r || l.y < -l.r || l.y > VH + l.r) continue;
    const s = poolSprite(l.r, l.color, l.squash ?? 1);
    d.drawImage(s.canvas, l.x - s.ax, l.y - s.ay);
  }

  g.save();
  g.globalCompositeOperation = 'multiply';
  g.drawImage(dark.canvas, 0, 0);
  g.restore();

  drawFog(g, cam, t);

  // Halos: lamps, pumpkins and lit windows bleed a little into the fog.
  g.save();
  g.globalCompositeOperation = 'lighter';
  g.globalAlpha = 0.3;
  for (const l of lights) {
    if (!l.glow || l.x < -l.r || l.x > VW + l.r || l.y < -l.r || l.y > VH + l.r) continue;
    const s = poolSprite(Math.max(3, Math.round(l.r * 0.5)), l.color, 1);
    g.drawImage(s.canvas, l.x - s.ax, l.y - s.ay);
  }
  g.restore();
}
