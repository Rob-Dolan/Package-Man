// Draws the street: ground first, then every standing object sorted from far
// to near so nearer things overlap farther ones, then markers and effects.

import { CONFIG } from '../config.js';
import { clamp } from '../util.js';
import { LAYOUT as L, screenX, screenY, groundHeight } from '../game/world.js';
import { currentDelivery } from '../game/deliveries.js';
import { drawGround } from './ground.js';
import { makeCanvas, rect, line, disc } from './pixel.js';
import { drawText, textWidth } from './font.js';
import { drawHouse, houseMetrics } from './sprites/house.js';
import { getTree } from './sprites/tree.js';
import { drawMailbox, drawLamp, drawBench, drawHydrant, drawUmbrella, drawTowel, drawBoard, drawWrecked } from './sprites/props.js';
import { drawCraneTruck, drawWreckingBall, CRANE_TIP } from './sprites/crane.js';
import { swingPreview, ballPosition } from '../game/wrecking.js';
import { drawRunner } from './sprites/pirates.js';
import { parcelPosition } from '../game/pirates.js';
import { drawSurfer } from './sprites/surfer.js';
import { drawGullPerched, drawGullFlying } from './sprites/gull.js';
import { drawCarolers } from './sprites/carolers.js';
import { drawResident } from './sprites/resident.js';
import { drawGrenade, drawFire } from './sprites/grenade.js';
import { getSnowbank } from './sprites/snowbank.js';
import { getBuilding, buildingLength, drawTractor, drawChicken, drawPig } from './sprites/farm.js';
import { bankShapes } from '../game/snow.js';
import { previewArc } from '../game/demolition.js';
import { drawVan } from './sprites/van.js';
import { drawPackageShadow, drawPackageFlying, drawPackageResting, drawPackageBroken } from './sprites/package.js';
import { drawCar, drawTrashCan } from './sprites/car.js';
import { drawDriver } from './sprites/driver.js';
import { drawDog } from './sprites/dog.js';
import { drawTargetMarker, drawUpcomingMarker, drawResultMarker } from './sprites/marker.js';

const { width: VW, height: VH } = CONFIG.view;
const items = [];
const cam = { x: 0, y: 0 };      // the session camera plus any screen shake

// Depth key: larger is farther from the viewer.
const depth = (u, v) => v + 0.5 * u;

function houseSprite(h) {
  if (!h.sprite) {
    const m = houseMetrics(h);
    const { canvas, g } = makeCanvas(m.w, m.h);
    drawHouse(g, m.ox, m.oy, h);
    h.sprite = { canvas, ox: m.ox, oy: m.oy };
  }
  return h.sprite;
}

function drawHouseItem(g, s, h) {
  const sp = houseSprite(h);
  g.drawImage(sp.canvas, screenX(cam, L.frontU, h.bv0) - sp.ox, screenY(cam, h.bv0) - sp.oy);
}

// A snowbank beside a front walk: a heap standing up off the ground.
function drawBankItem(g, s, bank) {
  const sp = getSnowbank(bank.ru, bank.rv, Math.round(bank.v));
  g.drawImage(sp.canvas, screenX(cam, bank.u, bank.v) - sp.ax, screenY(cam, bank.v) - sp.ay);
}

function drawDecorItem(g, s, d) {
  const x = screenX(cam, d.u, d.v), y = screenY(cam, d.v);
  const big = d.kind === 'barn' || d.kind === 'silo';               // wide things show from further off screen
  if (x < (big ? -130 : -40) || x > VW + (big ? 110 : 40)) return;
  if (d.wrecked) { drawWrecked(g, x, y, d, s.time); return; }           // the wrecking ball has been through
  switch (d.kind) {
    case 'tree': {
      const t = getTree(d.type, d.variant);
      g.drawImage(t.canvas, x - t.ax, y - t.ay);
      break;
    }
    case 'mailbox': {
      const dl = d.house.deliveryIndex >= 0 ? s.deliveries[d.house.deliveryIndex] : null;
      drawMailbox(g, x, y, d.house.def.accent || d.house.def.door, !!dl && dl.status === 'pending');
      break;
    }
    case 'lamp': drawLamp(g, x, y, d.u < 0 ? 1 : -1); break;
    case 'bench': drawBench(g, x, y); break;
    case 'hydrant': drawHydrant(g, x, y); break;
    case 'barn':
    case 'silo': {
      const b = getBuilding(d.kind, d.variant, d.silo);
      g.drawImage(b.canvas, x - b.ax, y - b.ay);
      break;
    }
    case 'umbrella': drawUmbrella(g, x, y, d.variant); break;
    case 'towel': drawTowel(g, x, y, d.variant); break;
    case 'board': drawBoard(g, x, y, d.variant); break;
  }
}

