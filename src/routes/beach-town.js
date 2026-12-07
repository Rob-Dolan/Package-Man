// Route data: Beach Town (the second territory).
//
// Uses the same house and obstacle fields as maple-heights.js, plus:
//
// theme     'beach': sandy yards, dunes behind the houses, and a beach with the
//           sea across the street in place of the park.
// intro     the line shown when the level starts.
// houses    gull: true puts a seagull on that house's mailbox. It carries off a
//           package left on the lawn or walkway there; the porch is safe, and a
//           driver on foot scares the gull away. lawn: 0 bare sand, 1 sand with
//           dune grass, 2 scrubby lawn. Trees can be 'palm' or 'grass'.
// obstacles sandDrift  sand across one lane ({ lane: 'left' | 'right', length })
//                      that slows the van while it is in it
//           surfer     someone carrying a board across the road when the van
//                      gets near. dir: -1 walks from the houses to the beach,
//                      +1 from the beach to the houses.

const TRIM = '#ffffff';
const DECK = '#dccdb0';     // whitewashed boards

// A beach cottage: white trim, pale deck and a plank walk unless overridden.
const cottage = (wall, roof, roofColor, door, more = {}) => ({
  wall, roof, roofColor, door, accent: door, trim: TRIM, deck: DECK, walk: 'plank', ...more,
});

