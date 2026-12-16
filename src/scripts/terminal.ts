/**
 * The live terminal on the homepage: the intro, the input, history,
 * completion and the hint. The static HTML already shows the four history
 * lines (the no-JS and reduced-motion view); this only adds to it.
 */
import { complete, hint, HELP, run, type Output, type TerminalData } from './commands.ts';
import { press } from './keyboard.ts';

const MAX_LOG_ITEMS = 30;
const CHAR_MS = 95;
const START_MS = 600;
const BETWEEN_MS = 550;

const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls?: string, text?: string) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text !== undefined) node.textContent = text;
  return node;
}

export function initTerminal() {
  const log = document.getElementById('term-log');
  const form = document.getElementById('term-form') as HTMLFormElement | null;
  const input = document.getElementById('term-input') as HTMLInputElement | null;
  const hintEl = document.getElementById('term-hint');
  const dataEl = document.getElementById('term-data');
  if (!log || !form || !input || !hintEl || !dataEl) return;

  const data = JSON.parse(dataEl.textContent ?? '{}') as TerminalData;
  const promptTemplate = form.querySelector('.prompt');
  const outputs = new Map<string, Element>();
  log.querySelectorAll('[data-out]').forEach((node) => {
    outputs.set(node.getAttribute('data-out') ?? '', node.cloneNode(true) as Element);
  });

  const history: string[] = [];
  let historyIndex = 0;

  /* ---------------- rendering ---------------- */

  const promptNode = () => promptTemplate?.cloneNode(true) ?? document.createTextNode('% ');

  /** A history line: prompt, verb in green (known) or red (unknown), then the rest. */
  function commandLine(text: string, known: boolean) {
    const line = el('p', 'line line--cmd');
    line.append(promptNode());
    const trimmed = text.trim();
    if (trimmed) {
      const [verb = '', ...rest] = trimmed.split(/\s+/);
      line.append(el('span', known ? 'syn-cmd' : 'syn-cmd--unknown', verb));
      for (const word of rest) {
        const cls = word.startsWith('-')
          ? 'syn-flag'
          : /\/$|^~|\.(md|txt|pdf)$/.test(word)
            ? 'syn-path'
            : 'syn-arg';
        line.append(' ', el('span', cls, word));
      }
    }
    return line;
  }

  function renderOutput(out: Output): Element {
    switch (out.kind) {
      case 'whoami':
      case 'ls':
        return outputs.get(out.kind)?.cloneNode(true) as Element;
      case 'help': {
        const dl = el('dl', 'out help');
        for (const { cmd, desc } of HELP) {
          dl.append(el('dt', '', cmd), el('dd', '', desc));
        }
        return dl;
      }
      case 'text':
        return el('p', `out out--${out.tone ?? 'body'}`, out.text);
    }
  }

  function append(...nodes: Element[]) {
    log!.append(...nodes);
    while (log!.children.length > MAX_LOG_ITEMS) log!.firstElementChild?.remove();
    // Keep the newest line in view inside the window.
    nodes.at(-1)?.scrollIntoView({ block: 'nearest' });
  }

  /* ---------------- running commands ---------------- */

  function execute(text: string) {
    const result = run(data, text);
    if (result.effect?.kind === 'clear') {
      log!.replaceChildren();
      return;
    }
    append(commandLine(text, result.known), ...result.output.map(renderOutput));
    const effect = result.effect;
    if (effect?.kind === 'navigate') {
      window.setTimeout(() => window.location.assign(effect.href), effect.delay);
    } else if (effect?.kind === 'scroll') {
      window.setTimeout(() => {
        const section = document.getElementById(effect.id);
        section?.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth' });
        document.getElementById(`${effect.id}-heading`)?.focus({ preventScroll: true });
      }, effect.delay);
    }
  }

  const updateHint = () => {
    hintEl.textContent = hint(data, input.value);
  };

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const value = input.value;
    if (value.trim()) history.push(value);
    historyIndex = history.length;
    input.value = '';
    updateHint();
    execute(value);
  });

  input.addEventListener('input', updateHint);

  input.addEventListener('keydown', (event) => {
    if (!event.metaKey && !event.ctrlKey) press(event.key === 'Shift' ? 'shift' : event.key);

    if (
      event.key === 'Tab' &&
      !event.shiftKey &&
      !event.altKey &&
      !event.metaKey &&
      !event.ctrlKey
    ) {
      const done = complete(data, input.value);
      if (done) {
        event.preventDefault();
        input.value = done;
        updateHint();
      }
      // Nothing to complete: Tab moves focus as usual (no keyboard trap).
    } else if (event.key === 'Escape') {
      if (input.value) event.preventDefault();
      input.value = '';
      updateHint();
    } else if (event.key === 'ArrowUp' && history.length) {
      event.preventDefault();
      historyIndex = Math.max(0, historyIndex - 1);
      input.value = history[historyIndex] ?? '';
      updateHint();
    } else if (event.key === 'ArrowDown' && history.length) {
      event.preventDefault();
      historyIndex = Math.min(history.length, historyIndex + 1);
      input.value = history[historyIndex] ?? '';
      updateHint();
    }
  });

  // Links that run a command (the "?" keycap on phones).
  document.querySelectorAll<HTMLAnchorElement>('a[data-command]').forEach((link) => {
    link.addEventListener('click', (event) => {
      event.preventDefault();
      execute(link.dataset.command ?? '');
      document.getElementById('terminal')?.scrollIntoView({
        behavior: reducedMotion() ? 'auto' : 'smooth',
        block: 'start',
      });
    });
  });

  /* ---------------- intro ---------------- */

  const root = document.documentElement;
  let interacted = false;
  const noteInteraction = () => {
    interacted = true;
  };
  window.addEventListener('pointerdown', noteInteraction, { once: true, capture: true });
  window.addEventListener('keydown', noteInteraction, { once: true, capture: true });

  const finishIntro = () => {
    root.classList.remove('intro-pending', 'intro-running');
    log.removeAttribute('aria-busy');
    updateHint();
    // Focus the input only if the visitor hasn't gone anywhere yet, and not
    // on touch screens (it would pop up the on-screen keyboard).
    const coarse = matchMedia('(pointer: coarse)').matches;
    if (!interacted && !coarse && document.activeElement === document.body) {
      input.focus({ preventScroll: true });
    }
  };

  if (!root.classList.contains('intro-pending') || reducedMotion()) {
    root.classList.remove('intro-pending');
    finishIntro();
    return;
  }

  void playIntro(log, finishIntro);
}