function drawVanItem(g, s) {
  const van = s.van;
  // The van's rear-left corner: half a width left and 12 rows toward the viewer.
  const x = screenX(cam, van.u - CONFIG.van.width / 2, van.v) + 12;
  const y = screenY(cam, van.v) + 12;
  if (van.grace > 0 && van.stall <= 0 && Math.floor(s.time * 14) % 2 === 0) return;   // flicker while ghosting
  const parked = s.mode === 'onFoot' || van.stall > 0;
  const draw = s.bonus && s.bonus.kind === 'wrecking' ? drawCraneTruck : drawVan;
  draw(g, x, y, {
    braking: van.braking,
    hazards: parked ? (s.time * 2) % 1 : null,
    bob: van.stall <= 0 && s.mode === 'driving' && van.speed > 30 && Math.floor(s.time * 9) % 4 === 0 ? 1 : 0,
  });
}

function drawPackageItem(g, s, p) {
  const gh = groundHeight(s.world, p.u, p.v);
  const x = screenX(cam, p.u, p.v), y = screenY(cam, p.v, gh);
  if (p.state === 'broken') { drawPackageBroken(g, x, y); return; }
  if (p.state !== 'flying') { drawPackageResting(g, x, y, p.fragile); return; }
  drawPackageShadow(g, x, y, p.h - gh);
  drawPackageFlying(g, x, screenY(cam, p.v, p.h) - 4, p.spin, p.fragile);
}

function drawObstacleItem(g, s, o) {
  if (o.kind === 'can') {
    drawTrashCan(g, screenX(cam, o.u, o.v), screenY(cam, o.v), o.hit);
    return;
  }
  if (o.kind === 'tractor') {
    const x = screenX(cam, o.u - o.w / 2, o.v) + 9, y = screenY(cam, o.v) + 9;
    if (y > -40 && y < VH + 60) drawTractor(g, x, y, s.time);
    return;
  }
  if (o.kind === 'chicken') {
    drawChicken(g, screenX(cam, o.u, o.v), screenY(cam, o.v), o.facing, o.step, o.variant);
    return;
  }
  if (o.kind === 'pig') {
    drawPig(g, screenX(cam, o.u, o.v), screenY(cam, o.v), o.facing, o.step);
    return;
  }
  if (o.kind === 'carolers') {
    drawCarolers(g, screenX(cam, o.u, o.v), screenY(cam, o.v), o.variant, s.time);
    return;
  }
  if (o.kind === 'surfer') {
    drawSurfer(g, screenX(cam, o.u, o.v), screenY(cam, o.v), o.dir, o.step, o.variant);
    return;
  }
  // near-left corner: half a width left and 10 rows toward the viewer
  const x = screenX(cam, o.u - o.w / 2, o.v) + 10, y = screenY(cam, o.v) + 10;
  if (y < -30 || y > VH + 60) return;
  drawCar(g, x, y, o.color, o.oncoming, o.braking);
}

function drawDriverItem(g, s, dr) {
  const gh = groundHeight(s.world, dr.u, dr.v);
  const carrying = dr.carrying ? (dr.carrying.fragile ? 'fragile' : 'regular') : null;
  drawDriver(g, screenX(cam, dr.u, dr.v), screenY(cam, dr.v, gh), dr.facing, dr.step, dr.moving, carrying, dr.stun > 0, s.time);
}

function drawDogItem(g, s, dog) {
  const x = screenX(cam, dog.u, dog.v), y = screenY(cam, dog.v);
  if (x < -20 || x > VW + 20 || y < -20 || y > VH + 20) return;
  drawDog(g, x, y, dog, s.time);
}

