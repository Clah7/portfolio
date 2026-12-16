/**
 * The Krush65 in HTML/CSS (box geometry) until the real GLB exists (phase 4).
 *
 * 65% layout, 5 rows, 16 units wide; 1u = 58px key + 6px gap. Keys are placed
 * absolutely from their unit position, so the DOM order is free: plain keys
 * first (aria-hidden spans), then the seven shortcut keys as real links in the
 * focus order the spec asks for (K B E M A C R).
 */
import { html, url, type Ctx, type Html } from '../lib/html.ts';
import { site } from '../content/site.ts';

/** [legend, width in units, data-key (matches KeyboardEvent.key, lowercased)] */
type K = [string, number, string];

const letters = (s: string): K[] => [...s].map((c) => [c, 1, c.toLowerCase()]);

export const ROWS: K[][] = [
  [
    ['esc', 1, 'escape'],
    ...[...'1234567890'].map((c): K => [c, 1, c]),
    ['-', 1, '-'],
    ['=', 1, '='],
    ['delete', 2, 'backspace'],
    ['del', 1, 'delete'],
  ],
  [
    ['tab', 1.5, 'tab'],
    ...letters('QWERTYUIOP'),
    ['[', 1, '['],
    [']', 1, ']'],
    ['\\', 1.5, '\\'],
    ['pgup', 1, 'pageup'],
  ],
  [
    ['caps', 1.75, 'capslock'],
    ...letters('ASDFGHJKL'),
    [';', 1, ';'],
    ["'", 1, "'"],
    ['return', 2.25, 'enter'],
    ['pgdn', 1, 'pagedown'],
  ],
  [
    ['shift', 2.25, 'shift'],
    ...letters('ZXCVBNM'),
    [',', 1, ','],
    ['.', 1, '.'],
    ['/', 1, '/'],
    ['shift', 1.75, 'shift-r'],
    ['↑', 1, 'arrowup'],
    ['end', 1, 'end'],
  ],
  [
    ['ctrl', 1.25, 'control'],
    ['opt', 1.25, 'alt'],
    ['cmd', 1.25, 'meta'],
    ['', 7, ' '],
    ['cmd', 1.25, 'meta-r'],
    ['fn', 1, 'fn'],
    ['←', 1, 'arrowleft'],
    ['↓', 1, 'arrowdown'],
    ['→', 1, 'arrowright'],
  ],
];

export interface Shortcut {
  letter: string;
  kind: 'project' | 'section';
  /** Sub-label under the legend. */
  sub: string;
  href: string;
  /** Accessible name: "<letter>: <verb> <sub><tail>", built around the visible text. */
  verb: string;
  tail?: string;
}

/** Visible legend and sub-label, with hidden words around them so the name reads as a sentence. */
const keyText = (s: Shortcut, legendCls: string, subCls: string) =>
  html`<span class="${legendCls}">${s.letter}</span><span class="visually-hidden">: ${s.verb} </span><span class="${subCls}">${s.sub}</span>${s.tail ? html`<span class="visually-hidden">${s.tail}</span>` : ''}`;

export const shortcuts = (ctx: Ctx, homeLinks = true): Shortcut[] => {
  const on = (hash: string) => (homeLinks ? hash : `${url(ctx)}${hash}`);
  return [
    {
      letter: 'K',
      kind: 'project',
      sub: 'krops',
      href: url(ctx, 'work/krops/'),
      verb: 'open the',
      tail: ' case study',
    },
    {
      letter: 'B',
      kind: 'project',
      sub: 'baur',
      href: url(ctx, 'work/baur/'),
      verb: 'open the',
      tail: ' case study',
    },
    {
      letter: 'E',
      kind: 'project',
      sub: 'earthhunt',
      href: url(ctx, 'work/earthhunt/'),
      verb: 'open the',
      tail: ' case study (EarthHunt)',
    },
    {
      letter: 'M',
      kind: 'project',
      sub: 'mdaq',
      href: url(ctx, 'work/mdaq/'),
      verb: 'open the',
      tail: ' case study (M-DAQ)',
    },
    { letter: 'A', kind: 'section', sub: 'about', href: on('#about'), verb: 'go to' },
    {
      letter: 'C',
      kind: 'section',
      sub: 'contact',
      href: on('#contact'),
      verb: 'go to',
    },
    {
      letter: 'R',
      kind: 'section',
      sub: 'resume',
      href: url(ctx, site.resume),
      verb: 'go to',
      tail: ' (PDF)',
    },
  ];
};

const PITCH = 64;
const GAP = 6;

const fmt = (n: number) => `${Math.round(n * 100) / 100}px`;

export function keyboard(ctx: Ctx): Html {
  const cuts = new Map(shortcuts(ctx).map((s) => [s.letter.toLowerCase(), s]));
  const plain: Html[] = [];
  const linked = new Map<string, Html>();

  ROWS.forEach((row, r) => {
    let x = 0;
    for (const [legend, units, key] of row) {
      const style = `left:${fmt(x * PITCH)};top:${fmt(r * PITCH)};width:${fmt(units * PITCH - GAP)}`;
      const wide = legend.length > 1 ? ' key--mod' : '';
      const cut = cuts.get(key);
      if (cut) {
        linked.set(
          cut.letter,
          html`<a class="key key--${cut.kind}" href="${cut.href}" style="${style}" data-key="${key}" >${keyText(cut, 'key__legend', 'key__sub')}<span class="key__dot" aria-hidden="true"></span></a>`,
        );
      } else {
        plain.push(
          html`<span class="key${wide}" style="${style}" data-key="${key}" aria-hidden="true"><span class="key__legend">${legend}</span></span>`,
        );
      }
      x += units;
    }
  });

  const ordered = shortcuts(ctx).map((s) => linked.get(s.letter));
  return html`<div class="kb-area" id="keyboard" role="group" aria-label="Keyboard shortcuts">
<div class="kb" data-keyboard>
<div class="kb__case"><div class="kb__plate">${plain}${ordered}</div></div>
</div>
</div>`;
}

/** The 4×2 grid of 2D keycaps that replaces the 3D keys as tap targets on phones. */
export function keyGrid(ctx: Ctx): Html {
  const cells = [
    ...shortcuts(ctx),
    {
      letter: '?',
      kind: 'section',
      sub: 'help',
      href: '#terminal',
      verb: 'show',
      tail: ' in the terminal',
    } as Shortcut,
  ];
  return html`<nav class="keygrid" aria-label="Shortcuts"><ul role="list">${cells.map(
    (c) =>
      html`<li><a class="keycap keycap--grid keycap--${c.kind}" href="${c.href}" ${c.letter === '?' ? html` data-command="help"` : ''}>${keyText(c, 'keycap__legend', 'keycap__sub')}<span class="keycap__dot" aria-hidden="true"></span></a></li>`,
  )}</ul></nav>`;
}
