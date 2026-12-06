// Small pixel particles: dust, impact puffs, glass, cardboard, sparkles.
// Particles live in world space so they scroll with the street.

const MAX = 1200;

export function spawn(s, p) {
  if (s.particles.length >= MAX) s.particles.shift();
  s.particles.push({
    u: p.u, v: p.v, h: p.h ?? 0,
    vu: p.vu ?? 0, vv: p.vv ?? 0, vh: p.vh ?? 0,
    gravity: p.gravity ?? 0,
    drag: p.drag ?? 0,
    life: p.life ?? 0.5, age: 0,
    color: p.color, fade: p.fade ?? null,   // optional second colour for the last half
    size: p.size ?? 1,
    floor: p.floor ?? 0,                    // height it settles on
  });
}

export function burst(s, n, base, vary) {
  for (let i = 0; i < n; i++) {
    const a = s.fxRand() * Math.PI * 2, sp = vary.speed * (0.35 + s.fxRand() * 0.65);
    spawn(s, {
      ...base,
      vu: (base.vu ?? 0) + Math.cos(a) * sp,
      vv: (base.vv ?? 0) + Math.sin(a) * sp * 2,
      vh: (vary.up ?? 0) * (0.4 + s.fxRand() * 0.6),
      life: base.life * (0.6 + s.fxRand() * 0.4),
      color: Array.isArray(vary.colors) ? vary.colors[(s.fxRand() * vary.colors.length) | 0] : base.color,
      size: vary.sizes ? vary.sizes[(s.fxRand() * vary.sizes.length) | 0] : base.size,
    });
  }
}

export function updateParticles(s, dt) {
  const list = s.particles;
  let w = 0;
  for (let i = 0; i < list.length; i++) {
    const p = list[i];
    p.age += dt;
    if (p.age >= p.life) continue;
    p.vh -= p.gravity * dt;
    if (p.drag) {
      const k = Math.max(0, 1 - p.drag * dt);
      p.vu *= k; p.vv *= k;
    }
    p.u += p.vu * dt;
    p.v += p.vv * dt;
    p.h += p.vh * dt;
    if (p.h < p.floor) { p.h = p.floor; p.vh = -p.vh * 0.3; p.vu *= 0.5; p.vv *= 0.5; }
    list[w++] = p;
  }
  list.length = w;
}

// --- recipes ----------------------------------------------------------------
const DUST = ['#d8d0c0', '#c4bba8', '#b0a894'];
const CARD = ['#dcab66', '#b8843f', '#f3e6bc'];
const GLASS = ['#cdeaf8', '#84bde0', '#ffffff'];
const WHITE = ['#f6f2e8', '#d3cdbf', '#e23b2e'];
const SPARK = ['#ffe36a', '#fff6c0', '#ffffff', '#ffb02e'];

export function dustPuff(s, u, v, h = 0, n = 5) {
  burst(s, n, { u, v, h, life: 0.4, gravity: -20, drag: 4, size: 1, floor: h }, { speed: 26, up: 14, colors: DUST });
}

export function landingPuff(s, u, v, h, strength) {
  burst(s, 4 + Math.round(strength * 5), { u, v, h, life: 0.45, gravity: 60, drag: 3, floor: h }, { speed: 30 + strength * 30, up: 30, colors: DUST });
}

export function wallChips(s, u, v, h) {
  burst(s, 5, { u, v, h, vu: -30, life: 0.4, gravity: 300, floor: 0 }, { speed: 30, up: 40, colors: CARD });
}

export function glassShatter(s, u, v, h) {
  burst(s, 18, { u, v, h, vu: -45, life: 0.8, gravity: 420, floor: 0 }, { speed: 55, up: 90, colors: GLASS, sizes: [1, 1, 2] });
}

export function fragileShatter(s, u, v, h) {
  burst(s, 16, { u, v, h: h + 3, life: 0.9, gravity: 420, floor: h }, { speed: 60, up: 110, colors: WHITE, sizes: [1, 2, 2] });
  burst(s, 12, { u, v, h: h + 3, life: 0.7, gravity: 380, floor: h }, { speed: 45, up: 80, colors: GLASS });
  burst(s, 6, { u, v, h: h + 2, life: 0.6, gravity: -30, drag: 4, floor: h }, { speed: 24, up: 20, colors: DUST, sizes: [2] });
}

export function successSparkle(s, u, v, h, big) {
  burst(s, big ? 18 : 10, { u, v, h: h + 4, life: 0.7, gravity: 160, floor: h }, { speed: 40, up: big ? 110 : 80, colors: SPARK });
}

export function crashDebris(s, u, v) {
  burst(s, 14, { u, v, h: 8, life: 0.7, gravity: 380, floor: 0 }, { speed: 70, up: 100, colors: ['#ffb02e', '#f2f2f2', '#8a8f99', '#3a3a44'], sizes: [1, 2] });
  burst(s, 8, { u, v, h: 6, life: 0.8, gravity: -40, drag: 3, floor: 0 }, { speed: 30, up: 20, colors: ['#9a9aa4', '#c4c4cc', '#6a6a74'], sizes: [2, 3] });
}

// Grey smoke rising from the bonnet while the van is stalled.
export function stallSmoke(s, u, v) {
  spawn(s, {
    u: u + (s.fxRand() - 0.5) * 12, v, h: 14, vu: (s.fxRand() - 0.5) * 10, vv: (s.fxRand() - 0.5) * 12, vh: 22,
    gravity: -18, drag: 1.5, life: 0.9, color: '#c9c9d2', fade: '#7c7c88', size: s.fxRand() < 0.5 ? 2 : 3,
  });
}

// Paper confetti across the road at the finish line.
export function confetti(s, u, v) {
  const colors = ['#ff6b5e', '#ffe36a', '#6fe0d2', '#8ff0a0', '#b79cff', '#ffffff'];
  for (let i = 0; i < 46; i++) {
    spawn(s, {
      u: u + (s.fxRand() - 0.5) * 110, v: v + (s.fxRand() - 0.5) * 60, h: 30 + s.fxRand() * 40,
      vu: (s.fxRand() - 0.5) * 40, vv: 30 + s.fxRand() * 60, vh: 30 + s.fxRand() * 60,
      gravity: 110, drag: 1.2, life: 1.6 + s.fxRand() * 0.8, color: colors[(s.fxRand() * colors.length) | 0],
      size: s.fxRand() < 0.4 ? 2 : 1,
    });
  }
}

export function exhaustPuff(s, u, v) {
  spawn(s, { u, v, h: 3, vu: (s.fxRand() - 0.5) * 8, vv: -20 - s.fxRand() * 20, vh: 8, gravity: -14, drag: 2, life: 0.5, color: '#8f8f9a', fade: '#6b6b76', size: 1 });
}
