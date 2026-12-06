// Bonus level: Angry Fantasy Bonus.
//
// A bonus level is not a street of its own. It is built from the houses of the
// territory the player has just cleared (see game/bonus.js), with the rules
// below. The point values and the residents' speed are in CONFIG.bonus.
//
// kind      'windows': there are no deliveries. Every package that breaks a
//           window scores, consecutive ones build a streak, and a package that
//           comes to rest on a porch costs points. Breaking a window brings the
//           resident out to chase the van; break a second one at the same house
//           and they are too furious to do anything but stand and yell.
// houses    how many houses the street has
// packages  how many packages the player gets
// intro     the line shown when the level starts

export default {
  id: 'angry-fantasy',
  name: 'ANGRY FANTASY BONUS',
  kind: 'windows',
  houses: 15,
  packages: 30,
  intro: 'SMASH EVERY WINDOW - STAY OFF THE PORCHES - KEEP MOVING',
};
