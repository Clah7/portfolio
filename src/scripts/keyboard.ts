/**
 * The CSS keyboard: key presses (intro and typing) and the phone rule that
 * makes it decorative. It never listens to global keystrokes: only the
 * terminal input calls press().
 */

/** Shifted characters → the key that types them. */
const SHIFTED: Record<string, string> = {
  '!': '1',
  '@': '2',
  '#': '3',
  $: '4',
  '%': '5',
  '^': '6',
  '&': '7',
  '*': '8',
  '(': '9',
  ')': '0',
  _: '-',
  '+': '=',
  '{': '[',
  '}': ']',
  '|': '\\',
  ':': ';',
  '"': "'",
  '<': ',',
  '>': '.',
  '?': '/',
};

const PRESS_MS = 120;

let keyboardEl: HTMLElement | null = null;

export function press(key: string) {
  if (!keyboardEl) return;
  const k = key.length === 1 ? (SHIFTED[key] ?? key.toLowerCase()) : key.toLowerCase();
  const el = keyboardEl.querySelector<HTMLElement>(`[data-key="${CSS.escape(k)}"]`);
  if (!el) return;
  el.classList.add('is-pressed');
  window.setTimeout(() => el.classList.remove('is-pressed'), PRESS_MS);
}

export function initKeyboard() {
  keyboardEl = document.querySelector<HTMLElement>('[data-keyboard]');
  const area = document.getElementById('keyboard');
  if (!area) return;
  // ≤760px: the 3D keys are decoration; the 2D grid below takes the taps.
  const phone = matchMedia('(max-width: 760px)');
  const apply = () => {
    area.inert = phone.matches;
    if (phone.matches) area.setAttribute('aria-hidden', 'true');
    else area.removeAttribute('aria-hidden');
  };
  apply();
  phone.addEventListener('change', apply);
}
