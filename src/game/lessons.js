// Tutorial cards. A route can list `lessons`: points along the street where the
// game pauses, explains something new, waits for Enter, and then switches it
// on. Routes without lessons are unaffected.

import { CONFIG } from '../config.js';
import { parSeconds } from './world.js';

export function createTutor(world) {
  return {
    list: world.lessons,
    next: 0,            // index of the next lesson to show
    active: null,       // { lesson, number, total, lines, t } while a card is up
  };
}

// Fill in {name} with the matching number from CONFIG.scoring, so the cards
// always quote the real point values.
const fillIn = (line) => line.replace(/\{(\w+)\}/g, (_, key) => String(CONFIG.scoring[key] ?? '?'));

function open(s, lesson) {
  const tutor = s.tutor;
  tutor.active = {
    lesson,
    lines: (lesson.text || []).map(fillIn),
    number: tutor.next + 1,
    total: tutor.list.length,
    t: 0,               // seconds the card has been up
  };
  tutor.next++;
  s.events.push({ type: 'lesson' });
}

function close(s) {
  const { lesson } = s.tutor.active;
  s.tutor.active = null;
  s.events.push({ type: 'uiConfirm' });
  for (const name of lesson.enable || []) {
    if (s.features[name]) continue;
    s.features[name] = true;
    if (name === 'timer') {
      // The clock starts here, so par covers only what is left of the route.
      const fragileLeft = s.deliveries.filter((d) => d.fragile && d.status === 'pending').length;
      s.par = parSeconds(s.world, fragileLeft, s.van.v);
    }
  }
  if (lesson.hint) s.notice = { text: lesson.hint, color: '#ffe36a', age: -1.5 };   // shown a little longer
}

// Returns true while a card is up and the rest of the game should stand still.
export function updateTutor(s, input, dt) {
  const tutor = s.tutor;
  if (tutor.active) {
    const a = tutor.active;
    a.t += dt;
    // Enter closes a card; a lesson can name other keys too (`keys`).
    const keys = a.lesson.keys || ['Enter'];
    if (a.t >= CONFIG.tutorial.minSeconds && keys.some((key) => input.pressed(key))) close(s);
    return true;
  }
  if (s.mode === 'driving' && tutor.next < tutor.list.length && s.van.v >= tutor.list[tutor.next].v) {
    open(s, tutor.list[tutor.next]);
    return true;
  }
  return false;
}
