/**
 * The command spec (CLAUDE.md §6), with no DOM: parse a line, decide the
 * output and side effect, and work out Tab completion.
 */

export interface Project {
  slug: string;
  title: string;
  href: string;
  /** Every name `open` accepts for it. */
  names: string[];
}

export interface TerminalData {
  projects: Project[];
  resume: string;
  idleHint: string;
}

export type Output =
  | { kind: 'text'; text: string; tone?: 'body' | 'muted' | 'error' }
  | { kind: 'help' }
  | { kind: 'whoami' }
  | { kind: 'ls' };

export type Effect =
  | { kind: 'navigate'; href: string; delay: number }
  | { kind: 'scroll'; id: string; delay: number }
  | { kind: 'clear' };

export interface Result {
  /** Colours the verb: green if known, red if not. */
  known: boolean;
  output: Output[];
  effect?: Effect;
}

export const HELP: { cmd: string; desc: string }[] = [
  { cmd: 'help', desc: 'show this list' },
  { cmd: 'ls', desc: 'list the work' },
  { cmd: 'whoami', desc: 'who Darren is' },
  { cmd: 'open <project>', desc: 'open a case study, e.g. open krops' },
  { cmd: 'about', desc: 'scroll to about' },
  { cmd: 'contact', desc: 'scroll to contact' },
  { cmd: 'resume', desc: 'find resume.pdf' },
  { cmd: 'clear', desc: 'clear the terminal' },
];

const COMMANDS = [
  'help',
  'ls',
  'whoami',
  'open',
  'cd',
  'cat',
  'about',
  'contact',
  'resume',
  'clear',
];
const OPENERS = ['open', 'cd', 'cat'];

/** "work/krops/", "krops/README.md", "M-DAQ" → "krops", "m-daq". */
const normalize = (name: string) =>
  name
    .trim()
    .toLowerCase()
    .replace(/^(\.\/|~\/)/, '')
    .replace(/^work\//, '')
    .replace(/\/readme\.md$/, '')
    .replace(/\/$/, '');

export const findProject = (data: TerminalData, name: string) => {
  const n = normalize(name);
  return data.projects.find((p) => p.names.includes(n));
};

const open = (p: Project): Result => ({
  known: true,
  output: [{ kind: 'text', text: `Opening work/${p.slug}/README.md` }],
  effect: { kind: 'navigate', href: p.href, delay: 400 },
});

const scrollTo = (id: string, text: string): Result => ({
  known: true,
  output: [{ kind: 'text', text }],
  effect: { kind: 'scroll', id, delay: 200 },
});

export function run(data: TerminalData, line: string): Result {
  const input = line.trim().toLowerCase();
  if (!input) return { known: true, output: [] };
  const [verb = '', ...rest] = input.split(/\s+/);
  const arg = rest.join(' ');

  switch (verb) {
    case 'help':
      return { known: true, output: [{ kind: 'help' }] };
    case 'whoami':
      return { known: true, output: [{ kind: 'whoami' }] };
    case 'ls': {
      const target = arg.replace(/(^|\s)-[a-z]+/g, '').trim();
      if (['', 'work', 'work/', '.', '~', './work', './work/'].includes(target))
        return { known: true, output: [{ kind: 'ls' }] };
      return {
        known: true,
        output: [{ kind: 'text', tone: 'error', text: `ls: ${target}: No such file or directory` }],
      };
    }
    case 'about':
      return scrollTo('about', 'Scrolling to about.');
    case 'contact':
      return scrollTo('contact', 'Scrolling to contact.');
    case 'resume':
      return scrollTo('contact', 'resume.pdf is listed under contact. Scrolling there.');
    case 'clear':
      return { known: true, output: [], effect: { kind: 'clear' } };
  }

  if (OPENERS.includes(verb)) {
    if (!arg || arg === '~' || arg === 'work' || arg === 'work/')
      return {
        known: true,
        output: [
          { kind: 'text', tone: 'muted', text: `${verb}: which project? Try ${verb} krops.` },
        ],
      };
    if (verb === 'cat' && arg === 'about.md') return scrollTo('about', 'Scrolling to about.');
    if (verb === 'cat' && arg === 'contact.txt')
      return scrollTo('contact', 'Scrolling to contact.');
    const project = findProject(data, arg);
    if (project) return open(project);
    return {
      known: true,
      output: [
        { kind: 'text', tone: 'error', text: `${verb}: no such project: ${arg}` },
        { kind: 'text', tone: 'muted', text: 'Type ls to see the projects.' },
      ],
    };
  }

  // Just a project name ("krops") opens it.
  const project = rest.length === 0 ? findProject(data, verb) : undefined;
  if (project) return open(project);

  return {
    known: false,
    output: [
      { kind: 'text', tone: 'error', text: `zsh: command not found: ${line.trim()}` },
      { kind: 'text', tone: 'muted', text: 'Type help to see what you can run.' },
    ],
  };
}

const commonPrefix = (words: string[]) =>
  words.reduce((prefix, w) => {
    let i = 0;
    while (i < prefix.length && i < w.length && prefix[i] === w[i]) i++;
    return prefix.slice(0, i);
  });

/**
 * What Tab would turn the input into, or null when there is nothing to
 * complete (then Tab moves focus as usual, so the input is never a trap).
 */
export function complete(data: TerminalData, value: string): string | null {
  const lower = value.toLowerCase();
  if (!lower.trim()) return null;
  const slugs = data.projects.map((p) => p.slug);

  const opener = lower.match(/^\s*(open|cd|cat)\s+(\S*)$/);
  if (opener) {
    const [, verb = '', word = ''] = opener;
    const matches = slugs.filter((s) => s.startsWith(word) && s !== word);
    if (!matches.length) return null;
    if (matches.length === 1) return `${verb} ${matches[0]} `;
    const prefix = commonPrefix(matches);
    return prefix.length > word.length ? `${verb} ${prefix}` : null;
  }

  if (/\s/.test(lower)) return null;
  const matches = [...COMMANDS, ...slugs].filter((w) => w.startsWith(lower) && w !== lower);
  if (!matches.length) return null;
  if (matches.length === 1) {
    const [only = ''] = matches;
    return OPENERS.includes(only) ? `${only} ` : only;
  }
  const prefix = commonPrefix(matches);
  return prefix.length > lower.length ? prefix : null;
}

/** The hint under the input (§6). */
export function hint(data: TerminalData, value: string): string {
  if (!value.trim()) return data.idleHint;
  const done = complete(data, value);
  if (done) {
    const word = done.trim().split(/\s+/).pop() ?? done.trim();
    return `Press Tab to complete ${word}, then Enter.`;
  }
  return 'Press Enter to run it.';
}