function drawResidentItem(g, s, r) {
  const x = screenX(cam, r.u, r.v), y = screenY(cam, r.v, groundHeight(s.world, r.u, r.v));
  if (x < -20 || x > VW + 20 || y < -10 || y > VH + 30) return;
  drawResident(g, x, y, r, s.time);
}

// Porch Pirate Payback: thieves and bystanders.
function drawThiefItem(g, s, r) {
  const x = screenX(cam, r.u, r.v), y = screenY(cam, r.v, groundHeight(s.world, r.u, r.v));
  if (x > -20 && x < VW + 20 && y > -10 && y < VH + 30) drawRunner(g, x, y, r, s.time, true);
}
function drawBystanderItem(g, s, r) {
  const x = screenX(cam, r.u, r.v), y = screenY(cam, r.v);
  if (x > -20 && x < VW + 20 && y > -10 && y < VH + 30) drawRunner(g, x, y, r, s.time, false);
}

// The wrecking ball on its chain, and while it is being wound up, a line on
// the ground showing how far the swing will reach.
function drawWrecker(g, s) {
  const B = s.bonus, van = s.van, r = CONFIG.wrecking.ballRadius;
  if (s.charge.active) {
    const p = swingPreview(s);
    const y = screenY(cam, p.v), x0 = screenX(cam, p.from, p.v), x1 = screenX(cam, p.to, p.v);
    for (let x = x0; x < x1; x += 4) {
      g.fillStyle = '#15131d';
      g.fillRect(x - 1, y - 1, 4, 3);
      g.fillStyle = p.hits ? '#ffe36a' : '#ffffff';
      g.fillRect(x, y, 2, 1);
    }
    g.fillStyle = '#15131d';                                   // where it will end: a cross, gold if it reaches a house
    g.fillRect(x1 - 4, y - 1, 9, 3);
    g.fillRect(x1 - 1, y - 4, 3, 9);
    g.fillStyle = p.hits ? '#ffe36a' : '#ffffff';
    g.fillRect(x1 - 3, y, 7, 1);
    g.fillRect(x1, y - 3, 1, 7);
  }
  const tu = van.u + CRANE_TIP.du, tv = van.v + CRANE_TIP.dv;
  const ball = ballPosition(s);
  drawWreckingBall(g, screenX(cam, tu, tv), screenY(cam, tv, CRANE_TIP.h), screenX(cam, ball.u, ball.v), screenY(cam, ball.v, ball.h) - r, screenY(cam, ball.v), r);
}

function drawGrenadeItem(g, s, gr) {
  drawGrenade(g, screenX(cam, gr.u, gr.v), screenY(cam, gr.v, gr.h), screenY(cam, gr.v), gr.spin);
}

// Fires where grenades have hit houses that are still standing.
function drawFires(g, s) {
  for (const house of s.world.houses) {
    if (!house.hits || house.demolished) continue;
    const y0 = screenY(cam, house.bv0);
    if (y0 < -80 || y0 > VH + 140) continue;
    house.hits.forEach((hit, i) => {
      drawFire(g, screenX(cam, L.frontU + hit.du, house.bv0 + hit.dv), screenY(cam, house.bv0 + hit.dv, hit.h) - 2, s.time, i * 7 + house.index);
    });
  }
}

