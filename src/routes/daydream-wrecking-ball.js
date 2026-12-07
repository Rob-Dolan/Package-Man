// Bonus round: Daydream Bonus Round: Wrecking Ball.
//
// The bonus rounds are the driver's daydreams, not things he does.
//
// Like the other bonus rounds this is built from the houses of the territory
// just cleared (see game/bonus.js). Its rules are in game/wrecking.js and its
// numbers in CONFIG.wrecking.
//
// kind      'wrecking': the player drives a crane truck. Holding Space winds
//           the wrecking ball back; letting go swings it out toward the houses.
//           The harder the wind-up, the further it reaches, so a weak swing
//           falls short. A swing that reaches a house does more damage with
//           more power and the nearer it lands to the middle of the house.
//           Anything else in the ball's way (mailboxes, trees, lamps) is
//           wrecked too. The truck holds its cruising speed and swings are
//           unlimited.
// houses    how many houses the street has
// name      the full name, used on the scorecards
// card      the explanation shown before the round starts (title and subtitle
//           are the name split over two lines); the game waits on it for Enter
//           or Space. {names} are taken from CONFIG.wrecking.

export default {
  id: 'daydream-wrecking-ball',
  name: 'DAYDREAM BONUS ROUND: WRECKING BALL',
  kind: 'wrecking',
  houses: 15,
  packages: 0,
  card: {
    title: 'DAYDREAM BONUS ROUND',
    subtitle: 'WRECKING BALL',
    text: [
      'SWING THE WRECKING BALL TO KNOCK THE HOUSES DOWN.',
      'HOLD SPACE TO WIND UP. LET GO TO SWING.',
      'MORE POWER AND NEARER THE MIDDLE DOES MORE DAMAGE.',
      'A WEAK SWING FALLS SHORT. WHATEVER IT HITS BREAKS.',
    ],
  },
};
