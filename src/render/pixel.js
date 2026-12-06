// Low-level pixel drawing. Everything is drawn with whole-pixel fillRect
// calls, so edges stay crisp when the canvas is scaled up.

export function rect(g, color, x, y, w, h) {
  g.fillStyle = color;
  g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

export function px(g, color, x, y) {
  g.fillStyle = color;
  g.fillRect(Math.round(x), Math.round(y), 1, 1);
}

export function line(g, color, x0, y0, x1, y1) {
  x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
  g.fillStyle = color;
  const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
  let err = dx + dy;
  for (;;) {
    g.fillRect(x0, y0, 1, 1);
    if (x0 === x1 && y0 === y1) break;
    const e2 = 2 * err;
    if (e2 >= dy) { err += dy; x0 += sx; }
    if (e2 <= dx) { err += dx; y0 += sy; }
  }
}

// Scanline polygon fill with hard edges. pts is a flat [x0, y0, x1, y1, ...].
const crossings = [];
export function poly(g, color, pts) {
  g.fillStyle = color;
  const n = pts.length >> 1;
  let minY = Infinity, maxY = -Infinity;
  for (let i = 0; i < n; i++) {
    const y = pts[i * 2 + 1];
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }
  for (let y = Math.floor(minY); y < Math.ceil(maxY); y++) {
    const cy = y + 0.5;
    crossings.length = 0;
    for (let i = 0, j = n - 1; i < n; j = i++) {
      const ax = pts[i * 2], ay = pts[i * 2 + 1], bx = pts[j * 2], by = pts[j * 2 + 1];
      if ((ay <= cy && by > cy) || (by <= cy && ay > cy)) {
        crossings.push(ax + ((cy - ay) / (by - ay)) * (bx - ax));
      }
    }
    crossings.sort((a, b) => a - b);
    for (let k = 0; k + 1 < crossings.length; k += 2) {
      const xa = Math.ceil(crossings[k] - 0.5), xb = Math.ceil(crossings[k + 1] - 0.5);
      if (xb > xa) g.fillRect(xa, y, xb - xa, 1);
    }
  }
}

// Convenience wrappers taking [x, y] points.
export function quad(g, color, a, b, c, d) {
  poly(g, color, [a[0], a[1], b[0], b[1], c[0], c[1], d[0], d[1]]);
}
export function tri(g, color, a, b, c) {
  poly(g, color, [a[0], a[1], b[0], b[1], c[0], c[1]]);
}
export function seg(g, color, a, b) {
  line(g, color, a[0], a[1], b[0], b[1]);
}

export function disc(g, color, cx, cy, r) {
  g.fillStyle = color;
  cx = Math.round(cx); cy = Math.round(cy);
  const rr = (r + 0.5) * (r + 0.5);
  for (let dy = -r; dy <= r; dy++) {
    const half = Math.floor(Math.sqrt(rr - dy * dy));
    g.fillRect(cx - half, cy + dy, half * 2 + 1, 1);
  }
}

export function ellipse(g, color, cx, cy, rx, ry) {
  g.fillStyle = color;
  cx = Math.round(cx); cy = Math.round(cy);
  for (let dy = -ry; dy <= ry; dy++) {
    const t = dy / (ry + 0.5);
    const half = Math.floor((rx + 0.5) * Math.sqrt(1 - t * t));
    g.fillRect(cx - half, cy + dy, half * 2 + 1, 1);
  }
}

// --- oblique projection kit -------------------------------------------------
// The street is drawn in an oblique view: across-the-street (du) is horizontal,
// along-the-street (dv) runs up and to the left at 45 degrees, and height is
// straight up. makeP returns a function mapping a local 3D offset from a screen
// origin (ox, oy) to a screen point.
export function makeP(ox, oy) {
  return (du, dv, h) => [ox + du - dv * 0.5, oy - dv * 0.5 - h];
}

// A box seen from the viewer's side: left face, near face and top.
export function box(g, P, du, dv, h0, w, len, ht, cTop, cLeft, cNear) {
  const h1 = h0 + ht;
  quad(g, cLeft, P(du, dv, h0), P(du, dv + len, h0), P(du, dv + len, h1), P(du, dv, h1));
  quad(g, cNear, P(du, dv, h0), P(du + w, dv, h0), P(du + w, dv, h1), P(du, dv, h1));
  quad(g, cTop, P(du, dv, h1), P(du + w, dv, h1), P(du + w, dv + len, h1), P(du, dv + len, h1));
}

// --- colour helpers ---------------------------------------------------------
export function rgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [n >> 16, (n >> 8) & 255, n & 255];
}
function toHex(r, g, b) {
  const c = (v) => Math.max(0, Math.min(255, Math.round(v)));
  return '#' + ((1 << 24) | (c(r) << 16) | (c(g) << 8) | c(b)).toString(16).slice(1);
}

// f < 1 darkens (shadows drift slightly blue), f > 1 lightens (highlights
// drift slightly warm). Gives flat base colours a 16-bit style ramp.
const shadeCache = new Map();
export function shade(hex, f) {
  const key = hex + f;
  let out = shadeCache.get(key);
  if (out) return out;
  const [r, g, b] = rgb(hex);
  if (f <= 1) {
    out = toHex(r * f * 0.97, g * f, b * f + 20 * (1 - f));
  } else {
    const t = f - 1;
    out = toHex(r + (255 - r) * t, g + (255 - g) * t * 0.95, b + (255 - b) * t * 0.7);
  }
  shadeCache.set(key, out);
  return out;
}

export function mix(hexA, hexB, t) {
  const a = rgb(hexA), b = rgb(hexB);
  return toHex(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t);
}

// --- canvases and pixel maps ------------------------------------------------
export function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  g.imageSmoothingEnabled = false;
  return { canvas: c, g };
}

// Build a small sprite from rows of characters and a character -> colour map.
// Characters missing from the palette (such as '.') are transparent.
export function pixmap(rows, palette) {
  const { canvas, g } = makeCanvas(rows[0].length, rows.length);
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      const col = palette[row[x]];
      if (col) { g.fillStyle = col; g.fillRect(x, y, 1, 1); }
    }
  });
  return canvas;
}

// Draw a canvas sprite, optionally mirrored left-to-right.
export function blit(g, sprite, x, y, flip = false) {
  x = Math.round(x); y = Math.round(y);
  if (!flip) { g.drawImage(sprite, x, y); return; }
  g.save();
  g.translate(x + sprite.width, y);
  g.scale(-1, 1);
  g.drawImage(sprite, 0, 0);
  g.restore();
}

const spriteCache = new Map();
export function cached(key, make) {
  let s = spriteCache.get(key);
  if (!s) { s = make(); spriteCache.set(key, s); }
  return s;
}