export default {
  id: 'beach-town',
  name: 'BEACH TOWN',
  music: 'beach-town',            // the song played here (see src/audio/songs/)
  theme: 'beach',
  seed: 63015,
  intro: 'SAND SLOWS THE VAN - SURFERS CROSS - SEAGULLS STEAL OFF THE LAWN',

  houses: [
    /* 0 */ cottage('#f6e3b4', 'hip', '#5fa8a0', '#2f807b', {
      porch: { at: 0.5, type: 'standard' }, windows: [0.14, 0.86], lawn: 1, trees: [{ type: 'palm', u: 138, at: 0.08 }] }),
    /* 1 */ cottage('#a8dcd9', 'gableSide', '#e8e2d2', '#e8734a', { deliver: true,
      porch: { at: 0.45, type: 'wide' }, windows: [0.12, 0.86], divider: 'picket', lawn: 0,
      trees: [{ type: 'grass', u: 150, at: 0.92 }] }),
    /* 2 */ cottage('#f7b79a', 'gableFront', '#7a6a5a', '#fbf7ec', { deliver: true, gull: true,
      porch: { at: 0.5, type: 'deep' }, windows: [0.14, 0.86], lawn: 2, yard: 'pool',
      trees: [{ type: 'palm', u: 134, at: 0.93 }] }),
    /* 3 */ cottage('#fbf7ec', 'flat', '#9fb8c4', '#3f9ad0', { material: 'stucco', lot: 156, body: 100,
      porch: { at: 0.34, type: 'stoop', rail: false }, windows: [0.62, 0.86], lawn: 0, driveway: 'far' }),
    /* 4 */ cottage('#f4d06a', 'hip', '#e06a4a', '#2c6f8f', { deliver: true, dog: true,
      porch: { at: 0.5, type: 'standard' }, windows: [0.14, 0.86], divider: 'picket', lawn: 1,
      trees: [{ type: 'palm', u: 136, at: 0.07 }] }),
    /* 5 */ cottage('#b9d8f0', 'gableSide', '#f1ead8', '#f08a4a', { deliver: true, lot: 158, body: 102,
      porch: { at: 0.5, type: 'veranda' }, windows: [0.12, 0.88], lawn: 2,
      trees: [{ type: 'grass', u: 160, at: 0.05 }, { type: 'grass', u: 146, at: 0.95 }] }),
    /* 6 */ cottage('#e8a0b4', 'gableFront', '#6f7f8f', '#fbf7ec', {
      porch: { at: 0.6, type: 'narrow' }, windows: [0.2, 0.9], lawn: 0, driveway: 'near' }),
    /* 7 */ cottage('#c4e6b8', 'hip', '#4f7f8a', '#e8493c', { deliver: true, gull: true,
      porch: { at: 0.5, type: 'narrow' }, windows: [0.14, 0.86], lawn: 1, yard: 'garden',
      trees: [{ type: 'palm', u: 132, at: 0.92 }] }),
    /* 8 */ cottage('#fbe9c8', 'flat', '#b9c4c8', '#3fb58a', { material: 'stucco', lot: 154, body: 100,
      porch: { at: 0.4, type: 'standard', rail: false }, windows: [0.7, 0.9], lawn: 0,
      trees: [{ type: 'grass', u: 156, at: 0.9 }] }),
    /* 9 */ cottage('#8fcfe0', 'gableSide', '#f4efe0', '#f4c53a', { deliver: true,
      porch: { at: 0.55, type: 'wide' }, windows: [0.12, 0.9], divider: 'picket', lawn: 2 }),
    /* 10 */ cottage('#f9c8a0', 'gableFront', '#8a5a48', '#2f807b', { deliver: true,
      porch: { at: 0.5, type: 'stoop' }, windows: [0.14, 0.86], lawn: 0,
      trees: [{ type: 'palm', u: 140, at: 0.08 }] }),
    /* 11 */ cottage('#e6e0f4', 'hip', '#7f6fa8', '#fbf7ec', { stories: 2, lot: 158, body: 100,
      porch: { at: 0.5, type: 'deep' }, windows: [0.16, 0.84], lawn: 1, yard: 'pool' }),
    /* 12 */ cottage('#fbf3d0', 'gableSide', '#4f9a94', '#e8734a', { deliver: true, dog: true,
      porch: { at: 0.45, type: 'standard' }, windows: [0.12, 0.84], divider: 'picket', lawn: 2,
      trees: [{ type: 'grass', u: 150, at: 0.94 }] }),
    /* 13 */ cottage('#a0d8c8', 'flat', '#c8d0d4', '#e879a8', { material: 'stucco',
      porch: { at: 0.62, type: 'narrow', rail: false }, windows: [0.14, 0.36], lawn: 0, driveway: 'near',
      trees: [{ type: 'palm', u: 134, at: 0.93 }] }),
    /* 14 */ cottage('#f4a890', 'hip', '#f1ead8', '#3f6f9a', { deliver: true,
      porch: { at: 0.5, type: 'narrow' }, windows: [0.14, 0.86], lawn: 1 }),
    /* 15 */ cottage('#c8e0f4', 'gableFront', '#5f7f9a', '#f4c53a', { deliver: true, gull: true, lot: 156, body: 100,
      porch: { at: 0.5, type: 'deep' }, windows: [0.14, 0.86], lawn: 2, yard: 'garden',
      trees: [{ type: 'palm', u: 136, at: 0.06 }] }),
    /* 16 */ cottage('#f6e3b4', 'gableSide', '#e06a4a', '#2f807b', {
      porch: { at: 0.4, type: 'wide' }, windows: [0.12, 0.88], lawn: 0,
      trees: [{ type: 'grass', u: 158, at: 0.92 }] }),
    /* 17 */ cottage('#b8e4d4', 'hip', '#7a6a5a', '#e8493c', { deliver: true,
      porch: { at: 0.5, type: 'narrow' }, windows: [0.14, 0.86], divider: 'picket', lawn: 1 }),
    /* 18 */ cottage('#fbf7ec', 'gableFront', '#3f9ad0', '#3f9ad0', { stories: 2, lot: 158, body: 100,
      porch: { at: 0.5, type: 'standard' }, windows: [0.16, 0.84], lawn: 2, yard: 'pool',
      trees: [{ type: 'palm', u: 132, at: 0.94 }] }),
    /* 19 */ cottage('#f9d48a', 'gableSide', '#6f8f9f', '#fbf7ec', { deliver: true, dog: true,
      porch: { at: 0.55, type: 'wide' }, windows: [0.12, 0.9], lawn: 0,
      trees: [{ type: 'grass', u: 148, at: 0.06 }] }),
    /* 20 */ cottage('#e0b8e0', 'flat', '#b9c4c8', '#3fb58a', { material: 'stucco', lot: 154, body: 100,
      porch: { at: 0.36, type: 'stoop', rail: false }, windows: [0.64, 0.88], lawn: 1, driveway: 'far' }),
    /* 21 */ cottage('#a8d0e8', 'hip', '#f1ead8', '#f08a4a', { deliver: true,
      porch: { at: 0.5, type: 'stoop' }, windows: [0.14, 0.86], lawn: 2,
      trees: [{ type: 'palm', u: 138, at: 0.92 }] }),
    /* 22 */ cottage('#f7c4b0', 'gableFront', '#4f7f8a', '#2c6f8f', { deliver: true, gull: true,
      porch: { at: 0.5, type: 'standard' }, windows: [0.14, 0.86], divider: 'picket', lawn: 0 }),
    /* 23 */ cottage('#d8ecc0', 'gableSide', '#8a5a48', '#fbf7ec', {
      porch: { at: 0.42, type: 'deep' }, windows: [0.12, 0.86], lawn: 1,
      trees: [{ type: 'grass', u: 152, at: 0.93 }] }),
    /* 24 */ cottage('#fbe9c8', 'hip', '#5fa8a0', '#e8493c', { deliver: true,
      porch: { at: 0.5, type: 'narrow' }, windows: [0.14, 0.86], lawn: 2, yard: 'garden',
      trees: [{ type: 'palm', u: 134, at: 0.07 }] }),
    /* 25 */ cottage('#b9d8f0', 'gableFront', '#e8e2d2', '#f4c53a', {
      porch: { at: 0.5, type: 'standard' }, windows: [0.14, 0.86], lawn: 0,
      trees: [{ type: 'palm', u: 140, at: 0.9 }] }),
  ],

  obstacles: [
    { type: 'parkedCar', house: 0, along: 0.6, color: '#3fb58a' },
    { type: 'oncoming', house: 1, along: 0.3, color: '#f4c53a' },
    { type: 'sandDrift', house: 2, along: 0.2, lane: 'right' },
    { type: 'trashCan', house: 3, along: 0.1 },
    { type: 'surfer', house: 3, along: 0.5, dir: -1 },
    { type: 'oncoming', house: 4, along: 0.5, color: '#d8d4c8' },
    { type: 'parkedCar', house: 4, along: 0.9, color: '#e8493c' },
    { type: 'sandDrift', house: 5, along: 0.7, lane: 'left' },
    { type: 'surfer', house: 6, along: 0.4, dir: 1 },
    { type: 'parkedCar', house: 6, along: 0.8, color: '#3f78c2' },
    { type: 'oncoming', house: 7, along: 0.6, color: '#e879a8' },
    { type: 'trashCan', house: 7, along: 0.9 },
    { type: 'sandDrift', house: 8, along: 0.5, lane: 'right' },
    { type: 'parkedCar', house: 9, along: 0.1, color: '#f4c53a' },
    { type: 'oncoming', house: 9, along: 0.8, color: '#3f78c2' },
    { type: 'surfer', house: 10, along: 0.7, dir: -1 },
    { type: 'trashCan', house: 11, along: 0.05 },
    { type: 'parkedCar', house: 11, along: 0.4, color: '#8a8f99' },
    { type: 'oncoming', house: 12, along: 0.2, color: '#3fb58a' },
    { type: 'sandDrift', house: 12, along: 0.9, lane: 'right' },
    { type: 'surfer', house: 13, along: 0.5, dir: 1 },
    { type: 'parkedCar', house: 14, along: 0.1, color: '#d8d4c8' },
    { type: 'oncoming', house: 14, along: 0.7, color: '#e8493c' },
    { type: 'trashCan', house: 15, along: 0.9 },
    { type: 'sandDrift', house: 16, along: 0.4, lane: 'left' },
    { type: 'parkedCar', house: 16, along: 0.7, color: '#e879a8' },
    { type: 'oncoming', house: 17, along: 0.4, color: '#f4c53a' },
    { type: 'surfer', house: 17, along: 0.9, dir: -1 },
    { type: 'parkedCar', house: 18, along: 0.5, color: '#3f78c2' },
    { type: 'sandDrift', house: 19, along: 0.1, lane: 'right' },
    { type: 'oncoming', house: 19, along: 0.8, color: '#8a8f99' },
    { type: 'trashCan', house: 20, along: 0.1 },
    { type: 'surfer', house: 20, along: 0.6, dir: 1 },
    { type: 'parkedCar', house: 21, along: 0.2, color: '#3fb58a' },
    { type: 'oncoming', house: 21, along: 0.9, color: '#d8d4c8' },
    { type: 'trashCan', house: 22, along: 0.9 },
    { type: 'oncoming', house: 23, along: 0.5, color: '#e879a8' },
    { type: 'parkedCar', house: 23, along: 0.8, color: '#f4c53a' },
    { type: 'trashCan', house: 25, along: 0.5 },
  ],
};
