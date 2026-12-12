# Package Guy

A browser arcade game. Drive a brown delivery van up a street and get 15
packages onto 15 porches: toss them from the van, or park and carry them to the
door. Deliver all 15 to move on to the next, harder level, through a series of
territories that each bring their own hazards.

Plain HTML5 Canvas and JavaScript modules. No engine, no build step, and the
game itself has no dependencies. All art is drawn in code and all sound is
synthesized with Web Audio, so there are no image or audio files. (Vite is
included only as an optional development server.)

## How to run

The game uses ES modules, so it has to be served over HTTP (opening
`index.html` straight from disk will not work).

With Vite (reloads the page whenever a file changes):

```
npm install               # once, to fetch Vite
npm run dev               # http://localhost:5174
```

To jump straight to a level or bonus round while trying things out, add
`?level=3` (start on level 3) or `?bonus=2` (start on the bonus round that
follows level 2) to the address, for example `http://localhost:5174/?bonus=2`.
A run started this way never saves a high score.

Or with any static file server, no install needed. From this folder, use
whichever you have:

```
node serve.mjs            # http://localhost:8080  (pass a port to change it)
python -m http.server     # http://localhost:8000
npx serve                 # prints its own address
```

Then open the address in a desktop browser. Sound starts after the first key
press. The high score is kept in the browser's localStorage.

## Starting a game

The title screen offers three choices (Up/Down to choose, Enter to start):

- **Optional Tutorial Level -- First Timers** plays Rookie Row, a practice
  street that starts with nothing but driving and adds one feature at a time:
  throwing, streaks, curb hazards, oncoming traffic, parking and walking,
  fragile packages, dogs and the clock. Just before each one appears, the game
  pauses on a card that explains it and waits until you press Enter.
  Once a feature is on it stays on, so the last stretch is the full game. The
  tutorial score is not saved; its scorecard leads into level 1.
- **Skip Tutorial -- I'm No Rookie** starts level 1 straight away.
- **Sound Test** opens a screen where every song, jingle and interface sound
  can be played (see Music and sound below).

The tutorial is highlighted by default until a route has been finished once.

## Levels and territories

- A level is cleared when all 15 packages score points (porch, walkway or
  nearby lawn). A package that misses, is driven past, breaks or is stolen
  means the level is not cleared.
- Clearing a level adds its points to your run total and starts the next
  level. Otherwise you play the same level again; that attempt's points are not
  added, and what you banked on earlier levels is kept. The high score is the
  best run total.
- Each territory is one level, so every level is somewhere new.

A full run goes: level 1, Window Break, level 2, Bomb Squad, level 3, Wrecking
Ball, level 4, Porch Pirate Payback, level 5, Window Break again. Each bonus
round is played only if you earn it on the level before, and the four rounds
take turns in that order.

| Level | Territory | What is new |
| --- | --- | --- |
| 1 | Maple Heights | The base game. |
| 2 | Beach Town | Sand drifts across a lane slow the van to a crawl. Surfers carry their boards across the road. A seagull on the mailbox carries off a package left on that house's lawn or walkway: the porch is safe, and walking up on foot scares the gull away. |
| 3 | Christmas Village | Sheets of ice make the van slide: it answers the wheel slowly, keeps drifting after you let go, and barely brakes. Carolers stand singing in your lane. Some houses have snowbanks either side of the front walk: a package that lands in one is lost, so aim for the porch or the shovelled walk. Porches are dressed in garland and presents and no longer flash, so they are harder to read. |
| 4 | Farm Country | Farmhouses stand far back at the end of long gravel drives: a package only reaches the porch with about 85 to 100 percent of the meter from the right-hand edge of the right lane, and not at all from the left lane. A slow tractor pulls out and crawls up your lane, so you crawl behind it or pass in the oncoming lane. Loose chickens dart about the road and pigs amble across it; hitting one is a crash. Barns and silos stand between some of the houses. |
| 5 | Haunted Hollow | Halloween night, and the hardest level. See below. |

More territories are planned; for now the run ends after level 5 and its bonus
round.

### Level 5: Haunted Hollow

An autumn street at night, lit by street lamps, porch lights, the van's
headlights and jack-o'-lanterns, with fog drifting over it. Delivery houses
still carry their arrows, and the porch light of a house that is waiting for a
package burns brighter. (The view looks down on the street, so there is no sky:
the full moon is the one reflected in the graveyard pond across the road.)

