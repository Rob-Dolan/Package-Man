// Route data: Farm Country (the fourth territory).
//
// Uses the same house and obstacle fields as maple-heights.js, plus:
//
// theme     'farm': pasture yards, gravel drives, a post-and-rail fence and
//           crop fields across the road and behind the houses, and no kerbs or
//           street lamps.
// intro     the line shown when the level starts.
// setback   how much further back from the road the houses stand than usual.
//           Here it puts the porches at the very end of a full-power throw from
//           the right-hand lane, and out of range from the left-hand lane.
// anchorX   where the road sits on screen (smaller moves it left), so the
//           farmhouses stay in view at the end of their long drives.
// parExtra  seconds added to par, for the long walk when a package is carried.
// houses    an entry with `building` is not a house but a farm building on a
//           lot of its own, as scenery: 'barn' (add silo: true for one beside
//           it) or 'silo'. `lot` is the length of its lot, `back` how far from
//           the road it stands and `at` where along the lot (0..1).
//           divider: 'rail' is a post-and-rail fence; walk: 'gravel' a gravel
//           drive. Trees can be 'haybale' or 'cow'.
// obstacles tractor  a tractor that pulls out ahead when the van reaches this
//                    point and crawls up our lane; pass it in the other lane
//           chicken, pig  loose animals wandering on the road at this point

const TRIM = '#fbf7ee';
const DECK = '#c8b08c';

// A farmhouse: white trim, a weathered deck and a gravel drive unless overridden.
const farmhouse = (wall, roof, roofColor, door, more = {}) => ({
  wall, roof, roofColor, door, accent: door, trim: TRIM, deck: DECK, walk: 'gravel', ...more,
});

