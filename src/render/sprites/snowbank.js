// A snowbank: a heap of snow standing up off the ground. It is built as a
// dome over an oval footprint and drawn column by column from the back to the
// front, so it has a real silhouette, a lit side and a shaded side.

import { makeCanvas, cached } from '../pixel.js';
import { vnoise } from '../../util.js';

const HEIGHT = 12;       // how tall the heap stands at its highest, in pixels

const WHITE = '#ffffff', SNOW = '#f1f6fb', SOFT = '#e3ecf5', SHADE = '#cddaea', DEEP = '#b4c6dd', FOOT = '#c3d2e5', RIM = '#b3c5dc';

// Cached sprite for a bank with the given half-widths: { canvas, ax, ay },
// where (ax, ay) is the point on the ground under its centre.
export function getSnowbank(ru, rv, seed) {
  ru = Math.round(ru);
  rv = Math.round(rv);
  return cached(`snowbank:${ru}:${rv}:${seed % 7}`, () => {
    const ax = ru + Math.ceil(rv / 2) + 3, ay = HEIGHT + Math.ceil(rv / 2) + 4;
    const { canvas, g } = makeCanvas(ax + ru + Math.ceil(rv / 2) + 3, ay + Math.ceil(rv / 2) + 3);
    const s = (seed % 7) * 9.7;

    // Height of the heap above the ground at a point of its footprint: a dome
    // with a few lumps, steep at the edges like shovelled snow.
    const top = (du, dv) => {
      const q = (du / ru) * (du / ru) + (dv / rv) * (dv / rv);
      if (q >= 1) return 0;
      const lump = (vnoise(du / 5 + s, dv / 4 + s) - 0.5) * 5 + (vnoise(du / 2.2 + s, dv / 2 - s) - 0.5) * 1.6;
      return Math.max(1, HEIGHT * Math.pow(1 - q, 0.5) + lump * (1 - q));
    };

    for (let dv = rv; dv >= -rv; dv -= 0.5) {             // far side first, so nearer snow covers it
      for (let du = -ru; du <= ru; du++) {
        const h = top(du, dv);
        if (h <= 0) continue;
        const x = ax + Math.round(du - dv / 2), y = ay - Math.round(dv / 2);
        // which way the surface faces here: toward the light (upper left), or away
        const across = top(du + 1.5, dv) - top(du - 1.5, dv);        // > 0: rising to the right, facing left
        const toward = top(du, dv - 2) - top(du, dv + 2);             // < 0: falling toward the viewer
        const q = (du / ru) * (du / ru) + (dv / rv) * (dv / rv);
        // Gentle shading only: the far-from-light side is a soft blue, never a
        // dark band, so the heap sits in the snow rather than on a shadow.
        let color = SNOW;
        if (across > 1.1) color = WHITE;
        else if (across < -2.6 && q < 0.8) color = DEEP;
        else if (across < -1.0) color = SHADE;
        else if (toward < -1.6) color = SOFT;
        g.fillStyle = color;
        g.fillRect(x, y - Math.round(h), 1, Math.round(h) + 1);
      }
    }
    // A thin, soft line along the top of the heap's outline, so it stands out
    // from the snow lying behind it. Only where the heap is a few pixels tall,
    // so the line fades out toward the ends.
    const img = g.getImageData(0, 0, canvas.width, canvas.height);
    const opaque = (x, y) => img.data[(y * canvas.width + x) * 4 + 3] > 0;
    g.fillStyle = RIM;
    for (let x = 0; x < canvas.width; x++) {
      let top = -1, bottom = -1;
      for (let y = 0; y < canvas.height; y++) {
        if (!opaque(x, y)) continue;
        if (top < 0) top = y;
        bottom = y;
      }
      if (top >= 0 && bottom - top >= 5) g.fillRect(x, top, 1, 1);
    }
    // where the heap meets the ground: a single faint line along its near edge
    g.fillStyle = FOOT;
    for (let du = -ru + 1; du < ru; du++) {
      const dv = -rv * Math.sqrt(1 - (du / ru) * (du / ru));
      g.fillRect(ax + Math.round(du - dv / 2), ay - Math.round(dv / 2), 1, 1);
    }
    // a few glints on the lit side
    g.fillStyle = WHITE;
    for (let i = 0; i < 9; i++) {
      const du = -ru * 0.7 + ((i * 37 + seed * 11) % (ru * 1.1)), dv = -rv * 0.5 + ((i * 53 + seed * 7) % rv);
      const h = top(du, dv);
      if (h > 3) g.fillRect(ax + Math.round(du - dv / 2), ay - Math.round(dv / 2) - Math.round(h), 1, 1);
    }
    return { canvas, ax, ay };
  });
}
