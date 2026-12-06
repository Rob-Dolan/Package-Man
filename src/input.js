// Keyboard state. `held` is true while a key is down; `pressed` is true for
// exactly one simulation step after the key goes down.

const down = new Set();
const fresh = new Set();
const GAME_KEYS = new Set([
  'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'Enter', 'Escape', 'KeyP', 'KeyM', 'KeyR',
]);

export const input = {
  held: (code) => down.has(code),
  pressed: (code) => fresh.has(code),
  anyPressed: () => fresh.size > 0,
  endStep() { fresh.clear(); },
  // Also used by automated checks to drive the game without a keyboard.
  press(code) { if (!down.has(code)) fresh.add(code); down.add(code); },
  release(code) { down.delete(code); },
  releaseAll() { down.clear(); fresh.clear(); },
};

export function attachKeyboard(onFirstKey) {
  let first = true;
  window.addEventListener('keydown', (e) => {
    if (GAME_KEYS.has(e.code)) e.preventDefault();
    if (e.repeat) return;
    if (first) { first = false; onFirstKey?.(); }
    input.press(e.code);
  });
  window.addEventListener('keyup', (e) => input.release(e.code));
  window.addEventListener('blur', () => input.releaseAll());
}
