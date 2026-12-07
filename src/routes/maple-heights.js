// Route data: Maple Heights.
//
// A route is plain data. To add a route, copy this file, change the lists and
// register it in routes/index.js. No game logic needs to change.
//
// houses: in street order. Every field except `deliver` is optional.
//   deliver   true for the delivery houses (a route needs at least 4)
//   lot       length of the lot along the street (default 150)
//   body      length of the house itself (default 96)
//   stories   1 or 2
//   wall, material ('siding' | 'brick' | 'stucco'), trim, door, accent (shutters, awning)
//   roof      'gableSide' | 'gableFront' | 'hip' | 'flat', roofColor
//   porch     { at: 0..1 along the house, type, rail: true/false }, deck colour
//             type is one of the six porch sizes in config.js, easiest to hardest:
//             'veranda' | 'deep' | 'wide' | 'standard' | 'narrow' | 'stoop'
//   windows   breakable front windows, as positions 0..1 along the house
//   driveway  'near' | 'far' end of the house
//   walk      'stone' | 'brick' | 'slate'
//   lawn      0 lush, 1 sun-baked, 2 deep green
//   divider   'hedge' | 'picket' along the near edge of the lot
//   yard      'pool' | 'garden' in the back yard
//   trees     front-yard trees: { type: 'oak'|'pine'|'birch'|'bush', u, at: 0..1 along the lot }
//   dog       true if a dog lives here. It keeps to one side of the front walk:
//             true picks the side at random each run, or fix it with
//             'left' or 'right' (as seen on screen; right is the side the van reaches first)
//   fragile   optional: true to give this delivery house a fragile package. If no
//             house sets it, the fragile packages are picked at random.
//
// obstacles: placed by house index and position along that lot (0..1).
//   parkedCar  a car at the curb in the right lane
//   trashCan   a can standing in the gutter
//   oncoming   a car that appears in the left lane when the van reaches this point

