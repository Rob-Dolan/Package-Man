// Levels. The game is a run of levels through the territories in order, a
// fixed number of levels per territory (CONFIG.levels.perTerritory, currently
// one, so every level is a new territory). The first level of a territory is
// its route file exactly as written. If a territory is given more levels, each
// later one is made from that route by harden(): the houses are reshuffled into
// a new street, the delivery porches get smaller and there are more obstacles.
// A level is always the same street every time it is played.

import { CONFIG } from '../config.js';
import { rng } from '../util.js';

const PORCH_ORDER = Object.keys(CONFIG.porches);      // easiest first
const CAR_COLORS = ['#3f78c2', '#c8463a', '#e0b23a', '#4d9a63', '#8a8f99', '#d8d4c8', '#7a4fa8'];

// Things a route can attach to a delivery house, and the config key that says
// how many more of each a harder level gets.
const HOUSE_HAZARDS = { dog: 'extraDogs', gull: 'extraGulls', snowbank: 'extraSnowbanks' };

// Obstacles that share a lane are kept apart so they never stack up.
const LANE_OF = {
  parkedCar: 'curb', trashCan: 'curb', carolers: 'curb', oncoming: 'left', sandDrift: 'patch', ice: 'patch', surfer: 'cross',
  kids: 'walk', ghost: 'cross', mummy: 'cross', skeleton: 'cross',
};

export function levelCount(territories) {
  return territories.length * CONFIG.levels.perTerritory;
}

// Which territory a level is in, and which of that territory's levels it is.
export function levelInfo(territories, number) {
  const per = CONFIG.levels.perTerritory;
  const index = Math.floor((number - 1) / per);
  return {
    number,
    territory: territories[index],
    tier: (number - 1) % per,               // 0 = the territory's first level
    isLast: number >= levelCount(territories),
  };
}

const built = new Map();
export function routeForLevel(territories, number) {
  const { territory, tier } = levelInfo(territories, number);
  const key = `${territory.id}:${tier}:${number}`;
  if (!built.has(key)) built.set(key, tier === 0 ? territory : harden(territory, tier, number));
  return built.get(key);
}

function shuffle(list, rand) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

// A harder street made from a territory's route. `tier` is 1 for the second
// level of the territory, 2 for a third, and so on: each tier applies the
// CONFIG.levels.harder steps once more.
export function harden(route, tier, number) {
  const H = CONFIG.levels.harder;
  const rand = rng((route.seed ?? 1) * 31 + number * 7919);

  // --- houses: a new street order, new delivery houses, smaller porches -----
  // (Farm buildings on lots of their own are shuffled along with the houses.)
  const deliveryCount = route.houses.filter((h) => h.deliver).length;
  const porchTypes = route.houses.filter((h) => h.deliver).map((h) => h.porch?.type || 'standard');
  for (let t = 0; t < tier; t++) {
    // Shrink the largest porches first, so the easy targets are what goes.
    const order = porchTypes.map((_, i) => i)
      .sort((a, b) => PORCH_ORDER.indexOf(porchTypes[a]) - PORCH_ORDER.indexOf(porchTypes[b]) || a - b);
    const shrink = Math.round(porchTypes.length * H.shrinkShare);
    for (const i of order.slice(0, shrink)) {
      const at = PORCH_ORDER.indexOf(porchTypes[i]);
      porchTypes[i] = PORCH_ORDER[Math.min(PORCH_ORDER.length - 1, at + 1)];
    }
  }
  shuffle(porchTypes, rand);

  const houses = shuffle(route.houses.map((h) => {
    const copy = { ...h, porch: { ...(h.porch || {}) } };
    delete copy.deliver;
    delete copy.fragile;
    for (const flag of Object.keys(HOUSE_HAZARDS)) delete copy[flag];
    return copy;
  }), rand);

  // (Never the first house: the level name is still on screen as it goes by.)
  const picks = shuffle(houses.map((_, i) => i).slice(1).filter((i) => !houses[i].building), rand)
    .slice(0, deliveryCount).sort((a, b) => a - b);
  picks.forEach((hi, k) => {
    houses[hi].deliver = true;
    houses[hi].porch.type = porchTypes[k];
  });

  // Dogs, seagulls and the like move to new delivery houses, with a few more.
  const free = shuffle(picks.slice(), rand);
  for (const [flag, extraKey] of Object.entries(HOUSE_HAZARDS)) {
    const base = route.houses.filter((h) => h[flag]).length;
    if (!base) continue;
    const want = Math.min(free.length, base + (H[extraKey] || 0) * tier);
    for (let k = 0; k < want; k++) houses[free.pop()][flag] = true;
  }

  // --- obstacles: everything the route had, plus more of each kind ----------
  const obstacles = route.obstacles.map((o) => ({ ...o }));
  const position = (o) => o.house + o.along;
  const kinds = [...new Set(route.obstacles.map((o) => o.type))];
  for (const type of kinds) {
    const sample = route.obstacles.filter((o) => o.type === type);
    const extra = Math.round(sample.length * (Math.pow(H.obstacleFactor, tier) - 1));
    for (let k = 0, tries = 0; k < extra && tries < 400; tries++) {
      const o = { ...sample[Math.floor(rand() * sample.length)] };
      o.house = Math.floor(rand() * houses.length);
      o.along = Math.round((0.05 + rand() * 0.9) * 100) / 100;
      if (o.color) o.color = CAR_COLORS[Math.floor(rand() * CAR_COLORS.length)];
      const lane = LANE_OF[type] || type;
      const crowded = obstacles.some((p) => (LANE_OF[p.type] || p.type) === lane && Math.abs(position(p) - position(o)) < H.minSpacing);
      if (crowded) continue;
      obstacles.push(o);
      k++;
    }
  }
  obstacles.sort((a, b) => position(a) - position(b));

  return {
    ...route,
    id: `${route.id}-${tier + 1}`,
    seed: (route.seed ?? 1) + 977 * number,
    houses,
    obstacles,
  };
}

// A level is cleared when every package scored points: none missed, none
// driven past, none broken.
export function levelCleared(s) {
  return s.score.delivered === s.deliveries.length;
}
