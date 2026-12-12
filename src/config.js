// Every tuning value for Package Guy lives in this file.
//
// Units: the street is measured in world units. Across the street (u) one unit
// is one screen pixel. Along the street (v) two units are one screen pixel,
// because the street is drawn foreshortened. Heights are in screen pixels.
// Speeds are units per second, times are seconds.

export const CONFIG = {
  view: {
    width: 384,          // internal resolution, scaled up by whole numbers
    height: 216,
    anchorX: 108,        // screen x of the road's left edge on the van's row
    anchorY: 152,        // screen y of the van's row
  },

  // The porch types a house can have, easiest target first. Width runs
  // along the street, depth is how far the porch reaches out from the front
  // wall. A route picks one per house with porch: { type: '...' }.
  porches: {
    veranda:  { width: 64, depth: 24 },   // easiest: wide and deep
    deep:     { width: 44, depth: 26 },
    wide:     { width: 58, depth: 16 },
    standard: { width: 46, depth: 18 },
    narrow:   { width: 30, depth: 18 },
    crypt:    { width: 28, depth: 14 },   // a haunted house's porch (behind its iron fence)
    stoop:    { width: 24, depth: 12 },   // hardest: barely a doorstep
  },

  // Cross-section of the street, left to right.
  world: {
    laneWidth: 48,       // two lanes: left = oncoming traffic, right = ours
    curbWidth: 3,
    sidewalkWidth: 13,
    frontYardDepth: 74,  // sidewalk to the house's front wall (lawn plus porch)
    backyardDepth: 50,
    startGap: 250,       // open street before the first house
    vanStartV: 70,
    finishGap: 150,      // last house to the finish line
    endGap: 500,         // street drawn beyond the finish line
  },

  van: {
    width: 22,
    length: 46,
    height: 17,
    startU: 70,          // starting position across the road
    cruiseSpeed: 75,     // no keys held
    maxSpeed: 165,       // Up held
    crawlSpeed: 9,       // Down held (never zero, never reverse)
    accel: 110,          // how fast Up gains speed
    brake: 260,          // how fast Down sheds speed
    settle: 100,         // how fast speed drifts back to cruise
    steerSpeed: 82,      // sideways speed at cruise and above
    steerSlowFactor: 0.45, // share of steering left when crawling
  },

  // Throwing. Charge runs 0..1 over chargeSeconds and holds at 1.
  // Outward and upward launch speeds are blended between tap and full.
  throw: {
    chargeSeconds: 1.0,
    tap: { out: 60, up: 140 },    // high, short lob
    full: { out: 400, up: 80 },   // hard, flat, long
    gravity: 520,
    releaseHeight: 12,
    inheritForward: 0.6,   // share of the van's forward speed the package keeps
    cooldown: 0.25,        // minimum time between throws
  },

  // What a package does after it first touches something.
  package: {
    bounceUp: 0.32,        // vertical speed kept on a ground bounce
    bounceKeep: 0.5,       // sideways speed kept on a ground bounce
    minBounceSpeed: 55,    // slower landings stop bouncing and slide
    slideFriction: 330,    // deceleration while sliding
    wallBounce: 0.22,      // speed kept bouncing off a house wall
    windowBounce: 0.15,    // speed kept after smashing a window
    porchOverhang: 1,      // a package whose middle is this close to the open edges of a porch is on
                           // the porch: it rests on the deck and scores as porch. 3 is half a package
                           // (generous), 0 means its middle must be over the deck itself.
    windowBreakCharge: 1,  // charge (0..1) a throw needs to break a window: 1 = top speed only.
                           // A softer throw that hits a window bounces off like it would off the wall.
    fenceBounce: 0.3,
  },

  scoring: {
    porch: 100,
    walkway: 50,           // steps or walkway
    lawn: 25,              // lawn near the porch
    lawnNearRadius: 30,    // how close to the porch counts as "near"
    fragilePorch: 250,     // fragile package hand-delivered to the porch
    fragileBreak: -300,
    windowBreak: -100,
    collision: -50,
    streakStep: 25,        // bonus = streakStep x (streak length - 1)
    streakCap: 250,
    timeBonusPerSecond: 50,
  },

  deliveries: {
    fragileCount: 3,       // fragile packages per route (never the first)
  },

  // Levels. Every package must score points to clear a level and move on.
  // Each territory lasts perTerritory levels. With 1, every level is a new
  // territory, played as its route file is written. Set it higher and each
  // extra level is that territory's street made harder as set out in `harder`.
  levels: {
    perTerritory: 1,
    harder: {
      shrinkShare: 0.6,      // share of delivery porches (the biggest first) that drop one size
      obstacleFactor: 1.5,   // times as many obstacles of every kind
      minSpacing: 0.3,       // closest two obstacles in the same lane may sit, in house lots
      extraDogs: 1,
      extraGulls: 2,
      extraSnowbanks: 2,
    },
    bannerSeconds: 2.6,      // how long the level name shows at the start
  },

  collision: {
    stallSeconds: 1.5,
    graceSeconds: 1.6,     // after a stall the van can pass through obstacles
  },

  // On-foot delivery.
  foot: {
    speedAcross: 74,
    speedAlong: 132,
    exitOffset: 9,         // how far beside the van the driver steps out
    reenterMargin: 3,      // touch distance for getting back in
    stunSeconds: 1.3,      // when a dog catches the driver
  },

  dog: {
    speedAcross: 60,
    speedAlong: 108,
    alertRadius: 62,       // screen pixels; the dog notices the driver
    giveUpRadius: 105,
    catchRadius: 6,
    restSeconds: 3.5,      // rest after catching the driver or giving up
    walkwayMargin: 13,     // a dog never crosses its house's front walk; it stops this far short of it.
                           // Keep it above 2 x catchRadius so the driver cannot be caught while on the walk.
  },

  traffic: {
    spawnAhead: 440,       // how far ahead oncoming cars appear
    oncomingSpeed: 85,
    carWidth: 20,
    carLength: 40,
    oncomingU: 24,         // lane centre for oncoming cars
    parkedU: 84,           // centre of cars parked at the curb
    trashCanU: 91,
    trashCanSize: 8,
  },

  // Bonus levels. One is offered after a level that is cleared with at least
  // unlockScore points on that level alone.
  bonus: {
    unlockScore: 2500,
    windowPoints: 100,       // each window broken (streaks add CONFIG.scoring.streakStep, as for porches)
    porchPenalty: -100,      // a package that comes to rest on a porch
    caughtPenalty: -50,      // an angry resident reaches the van (it also stalls, like a crash)
    furiousAt: 2,            // windows broken at one house before its resident just stands and yells
    residentSpeedAcross: 46, // residents are slower than the van's cruising speed
    residentSpeedAlong: 58,
    residentGiveUp: 420,     // a resident this far behind the van gives up
    // The window round's reminder, flashed up if no window has been broken yet.
    reminderAfterHouses: 3,  // houses driven past before it first shows
    reminderEveryHouses: 3,  // and again after this many more, for as long as no window is broken
    reminderSeconds: 2.6,    // how long it stays up
    reminderFlashes: 3,      // flashes per second
  },

  // The grenade bonus round (Daydream Bonus Round: Bomb Squad).
  demolition: {
    // The throw. Space sets the speed, Up and Down set the tilt.
    minSpeed: 150,           // a tap
    maxSpeed: 430,           // a full meter
    minAngle: 6,             // degrees above level, tilted all the way down
    maxAngle: 70,            // tilted all the way up
    startAim: 0.5,           // tilt at the start of the level (0 = lowest, 1 = highest)
    aimSpeed: 0.8,           // how fast Up and Down move the tilt, per second (only while Space is held)
    cooldown: 0.08,          // pause after a throw before the next one can start charging. Grenades
                             // already in the air never hold up the next throw.
    // Radius in pixels of the hole each kind of hit leaves in the house.
    crater: { low: 9, mid: 13, top: 20 },
    // How big each explosion is. 1 is a small pop; a hit on the top of a roof is meant to be huge.
    blast: { miss: 1.4, rubble: 1.3, low: 1.8, mid: 2.4, top: 5, demolished: 3.6 },
    // Points for a hit, and the damage it does (percent of a house).
    topPoints: 150, topDamage: 60,       // the top centre of the roof
    midPoints: 75, midDamage: 40,        // door-top height up to the top of the roof
    lowPoints: 40, lowDamage: 25,        // the lower front wall, or the back of the roof
    topReachAcross: 9,       // how near the roof's centre counts as the top, front to back
    topReachAlong: 18,       // ...and along the street
    // Consecutive house hits: streakStep x (streak - 1) each, up to streakCap. (Smaller than
    // the porch streak, because a house is a far bigger target than a porch.)
    streakStep: 10,
    streakCap: 100,
    demolishedBonus: 300,    // a house reaching 100 percent damage
    damageBonus: 1,          // at the finish: points per percent of damage along the whole street
  },

  // The wrecking ball bonus round (Daydream Bonus Round: Wrecking Ball).
  wrecking: {
    // How far the ball swings out from the side of the truck: a tap, and a full wind-up.
    // The house fronts are about 80 away from the right-hand lane and 140 from the left.
    minReach: 30,
    maxReach: 160,
    fullHoldSeconds: 0.4,    // the ball can be held at full power this long; after that it slips
                             // back to zero power and has to be wound up again
    outSeconds: 0.28,        // the swing out
    backSeconds: 0.3,        // ...and back, before the next wind-up can start
    ballRadius: 6,
    objectReach: 11,         // how near (along the street) the ball must pass to wreck a mailbox, tree, lamp...
    // Damage to a house, as a percentage of flattening it.
    maxDamage: 114,          // a full-power swing into the middle of the house. 100 or more flattens it in
                             // one: with edgeShare 0.4 that is any full-power hit in the middle 20% of the house
    weakShare: 0.35,         // share of that from a swing with no power behind it (it rises to 1 at full power)
    edgeShare: 0.4,          // share of that from a hit at the very end of the house (1 in the middle)
    pointsPerDamage: 3,      // points for a house hit, per percent of damage it does
    objectPoints: 15,        // each mailbox, tree, lamp or the like that is wrecked
    streakStep: 10,          // consecutive swings that hit a house: streakStep x (streak - 1), up to streakCap
    streakCap: 100,
    demolishedBonus: 300,    // a house reaching 100 percent damage
    damageBonus: 1,          // at the finish: points per percent of damage along the whole street
  },

  // The thief-chasing bonus round (Daydream Bonus Round: Porch Pirate Payback).
  // The van drives and throws as in the main game; everything here is about
  // the thieves and the bystanders.
  pirates: {
    thieves: 20,
    reloadSeconds: 0.4,      // pause between throws (packages are unlimited)
    maxMultiplier: 5,        // each hit in a row adds 1 to the multiplier, up to this; a miss resets it to 1
    spawnSpan: 0.85,         // the thieves appear over this share of the street
    endSeconds: 1.6,         // pause after the last thief is stopped or gone, before the round ends
    pairChance: 0.4,         // chance that two thieves appear together instead of one
    maxAtOnce: 4,            // no more appear while this many are already on the run
    spawnAhead: [150, 250],  // how far ahead of the van a thief appears, from and to
    // The four kinds of thief: speed along the street (the van cruises at 75 and tops out at 165),
    // points for a hit, and how many of the 20 are of that kind.
    types: {
      jogger: { speed: 40, points: 100, count: 7 },
      sprinter: { speed: 95, points: 200, count: 6 },
      zigzagger: { speed: 66, points: 300, count: 4 },
      scooter: { speed: 150, points: 500, count: 3 },
    },
    zigzagSeconds: [0.35, 0.9],   // a zigzagger changes direction this often, from and to
    acrossSpeed: 0.6,        // how fast a thief crosses lawns and sidewalk, as a share of its speed
    hitAcross: 8,            // how near a package must pass to hit someone: across the street,
    hitAlong: 14,            //   along it,
    hitHeight: 24,           //   and no higher than this
    tumbleSeconds: 1.2,      // how long a thief rolls after being hit
    returnSeconds: 0.8,      // how long the stolen parcel takes to fly back to its porch
    // Bystanders: no mask, no parcel, and not to be hit.
    bystanders: 5,
    bystanderSpeed: 30,
    bystanderPenalty: -200,
  },

  // Farm country hazards.
  farm: {
    tractorSpeed: 28,        // a tractor crawls up our lane at this speed (the van cruises at 75)
    tractorAhead: 300,       // how far ahead of the van it appears
    tractorU: 72,            // the middle of the right-hand lane
    tractorWidth: 22,
    tractorLength: 34,
    chickenSpeed: 46,        // chickens dart about the road in short bursts
    pigSpeed: 13,            // pigs amble slowly from one side to the other
    wakeDistance: 420,       // animals stand still until the van is this near
  },

  // Beach town hazards.
  beach: {
    driftSpeed: 32,          // the van cannot go faster than this through a sand drift
    driftDrag: 320,          // how quickly sand drags it down to that speed
    driftParSeconds: 0.7,    // par allowance for each drift on the street
    surferSpeed: 34,         // walking speed across the road
    surferLead: 230,         // a surfer sets off when the van is this far short of the crossing
    surferWidth: 8,
    surferLength: 10,
    gullScareRadius: 30,     // screen pixels: a driver on foot this close scares a seagull off for good
    gullSwoopSpeed: 150,     // how fast a seagull closes on a package left in the open
    gullFlySpeed: 110,
  },

  // Christmas village hazards.
  christmas: {
    iceGrip: 1.5,            // how quickly steering takes hold on ice, per second (off ice it is instant)
    iceBrakeFactor: 0.3,     // share of normal braking the van has on ice
    carolersU: 76,           // where a group of carolers stands across the road (in our lane)
    carolersWidth: 18,
    carolersLength: 12,
  },

  // Haunted Hollow hazards: the fenced haunted houses, the crowd on the street
  // and the zombie chases. (How the night looks is under `night`, below.)
  haunted: {
    // --- haunted houses ---
    recess: 16,              // how much further back from the road a haunted house stands
    fenceBack: 22,           // its iron fence stands this far in from the sidewalk
    fenceHeight: 24,         // a package lower than this when it reaches the fence hits it. A hard, flat
                             // throw peaks at about 18; a lob from the right-hand lane clears 24 with room to spare
    fenceBounce: 0.25,       // speed a package keeps bouncing back off the fence

    // --- the crowd ---
    crowd: 1,                // crowd density: the share of the route's walkers that turn out. 1 is all of
                             // them, 0.5 every other one, 0 an empty street
    kidsPerGroup: [2, 4],    // trick-or-treaters in a group, from and to
    kidSpeed: 30,            // walking speeds (the van cruises at 75)
    ghostSpeed: 20,
    mummySpeed: 11,
    skeletonSpeed: 52,
    skeletonPause: [0.4, 1.1],   // a skeleton stops this long between dashes, from and to
    knockSeconds: 1.8,       // how long a group stands at a door
    crossChance: 0.5,        // chance a group that crosses the street does so after a house
    wakeDistance: 470,       // walkers stand still until the van is this near
    kidPenalty: -50,         // the van reaches a trick-or-treater (who always jumps clear)
    monsterPenalty: -25,     // the van knocks a ghost, mummy or skeleton over
    fistSeconds: 1.3,        // how long a kid shakes a fist at the van
    recoverSeconds: 2.4,     // how long a monster takes to get up again
    hitAcross: 7,            // how near a thrown package must pass to hit a walker: across the street,
    hitAlong: 11,            //   along it,
    hitHeight: 17,           //   and no higher than this off the ground
    touchRadius: 6,          // screen pixels: a monster this close stuns a driver on foot
    touchRest: 3,            // seconds before the same monster can stun again
    kidBlockRadius: 5,       // screen pixels: a driver on foot cannot walk closer to a kid than this
    owlSeconds: [9, 17],     // an owl hoots this often, from and to

    // --- zombie chases ---
    zombie: {
      chases: 3,             // chases in a run
      speedShare: 0.85,      // zombie speed threshold: the share of the van's top speed at which the
                             // zombie can no longer keep up. At or above it the gap opens; below it, it closes
      shakeSeconds: 5,       // seconds at or above that speed to shake the zombie off, from the starting gap
      startGap: 0.5,         // where the gap meter starts (0 = caught, 1 = shaken off)
      closeSeconds: 2.2,     // seconds for the zombie to close the starting gap on a van standing still.
                             // The nearer the van is to the speed it needs, the longer this takes. (At 2.2,
                             // one crash early in a chase can just be survived; a second cannot)
      warnSeconds: 1.4,      // how long the warning flashes when a chase starts
      penalty: -100,         // points lost when the zombie catches the van
      stopSeconds: 3,        // how long the van is held
      trail: 190,            // how far behind the van the zombie is with the gap meter full
      span: 950,             // street a chase may take up. It is planned so that no fragile delivery
                             // falls inside it, and a zombie still chasing at the end of it gives up
      fragileBefore: 280,    // no chase from this far short of a fragile delivery's porch...
      fragileAfter: 110,     //   to this far past it
      firstAfter: 380,       // no chase before the van has gone this far up the street
    },
  },

  // Night (Haunted Hollow). The street is drawn as usual, then darkened to the
  // ambient colour everywhere a light does not reach.
  night: {
    ambient: '#56629c',      // moonlight: the colour unlit things are multiplied by (darker = darker night)
    headlightLength: 250,    // how far ahead the van's headlights reach
    headlightSpread: 0.34,   // how fast the beam widens
    vanGlow: 30,             // radius of the pool of light round the van, in pixels
    lampRadius: 46,          // the pool under a street lamp
    porchRadius: 24,         // a porch light
    deliveryRadius: 34,      // ...and the one at the next delivery house
    pumpkinRadius: 11,       // a jack-o'-lantern (it flickers)
    windowRadius: 13,        // a haunted house's glowing window
    walkerRadius: 9,         // the glow sticks and lanterns the walkers carry
    packageRadius: 9,        // a package in flight
    lampEvery: 190,          // a street lamp this often along each side
    fog: 0.2,                // how thick the drifting fog is (0 = none)
    fogDrift: 9,             // pixels per second it slides
    fogColor: '#b9c6e6',
    bats: 3,                 // bats circling each haunted house
  },

  // Par time. A clean run at cruise speed should finish close to it:
  //   route length / cruiseSpeed + secondsPerFragile x fragile packages + buffer
  // Set a number in overrideSeconds[routeId] to hand-pick par for a route.
  par: {
    secondsPerFragile: 5,
    bufferSeconds: 2,
    overrideSeconds: {
      // Haunted Hollow has the tightest par in the game. The formula would give
      // 83 seconds. A clean run that floors it between deliveries and through the
      // three chases takes about 55; one that only cruises takes about 66 and misses it.
      'haunted-hollow': 62,
    },
  },

  // Tutorial level: each explanation card pauses the game until Enter is pressed.
  tutorial: {
    minSeconds: 0.6,         // Enter is ignored for this long, so a card is never skipped by accident
  },

  // Overall levels. The music and sound-effect levels are what the pause menu's
  // sliders give when they are all the way up.
  audio: {
    master: 0.7,
    music: 0.4,
    sfx: 1.1,
    engine: 0.16,
    volumeSteps: 10,         // notches on each slider
    musicDefault: 8,         // where the sliders start, in notches
    sfxDefault: 8,
  },

  // The music. Songs are data in src/audio/songs/; what is tuned here is how
  // fast and how loud each one plays and how the music reacts to the game.
  music: {
    lookahead: 0.2,          // seconds of notes kept scheduled ahead on the audio clock
    tick: 0.025,             // how often the scheduler tops them up
    crossfade: 0.5,          // seconds to fade from one screen's track to the next
    // Per song: tempo in beats per minute, overall volume, and the level of each
    // part (1 = as written). Turn harmony or drums down if a song feels busy.
    songs: {
      title: { tempo: 126, volume: 1, mix: { lead: 1, harmony: 1, bass: 1, drums: 1, layer: 1 } },
      tutorial: { tempo: 100, volume: 1, mix: { lead: 1, harmony: 1, bass: 1, drums: 1, layer: 1 } },
      scorecard: { tempo: 96, volume: 0.9, mix: { lead: 1, harmony: 1, bass: 1, drums: 1, layer: 1 } },
      'maple-heights': { tempo: 134, volume: 1, mix: { lead: 1, harmony: 1, bass: 1, drums: 1, layer: 1 } },
      'beach-town': { tempo: 160, volume: 1, mix: { lead: 1, harmony: 1, bass: 1, drums: 1, layer: 1 } },
      'christmas-village': { tempo: 104, volume: 1, mix: { lead: 1, harmony: 1, bass: 1, drums: 1, layer: 1 } },
      'farm-country': { tempo: 126, volume: 1, mix: { lead: 1, harmony: 1, bass: 1, drums: 1, layer: 1 } },
      'haunted-hollow': { tempo: 132, volume: 1, mix: { lead: 1, harmony: 1, bass: 1, drums: 1, layer: 1, chase: 1 } },
      bonus: { tempo: 108, volume: 1, mix: { lead: 1, harmony: 1, bass: 1, drums: 1, layer: 1 } },
    },
    defaultTown: 'maple-heights',   // played on a level whose route names no song
    // Short one-off tunes played over the music.
    jingles: {
      levelStart: { tempo: 150, volume: 1 },
      levelComplete: { tempo: 150, volume: 1 },
      levelFailed: { tempo: 104, volume: 1 },
      bonusSwirl: { tempo: 210, volume: 1 },
    },
    duck: { level: 0.3, attack: 0.06, release: 0.5 },   // the music drops to this level under a jingle, then comes back
    bonusLeadIn: 0.75,       // the bonus song starts this many seconds before the harp swirl ends
    // Reactions to play.
    streakAt: 3,             // a streak this long brings in the extra melodic layer
    layerFade: 0.6,          // seconds for that layer to fade in or out
    finalStretch: { packages: 3, tempoScale: 1.08 },    // the last few packages of a route play faster
    onFootFade: 0.3,         // seconds for lead and harmony to drop out when the driver gets out
    // A zombie chase (Haunted Hollow): the song speeds up and its pounding chase part comes in.
    chase: { tempoScale: 1.22, fade: 0.35 },
    // Paused: the song keeps playing, muffled and quieter.
    pause: { cutoff: 650, q: 0.7, level: 0.5, fade: 0.25 },
    openCutoff: 20000,       // the same filter when not paused
  },

  // The scorecard at the end of a level or bonus round. Times are in seconds
  // from when the card appears.
  scorecard: {
    firstRow: 0.4,           // when the first line appears
    rowStep: 0.38,           // gap between lines
    countSeconds: 0.7,       // how long the total takes to count up
    countTick: 0.05,         // gap between the rising blips while it counts
    earnedDelay: 0.4,        // pause after the total lands before BONUS ROUND EARNED bursts in
    earnedPop: 0.2,          // how long the ribbon takes to unfurl
    burstSeconds: 1.5,       // how long the burst of sparks from the ribbon lasts
    burstPieces: 46,
    confettiPieces: 70,      // confetti falling over the screen once a bonus round is earned
    skipTo: 3.2,             // the first press of Enter jumps to here (everything shown)
  },

  // The dream haze over the bonus rounds: mist round the edges of the screen.
  dream: {
    strength: 0.95,          // how solid the mist is at the very edge (0 = none, 1 = solid)
    clear: 0.5,              // how far out from the middle the picture stays clear (0..1)
    falloff: 1.2,            // higher keeps the mist nearer the edges
    thin: 0.6,               // the mist's thinnest patches, as a share of its thickest
    colors: ['#ffffff', '#d8c0ff'],   // it shades between these two
    wash: 'rgba(214,196,255,0.07)',   // a faint tint over the whole street
    drift: 7,                // pixels per second the mist slides
    breathe: 0.12,           // how much it thins and thickens...
    breatheSeconds: 6,       //   and how long one breath takes
    twinkles: 16,            // sparkles drifting in the mist
    twinkleDepth: 22,        // how far in from the edge they sit, in pixels
  },

  // The saved high score and volume settings live under this name in the
  // browser. It keeps the game's earlier name on purpose: changing it would
  // lose everyone's saved score and settings. Players never see it.
  storageKey: 'package-man.v1',
};
