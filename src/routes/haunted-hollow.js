// Route data: Haunted Hollow (the fifth territory). Halloween night, and the
// hardest street in the game.
//
// Uses the same house and obstacle fields as maple-heights.js, plus:
//
// theme     'haunted': an autumn night. Leaf-strewn lawns, a graveyard across
//           the street, bare woods behind the houses, more street lamps, fog,
//           and everything lit by lamps, porch lights, headlights and pumpkins.
// intro     the line shown when the level starts.
// zombies   true: zombie chases happen on this street (how many and how they
//           behave is under `haunted.zombie` in config.js).
// houses    spooky: true dresses an ordinary house for Halloween: string
//           lights, cobwebs and jack-o'-lanterns on the porch.
//           haunted: true makes it a real haunted house: crooked and run-down,
//           with a tower, boarded upper windows and glowing lower ones. It
//           stands further back from the road, its porch is the small 'crypt'
//           type, and an iron fence (fence: 'iron') runs across the front yard.
//           A package thrown low and hard hits the fence; it takes a lob. The
//           driver on foot gets in through the gate at the front walk.
//           Trees can also be 'autumn', 'dead', 'leafpile', 'pumpkin',
//           'tombstone', 'scarecrow', 'cauldron', 'spider' and 'ghost' (an
//           inflatable one). The lists below are ready-made yards.
// obstacles kids      a group of trick-or-treaters that starts here and works its
//                     way from door to door. dir: 1 up the street, -1 down it.
//                     cross: true and the group also crosses the road now and then;
//                     lawns: true and it cuts across the lawns between houses
//           ghost     drifts back and forth across the road, through anything
//           mummy     shuffles slowly across the road and back
//           skeleton  dashes about the road, never the same way twice

const TRIM = '#e8e2d0';

// --- ready-made front yards (at the near end of the lot unless flipped) ---------
const far = (list) => list.map((t) => ({ ...t, at: 1 - t.at }));
const GRAVES = [
  { type: 'tombstone', u: 126, at: 0.06 }, { type: 'tombstone', u: 138, at: 0.13 },
  { type: 'tombstone', u: 152, at: 0.05 }, { type: 'dead', u: 146, at: 0.2 },
];
const PATCH = [
  { type: 'pumpkin', u: 124, at: 0.07 }, { type: 'pumpkin', u: 133, at: 0.14 },
  { type: 'haybale', u: 148, at: 0.08 }, { type: 'scarecrow', u: 140, at: 0.19 },
];
const BREW = [{ type: 'cauldron', u: 136, at: 0.1 }, { type: 'pumpkin', u: 150, at: 0.06 }, { type: 'leafpile', u: 126, at: 0.18 }];
const WEB = [{ type: 'spider', u: 142, at: 0.1 }, { type: 'leafpile', u: 127, at: 0.17 }, { type: 'pumpkin', u: 156, at: 0.05 }];
const GHOSTS = [{ type: 'ghost', u: 130, at: 0.08 }, { type: 'ghost', u: 147, at: 0.15 }, { type: 'tombstone', u: 158, at: 0.06 }];
const LEAVES = [{ type: 'autumn', u: 140, at: 0.08 }, { type: 'leafpile', u: 128, at: 0.18 }];
// Behind a haunted house's fence.
const CRYPT = [{ type: 'tombstone', u: 150, at: 0.08 }, { type: 'tombstone', u: 166, at: 0.14 }, { type: 'dead', u: 158, at: 0.2 }];
const WITCH = [{ type: 'cauldron', u: 154, at: 0.1 }, { type: 'dead', u: 168, at: 0.06 }];

// An ordinary house, decorated for the night.
const house = (wall, roof, roofColor, door, more = {}) => ({
  wall, roof, roofColor, door, accent: door, trim: TRIM, deck: '#8f7256', walk: 'stone', spooky: true, ...more,
});

// A haunted house: two storeys, weathered boards, a small porch behind a fence.
const haunted = (wall, roof, more = {}) => ({
  wall, roof, roofColor: '#2c2832', door: '#3a2634', accent: '#2a2230', trim: '#7a7384', deck: '#5c5460',
  material: 'siding', stories: 2, lot: 160, body: 100, walk: 'slate', lawn: 1,
  haunted: true, fence: 'iron', porch: { at: 0.5, type: 'crypt', rail: false }, windows: [0.16, 0.84], ...more,
});

const ORANGE = '#d8742a', PURPLE = '#6a3f8a', BLACK = '#2f2a30', RED = '#8a2a22';

