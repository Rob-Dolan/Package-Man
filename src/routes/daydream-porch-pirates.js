// Bonus round: Daydream Bonus Round: Porch Pirate Payback.
//
// The bonus rounds are the driver's daydreams, not things he does.
//
// Like the other bonus rounds this is built from the houses of the territory
// just cleared (see game/bonus.js). Its rules are in game/pirates.js and all of
// its speeds, points and timings in CONFIG.pirates.
//
// kind      'pirates': the van drives and throws exactly as in the main game,
//           with unlimited packages. Masked thieves run off with parcels from
//           the porches; hit one with a package and the parcel flies back to
//           its porch. Consecutive hits build a score multiplier and a missed
//           throw resets it. Unmasked bystanders must not be hit. The round
//           ends once the last thief has been stopped or has got away.
// houses    how many houses the street has. It needs to be a long one, so if the
//           territory has fewer its houses come round again.
// name      the full name, used on the scorecards
// card      the explanation shown before the round starts (title and subtitle
//           are the name split over two lines); the game waits on it for Enter
//           or Space. {names} are taken from CONFIG.pirates.

export default {
  id: 'daydream-porch-pirates',
  name: 'DAYDREAM BONUS ROUND: PORCH PIRATE PAYBACK',
  kind: 'pirates',
  houses: 20,
  packages: 0,
  card: {
    title: 'DAYDREAM BONUS ROUND',
    subtitle: 'PORCH PIRATE PAYBACK',
    text: [
      'MASKED THIEVES ARE RUNNING OFF WITH PARCELS.',
      'HIT THEM WITH PACKAGES. YOU HAVE AS MANY AS YOU NEED.',
      'EACH HIT IN A ROW RAISES YOUR MULTIPLIER, UP TO *{maxMultiplier}.',
      'A MISS RESETS IT. NEVER HIT ANYONE WITHOUT A MASK.',
    ],
  },
};
