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
// card      the explanation shown before the level starts. The game waits on it
//           until the player presses Enter or Space. {packages} is the number
//           above; {windowPoints}, {porchPenalty} and {caughtPenalty} come from
//           CONFIG.bonus.

export default {
  id: 'angry-fantasy',
  name: 'ANGRY FANTASY BONUS',
  kind: 'windows',
  houses: 15,
  packages: 30,
  card: {
    title: 'ANGRY FANTASY BONUS',
    text: [
      'THROW PACKAGES TO SMASH AS MANY WINDOWS AS YOU CAN.',
      '{packages} PACKAGES. EACH WINDOW IS +{windowPoints}. STREAKS PAY MORE.',
      'A PACKAGE THAT LANDS ON A PORCH IS {porchPenalty}.',
      'RESIDENTS CHASE THE VAN. THEY ARE SLOW: KEEP MOVING!',
    ],
  },
};
