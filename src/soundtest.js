// The sound test screen's list: every song, every jingle, every interface
// sound, and switches for the three ways the music reacts to play. Each item
// knows how to play itself; render/screens.js draws them.

import { SONGS, JINGLES } from './audio/songs/index.js';

// Where each song is heard, shown beside its name.
const WHERE = {
  title: 'TITLE SCREEN',
  tutorial: 'TUTORIAL (ROOKIE ROW)',
  scorecard: 'SCORECARD',
  'maple-heights': 'LEVEL 1  MAPLE HEIGHTS',
  'beach-town': 'LEVEL 2  BEACH TOWN',
  'christmas-village': 'LEVEL 3  CHRISTMAS VILLAGE',
  'farm-country': 'LEVEL 4  FARM COUNTRY',
  'haunted-hollow': 'LEVEL 5  HAUNTED HOLLOW',
  bonus: 'ALL BONUS ROUNDS',
};

const INTERFACE = [
  ['uiMove', 'MOVE'],
  ['uiConfirm', 'CONFIRM'],
  ['uiBack', 'GO BACK'],
  ['uiPause', 'PAUSE'],
  ['uiResume', 'RESUME'],
  ['uiSlider', 'VOLUME SLIDER'],
];

const REACTIONS = [
  ['layer', 'STREAK LAYER'],
  ['fast', 'FINAL STRETCH'],
  ['onFoot', 'ON-FOOT MIX'],
  ['chase', 'ZOMBIE CHASE'],        // (only Witching Hour has a chase part; every song speeds up)
];

// The sounds of Haunted Hollow.
const HAUNTED = [
  ['zombieGroan', 'ZOMBIE GROAN'],
  ['wail', 'GHOST WAIL'],
  ['bones', 'RATTLING BONES'],
  ['trickOrTreat', 'TRICK OR TREAT'],
  ['owl', 'OWL'],
];

// items: { group, label, note, kind, run(audio), on(audio) }, in three columns.
export function buildSoundTest() {
  const items = [];
  const add = (column, group, item) => items.push({ column, group, ...item });

  for (const song of Object.values(SONGS)) {
    add(0, 'SONGS', { kind: 'song', id: song.id, label: song.name, note: WHERE[song.id] || '', run: (audio) => audio.music(song.id, { restart: true }) });
  }
  add(0, 'SONGS', { kind: 'stop', label: 'STOP THE MUSIC', note: '', run: (audio) => audio.stopMusic() });

  for (const [key, label] of REACTIONS) {
    add(1, 'MUSIC REACTIONS', {
      kind: 'switch', label, note: '',
      on: (audio) => !!audio.reacting[key],
      run: (audio) => { audio.react({ [key]: !audio.reacting[key] }); audio.sfx({ type: 'uiConfirm' }); },
    });
  }
  for (const jingle of Object.values(JINGLES)) {
    add(1, 'JINGLES', {
      kind: 'jingle', label: jingle.name, note: jingle.id === 'bonusSwirl' ? '+ SONG' : '',
      // The swirl is heard the way the game plays it: leading into the bonus song.
      run: (audio) => (jingle.id === 'bonusSwirl' ? audio.bonusIntro('bonus') : audio.jingle(jingle.id)),
    });
  }
  INTERFACE.forEach(([type, label], i) => {
    add(2, 'INTERFACE SOUNDS', { kind: 'sound', label, note: '', run: (audio) => audio.sfx({ type, level: (i * 3) % 11 }) });
  });
  for (const [type, label] of HAUNTED) {
    add(2, 'HAUNTED HOLLOW', { kind: 'sound', label, note: '', run: (audio) => audio.sfx({ type }) });
  }
  return { items, at: 0 };
}

// Arrow keys: up and down within a column, left and right from column to column.
// Returns true if the cursor moved.
export function soundTestMove(test, input) {
  const { items } = test, here = items[test.at];
  const column = items.filter((it) => it.column === here.column);
  const row = column.indexOf(here);
  const move = (input.pressed('ArrowDown') ? 1 : 0) - (input.pressed('ArrowUp') ? 1 : 0);
  let next = here;
  if (move) next = column[(row + move + column.length) % column.length];
  else if (input.pressed('ArrowLeft') || input.pressed('ArrowRight')) {
    const columns = [...new Set(items.map((it) => it.column))].sort();
    const turn = input.pressed('ArrowRight') ? 1 : -1;
    const to = columns[(columns.indexOf(here.column) + turn + columns.length) % columns.length];
    const other = items.filter((it) => it.column === to);
    next = other[Math.min(row, other.length - 1)];
  }
  if (next === here) return false;
  test.at = items.indexOf(next);
  return true;
}
