// Van driving: speed control and steering. The van never reverses.

import { CONFIG } from '../config.js';
import { clamp } from '../util.js';
import { LAYOUT } from './world.js';

export function createVan() {
  return {
    u: CONFIG.van.startU,          // centre, across the road
    v: CONFIG.world.vanStartV,     // centre, along the road
    speed: CONFIG.van.cruiseSpeed,
    stall: 0,                      // seconds left stalled after a collision
    grace: 0,                      // seconds left passing through obstacles
    braking: false,
    steer: 0,
    slide: 0,                      // sideways speed (lags behind the steering on ice)
    onIce: false,
    inSand: false,
  };
}

export function vanLimits() {
  const half = CONFIG.van.width / 2;
  return { minU: half + 2, maxU: LAYOUT.roadRight - half - 1 };
}

export function updateVan(van, input, dt) {
  const V = CONFIG.van;
  if (van.grace > 0) van.grace = Math.max(0, van.grace - dt);
  if (van.stall > 0) {
    van.stall = Math.max(0, van.stall - dt);
    van.speed = 0;
    van.braking = true;
    return;
  }
  const up = input.held('ArrowUp'), down = input.held('ArrowDown');
  van.braking = down;
  const brake = V.brake * (van.onIce ? CONFIG.christmas.iceBrakeFactor : 1);
  if (down) van.speed = Math.max(V.crawlSpeed, van.speed - brake * dt);
  else if (up) van.speed = Math.min(V.maxSpeed, van.speed + V.accel * dt);
  else if (van.speed < V.cruiseSpeed) van.speed = Math.min(V.cruiseSpeed, van.speed + V.settle * dt);
  else van.speed = Math.max(V.cruiseSpeed, van.speed - V.settle * dt);
  van.v += van.speed * dt;

  van.steer = (input.held('ArrowRight') ? 1 : 0) - (input.held('ArrowLeft') ? 1 : 0);
  const grip = clamp(van.speed / V.cruiseSpeed, V.steerSlowFactor, 1);
  const { minU, maxU } = vanLimits();
  // On ice the van answers the wheel slowly and keeps sliding after it is let go.
  const wanted = van.steer * V.steerSpeed * grip;
  van.slide = van.onIce ? van.slide + (wanted - van.slide) * Math.min(1, CONFIG.christmas.iceGrip * dt) : wanted;
  const next = van.u + van.slide * dt;
  van.u = clamp(next, minU, maxU);
  if (van.u !== next) van.slide = 0;           // stopped by the edge of the road
}
