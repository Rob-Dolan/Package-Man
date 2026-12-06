// The territories, in the order they are played. Each one is a route file and
// lasts CONFIG.levels.perTerritory levels (see game/levels.js). To add a
// territory, write its route file and add it to the end of this list.
import mapleHeights from './maple-heights.js';
import beachTown from './beach-town.js';
import christmasVillage from './christmas-village.js';
import rookieRow from './rookie-row.js';
import angryFantasy from './angry-fantasy.js';

export const TERRITORIES = [mapleHeights, beachTown, christmasVillage];

// Bonus levels, played between levels by a player who clears a level with a
// high enough score. The first bonus slot (after level 1) uses the first entry,
// the second slot the second, and so on; once the list runs out the last entry
// is used for every remaining slot.
export const BONUSES = [angryFantasy];

// The optional tutorial level offered on the title screen.
export const TUTORIAL = rookieRow;
