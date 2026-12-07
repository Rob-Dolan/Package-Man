// Route data: Christmas Village (the third territory).
//
// Uses the same house and obstacle fields as maple-heights.js, plus:
//
// theme             'snow': everything under snow, a skating rink across the
//                   street, firs behind the houses, and snow falling.
// intro             the line shown when the level starts.
// hidePorchOutline  true: the next delivery's porch does not flash, only its
//                   arrow shows. Decorated porches are meant to be harder to read.
// houses    festive: true strings lights under the eaves, hangs a wreath and
//           dresses the porch in garland and presents.
//           snowbank: true piles deep snow on both sides of the front walk. A
//           package that lands in it is lost; the walk and the porch are safe.
//           Trees can be 'snowpine', 'bare' or 'snowman'.
// obstacles ice       a sheet of ice ({ lane: 'left' | 'right' | 'both', length })
//                     on which the van slides and barely brakes
//           carolers  a group singing in our lane

const SNOWY_ROOF = ['#eef3f9', '#e6edf6', '#f4f7fb'];
const DECK = '#e3eaf3';       // boards under a dusting of snow

// A village house: snow on the roof, a snowy deck, decorated unless overridden.
const house = (wall, roof, door, more = {}) => ({
  wall, roof, door, accent: door, trim: '#fbf7ee', deck: DECK, walk: 'stone', festive: true,
  roofColor: SNOWY_ROOF[(wall.charCodeAt(1) + wall.charCodeAt(3)) % 3], ...more,
});

