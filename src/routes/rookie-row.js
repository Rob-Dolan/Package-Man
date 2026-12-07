// Route data: Rookie Row, the optional tutorial level.
//
// It uses the same house and obstacle fields as any other route (see
// maple-heights.js), plus the tutorial-only fields below.
//
// tutorial  true: the score is not saved as a high score.
// features  parts of the game that start switched off. A lesson switches them on.
//   throw   throwing, deliveries, score and the delivery markers
//   streak  streak bonuses
//   park    P to park and walk
//   timer   the route clock and par
// houses    `fragile: true` fixes which delivery houses get a fragile package
//           (other routes pick them at random).
// lessons   cards that pause the game to explain something new, placed like
//           obstacles by house index and position along that lot. A lesson
//           with no `house` shows at the very start.
//   title, text   the card. {name} is replaced by CONFIG.scoring[name].
//   enable        features to switch on when the card closes
//   hint          a short prompt shown after the card closes
// Each card stays up until the player presses Enter. (A lesson can also set
// keys, tag, badge and prompt; the bonus level's opening card uses them.)
//
// Layout rules this street follows:
// - anything new (obstacles, fragile houses, dogs) sits about two lots past its
//   lesson, so it only scrolls into view after the card has closed;
// - a short house with no delivery follows each lesson, so the player has a
//   moment before the next throw.

const SHORT = { lot: 130, body: 88 };