- **Haunted houses.** Five of the 15 deliveries are to real haunted houses:
  crooked, with a tower, boarded upper windows and glowing lower ones. They
  stand further back than their neighbours, the porch is small, and an iron
  fence runs across the front yard. A hard, flat throw hits the fence and is a
  miss. It takes a lob of roughly a quarter to a third of the meter from the
  right-hand side of the right lane. Only what lands inside the fence scores.
  On foot, the way in is the gate at the front walk.
- **The crowd.** Trick-or-treaters go from door to door in small groups, along
  the sidewalk, across lawns and sometimes across the road. Ghosts drift back
  and forth across the road, through anything. Mummies shuffle across it.
  Skeletons dash about on it.
  - Driving into any of them stalls the van. A kid always jumps clear and
    shakes a fist (50 points); a monster is knocked over and gets up again (25).
  - A thrown package that hits one drops on the spot and scores by where it
    comes to rest. A skeleton falls apart and pulls itself together; a kid
    yelps and drops candy.
  - On foot, a monster that touches the driver stuns him, as a dog does. Kids
    do not stun him, but he cannot walk through them.
- **Zombie chases.** Three times a run a zombie climbs out of a yard behind the
  van, with a groan and a flashing warning. A gap meter appears under the top
  bar: at 85% of top speed or more the gap opens, any slower and it closes.
  About 5 seconds at speed shakes the zombie off. If the gap closes, the zombie
  catches the van: 100 points lost and the van held for 3 seconds. A chase can
  run through an ordinary delivery, which then has to be thrown at speed. It
  never overlaps a fragile one (the chases are planned round them when the level
  starts), and the van cannot be parked while one is on.
- **Par** is 1:02, the tightest in the game: cruising does not make it.

Everything about this level is tuned under `haunted`, `night` and `par` in
`src/config.js`:

| To change | Value |
| --- | --- |
| Crowd density | `haunted.crowd` (1 = every walker in the route file, 0.5 = half of them, 0 = none) and `haunted.kidsPerGroup`. The walkers themselves are the `kids`, `ghost`, `mummy` and `skeleton` entries in `src/routes/haunted-hollow.js`. |
| Zombie speed | `haunted.zombie.shakeSeconds` (how long at speed to shake it off) and `haunted.zombie.closeSeconds` (how fast it closes on a slow van) |
| Speed threshold | `haunted.zombie.speedShare` (0.85 of the van's top speed) |
| Par time | `par.overrideSeconds['haunted-hollow']` (seconds) |
| How dark the night is | `night.ambient` (a lighter colour is a lighter night), and the light radii beside it |
| Fog | `night.fog` |
| The iron fence | `haunted.fenceHeight` (lower lets flatter throws over), `haunted.recess`, and the `crypt` size in `porches` |

### Daydream Bonus Rounds

Clear a level with all 15 packages delivered and at least 2500 points on that
level, and a bonus round is played before the next level. The bonus rounds are
the driver's daydreams about getting back at thankless customers: none of it
really happens. A round's score is added to your run total, and the next level
follows whatever you score. To show they are daydreams, a soft mist drifts
round the edges of the screen for the whole round, with a few twinkles in it;
the middle stays clear. Its strength, reach, colours and drift are under
`dream` in `src/config.js`.

When a level earns its bonus round the scorecard says so: once the total has
counted up, a gold BONUS ROUND EARNED ribbon unfurls across the card with the
round's name on it, confetti falls and a fanfare plays. Every scorecard except
a level that was not cleared also counts its total up with rising blips and
ends on a short cheer. The scorecard's timings are under `scorecard` in
`src/config.js`.

**Daydream Bonus Round: Window Break**: a 15-house street built
from the houses of the territory you just cleared, with three windows on every
house, and 30 packages to throw whenever you like. It opens on a card that
explains the rules and waits for Enter or Space.

- Every window broken scores 100, and consecutive ones build a streak with the
  same bonus as porch streaks. Any throw that reaches a window breaks it; you
  do not need a full meter here.
- A package that comes to rest on a porch costs 100 and ends the streak. A
  package that hits nothing just ends the streak.
- Break a window and that house's resident runs out and chases the van. They
  are slower than your cruising speed, so keep moving. If one reaches the van
  it stalls for 1.5 seconds and you lose 50.
- Break a second window at the same house and the resident is too furious to
  chase: hair on fire, face bright red, they just stand and yell.
- There is no traffic, no dogs and no clock.
- Drive past the first three houses without breaking a window and BREAK AS MANY
  WINDOWS AS YOU CAN! flashes across the screen. It comes back every three
  houses until a window breaks.

**Daydream Bonus Round: Bomb Squad**: the same kind of street, 30 grenades, and
nothing chasing you. It is played after level 2.

- Hold Space for power, as with packages. While it is held, Up and Down tilt the
  throw higher or flatter; the van holds its cruising speed throughout. A
  bright arc shows the path and where the grenade will land.
- A hit scores by where it lands: the top centre of the roof 150, from door-top
  height up to the top of the roof 75, the lower front wall or the back of the
  roof 40.
- Hits add damage to a house (60, 40 and 25 percent). At 100 percent it is
  demolished for a 300 bonus; hitting the rubble after that scores nothing.
- Consecutive house hits build a streak worth 10 x (streak - 1), up to 100 each.
  A miss ends it.
- At the finish there is 1 point for every percent of damage along the street.

**Daydream Bonus Round: Wrecking Ball** (after level 3): you
drive a crane truck with a wrecking ball. It holds its cruising speed, swings
are unlimited, and nothing chases you.

- Hold Space to wind the ball back and let go to swing it out toward the
  houses. The wind-up sets how far it reaches: from the right lane you need
  about a third of the meter to reach a house, from the left lane nearly all of
  it. A weak swing falls short. Full power can only be held for 0.4 seconds:
  after that the ball slips back to zero power and the wind-up starts again.
- While you wind up, a line on the ground shows how far the swing will go; it
  turns gold when it will reach a house.
- A hit does more damage with more power and the nearer it lands to the middle
  of the house. A full-power swing into the middle 20% of a house flattens it in one;
  weaker or off-centre hits add up. A hit scores 3 points per percent of damage,
  and a demolished house pays 300 more.
- Whatever else the ball goes through is wrecked: mailboxes, trees, street
  lamps, hydrants, snowmen. Each is worth 15.
- Consecutive swings that hit a house build a streak worth 10 x (streak - 1),
  up to 100 each. A swing that hits no house ends it.

**Daydream Bonus Round: Porch Pirate Payback** (after level 4): the street,
the van and the charge throw are the same as in a level, but masked thieves
are running off with parcels and your packages are for them. Packages are
unlimited, with about 0.4 seconds between throws.

- 20 thieves appear over the street, one or two at a time. All wear a mask and
  carry a parcel. Some run along the sidewalk with you, some toward you, some
  cut across the lawns and some dart for the road. One that leaves the screen
  has escaped and scores nothing.

  | Thief | Look | Moves | Points |
  |---|---|---|---|
  | Jogger | grey tracksuit | slow, straight | 100 |
  | Sprinter | red with a white stripe | fast, straight | 200 |
  | Zigzagger | purple and green hoops | medium, changes direction | 300 |
  | Scooter rider | orange helmet, on a scooter | very fast | 500 |

- A hit sends the thief tumbling and the parcel flies back to its porch.
- Each hit in a row raises the multiplier by 1, up to x5, and a thief scores
  its points times the multiplier. A throw that hits nobody puts it back to x1.
- About 5 bystanders pass by: a jogger, a dog walker and a mail carrier. They
  have no mask and no parcel. Hitting one costs 200 and resets the multiplier.
- The round ends a moment after the last thief has been stopped or has got
  away.
- The end screen shows thieves stopped out of 20, your best multiplier,
  bystanders hit, and the total.
- At the finish there is 1 point for every percent of damage along the street.

## Controls

| Key | In the van | On foot |
| --- | --- | --- |
| Left / Right | Steer across the road | Walk |
| Up | Speed up | Walk |
| Down | Slow nearly to a stop | Walk |
| Space | Hold to charge, release to throw | Set the package down |
| P | Park and get out with the package | |
| Esc | Pause | Pause |
| R (while paused) | Restart the current level | Restart the current level |
| Arrows (while paused) | Up/Down picks the music or sound-effects slider, Left/Right changes it | Same |
| M | Mute everything | Mute everything |

Restarting drops the points from the attempt in progress and keeps what you
banked on earlier levels. It works on the tutorial and bonus rounds too.

With neither Up nor Down held the van keeps a steady slow pace. It never
reverses. On foot, walk back into the van to drive on.

## Music and sound

Everything you hear is generated in code with the Web Audio API. There are no
audio files, and every tune is original.

**Songs.** Each screen and each town has its own track, and changing screen
fades from one to the next over half a second.

| Track | Where it plays | Style |
| --- | --- | --- |
| Front Porch Overture | title screen | bright pulse-lead march, bells in the middle |
| First Day | Rookie Row (the tutorial) | music box, soft organ, shaker |
| Tally Up | scorecard | laid-back swing, walking bass |
| Porch Run | level 1, Maple Heights | upbeat pulse lead over arpeggios |
| Sandbar Shuffle | level 2, Beach Town | surf: twangy guitar with echo, tom-heavy beat |
| Snowfall Lane | level 3, Christmas Village | lilting 12/8, sleigh bells, bell lead |
| Barnyard Breakdown | level 4, Farm Country | hoedown: fiddle, banjo, boom-chick bass |
| Witching Hour | level 5, Haunted Hollow | a D minor waltz: wavering theremin over pipe organ, bones for percussion |
| Daydream | every bonus round | whistle and bell arpeggios with echo, bouncy |

**Jingles.** Level start, level complete, level not cleared, and a harp swirl
that leads into the bonus song. The music drops down under each one.

**Music that reacts.** A streak of 3 or more fades in an extra melodic layer,
which fades out when the streak breaks. The last three packages of a route play
8% faster. While the driver is on foot only bass and drums play. During a
zombie chase the song plays 22% faster and its pounding kettle-drum part comes
in; both go back to normal when the chase ends. Pausing keeps the song going,
muffled and quieter.

**Interface sounds.** Moving between options, confirming, going back, pausing,
resuming and the volume sliders each have their own sound.

**Volume.** The pause menu has a music slider and a sound-effects slider. They
are remembered between visits. M mutes everything.

**Sound Test.** From the title screen. Up/Down moves within a column,
Left/Right changes column, Enter plays the highlighted item, Esc goes back.
The switches under Music Reactions turn the streak layer, the final-stretch
tempo and the on-foot mix on and off for whichever song is playing. The strip
along the bottom shows the song's key, tempo, section and bar.

### How the music is built

- `src/audio/sequencer.js` schedules notes a fifth of a second ahead on the
  Web Audio clock, so timing does not depend on the frame rate.
- `src/audio/instruments.js` holds the instruments (pulse and triangle leads,
  filtered saws, bells, plucks) and the noise-based drum kit. Every note has an
  envelope that starts and ends at silence.
- `src/audio/songs/` has one file per song. A song is data: tempo, key, and
  bar-by-bar patterns for lead, harmony, bass and drums, plus the extra layer
  for streaks. Notes are written as scale degrees, so changing a song's `key`
  transposes it. The notation is described at the top of
  `src/audio/notation.js`.
- A route names its song with a `music` field.

### Tuning the music

All in the `music` section of `src/config.js`:

- **Too fast or too slow:** `music.songs.<song>.tempo` (beats per minute).
- **Too busy:** lower `music.songs.<song>.mix.harmony` or `.mix.drums`
  (1 is as written, 0 is silent). `.mix.lead`, `.mix.bass` and `.mix.layer`
  work the same way.
- **Too quiet or too loud:** `music.songs.<song>.volume` for one song, or
  `audio.music` for all music against the sound effects (`audio.sfx`).
- Jingles: `music.jingles.<jingle>.tempo` and `.volume`.
- Also there: the crossfade time, how far the music ducks under a jingle, the
  pause filter and level, the streak length that brings in the layer and its
  fade time, the final-stretch tempo, and how much faster a zombie chase plays
  (`music.chase`).

## Rules in brief

- The next delivery house is marked with an arrow and a flashing porch. Each
  delivery house gets one package and one attempt.
- A tap is a short, high lob. A longer charge is a harder, flatter, longer
  throw. A package scores where it comes to rest: porch 100, steps or walkway
  50, lawn near the porch 25, anywhere else 0. A package half over the edge
  of a porch is on the porch. An overthrow bounces off the wall. A throw at top speed (a full meter) breaks any window it hits, on any
  house, and costs 100; a softer throw just bounces off the glass.
- Porches come in six sizes, from a wide, deep veranda (the easiest target)
  down to a stoop barely bigger than a doorstep (the hardest). The points are
  the same for all of them.
- Three packages per route are **fragile**. Park, carry them to the porch and
  set them down for 250. Thrown, or set down anywhere else, they break: -300.
- Consecutive porch deliveries build a streak worth 25 x (streak - 1), up to
  250 per delivery. Anything other than a porch resets it.
- The right lane is closer to the houses but has parked cars and trash cans.
  The left lane has oncoming traffic. A crash stalls the van for 1.5 seconds
  and costs 50. There are no lives and no game over.
- Some yards have a dog that chases the driver. Getting caught stuns you
  briefly. A dog never crosses the front walk of its own house, so the walk
  itself and the yard beyond it are safe.
- Finishing under par pays 50 points per second saved.

## Tuning

Every tuning value lives in `src/config.js`: speeds, throw physics, scoring,
timings, par time, audio levels. If throwing feels too easy or too hard, start
with these:

- `throw.tap` and `throw.full` (`out` and `up` speeds): the shortest and
  longest throws. Charge blends between them.
- `throw.chargeSeconds`: how long the meter takes to fill. Longer makes each
  distance easier to pick.
- `package.wallBounce`: how far an overthrow comes back off the house wall.
  Lower keeps overthrows on the porch.
- `throw.inheritForward`: how much of the van's speed the package keeps, which
  sets how far ahead of the porch you have to release.
- `porches`: the width and depth of each porch type (`veranda`, `deep`,
  `wide`, `standard`, `narrow`, `crypt`, `stoop`). Bigger is easier. Which house
  gets which type is set in the route files with `porch: { type: '...' }`.

Level progression is under `levels` in the same file. `perTerritory` is how
many levels each territory lasts (now 1). If you raise it, each extra level is
a harder version of that territory's street, generated as set out in `harder`
(the share of porches that shrink, the obstacle multiplier, extra dogs,
seagulls and snowbanks). Farm country's hazards are under `farm`, the beach hazards under `beach` and the
Christmas village's under `christmas`. Haunted Hollow's are under `haunted` and
`night` (see Level 5 above). Bonus rounds are under `bonus`: the
score needed to unlock one, the points per window, the porch and caught
penalties, and how fast the residents run. The grenade bonus round is under
`demolition`: the throw's speed and tilt range, the points and damage for each
kind of hit, and its streak, demolition and total-damage bonuses. The wrecking
ball round is under `wrecking`: how far the swing reaches, how long it takes,
and how power and aim turn into damage and points. The thief round is under
`pirates`: how many thieves and how they are spaced, each type's speed, points
and share, the multiplier cap, the reload time, and the bystanders and their
penalty.

## Adding a territory

Territories are data. Each one is a route file in `src/routes/`, listed in play
order in `src/routes/index.js`. To add one, copy `maple-heights.js` (the fields
are documented at the top of it; `beach-town.js` documents the beach extras),
change the house list, `deliver` flags and obstacles, and add it to the end of
that list. It is played exactly as the file is written. (If `perTerritory` is
raised, the harder levels after it are generated by `src/game/levels.js`.) Par is worked
out from the route length; set `par.overrideSeconds[routeId]` in the config to
fix it by hand.

A `theme` field restyles the street (`'beach'`, `'snow'`, `'farm'` and `'haunted'` so far). A new look needs a
theme added in `src/game/world.js` (what grows where) and
`src/render/ground.js` (the ground colours).

A territory can also stand its houses further back from the road (`setback`),
move the camera to keep them in view (`anchorX`), add seconds to par
(`parExtra`), and put scenery buildings on lots of their own between houses
(`building`). `farm-country.js` documents all four. `haunted-hollow.js` documents
haunted houses with iron fences, the walkers and the zombie chases.

The tutorial level is also just a route, `src/routes/rookie-row.js`, with three
extra fields: `features` (what starts switched off), `lessons` (the cards:
where they appear, their text and which feature each one switches on) and
`fragile: true` on the houses that get fragile packages. Edit that file to
reword a card, reorder the lessons or move things along the street.

## Layout

```
index.html            page and canvas
package.json          the `npm run dev` (Vite) and `npm start` (serve.mjs) scripts
serve.mjs             optional static server (Node, no dependencies)
src/config.js         all tuning values
src/main.js           main loop and screen flow
src/input.js          keyboard
src/routes/           route data: one file per territory (maple-heights, beach-town,
                      christmas-village, farm-country, haunted-hollow), rookie-row
                      (the tutorial), and
                      daydream-window-break, daydream-bomb-squad,
                      daydream-wrecking-ball and daydream-porch-pirates (the
                      bonus rounds)
src/game/             simulation: world, van, packages, deliveries, foot, traffic,
                      levels (progression and harder streets), lessons (tutorial
                      cards), gulls (seagulls), patches (sand drifts and ice),
                      snow (snowbanks), bonus (bonus rounds and angry residents),
                      demolition (the grenade bonus round), wrecking (the wrecking
                      ball bonus round), pirates (the thief bonus round), walkers
                      (Haunted Hollow's trick-or-treaters and monsters), zombies
                      (its zombie chases)
src/render/           drawing: ground, scene, HUD, screens, pixel font, dream (the
                      bonus rounds' haze), night (Haunted Hollow's darkness, lights
                      and fog)
src/render/sprites/   one draw function per sprite (house, van, package, ...)
src/audio/            audio.js (sound effects, volumes, wiring), sequencer.js,
                      instruments.js, notation.js
src/audio/songs/      one file per song, jingles.js, drums.js (drum patterns)
src/soundtest.js      the sound test screen's list
```

Each sprite has its own draw function in `src/render/sprites/`, so any of them
can be replaced with a sprite-sheet blit later without touching game logic.