/** Type each history command, print its output, then hand over to the input. */
async function playIntro(log: HTMLElement, done: () => void) {
  const root = document.documentElement;
  root.classList.add('intro-running');
  log.setAttribute('aria-busy', 'true');

  const items = [...log.children];
  log.replaceChildren();

  // Any key or tap skips the rest of the intro.
  let skip = false;
  let wake: (() => void) | null = null;
  const onSkip = () => {
    skip = true;
    wake?.();
  };
  window.addEventListener('keydown', onSkip, { once: true });
  window.addEventListener('pointerdown', onSkip, { once: true });
  const wait = (ms: number) =>
    skip
      ? Promise.resolve()
      : new Promise<void>((resolve) => {
          const t = window.setTimeout(resolve, ms);
          wake = () => {
            window.clearTimeout(t);
            resolve();
          };
        });

  await wait(START_MS);
  for (let i = 0; i < items.length; i++) {
    const item = items[i]!;
    const command = item.getAttribute('data-intro');
    if (command !== null && !skip) {
      // Type it out on a plain line with the block caret, then swap in the coloured line.
      const typing = document.createElement('p');
      typing.className = 'line line--cmd';
      const prompt = item.querySelector('.prompt')?.cloneNode(true);
      if (prompt) typing.append(prompt);
      const typed = document.createElement('span');
      const caret = document.createElement('span');
      caret.className = 'caret';
      caret.setAttribute('aria-hidden', 'true');
      typing.append(typed, caret);
      log.append(typing);
      for (const ch of command) {
        if (skip) break;
        typed.textContent += ch;
        press(ch);
        await wait(CHAR_MS);
      }
      typing.replaceWith(item);
    } else {
      log.append(item);
      if (i < items.length - 1) await wait(BETWEEN_MS);
    }
  }

  window.removeEventListener('keydown', onSkip);
  window.removeEventListener('pointerdown', onSkip);
  done();
}