export default {
  id: 'maple-heights',
  name: 'MAPLE HEIGHTS',
  music: 'maple-heights',            // the song played here (see src/audio/songs/)
  seed: 20417,
  houses: [
    /* 0 */ { wall: '#ead9b0', roof: 'gableSide', roofColor: '#8c4038', door: '#7b2d26', accent: '#5d7f5a',
      porch: { at: 0.55, type: 'standard' }, windows: [0.14, 0.86], trees: [{ type: 'oak', u: 138, at: 0.1 }] },
    /* 1 */ { deliver: true, wall: '#a9c8de', roof: 'hip', roofColor: '#4d515e', door: '#2c4a70', accent: '#2c4a70',
      porch: { at: 0.36, type: 'wide' }, windows: [0.12, 0.36], driveway: 'far', walk: 'slate', divider: 'picket',
      trees: [{ type: 'bush', u: 172, at: 0.14 }] },
    /* 2 */ { deliver: true, wall: '#a9c29a', roof: 'gableFront', roofColor: '#6f4a36', door: '#f1e6c8', accent: '#6f4a36',
      lot: 144, body: 92, porch: { at: 0.5, type: 'deep' }, windows: [0.18, 0.82], lawn: 2, yard: 'garden',
      trees: [{ type: 'pine', u: 132, at: 0.9 }] },
    /* 3 */ { wall: '#b3624c', material: 'brick', roof: 'gableSide', roofColor: '#56616f', door: '#2f2f38', trim: '#efe6d6',
      porch: { at: 0.66, type: 'narrow', rail: false }, windows: [0.44, 0.9], driveway: 'near', walk: 'brick',
      trees: [{ type: 'birch', u: 146, at: 0.93 }] },
    /* 4 */ { deliver: true, dog: true, wall: '#efd47c', roof: 'hip', roofColor: '#a9573b', door: '#2f807b', accent: '#2f807b',
      lot: 156, body: 100, porch: { at: 0.5, type: 'veranda' }, windows: [0.14, 0.5, 0.86], divider: 'hedge', yard: 'pool',
      trees: [{ type: 'oak', u: 134, at: 0.08 }] },
    /* 5 */ { wall: '#efebe1', material: 'stucco', roof: 'flat', roofColor: '#8e9199', door: '#da772c', accent: '#da772c',
      lot: 160, body: 104, porch: { at: 0.3, type: 'stoop', rail: false }, windows: [0.62, 0.86], deck: '#b9b6ae', walk: 'slate', lawn: 1,
      trees: [{ type: 'bush', u: 170, at: 0.86 }, { type: 'bush', u: 160, at: 0.92 }] },
    /* 6 */ { deliver: true, wall: '#e3a58d', roof: 'gableSide', roofColor: '#4a4d58', door: '#f3ead2', accent: '#6a3a35',
      porch: { at: 0.45, type: 'standard' }, windows: [0.12, 0.45, 0.84], trees: [{ type: 'pine', u: 136, at: 0.06 }] },
    /* 7 */ { deliver: true, wall: '#bbabd4', roof: 'gableFront', roofColor: '#4f5f7b', door: '#4b3a72', accent: '#4b3a72',
      lot: 146, porch: { at: 0.34, type: 'narrow' }, windows: [0.12, 0.38], driveway: 'far', divider: 'picket', lawn: 2 },
    /* 8 */ { stories: 2, wall: '#cdb28a', material: 'stucco', roof: 'hip', roofColor: '#40604b', door: '#5a2f24',
      lot: 158, body: 100, porch: { at: 0.5, type: 'veranda' }, windows: [0.16, 0.84], yard: 'pool', walk: 'brick',
      trees: [{ type: 'oak', u: 140, at: 0.9 }] },
    /* 9 */ { deliver: true, dog: true, wall: '#a7d5c1', roof: 'gableSide', roofColor: '#6b4634', door: '#b3472f', accent: '#b3472f',
      porch: { at: 0.6, type: 'wide' }, windows: [0.16, 0.6], divider: 'hedge', trees: [{ type: 'birch', u: 142, at: 0.1 }] },
    /* 10 */ { wall: '#abb1b8', roof: 'gableFront', roofColor: '#42454f', door: '#c9a23a', accent: '#42454f',
      porch: { at: 0.64, type: 'deep' }, windows: [0.5, 0.88], driveway: 'near', lawn: 1 },
    /* 11 */ { deliver: true, wall: '#a85a48', material: 'brick', roof: 'hip', roofColor: '#44464f', door: '#e9e1cf', trim: '#efe6d6',
      lot: 154, body: 98, porch: { at: 0.5, type: 'stoop' }, windows: [0.14, 0.86], walk: 'brick', yard: 'garden',
      trees: [{ type: 'pine', u: 130, at: 0.08 }, { type: 'bush', u: 172, at: 0.9 }] },
    /* 12 */ { wall: '#f2e6a8', roof: 'gableSide', roofColor: '#3f5d49', door: '#3f5d49', accent: '#3f5d49',
      lot: 142, body: 90, porch: { at: 0.42, type: 'standard' }, windows: [0.14, 0.82], divider: 'picket',
      trees: [{ type: 'oak', u: 136, at: 0.92 }] },
    /* 13 */ { deliver: true, wall: '#a0c5e7', roof: 'gableFront', roofColor: '#a9573b', door: '#f1e6c8', accent: '#a9573b',
      porch: { at: 0.5, type: 'standard' }, windows: [0.16, 0.5, 0.84], lawn: 2 },
    /* 14 */ { deliver: true, dog: true, stories: 2, wall: '#f0ede4', roof: 'gableSide', roofColor: '#4f5f7b', door: '#9c2f2f', accent: '#34495e',
      lot: 160, body: 102, porch: { at: 0.5, type: 'veranda' }, windows: [0.14, 0.5, 0.86], divider: 'hedge', yard: 'pool',
      trees: [{ type: 'birch', u: 138, at: 0.07 }] },
    /* 15 */ { wall: '#b4c6a2', roof: 'hip', roofColor: '#6b4634', door: '#6b4634',
      porch: { at: 0.34, type: 'wide' }, windows: [0.12, 0.38], driveway: 'far', walk: 'slate',
      trees: [{ type: 'bush', u: 168, at: 0.12 }] },
    /* 16 */ { deliver: true, wall: '#f0c098', material: 'stucco', roof: 'flat', roofColor: '#a5a7ad', door: '#2f6f8f', accent: '#2f6f8f',
      lot: 156, body: 104, porch: { at: 0.62, type: 'narrow', rail: false }, windows: [0.14, 0.34], deck: '#b9b6ae', lawn: 1,
      trees: [{ type: 'pine', u: 134, at: 0.92 }] },
    /* 17 */ { wall: '#90493b', material: 'brick', roof: 'gableFront', roofColor: '#3f414a', door: '#e3c86c', trim: '#efe6d6',
      lot: 146, porch: { at: 0.5, type: 'stoop' }, windows: [0.14, 0.86], walk: 'brick', trees: [{ type: 'oak', u: 140, at: 0.08 }] },
    /* 18 */ { deliver: true, wall: '#80b4ae', roof: 'gableSide', roofColor: '#484b55', door: '#f1e6c8', accent: '#2d5f5a',
      porch: { at: 0.66, type: 'deep' }, windows: [0.46, 0.9], driveway: 'near', divider: 'picket', yard: 'garden' },
    /* 19 */ { wall: '#ead9b0', roof: 'hip', roofColor: '#a9573b', door: '#3d6b4a', accent: '#3d6b4a',
      lot: 152, porch: { at: 0.5, type: 'deep' }, windows: [0.14, 0.86], lawn: 2,
      trees: [{ type: 'birch', u: 150, at: 0.92 }, { type: 'bush', u: 170, at: 0.1 }] },
    /* 20 */ { deliver: true, dog: true, wall: '#da9ba6', roof: 'gableFront', roofColor: '#56616f', door: '#f3ead2', accent: '#8a4a58',
      porch: { at: 0.44, type: 'stoop' }, windows: [0.12, 0.44, 0.84], divider: 'hedge', trees: [{ type: 'oak', u: 136, at: 0.93 }] },
    /* 21 */ { stories: 2, wall: '#9fb0c4', roof: 'gableSide', roofColor: '#6b4634', door: '#5a2f24', accent: '#3f5068',
      lot: 158, body: 100, porch: { at: 0.5, type: 'veranda' }, windows: [0.16, 0.84], walk: 'slate', yard: 'pool',
      trees: [{ type: 'pine', u: 132, at: 0.06 }] },
    /* 22 */ { deliver: true, wall: '#efd47c', roof: 'hip', roofColor: '#40604b', door: '#b3472f', accent: '#40604b',
      porch: { at: 0.34, type: 'wide' }, windows: [0.12, 0.38], driveway: 'far', lawn: 1 },
    /* 23 */ { wall: '#efebe1', material: 'stucco', roof: 'flat', roofColor: '#8e9199', door: '#6a4fa0', accent: '#6a4fa0',
      lot: 148, body: 100, porch: { at: 0.6, type: 'narrow', rail: false }, windows: [0.14, 0.34], deck: '#b9b6ae', walk: 'slate',
      trees: [{ type: 'bush', u: 166, at: 0.1 }, { type: 'birch', u: 140, at: 0.94 }] },
    /* 24 */ { deliver: true, dog: true, wall: '#b7ba7a', roof: 'gableSide', roofColor: '#a9573b', door: '#f1e6c8', accent: '#6a6c3a',
      lot: 156, body: 98, porch: { at: 0.5, type: 'narrow' }, windows: [0.14, 0.5, 0.86], divider: 'picket', yard: 'garden',
      trees: [{ type: 'oak', u: 138, at: 0.07 }] },
    /* 25 */ { wall: '#bbabd4', roof: 'gableFront', roofColor: '#42454f', door: '#e3c86c', accent: '#42454f',
      porch: { at: 0.66, type: 'wide' }, windows: [0.5, 0.9], driveway: 'near', lawn: 2 },
    /* 26 */ { deliver: true, wall: '#a9c8de', material: 'siding', roof: 'hip', roofColor: '#56616f', door: '#9c2f2f', accent: '#9c2f2f',
      lot: 154, porch: { at: 0.5, type: 'standard' }, windows: [0.14, 0.86], divider: 'hedge', walk: 'brick',
      trees: [{ type: 'pine', u: 134, at: 0.93 }] },
    /* 27 */ { wall: '#cdb28a', roof: 'gableSide', roofColor: '#6b4634', door: '#2f807b', accent: '#2f807b',
      porch: { at: 0.45, type: 'standard' }, windows: [0.12, 0.84], trees: [{ type: 'oak', u: 140, at: 0.9 }] },
  ],
  obstacles: [
    { type: 'parkedCar', house: 0, along: 0.75, color: '#3f78c2' },
    { type: 'oncoming', house: 1, along: 0.5, color: '#d8d4c8' },
    { type: 'trashCan', house: 2, along: 0.9 },
    { type: 'parkedCar', house: 3, along: 0.55, color: '#c8463a' },
    { type: 'oncoming', house: 4, along: 0.1, color: '#e0b23a' },
    { type: 'trashCan', house: 5, along: 0.08 },
    { type: 'parkedCar', house: 6, along: 0.12, color: '#4d9a63' },
    { type: 'oncoming', house: 6, along: 0.7, color: '#3f78c2' },
    { type: 'trashCan', house: 7, along: 0.92 },
    { type: 'parkedCar', house: 8, along: 0.5, color: '#8a8f99' },
    { type: 'oncoming', house: 9, along: 0.3, color: '#c8463a' },
    { type: 'trashCan', house: 10, along: 0.1 },
    { type: 'parkedCar', house: 11, along: 0.05, color: '#e0b23a' },
    { type: 'oncoming', house: 11, along: 0.9, color: '#7a4fa8' },
    { type: 'parkedCar', house: 12, along: 0.6, color: '#d8d4c8' },
    { type: 'trashCan', house: 13, along: 0.06 },
    { type: 'oncoming', house: 14, along: 0.2, color: '#4d9a63' },
    { type: 'parkedCar', house: 15, along: 0.45, color: '#c8463a' },
    { type: 'trashCan', house: 16, along: 0.94 },
    { type: 'oncoming', house: 16, along: 0.5, color: '#d8d4c8' },
    { type: 'parkedCar', house: 17, along: 0.2, color: '#3f78c2' },
    { type: 'trashCan', house: 18, along: 0.08 },
    { type: 'oncoming', house: 18, along: 0.8, color: '#e0b23a' },
    { type: 'parkedCar', house: 19, along: 0.7, color: '#7a4fa8' },
    { type: 'oncoming', house: 20, along: 0.6, color: '#8a8f99' },
    { type: 'parkedCar', house: 21, along: 0.4, color: '#4d9a63' },
    { type: 'trashCan', house: 22, along: 0.92 },
    { type: 'oncoming', house: 22, along: 0.3, color: '#c8463a' },
    { type: 'parkedCar', house: 23, along: 0.3, color: '#e0b23a' },
    { type: 'trashCan', house: 24, along: 0.05 },
    { type: 'oncoming', house: 24, along: 0.7, color: '#3f78c2' },
    { type: 'parkedCar', house: 25, along: 0.6, color: '#d8d4c8' },
    { type: 'oncoming', house: 26, along: 0.4, color: '#7a4fa8' },
    { type: 'trashCan', house: 27, along: 0.5 },
  ],
};
