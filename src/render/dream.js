// The dream haze drawn over the bonus rounds: the edges of the street melt
// into a soft, slowly drifting mist with a few twinkles in it, so the round
// looks like the daydream it is. The middle of the screen stays clear.
//
// It is built from two things made once: a mask that is see-through in the
// middle and solid at the edges, and a sheet of cloudy mist that wraps round.
// Each frame the mist is slid along, cut to the mask and laid over the scene.

import { CONFIG } from '../config.js';
import { makeCanvas, rgb, rect } from './pixel.js';
import { HUD_HEIGHT } from './hud.js';

const { width: VW, height: VH } = CONFIG.view;
const TOP = HUD_HEIGHT, H = VH - TOP;          // the street, below the HUD bar

const smooth = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
const frac = (x) => x - Math.floor(x);
const hash = (i, k) => frac(Math.sin(i * 127.1 + k * 311.7) * 43758.5453);

// Smooth cloudy noise that repeats every `period` cells across and down.
function cloud(x, y, cell, period, seed) {
  const gx = x / cell, gy = y / cell, x0 = Math.floor(gx), y0 = Math.floor(gy);
  const at = (cx, cy) => hash(((cx % period) + period) % period + seed * 17, ((cy % period) + period) % period + seed * 5);
  const fx = smooth(gx - x0), fy = smooth(gy - y0);
  const a = at(x0, y0), b = at(x0 + 1, y0), c = at(x0, y0 + 1), d = at(x0 + 1, y0 + 1);
  return (a + (b - a) * fx) * (1 - fy) + (c + (d - c) * fx) * fy;
}

let built = null;
function build() {
  const D = CONFIG.dream;
  // The mask: clear inside, solid toward the edges, rounder at the corners.
  const mask = makeCanvas(VW, H), maskData = mask.g.createImageData(VW, H);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < VW; x++) {
      const dx = Math.abs((x + 0.5) / VW * 2 - 1), dy = Math.abs((y + 0.5) / H * 2 - 1);
      const d = Math.pow(Math.pow(dx, 3) + Math.pow(dy, 3), 1 / 3);
      maskData.data[(y * VW + x) * 4 + 3] = Math.round(255 * Math.pow(smooth((d - D.clear) / (1 - D.clear)), D.falloff));
    }
  }
  mask.g.putImageData(maskData, 0, 0);

  // The mist: a sheet as wide as the screen that joins up with itself, tinted
  // between the haze colours and thinner in some places than others.
  const [r1, g1, b1] = rgb(D.colors[0]), [r2, g2, b2] = rgb(D.colors[1]);
  const mist = makeCanvas(VW, H), mistData = mist.g.createImageData(VW, H);
  const cell = VW / 8;                           // eight cells across, so it wraps at the screen's width
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < VW; x++) {
      const n = cloud(x, y * 1.4, cell, 8, 1) * 0.65 + cloud(x, y * 1.4, cell / 2, 16, 2) * 0.35;
      const tint = cloud(x, y, cell * 2, 4, 3);
      const i = (y * VW + x) * 4;
      mistData.data[i] = Math.round(r1 + (r2 - r1) * tint);
      mistData.data[i + 1] = Math.round(g1 + (g2 - g1) * tint);
      mistData.data[i + 2] = Math.round(b1 + (b2 - b1) * tint);
      mistData.data[i + 3] = Math.round(255 * (D.thin + (1 - D.thin) * n));
    }
  }
  mist.g.putImageData(mistData, 0, 0);
  return { mask: mask.canvas, mist: mist.canvas, work: makeCanvas(VW, H) };
}

// t: seconds, always running (the mist keeps drifting on the pause screen).
export function drawDreamHaze(g, t) {
  const D = CONFIG.dream;
  built ||= build();
  const { mask, mist, work } = built;

  // A faint wash over everything, so even the clear middle looks a little unreal.
  rect(g, D.wash, 0, TOP, VW, H);

  // Two sheets of mist sliding opposite ways, cut to the mask.
  const w = work.g;
  w.globalCompositeOperation = 'source-over';
  w.clearRect(0, 0, VW, H);
  for (const [speed, alpha] of [[D.drift, 1], [-D.drift * 0.6, 0.55]]) {
    const off = Math.round((((t * speed) % VW) + VW) % VW);
    w.globalAlpha = alpha;
    w.drawImage(mist, off - VW, 0);
    w.drawImage(mist, off, 0);
  }
  w.globalAlpha = 1;
  w.globalCompositeOperation = 'destination-in';
  w.drawImage(mask, 0, 0);

  // It breathes: a little thicker, a little thinner.
  g.save();
  g.globalAlpha = D.strength * (1 - D.breathe * (0.5 + 0.5 * Math.sin(t * Math.PI * 2 / D.breatheSeconds)));
  g.drawImage(work.canvas, 0, TOP);
  g.restore();

  // Twinkles drifting in the mist, near the edges only.
  for (let i = 0; i < D.twinkles; i++) {
    const edge = i % 4, along = frac(hash(i, 1) + t * 0.012 * (i % 2 ? 1 : -1)), depth = 3 + hash(i, 2) * D.twinkleDepth;
    const x = edge === 0 ? depth : edge === 1 ? VW - depth : along * VW;
    const y = TOP + (edge === 2 ? depth : edge === 3 ? H - depth : along * H);
    const phase = frac(t * (0.25 + hash(i, 3) * 0.3) + hash(i, 4));
    const size = phase < 0.12 ? 1 : phase < 0.24 ? 2 : phase < 0.36 ? 1 : 0;
    if (!size && phase > 0.5) continue;
    const px = Math.round(x), py = Math.round(y);
    rect(g, '#ffffff', px - size, py, size * 2 + 1, 1);
    rect(g, '#ffffff', px, py - size, 1, size * 2 + 1);
  }
}
