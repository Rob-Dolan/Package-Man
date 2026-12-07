// Bonus round: Daydream Bonus Round: Bomb Squad.
//
// The bonus rounds are the driver's daydreams, not things he does.
//
// Like the first bonus level this is not a street of its own: it is built from
// the houses of the territory just cleared (see game/bonus.js). Its rules are
// in game/demolition.js and its numbers in CONFIG.demolition.
//
// kind      'grenades': the player throws grenades at the houses. Space sets
//           the power, as for packages, and while it is held Up and Down tilt
//           the throw (the van holds its cruising speed). A hit scores by where it lands:
//             top   the top centre of the roof
//             mid   from door-top height up to the top of the roof (the upper
//                   front wall and the front of the roof)
//             low   the front wall below that, or the back of the roof
//           Hits add damage to a house until it is demolished. Consecutive
//           house hits build a streak, and there is a bonus for the total
//           damage done along the street.
// houses    how many houses the street has
// packages  how many grenades the player gets
// name      the full name, used on the scorecards
// card      the explanation shown before the level starts (title and subtitle
//           are the name split over two lines); the game waits on it
//           for Enter or Space. {packages} is the number above; the other
//           {names} are taken from CONFIG.demolition.

export default {
  id: 'daydream-bomb-squad',
  name: 'DAYDREAM BONUS ROUND: BOMB SQUAD',
  kind: 'grenades',
  houses: 15,
  packages: 30,
  card: {
    title: 'DAYDREAM BONUS ROUND',
    subtitle: 'BOMB SQUAD',
    text: [
      'THROW GRENADES TO BLOW UP AS MUCH AS YOU CAN.',
      'HOLD SPACE FOR POWER. WHILE HOLDING, UP AND DOWN TILT.',
      'ROOF TOP +{topPoints}, UPPER HOUSE +{midPoints}, THE REST +{lowPoints}.',
      '{packages} GRENADES. FLATTEN A HOUSE FOR +{demolishedBonus}.',
    ],
  },
};