export default {
  id: 'farm-country',
  name: 'FARM COUNTRY',
  music: 'farm-country',            // the song played here (see src/audio/songs/)
  theme: 'farm',
  seed: 40715,
  intro: 'LONG DRIVES NEED A FULL THROW FROM THE RIGHT LANE - MIND THE TRACTORS',
  setback: 119,
  anchorX: 58,
  parExtra: 10,

  houses: [
    /* 0 */ { building: 'barn', silo: true, lot: 170, back: 140 },
    /* 1 */ farmhouse('#f4f1e6', 'gableSide', '#a8382e', '#3f6f4a', { deliver: true,
      porch: { at: 0.5, type: 'veranda' }, windows: [0.12, 0.88], divider: 'rail',
      trees: [{ type: 'oak', u: 150, at: 0.08 }] }),
    /* 2 */ farmhouse('#f0dc98', 'gableFront', '#5e6470', '#a8382e', { deliver: true, stories: 2, lot: 158, body: 100,
      porch: { at: 0.5, type: 'deep' }, windows: [0.16, 0.84], lawn: 1, yard: 'garden',
      trees: [{ type: 'haybale', u: 190, at: 0.9 }] }),
    /* 3 */ farmhouse('#c9dcea', 'hip', '#6a5a4a', '#f4f1e6', {
      porch: { at: 0.45, type: 'standard' }, windows: [0.12, 0.86], divider: 'rail' }),
    /* 4 */ farmhouse('#f2e6c4', 'gableSide', '#3f6f4a', '#a8382e', { deliver: true, dog: true,
      porch: { at: 0.5, type: 'wide' }, windows: [0.12, 0.88],
      trees: [{ type: 'birch', u: 170, at: 0.06 }, { type: 'cow', u: 210, at: 0.92 }] }),
    /* 5 */ { building: 'silo', lot: 110, back: 150, at: 0.5 },
    /* 6 */ farmhouse('#f4f1e6', 'gableFront', '#a8382e', '#2c4a70', { deliver: true, lot: 156, body: 100,
      porch: { at: 0.5, type: 'veranda' }, windows: [0.14, 0.86], lawn: 1, divider: 'rail', yard: 'garden' }),
    /* 7 */ farmhouse('#c4d4b0', 'hip', '#5e6470', '#f4f1e6', { deliver: true,
      porch: { at: 0.5, type: 'deep' }, windows: [0.14, 0.86],
      trees: [{ type: 'oak', u: 160, at: 0.93 }] }),
    /* 8 */ farmhouse('#a85a44', 'gableSide', '#4a4f5a', '#f2e6c4', { material: 'brick', stories: 2, lot: 158, body: 100,
      porch: { at: 0.5, type: 'wide' }, windows: [0.16, 0.84], walk: 'gravel', divider: 'rail' }),
    /* 9 */ farmhouse('#f0dc98', 'gableSide', '#a8382e', '#3f6f4a', { deliver: true,
      porch: { at: 0.55, type: 'standard' }, windows: [0.12, 0.9], lawn: 1,
      trees: [{ type: 'haybale', u: 200, at: 0.08 }] }),
    /* 10 */ { building: 'barn', lot: 160, back: 150 },
    /* 11 */ farmhouse('#f4f1e6', 'hip', '#3f6f4a', '#a8382e', { deliver: true, dog: true,
      porch: { at: 0.5, type: 'wide' }, windows: [0.14, 0.86], divider: 'rail', yard: 'garden',
      trees: [{ type: 'oak', u: 150, at: 0.07 }] }),
    /* 12 */ farmhouse('#c9dcea', 'gableFront', '#6a5a4a', '#f4f1e6', { deliver: true,
      porch: { at: 0.5, type: 'deep' }, windows: [0.14, 0.86], lawn: 1 }),
    /* 13 */ farmhouse('#f2e6c4', 'gableSide', '#5e6470', '#2c4a70', {
      porch: { at: 0.4, type: 'narrow' }, windows: [0.12, 0.84],
      trees: [{ type: 'cow', u: 200, at: 0.9 }] }),
    /* 14 */ farmhouse('#f4f1e6', 'gableSide', '#a8382e', '#3f6f4a', { deliver: true, stories: 2, lot: 158, body: 100,
      porch: { at: 0.5, type: 'veranda' }, windows: [0.16, 0.84], divider: 'rail',
      trees: [{ type: 'birch', u: 166, at: 0.94 }] }),
    /* 15 */ farmhouse('#c4d4b0', 'gableFront', '#4a4f5a', '#a8382e', { deliver: true,
      porch: { at: 0.5, type: 'standard' }, windows: [0.14, 0.86], lawn: 1, yard: 'garden' }),
    /* 16 */ { building: 'barn', silo: true, lot: 170, back: 140 },
    /* 17 */ farmhouse('#f0dc98', 'hip', '#3f6f4a', '#f4f1e6', { deliver: true,
      porch: { at: 0.5, type: 'wide' }, windows: [0.14, 0.86],
      trees: [{ type: 'haybale', u: 196, at: 0.07 }] }),
    /* 18 */ farmhouse('#f4f1e6', 'gableSide', '#6a5a4a', '#2c4a70', { deliver: true, divider: 'rail',
      porch: { at: 0.45, type: 'deep' }, windows: [0.12, 0.86], lawn: 1 }),
    /* 19 */ farmhouse('#a85a44', 'gableFront', '#5e6470', '#f2e6c4', { material: 'brick',
      porch: { at: 0.5, type: 'standard' }, windows: [0.14, 0.86],
      trees: [{ type: 'oak', u: 156, at: 0.92 }] }),
    /* 20 */ farmhouse('#c9dcea', 'gableSide', '#a8382e', '#f4f1e6', { deliver: true,
      porch: { at: 0.5, type: 'veranda' }, windows: [0.12, 0.88], yard: 'garden', divider: 'rail' }),
    /* 21 */ { building: 'silo', lot: 110, back: 150, at: 0.5 },
    /* 22 */ farmhouse('#f2e6c4', 'hip', '#4a4f5a', '#a8382e', { deliver: true, stories: 2, lot: 158, body: 100,
      porch: { at: 0.5, type: 'wide' }, windows: [0.16, 0.84], lawn: 1,
      trees: [{ type: 'cow', u: 206, at: 0.08 }] }),
    /* 23 */ farmhouse('#f4f1e6', 'gableFront', '#3f6f4a', '#2c4a70', {
      porch: { at: 0.5, type: 'standard' }, windows: [0.14, 0.86], divider: 'rail' }),
    /* 24 */ farmhouse('#f0dc98', 'gableSide', '#a8382e', '#3f6f4a', { deliver: true,
      porch: { at: 0.5, type: 'deep' }, windows: [0.12, 0.88],
      trees: [{ type: 'haybale', u: 192, at: 0.93 }] }),
    /* 25 */ { building: 'barn', lot: 160, back: 150 },
    /* 26 */ farmhouse('#c4d4b0', 'hip', '#6a5a4a', '#f4f1e6', {
      porch: { at: 0.5, type: 'standard' }, windows: [0.14, 0.86], lawn: 1 }),
  ],

  obstacles: [
    { type: 'chicken', house: 0, along: 0.7 },
    { type: 'oncoming', house: 1, along: 0.4, color: '#c8463a' },
    { type: 'pig', house: 2, along: 0.3 },
    { type: 'tractor', house: 3, along: 0.1 },
    { type: 'oncoming', house: 3, along: 0.8, color: '#d8d4c8' },
    { type: 'chicken', house: 4, along: 0.6 },
    { type: 'oncoming', house: 6, along: 0.5, color: '#3f78c2' },
    { type: 'parkedCar', house: 7, along: 0.1, color: '#8a8f99' },
    { type: 'pig', house: 8, along: 0.5 },
    { type: 'tractor', house: 9, along: 0.3 },
    { type: 'oncoming', house: 10, along: 0.2, color: '#e0b23a' },
    { type: 'chicken', house: 10, along: 0.8 },
    { type: 'oncoming', house: 11, along: 0.7, color: '#4d9a63' },
    { type: 'chicken', house: 13, along: 0.3 },
    { type: 'oncoming', house: 14, along: 0.2, color: '#c8463a' },
    { type: 'parkedCar', house: 14, along: 0.9, color: '#3f78c2' },
    { type: 'tractor', house: 15, along: 0.5 },
    { type: 'oncoming', house: 17, along: 0.3, color: '#d8d4c8' },
    { type: 'pig', house: 18, along: 0.4 },
    { type: 'chicken', house: 19, along: 0.6 },
    { type: 'oncoming', house: 20, along: 0.1, color: '#8a8f99' },
    { type: 'tractor', house: 21, along: 0.2 },
    { type: 'chicken', house: 22, along: 0.7 },
    { type: 'oncoming', house: 23, along: 0.4, color: '#e0b23a' },
    { type: 'pig', house: 24, along: 0.2 },
    { type: 'parkedCar', house: 25, along: 0.5, color: '#4d9a63' },
    { type: 'chicken', house: 26, along: 0.4 },
  ],
};