// The path the next grenade would take. While the throw is charging it is a
// chain of bright outlined beads ending in a ringed cross where it will land;
// otherwise a faint trace of a half-power throw at the current tilt.
function drawAimArc(g, s) {
  const B = s.bonus;
  if (s.mode !== 'driving' || B.left <= 0 || s.van.stall > 0) return;
  const charging = s.charge.active;
  const points = previewArc(s, charging ? s.charge.t : 0.5);
  const end = points[points.length - 1];
  const ex = screenX(cam, end.u, end.v), ey = screenY(cam, end.v, end.h);
  if (!charging) {
    g.fillStyle = 'rgba(255,246,192,0.4)';
    points.forEach((p, i) => { if (i % 2 === 0) g.fillRect(screenX(cam, p.u, p.v), screenY(cam, p.v, p.h), 1, 1); });
    for (let k = -2; k <= 2; k++) { g.fillRect(ex + k, ey + k, 1, 1); g.fillRect(ex + k, ey - k, 1, 1); }
    return;
  }
  const beads = points.slice(0, -1).map((p) => [screenX(cam, p.u, p.v), screenY(cam, p.v, p.h)]);
  g.fillStyle = '#15131d';
  for (const [x, y] of beads) g.fillRect(x - 1, y - 1, 4, 4);
  beads.forEach(([x, y], i) => {
    g.fillStyle = (i + Math.floor(s.time * 10)) % 3 === 0 ? '#ffe36a' : '#ffffff';       // a ripple runs along it
    g.fillRect(x, y, 2, 2);
  });
  // where it will land: a pulsing ring with a cross through it
  const r = 5 + (Math.floor(s.time * 6) & 1);
  for (const [color, grow] of [['#15131d', 1], ['#ffe36a', 0]]) {
    g.fillStyle = color;
    for (let a = 0; a < 6.283; a += 0.18) {
      g.fillRect(Math.round(ex + Math.cos(a) * (r + grow)) - grow, Math.round(ey + Math.sin(a) * (r + grow)) - grow, 1 + grow * 2, 1 + grow * 2);
    }
  }
  g.fillStyle = '#15131d';
  g.fillRect(ex - 4, ey - 1, 9, 3);
  g.fillRect(ex - 1, ey - 4, 3, 9);
  g.fillStyle = '#ffffff';
  g.fillRect(ex - 3, ey, 7, 1);
  g.fillRect(ex, ey - 3, 1, 7);
}

// Fireballs: each swells quickly from white through yellow to orange, then
// thins to a ring of smoke.
function drawBlasts(g, s) {
  for (const b of s.bonus.blasts) {
    const t = b.age / b.life;
    const r = Math.max(1, Math.round(b.radius * (1 - Math.pow(1 - t, 3))));
    const x = screenX(cam, b.u, b.v), y = screenY(cam, b.v, b.h);
    if (t < 0.6) {
      disc(g, t < 0.3 ? '#ff8a2a' : '#e2552a', x, y, r);
      if (r > 2) disc(g, t < 0.3 ? '#ffd23a' : '#ff9a2e', x, y, Math.round(r * 0.74));
      if (r > 4 && t < 0.45) disc(g, t < 0.2 ? '#ffffff' : '#fff0a0', x, y, Math.round(r * 0.46));
    } else {
      const fade = t > 0.82;
      g.fillStyle = t < 0.75 ? '#ff8a2a' : '#8a8890';
      for (let a = 0, k = 0; a < 6.283; a += 1 / r, k++) {
        if (fade && k % 2) continue;
        g.fillRect(Math.round(x + Math.cos(a) * r), Math.round(y + Math.sin(a) * r), 2, 2);
      }
    }
  }
  if (s.bonus.flash > 0) {
    g.fillStyle = `rgba(255,246,214,${(s.bonus.flash * 0.6).toFixed(3)})`;
    g.fillRect(0, 0, VW, VH);
  }
}

function drawGullItem(g, s, gull) {
  const x = screenX(cam, gull.u, gull.v), y = screenY(cam, gull.v, gull.h);
  if (x < -20 || x > VW + 20 || y < -20 || y > VH + 30) return;
  if (gull.state === 'perch') { drawGullPerched(g, x + 1, y, gull.facing, s.time + gull.v); return; }
  rect(g, 'rgba(12,14,26,0.25)', x - 3, screenY(cam, gull.v) - 1, 6, 2);
  if (gull.cargo) drawPackageResting(g, x, y + 9, gull.cargo.fragile);
  drawGullFlying(g, x, y, gull.facing, s.time);
}

// --- overlays ---------------------------------------------------------------
function drawPorchOutline(g, h, color) {
  const p = h.porch;
  const y0 = screenY(cam, p.v0, p.height), y1 = screenY(cam, p.v1, p.height);
  const a = screenX(cam, p.u0, p.v0), b = screenX(cam, L.frontU, p.v0) - 1;
  const c = screenX(cam, L.frontU, p.v1) - 1, d = screenX(cam, p.u0, p.v1);
  line(g, color, a, y0, b, y0);
  line(g, color, a, y0, d, y1);
  line(g, color, d, y1, c, y1);
  line(g, color, b, y0, c, y1);
}

