// Every song and jingle, by id. A route names its song with `music`; the
// screens and bonus rounds use the ids below directly.

import title from './title.js';
import tutorial from './tutorial.js';
import scorecard from './scorecard.js';
import mapleHeights from './maple-heights.js';
import beachTown from './beach-town.js';
import christmasVillage from './christmas-village.js';
import farmCountry from './farm-country.js';
import hauntedHollow from './haunted-hollow.js';
import daydream from './daydream.js';

export { JINGLES } from './jingles.js';
export { DRUM_PATTERNS } from './drums.js';

export const SONGS = Object.fromEntries(
  [title, tutorial, scorecard, mapleHeights, beachTown, christmasVillage, farmCountry, hauntedHollow, daydream].map((s) => [s.id, s]),
);