export default {
  id: 'haunted-hollow',
  name: 'HAUNTED HOLLOW',
  music: 'haunted-hollow',            // the song played here (see src/audio/songs/)
  theme: 'haunted',
  seed: 103113,
  intro: 'LOB IT OVER THE IRON FENCES - MIND THE CROWD - OUTRUN THE ZOMBIES',
  zombies: true,

  houses: [
    /* 0 */ house('#d8c9a8', 'gableSide', '#4a3f3a', ORANGE, {
      porch: { at: 0.5, type: 'wide' }, windows: [0.14, 0.86], trees: PATCH }),
    /* 1 */ house('#8f9a8a', 'hip', '#3a3e4a', PURPLE, { deliver: true,
      porch: { at: 0.5, type: 'wide' }, windows: [0.14, 0.86], divider: 'picket', trees: far(GHOSTS) }),
    /* 2 */ house('#c9a25e', 'gableFront', '#5a3a30', BLACK, { deliver: true,
      porch: { at: 0.5, type: 'standard' }, windows: [0.14, 0.86], lawn: 1, trees: GRAVES }),
    /* 3 */ haunted('#6a6470', 'gableSide', { deliver: true, trees: far(CRYPT) }),
    /* 4 */ house('#a4553f', 'gableSide', '#2f3a3a', ORANGE, { material: 'brick',
      porch: { at: 0.45, type: 'standard' }, windows: [0.12, 0.86], walk: 'brick', divider: 'hedge', trees: WEB }),
    /* 5 */ house('#e2d8c4', 'hip', '#4a3f3a', RED, { deliver: true, dog: true,
      porch: { at: 0.5, type: 'narrow' }, windows: [0.14, 0.86], trees: far(LEAVES) }),
    /* 6 */ house('#7f8794', 'gableFront', '#3a3e4a', ORANGE, { stories: 2, lot: 158, body: 100,
      porch: { at: 0.5, type: 'deep' }, windows: [0.16, 0.84], walk: 'slate', trees: BREW }),
    /* 7 */ haunted('#5f6a64', 'hip', { trees: CRYPT }),
    /* 8 */ house('#b8a27a', 'gableSide', '#5a3a30', PURPLE, { deliver: true,
      porch: { at: 0.55, type: 'standard' }, windows: [0.12, 0.9], lawn: 1, divider: 'picket', trees: far(PATCH) }),
    /* 9 */ haunted('#74685e', 'gableFront', { deliver: true, trees: WITCH }),
    /* 10 */ house('#d8c9a8', 'hip', '#2f3a3a', BLACK, { material: 'stucco',
      porch: { at: 0.4, type: 'narrow', rail: false }, windows: [0.68, 0.9], driveway: 'far', trees: GHOSTS }),
    /* 11 */ house('#9a6a4a', 'gableSide', '#3a3e4a', ORANGE, { deliver: true, material: 'brick',
      porch: { at: 0.5, type: 'stoop' }, windows: [0.14, 0.86], walk: 'brick', trees: far(WEB) }),
    /* 12 */ house('#8f9a8a', 'gableFront', '#4a3f3a', RED, { lot: 156, body: 100,
      porch: { at: 0.5, type: 'wide' }, windows: [0.14, 0.86], divider: 'hedge', trees: LEAVES }),
    /* 13 */ house('#e2d8c4', 'gableSide', '#5a3a30', PURPLE, { deliver: true,
      porch: { at: 0.5, type: 'narrow' }, windows: [0.14, 0.86], trees: GRAVES }),
    /* 14 */ haunted('#6a6470', 'hip', { deliver: true, trees: far(WITCH) }),
    /* 15 */ house('#c9a25e', 'hip', '#2f3a3a', BLACK, {
      porch: { at: 0.45, type: 'standard' }, windows: [0.12, 0.86], lawn: 1, trees: far(BREW) }),
    /* 16 */ house('#a4553f', 'gableFront', '#3a3e4a', ORANGE, { deliver: true, material: 'brick',
      porch: { at: 0.5, type: 'standard' }, windows: [0.14, 0.86], walk: 'brick', divider: 'picket', trees: PATCH }),
    /* 17 */ house('#7f8794', 'gableSide', '#4a3f3a', PURPLE, { stories: 2, lot: 158, body: 100,
      porch: { at: 0.5, type: 'deep' }, windows: [0.16, 0.84], trees: far(GHOSTS) }),
    /* 18 */ haunted('#5f6a64', 'gableSide', { deliver: true, trees: CRYPT }),
    /* 19 */ house('#d8c9a8', 'gableFront', '#5a3a30', RED, {
      porch: { at: 0.55, type: 'wide' }, windows: [0.12, 0.9], walk: 'slate', trees: far(LEAVES) }),
    /* 20 */ house('#b8a27a', 'hip', '#3a3e4a', BLACK, { material: 'stucco',
      porch: { at: 0.62, type: 'narrow', rail: false }, windows: [0.14, 0.36], driveway: 'near', trees: far(WEB) }),
    /* 21 */ house('#8f9a8a', 'gableSide', '#2f3a3a', ORANGE, { deliver: true, dog: true,
      porch: { at: 0.5, type: 'narrow' }, windows: [0.14, 0.86], divider: 'hedge', trees: BREW }),
    /* 22 */ haunted('#74685e', 'gableSide', { trees: far(CRYPT) }),
    /* 23 */ house('#e2d8c4', 'gableFront', '#4a3f3a', PURPLE, { lot: 156, body: 100,
      porch: { at: 0.5, type: 'standard' }, windows: [0.14, 0.86], lawn: 1, trees: GRAVES }),
    /* 24 */ house('#9a6a4a', 'hip', '#5a3a30', RED, { deliver: true, material: 'brick',
      porch: { at: 0.5, type: 'stoop' }, windows: [0.14, 0.86], walk: 'brick', trees: far(PATCH) }),
    /* 25 */ haunted('#6a6470', 'gableFront', { deliver: true, trees: WITCH }),
    /* 26 */ house('#c9a25e', 'gableSide', '#3a3e4a', BLACK, {
      porch: { at: 0.45, type: 'wide' }, windows: [0.12, 0.86], divider: 'picket', trees: GHOSTS }),
    /* 27 */ house('#a4553f', 'gableSide', '#2f3a3a', ORANGE, { deliver: true, material: 'brick',
      porch: { at: 0.5, type: 'standard' }, windows: [0.14, 0.86], walk: 'brick', trees: far(LEAVES) }),
    /* 28 */ house('#7f8794', 'hip', '#4a3f3a', PURPLE, {
      porch: { at: 0.5, type: 'standard' }, windows: [0.14, 0.86], lawn: 1, trees: WEB }),
    /* 29 */ house('#d8c9a8', 'gableFront', '#5a3a30', RED, {
      porch: { at: 0.5, type: 'deep' }, windows: [0.14, 0.86], trees: far(BREW) }),
  ],

  obstacles: [
    { type: 'parkedCar', house: 0, along: 0.4, color: '#5a4a6a' },
    { type: 'oncoming', house: 0, along: 0.8, color: '#d8d4c8' },
    { type: 'kids', house: 1, along: 0.2, dir: 1 },
    { type: 'ghost', house: 1, along: 0.8 },
    { type: 'mummy', house: 2, along: 0.2 },
    { type: 'kids', house: 2, along: 0.6, dir: -1, cross: true },
    { type: 'ghost', house: 3, along: 0.5 },
    { type: 'oncoming', house: 3, along: 0.9, color: '#c8463a' },
    { type: 'skeleton', house: 4, along: 0.2 },
    { type: 'kids', house: 4, along: 0.5, dir: 1, lawns: true },
    { type: 'trashCan', house: 4, along: 0.8 },
    { type: 'kids', house: 5, along: 0.7, dir: -1 },
    { type: 'parkedCar', house: 6, along: 0.1, color: '#3a3a44' },
    { type: 'ghost', house: 6, along: 0.4 },
    { type: 'skeleton', house: 6, along: 0.8 },
    { type: 'oncoming', house: 7, along: 0.1, color: '#e0b23a' },
    { type: 'mummy', house: 7, along: 0.5 },
    { type: 'kids', house: 8, along: 0.3, dir: 1, cross: true },
    { type: 'skeleton', house: 9, along: 0.2 },
    { type: 'ghost', house: 9, along: 0.7 },
    { type: 'trashCan', house: 10, along: 0.2 },
    { type: 'kids', house: 10, along: 0.5, dir: -1, lawns: true },
    { type: 'oncoming', house: 11, along: 0.2, color: '#4d9a63' },
    { type: 'kids', house: 11, along: 0.6, dir: 1 },
    { type: 'parkedCar', house: 12, along: 0.2, color: '#8a2a22' },
    { type: 'ghost', house: 12, along: 0.5 },
    { type: 'kids', house: 13, along: 0.2, dir: -1, cross: true },
    { type: 'mummy', house: 14, along: 0.3 },
    { type: 'oncoming', house: 14, along: 0.8, color: '#3f78c2' },
    { type: 'kids', house: 15, along: 0.6, dir: 1 },
    { type: 'trashCan', house: 15, along: 0.9 },
    { type: 'kids', house: 16, along: 0.4, dir: -1, lawns: true },
    { type: 'skeleton', house: 16, along: 0.8 },
    { type: 'parkedCar', house: 17, along: 0.2, color: '#5a4a6a' },
    { type: 'mummy', house: 17, along: 0.6 },
    { type: 'oncoming', house: 18, along: 0.1, color: '#d8d4c8' },
    { type: 'ghost', house: 18, along: 0.6 },
    { type: 'kids', house: 19, along: 0.3, dir: 1, cross: true },
    { type: 'skeleton', house: 19, along: 0.7 },
    { type: 'parkedCar', house: 20, along: 0.1, color: '#3a3a44' },
    { type: 'mummy', house: 20, along: 0.5 },
    { type: 'oncoming', house: 21, along: 0.2, color: '#c8463a' },
    { type: 'kids', house: 21, along: 0.6, dir: -1 },
    { type: 'ghost', house: 22, along: 0.4 },
    { type: 'trashCan', house: 23, along: 0.3 },
    { type: 'kids', house: 24, along: 0.3, dir: 1, lawns: true },
    { type: 'oncoming', house: 24, along: 0.8, color: '#e0b23a' },
    { type: 'skeleton', house: 26, along: 0.2 },
    { type: 'kids', house: 26, along: 0.6, dir: -1, cross: true },
    { type: 'mummy', house: 27, along: 0.1 },
    { type: 'kids', house: 27, along: 0.5, dir: 1 },
    { type: 'parkedCar', house: 28, along: 0.1, color: '#8a2a22' },
    { type: 'ghost', house: 28, along: 0.5 },
  ],
};