function drawMarkers(g, s) {
  if (!s.features.throw) return;
  const next = currentDelivery(s);
  for (const d of s.deliveries) {
    const h = d.house, mid = (h.porch.v0 + h.porch.v1) / 2;
    const x = screenX(cam, h.porch.u0 + Math.round(h.porch.depth / 2), mid), y = screenY(cam, mid, 30);
    if (y < -10 || y > VH + 40) continue;
    if (d.status === 'pending') {
      if (d === next) {
        const carried = s.mode === 'onFoot';
        // (Routes can switch the outline off: decorated porches are meant to be harder to read.)
        if (!s.route.hidePorchOutline && Math.floor(s.time * 5) % 2 === 0) drawPorchOutline(g, h, d.fragile ? '#ff6a5a' : '#ffe36a');
        drawTargetMarker(g, x, Math.max(y, 54), s.time, d.fragile && !carried ? true : d.fragile);
      } else {
        drawUpcomingMarker(g, x, y + 4, d.fragile);
      }
    } else if (d.status === 'done' && s.time - d.doneAt < 4 && d.result !== 'passed') {
      drawResultMarker(g, x, y + 6, d.points > 0);
    }
  }
}

function drawParticles(g, s) {
  for (const p of s.particles) {
    const x = screenX(cam, p.u, p.v), y = screenY(cam, p.v, p.h);
    g.fillStyle = p.fade && p.age > p.life * 0.5 ? p.fade : p.color;
    g.fillRect(x, y, p.size, p.size);
  }
}

function drawPopups(g, s) {
  for (const pop of s.popups) {
    if (pop.age < 0) continue;
    if (pop.age > pop.life - 0.35 && Math.floor(pop.age * 20) % 2 === 0) continue;
    const half = textWidth(pop.text) / 2 + 3;
    const x = clamp(screenX(cam, pop.u, pop.v), half, VW - half);
    const y = Math.max(24, screenY(cam, pop.v, pop.h) - 12 - Math.round(Math.min(pop.age, 0.8) * 16));
    drawText(g, pop.text, x, y, pop.color, { align: 'center', outline: '#15131d' });
  }
}

// Charge meter floating beside the van.
function drawChargeMeter(g, s) {
  if (!s.charge.active) return;
  const x = screenX(cam, s.van.u - CONFIG.van.width / 2 - 9, s.van.v) - 6, y = screenY(cam, s.van.v) - 34;
  const t = s.charge.t, hgt = 30, fill = Math.round(t * (hgt - 2));
  rect(g, '#15131d', x - 1, y - 1, 8, hgt + 2);
  rect(g, '#34303f', x, y, 6, hgt);
  rect(g, t < 0.4 ? '#5ad15a' : t < 0.75 ? '#f2c43a' : '#f0553a', x + 1, y + hgt - 1 - fill, 4, fill);
  rect(g, 'rgba(255,255,255,0.4)', x + 1, y + hgt - 1 - fill, 1, fill);
  for (const k of [0.25, 0.5, 0.75]) rect(g, '#15131d', x + 3, y + hgt - 1 - Math.round(k * (hgt - 2)), 3, 1);
  if (t >= 1 && Math.floor(s.time * 10) % 2 === 0) rect(g, '#ffffff', x, y, 6, 1);
}

// Snow falling across the whole view (snow theme).
function drawSnowfall(g, t) {
  for (let i = 0; i < 46; i++) {
    const speed = 16 + (i % 5) * 5, sway = Math.sin(t * (0.6 + (i % 7) * 0.13) + i) * 5;
    const x = ((i * 53 + sway + t * (4 + (i % 3) * 3)) % (VW + 10) + VW + 10) % (VW + 10) - 5;
    const y = ((i * 37 + t * speed) % (VH + 6)) - 3;
    g.fillStyle = i % 4 === 0 ? '#dfe9f3' : '#ffffff';
    g.fillRect(Math.round(x), Math.round(y), i % 6 === 0 ? 2 : 1, i % 6 === 0 ? 2 : 1);
  }
}