export default {
  id: 'rookie-row',
  name: 'ROOKIE ROW',
  music: 'tutorial',            // the song played here (see src/audio/songs/)
  tutorial: true,
  seed: 7741,
  features: { throw: false, streak: false, park: false, timer: false },

  houses: [
    /* 0 */ { ...SHORT, wall: '#f2e6a8', roof: 'gableSide', roofColor: '#3f5d49', door: '#3f5d49', accent: '#3f5d49',
      porch: { at: 0.5, type: 'standard' }, windows: [0.14, 0.86], trees: [{ type: 'oak', u: 138, at: 0.92 }] },
    /* 1 */ { ...SHORT, wall: '#abb1b8', roof: 'hip', roofColor: '#42454f', door: '#c9a23a', accent: '#42454f',
      porch: { at: 0.4, type: 'narrow' }, windows: [0.12, 0.84], driveway: 'far', lawn: 2 },
    /* 2 */ { deliver: true, wall: '#a9c8de', roof: 'gableFront', roofColor: '#56616f', door: '#9c2f2f', accent: '#9c2f2f',
      porch: { at: 0.5, type: 'veranda' }, windows: [0.14, 0.86], divider: 'picket', walk: 'brick',
      trees: [{ type: 'bush', u: 170, at: 0.1 }] },
    /* 3 */ { deliver: true, wall: '#efd47c', roof: 'hip', roofColor: '#a9573b', door: '#2f807b', accent: '#2f807b',
      porch: { at: 0.5, type: 'deep' }, windows: [0.14, 0.86], lawn: 2, trees: [{ type: 'pine', u: 132, at: 0.06 }] },
    /* 4 */ { ...SHORT, wall: '#efebe1', material: 'stucco', roof: 'flat', roofColor: '#8e9199', door: '#da772c', accent: '#da772c',
      porch: { at: 0.4, type: 'stoop', rail: false }, windows: [0.8], deck: '#b9b6ae', lawn: 1 },
    /* 5 */ { deliver: true, wall: '#a9c29a', roof: 'gableSide', roofColor: '#6f4a36', door: '#f1e6c8', accent: '#6f4a36',
      porch: { at: 0.5, type: 'wide' }, windows: [0.14, 0.86], yard: 'garden', divider: 'hedge' },
    /* 6 */ { deliver: true, wall: '#e3a58d', roof: 'gableFront', roofColor: '#4a4d58', door: '#f3ead2', accent: '#6a3a35',
      porch: { at: 0.5, type: 'standard' }, windows: [0.14, 0.86], walk: 'slate', trees: [{ type: 'birch', u: 142, at: 0.93 }] },
    /* 7 */ { ...SHORT, wall: '#b4c6a2', roof: 'gableFront', roofColor: '#6b4634', door: '#6b4634',
      porch: { at: 0.5, type: 'narrow' }, windows: [0.14, 0.86], lawn: 2, trees: [{ type: 'bush', u: 168, at: 0.9 }] },
    /* 8 */ { deliver: true, wall: '#bbabd4', roof: 'gableSide', roofColor: '#4f5f7b', door: '#4b3a72', accent: '#4b3a72',
      porch: { at: 0.5, type: 'wide' }, windows: [0.14, 0.86], divider: 'picket', trees: [{ type: 'oak', u: 136, at: 0.07 }] },
    /* 9 */ { deliver: true, wall: '#b3624c', material: 'brick', roof: 'hip', roofColor: '#56616f', door: '#2f2f38', trim: '#efe6d6',
      porch: { at: 0.5, type: 'standard' }, windows: [0.14, 0.86], walk: 'brick', yard: 'pool' },
    /* 10 */ { ...SHORT, wall: '#cdb28a', material: 'stucco', roof: 'hip', roofColor: '#40604b', door: '#5a2f24',
      porch: { at: 0.55, type: 'standard' }, windows: [0.14, 0.9], walk: 'slate', trees: [{ type: 'pine', u: 134, at: 0.08 }] },
    /* 11 */ { deliver: true, wall: '#a7d5c1', roof: 'gableSide', roofColor: '#6b4634', door: '#b3472f', accent: '#b3472f',
      porch: { at: 0.5, type: 'deep' }, windows: [0.14, 0.86], divider: 'hedge' },
    /* 12 */ { ...SHORT, wall: '#90493b', material: 'brick', roof: 'gableSide', roofColor: '#3f414a', door: '#e3c86c', trim: '#efe6d6',
      porch: { at: 0.5, type: 'narrow' }, windows: [0.14, 0.86], walk: 'brick', trees: [{ type: 'oak', u: 140, at: 0.92 }] },
    /* 13 */ { deliver: true, wall: '#a0c5e7', roof: 'gableFront', roofColor: '#a9573b', door: '#f1e6c8', accent: '#a9573b',
      porch: { at: 0.5, type: 'veranda' }, windows: [0.14, 0.86], lawn: 2, divider: 'picket' },
    /* 14 */ { ...SHORT, wall: '#9fb0c4', roof: 'gableFront', roofColor: '#6b4634', door: '#5a2f24', accent: '#3f5068',
      porch: { at: 0.45, type: 'stoop' }, windows: [0.14, 0.88], lawn: 2 },
    /* 15 */ { deliver: true, wall: '#f0c098', material: 'stucco', roof: 'flat', roofColor: '#a5a7ad', door: '#2f6f8f', accent: '#2f6f8f',
      porch: { at: 0.5, type: 'narrow', rail: false }, windows: [0.14, 0.86], deck: '#b9b6ae', lawn: 1 },
    /* 16 */ { deliver: true, fragile: true, wall: '#80b4ae', roof: 'hip', roofColor: '#484b55', door: '#f1e6c8', accent: '#2d5f5a',
      porch: { at: 0.5, type: 'standard' }, windows: [0.14, 0.86], yard: 'garden', divider: 'hedge' },
    /* 17 */ { ...SHORT, wall: '#efd47c', roof: 'hip', roofColor: '#40604b', door: '#b3472f', accent: '#40604b',
      porch: { at: 0.45, type: 'narrow' }, windows: [0.12, 0.84], trees: [{ type: 'oak', u: 140, at: 0.9 }] },
    /* 18 */ { deliver: true, wall: '#ead9b0', roof: 'gableSide', roofColor: '#8c4038', door: '#7b2d26', accent: '#5d7f5a',
      porch: { at: 0.5, type: 'narrow' }, windows: [0.14, 0.86], trees: [{ type: 'birch', u: 146, at: 0.06 }] },
    /* 19 */ { deliver: true, fragile: true, dog: 'right', stories: 2, wall: '#f0ede4', roof: 'gableSide', roofColor: '#4f5f7b',
      door: '#9c2f2f', accent: '#34495e', porch: { at: 0.5, type: 'wide' }, windows: [0.14, 0.86], divider: 'picket', yard: 'pool' },
    /* 20 */ { ...SHORT, wall: '#c9d2a8', roof: 'hip', roofColor: '#42454f', door: '#c9a23a', accent: '#42454f',
      porch: { at: 0.4, type: 'standard' }, windows: [0.12, 0.84], driveway: 'far', lawn: 2 },
    /* 21 */ { deliver: true, wall: '#da9ba6', roof: 'hip', roofColor: '#56616f', door: '#f3ead2', accent: '#8a4a58',
      porch: { at: 0.5, type: 'stoop' }, windows: [0.14, 0.86], walk: 'slate', trees: [{ type: 'pine', u: 132, at: 0.93 }] },
    /* 22 */ { deliver: true, fragile: true, dog: 'left', wall: '#b7ba7a', roof: 'gableFront', roofColor: '#a9573b', door: '#f1e6c8',
      accent: '#6a6c3a', porch: { at: 0.5, type: 'deep' }, windows: [0.14, 0.86], divider: 'hedge', lawn: 2 },
    /* 23 */ { deliver: true, wall: '#a85a48', material: 'brick', roof: 'gableSide', roofColor: '#44464f', door: '#e9e1cf', trim: '#efe6d6',
      porch: { at: 0.5, type: 'stoop' }, windows: [0.14, 0.86], walk: 'brick', yard: 'garden' },
    /* 24 */ { wall: '#d9c7e6', roof: 'gableSide', roofColor: '#3f5d49', door: '#3f5d49', accent: '#3f5d49',
      porch: { at: 0.5, type: 'standard' }, windows: [0.14, 0.86], trees: [{ type: 'oak', u: 138, at: 0.92 }] },
  ],

  lessons: [
    { title: 'DRIVING',
      text: [
        'STEER WITH LEFT AND RIGHT.',
        'HOLD UP TO SPEED UP, DOWN TO SLOW TO A CRAWL.',
        'LET GO AND THE VAN CRUISES BY ITSELF.',
      ],
      hint: 'TRY BOTH LANES AND BOTH SPEEDS' },

    { house: 0, along: 0.9, title: 'THROWING', enable: ['throw'],
      text: [
        'HOLD SPACE TO CHARGE, RELEASE TO THROW.',
        'A TAP IS A SHORT LOB. A LONG HOLD THROWS FAR.',
        'ONE PACKAGE FOR EACH HOUSE WITH AN ARROW:',
        'PORCH {porch}, WALKWAY {walkway}, LAWN {lawn}.',
        'A FULL-POWER THROW BREAKS ANY WINDOW IT HITS: {windowBreak}.',
      ],
      hint: 'THROW AT THE HOUSE WITH THE ARROW' },

    { house: 3, along: 0.9, title: 'STREAKS', enable: ['streak'],
      text: [
        'PORCH DELIVERIES IN A ROW BUILD A STREAK.',
        'EACH ONE PAYS A BIGGER BONUS, UP TO +{streakCap}.',
        'ANYTHING BUT A PORCH RESETS IT TO ZERO.',
      ] },

    { house: 6, along: 0.9, title: 'CURB HAZARDS',
      text: [
        'THE RIGHT LANE IS CLOSEST TO THE PORCHES, BUT',
        'PARKED CARS AND TRASH CANS SIT AT THE CURB.',
        'A CRASH STALLS THE VAN: {collision} POINTS.',
      ],
      hint: 'STEER AROUND WHAT IS PARKED AHEAD' },

    { house: 9, along: 0.92, title: 'ONCOMING TRAFFIC',
      text: [
        'THE LEFT LANE HAS CARS COMING TOWARD YOU.',
        'USE IT TO PASS PARKED CARS, THEN GET BACK OVER.',
        'THROWS FROM THE LEFT LANE NEED MORE POWER.',
      ] },

    { house: 11, along: 0.9, title: 'PARK AND WALK', enable: ['park'],
      text: [
        'PRESS P TO PARK AND GET OUT WITH THE PACKAGE.',
        'WALK WITH THE ARROWS. SPACE SETS IT DOWN.',
        'WALK BACK INTO THE VAN TO DRIVE ON.',
      ],
      hint: 'TRY IT: PRESS P BESIDE THE NEXT ARROW HOUSE' },

    { house: 13, along: 0.92, title: 'FRAGILE PACKAGES',
      text: [
        'SOME PACKAGES ARE FRAGILE. WATCH THE NEXT BOX.',
        'PARK AND CARRY THEM TO THE PORCH FOR {fragilePorch}.',
        'THROWN, OR SET DOWN ANYWHERE ELSE, THEY BREAK:',
        '{fragileBreak} AND YOUR STREAK IS GONE.',
      ] },

    { house: 16, along: 0.95, title: 'DOGS',
      text: [
        'SOME YARDS HAVE A DOG.',
        'IT CHASES YOU WHILE YOU ARE ON FOOT.',
        'IF IT CATCHES YOU, YOU ARE STUNNED FOR A MOMENT.',
        'A DOG NEVER CROSSES ITS OWN FRONT WALK.',
      ] },

    { house: 19, along: 0.95, title: 'THE CLOCK', enable: ['timer'],
      text: [
        'THE CLOCK STARTS NOW AND RUNS EVEN ON FOOT.',
        'UNDER PAR PAYS {timeBonusPerSecond} POINTS PER SECOND SAVED.',
        'THAT IS EVERYTHING. FINISH THE ROUTE!',
      ] },
  ],

  obstacles: [
    // after CURB HAZARDS (lesson at house 6)
    { type: 'parkedCar', house: 9, along: 0.1, color: '#3f78c2' },
    { type: 'trashCan', house: 9, along: 0.85 },
    // after ONCOMING TRAFFIC (lesson at house 9)
    { type: 'oncoming', house: 10, along: 0.1, color: '#d8d4c8' },
    { type: 'parkedCar', house: 10, along: 0.7, color: '#c8463a' },
    { type: 'oncoming', house: 11, along: 0.4, color: '#e0b23a' },
    { type: 'trashCan', house: 12, along: 0.5 },
    { type: 'oncoming', house: 14, along: 0.1, color: '#3f78c2' },
    { type: 'parkedCar', house: 14, along: 0.5, color: '#4d9a63' },
    { type: 'trashCan', house: 15, along: 0.15 },
    { type: 'oncoming', house: 17, along: 0.2, color: '#c8463a' },
    { type: 'trashCan', house: 17, along: 0.5 },
    { type: 'parkedCar', house: 18, along: 0.1, color: '#8a8f99' },
    { type: 'oncoming', house: 20, along: 0.0, color: '#7a4fa8' },
    { type: 'parkedCar', house: 21, along: 0.1, color: '#e0b23a' },
    { type: 'trashCan', house: 22, along: 0.1 },
    { type: 'oncoming', house: 23, along: 0.1, color: '#d8d4c8' },
    { type: 'parkedCar', house: 23, along: 0.9, color: '#3f78c2' },
  ],
};