export default {
  id: 'christmas-village',
  name: 'CHRISTMAS VILLAGE',
  music: 'christmas-village',            // the song played here (see src/audio/songs/)
  theme: 'snow',
  seed: 122512,
  intro: 'ICE MAKES THE VAN SLIDE - SNOWBANKS SWALLOW PACKAGES - MIND THE CAROLERS',
  hidePorchOutline: true,

  houses: [
    /* 0 */ house('#a83a32', 'gableSide', '#2f6f4a', {
      porch: { at: 0.5, type: 'standard' }, windows: [0.14, 0.86], trees: [{ type: 'snowpine', u: 138, at: 0.08 }] }),
    /* 1 */ house('#f0e6cf', 'gableFront', '#a83a32', { deliver: true,
      porch: { at: 0.5, type: 'wide' }, windows: [0.14, 0.86], divider: 'picket',
      trees: [{ type: 'snowman', u: 142, at: 0.9 }] }),
    /* 2 */ house('#2f6a4a', 'hip', '#f0e6cf', { material: 'siding', lot: 156, body: 100,
      porch: { at: 0.4, type: 'narrow' }, windows: [0.14, 0.86], driveway: 'far' }),
    /* 3 */ house('#8f4a3a', 'gableSide', '#f4d06a', { deliver: true, snowbank: true, material: 'brick',
      porch: { at: 0.5, type: 'standard' }, windows: [0.14, 0.86], walk: 'brick',
      trees: [{ type: 'bare', u: 136, at: 0.06 }] }),
    /* 4 */ house('#3a5f8a', 'gableFront', '#f0e6cf', { deliver: true, dog: true, lot: 158, body: 102,
      porch: { at: 0.5, type: 'veranda' }, windows: [0.12, 0.88], divider: 'hedge' }),
    /* 5 */ house('#e8dcc0', 'hip', '#2f6f4a', { stories: 2, lot: 158, body: 100,
      porch: { at: 0.5, type: 'deep' }, windows: [0.16, 0.84], walk: 'slate',
      trees: [{ type: 'snowpine', u: 132, at: 0.93 }] }),
    /* 6 */ house('#b8322c', 'gableSide', '#f0e6cf', { deliver: true,
      porch: { at: 0.45, type: 'narrow' }, windows: [0.12, 0.84], divider: 'picket' }),
    /* 7 */ house('#7a5a48', 'gableFront', '#2f6f4a', { material: 'brick',
      porch: { at: 0.6, type: 'stoop' }, windows: [0.2, 0.9], walk: 'brick', driveway: 'near' }),
    /* 8 */ house('#f4ecd8', 'hip', '#b8322c', { deliver: true, snowbank: true,
      porch: { at: 0.5, type: 'standard' }, windows: [0.14, 0.86], yard: 'garden',
      trees: [{ type: 'snowman', u: 140, at: 0.08 }] }),
    /* 9 */ house('#2f7f5a', 'gableSide', '#f4d06a', { deliver: true,
      porch: { at: 0.55, type: 'wide' }, windows: [0.12, 0.9], divider: 'hedge' }),
    /* 10 */ house('#c8b89a', 'gableFront', '#8a2f2a', { material: 'stucco', lot: 154, body: 100,
      porch: { at: 0.4, type: 'standard', rail: false }, windows: [0.68, 0.9], walk: 'slate',
      trees: [{ type: 'bare', u: 138, at: 0.92 }] }),
    /* 11 */ house('#9a3a3a', 'hip', '#f0e6cf', { deliver: true,
      porch: { at: 0.5, type: 'stoop' }, windows: [0.14, 0.86],
      trees: [{ type: 'snowpine', u: 134, at: 0.07 }] }),
    /* 12 */ house('#456a8f', 'gableSide', '#f0e6cf', { stories: 2, lot: 158, body: 100,
      porch: { at: 0.5, type: 'deep' }, windows: [0.16, 0.84], divider: 'picket' }),
    /* 13 */ house('#efe2c4', 'gableFront', '#2f6f4a', { deliver: true, snowbank: true,
      porch: { at: 0.5, type: 'narrow' }, windows: [0.14, 0.86], walk: 'brick',
      trees: [{ type: 'bare', u: 136, at: 0.94 }] }),
    /* 14 */ house('#8a4a38', 'hip', '#f4d06a', { deliver: true, dog: true, material: 'brick', lot: 156, body: 100,
      porch: { at: 0.5, type: 'deep' }, windows: [0.14, 0.86], divider: 'hedge', yard: 'garden' }),
    /* 15 */ house('#2f6a4a', 'gableSide', '#b8322c', {
      porch: { at: 0.42, type: 'wide' }, windows: [0.12, 0.88],
      trees: [{ type: 'snowman', u: 144, at: 0.93 }] }),
    /* 16 */ house('#f0e6cf', 'gableFront', '#3a5f8a', { deliver: true,
      porch: { at: 0.5, type: 'standard' }, windows: [0.14, 0.86], divider: 'picket',
      trees: [{ type: 'snowpine', u: 132, at: 0.06 }] }),
    /* 17 */ house('#a83a32', 'hip', '#f0e6cf', { material: 'stucco',
      porch: { at: 0.62, type: 'narrow', rail: false }, windows: [0.14, 0.36], driveway: 'near', walk: 'slate' }),
    /* 18 */ house('#5a7f9a', 'gableSide', '#f4d06a', { deliver: true, snowbank: true,
      porch: { at: 0.5, type: 'narrow' }, windows: [0.14, 0.86],
      trees: [{ type: 'bare', u: 138, at: 0.92 }] }),
    /* 19 */ house('#e8dcc0', 'gableFront', '#8a2f2a', { deliver: true, lot: 156, body: 100,
      porch: { at: 0.55, type: 'wide' }, windows: [0.12, 0.9], walk: 'brick', divider: 'hedge' }),
    /* 20 */ house('#7a5a48', 'hip', '#2f6f4a', { stories: 2, material: 'brick', lot: 158, body: 100,
      porch: { at: 0.5, type: 'standard' }, windows: [0.16, 0.84],
      trees: [{ type: 'snowpine', u: 134, at: 0.07 }] }),
    /* 21 */ house('#b8322c', 'gableSide', '#f0e6cf', { deliver: true, dog: true,
      porch: { at: 0.5, type: 'stoop' }, windows: [0.14, 0.86], divider: 'picket' }),
    /* 22 */ house('#f4ecd8', 'gableFront', '#2f6f4a', { material: 'stucco', lot: 154, body: 100,
      porch: { at: 0.36, type: 'stoop', rail: false }, windows: [0.64, 0.88], driveway: 'far', walk: 'slate',
      trees: [{ type: 'snowman', u: 142, at: 0.08 }] }),
    /* 23 */ house('#2f7f5a', 'hip', '#f4d06a', { deliver: true, snowbank: true,
      porch: { at: 0.5, type: 'standard' }, windows: [0.14, 0.86], yard: 'garden',
      trees: [{ type: 'bare', u: 136, at: 0.93 }] }),
    /* 24 */ house('#3a5f8a', 'gableSide', '#b8322c', { deliver: true,
      porch: { at: 0.5, type: 'narrow' }, windows: [0.14, 0.86], walk: 'brick',
      trees: [{ type: 'snowpine', u: 132, at: 0.06 }] }),
    /* 25 */ house('#a83a32', 'gableFront', '#f0e6cf', {
      porch: { at: 0.5, type: 'standard' }, windows: [0.14, 0.86],
      trees: [{ type: 'snowman', u: 140, at: 0.9 }] }),
  ],

  obstacles: [
    { type: 'parkedCar', house: 0, along: 0.6, color: '#b8322c' },
    { type: 'oncoming', house: 1, along: 0.3, color: '#d8d4c8' },
    { type: 'ice', house: 1, along: 0.8, lane: 'right' },
    { type: 'carolers', house: 2, along: 0.5 },
    { type: 'trashCan', house: 3, along: 0.1 },
    { type: 'oncoming', house: 3, along: 0.6, color: '#2f7f5a' },
    { type: 'parkedCar', house: 4, along: 0.9, color: '#3f78c2' },
    { type: 'ice', house: 5, along: 0.4, lane: 'both' },
    { type: 'oncoming', house: 5, along: 0.9, color: '#e0b23a' },
    { type: 'parkedCar', house: 6, along: 0.2, color: '#8a8f99' },
    { type: 'carolers', house: 7, along: 0.4 },
    { type: 'trashCan', house: 7, along: 0.9 },
    { type: 'oncoming', house: 8, along: 0.3, color: '#b8322c' },
    { type: 'ice', house: 8, along: 0.85, lane: 'left' },
    { type: 'parkedCar', house: 9, along: 0.1, color: '#2f7f5a' },
    { type: 'oncoming', house: 10, along: 0.2, color: '#3f78c2' },
    { type: 'carolers', house: 10, along: 0.7 },
    { type: 'ice', house: 11, along: 0.3, lane: 'right' },
    { type: 'parkedCar', house: 11, along: 0.9, color: '#d8d4c8' },
    { type: 'trashCan', house: 12, along: 0.1 },
    { type: 'oncoming', house: 12, along: 0.5, color: '#8a8f99' },
    { type: 'parkedCar', house: 13, along: 0.7, color: '#e0b23a' },
    { type: 'oncoming', house: 14, along: 0.1, color: '#2f7f5a' },
    { type: 'ice', house: 14, along: 0.5, lane: 'both' },
    { type: 'carolers', house: 15, along: 0.5 },
    { type: 'parkedCar', house: 16, along: 0.1, color: '#b8322c' },
    { type: 'oncoming', house: 16, along: 0.8, color: '#d8d4c8' },
    { type: 'ice', house: 17, along: 0.4, lane: 'right' },
    { type: 'trashCan', house: 17, along: 0.9 },
    { type: 'oncoming', house: 18, along: 0.5, color: '#e0b23a' },
    { type: 'parkedCar', house: 19, along: 0.2, color: '#3f78c2' },
    { type: 'carolers', house: 19, along: 0.85 },
    { type: 'ice', house: 20, along: 0.5, lane: 'left' },
    { type: 'oncoming', house: 20, along: 0.9, color: '#b8322c' },
    { type: 'parkedCar', house: 21, along: 0.6, color: '#8a8f99' },
    { type: 'trashCan', house: 22, along: 0.2 },
    { type: 'oncoming', house: 22, along: 0.6, color: '#2f7f5a' },
    { type: 'parkedCar', house: 23, along: 0.9, color: '#d8d4c8' },
    { type: 'oncoming', house: 24, along: 0.4, color: '#3f78c2' },
  ],
};