function lowerBound(list, v) {
  let lo = 0, hi = list.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (list[mid].v < v) lo = mid + 1; else hi = mid;
  }
  return lo;
}

export function drawScene(g, s) {
  const world = s.world;
  cam.x = s.cam.x;
  cam.y = s.cam.y;
  if (s.shake > 0) {
    const amp = Math.min(3, Math.ceil(s.shake * 12));
    cam.x += Math.round((s.fxRand() - 0.5) * 2 * amp);
    cam.y += Math.round((s.fxRand() - 0.5) * 2 * amp);
  }
  drawGround(g, world, cam);

  items.length = 0;
  const vTop = -2 * cam.y + 80;              // a little beyond the top edge
  const vBot = -2 * (cam.y + VH) - 140;      // tall things below the bottom edge still show

  for (const h of world.houses) {
    if (h.bv1 < vBot || h.bv0 > vTop) continue;
    items.push({ key: depth(L.frontU, h.bv1), draw: drawHouseItem, ref: h });
    if (h.snowbank) {
      for (const bank of h.banks || (h.banks = bankShapes(h))) {
        items.push({ key: depth(bank.u, bank.v - bank.rv), draw: drawBankItem, ref: bank });
      }
    }
  }
  const decor = world.decor;
  for (let i = lowerBound(decor, vBot); i < decor.length && decor[i].v <= vTop; i++) {
    // (A barn is sorted by its far end, like a house, so things in front of it show.)
    items.push({ key: depth(decor[i].u, decor[i].v + buildingLength(decor[i].kind)), draw: drawDecorItem, ref: decor[i] });
  }
  items.push({ key: depth(s.van.u, s.van.v), draw: drawVanItem, ref: null });
  for (const p of s.packages) items.push({ key: depth(p.u, p.v) - 3, draw: drawPackageItem, ref: p });
  for (const o of s.traffic.obstacles) {
    if (o.v > vBot && o.v < vTop) items.push({ key: depth(o.u, o.v), draw: drawObstacleItem, ref: o });
  }
  for (const dog of s.dogs) items.push({ key: depth(dog.u, dog.v), draw: drawDogItem, ref: dog });
  for (const gull of s.gulls) {
    if (gull.state !== 'gone') items.push({ key: depth(gull.u, gull.v) - 2, draw: drawGullItem, ref: gull });
  }
  if (s.bonus && s.bonus.kind === 'windows') {
    for (const r of s.bonus.residents) items.push({ key: depth(r.u, r.v) - 1, draw: drawResidentItem, ref: r });
  }
  if (s.bonus && s.bonus.kind === 'pirates') {
    for (const t of s.bonus.thieves) items.push({ key: depth(t.u, t.v) - 1, draw: drawThiefItem, ref: t });
    for (const b of s.bonus.bystanders) items.push({ key: depth(b.u, b.v) - 1, draw: drawBystanderItem, ref: b });
  }
  if (s.driver) items.push({ key: depth(s.driver.u, s.driver.v) - 1, draw: drawDriverItem, ref: s.driver });

  items.sort((a, b) => b.key - a.key);
  for (const it of items) it.draw(g, s, it.ref);

  if (s.bonus && s.bonus.kind === 'grenades') {
    drawFires(g, s);
    drawAimArc(g, s);
    for (const gr of s.bonus.grenades) drawGrenadeItem(g, s, gr);       // always in front: they fly above everything
    drawBlasts(g, s);
  }
  if (s.bonus && s.bonus.kind === 'wrecking') drawWrecker(g, s);
  if (s.bonus && s.bonus.kind === 'pirates') {                 // stolen parcels flying back to their porches
    for (const q of s.bonus.parcels) {
      const p = parcelPosition(q);
      drawPackageShadow(g, screenX(cam, p.u, p.v), screenY(cam, p.v), p.h);
      drawPackageFlying(g, screenX(cam, p.u, p.v), screenY(cam, p.v, p.h) - 4, q.t * 14, false);
    }
  }
  if (world.theme === 'snow') drawSnowfall(g, s.time);
  drawMarkers(g, s);
  drawParticles(g, s);
  drawPopups(g, s);
  drawChargeMeter(g, s);
}
