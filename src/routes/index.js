// The territories, in the order they are played. Each one is a route file and
// lasts CONFIG.levels.perTerritory levels (see game/levels.js). To add a
// territory, write its route file and add it to the end of this list.
import mapleHeights from './maple-heights.js';
import beachTown from './beach-town.js';
import christmasVillage from './christmas-village.js';
import farmCountry from './farm-country.js';
import hauntedHollow from './haunted-hollow.js';
import rookieRow from './rookie-row.js';
import windowBreak from './daydream-window-break.js';
import bombSquad from './daydream-bomb-squad.js';
import wreckingBall from './daydream-wrecking-ball.js';
import porchPirates from './daydream-porch-pirates.js';

export const TERRITORIES = [mapleHeights, beachTown, christmasVillage, farmCountry, hauntedHollow];

// Bonus levels, played between levels by a player who clears a level with a
// high enough score. The first bonus slot (after level 1) uses the first entry,
// the second slot the second, and so on, going round the list again when it
// runs out. Every level has a slot after it, the last level included.
export const BONUSES = [windowBreak, bombSquad, wreckingBall, porchPirates];

// The optional tutorial level offered on the title screen.
export const TUTORIAL = rookieRow;
