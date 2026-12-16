/**
 * A tiny HTML string builder for build-time templates.
 *
 * `html` escapes every interpolated value unless it is already `Html` (the
 * result of another `html` call or `raw`). Arrays are joined. `false`, `null`
 * and `undefined` render as nothing, so `${cond && html`…`}` works.
 */

export interface Ctx {
  /** Vite base, always ending in "/" (e.g. "/portfolio/"). */
  base: string;
  /** Production build: unknown facts are left out instead of flagged. */
  prod: boolean;
  /** Absolute origin, e.g. https://clah7.github.io */
  site: string;
}

export class Html {
  readonly value: string;
  constructor(value: string) {
    this.value = value;
  }
  toString() {
    return this.value;
  }
}

type Part = Html | string | number | false | null | undefined | Part[];

const ESCAPES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

export const escape = (text: string) => text.replace(/[&<>"']/g, (c) => ESCAPES[c] ?? c);

const renderPart = (part: Part): string => {
  if (part === false || part === null || part === undefined) return '';
  if (Array.isArray(part)) return part.map(renderPart).join('');
  if (part instanceof Html) return part.value;
  return escape(String(part));
};

export function html(strings: TemplateStringsArray, ...parts: Part[]): Html {
  let out = strings[0] ?? '';
  parts.forEach((part, i) => {
    out += renderPart(part) + (strings[i + 1] ?? '');
  });
  return new Html(out);
}

/** Trusted markup, inserted as is. */
export const raw = (markup: string) => new Html(markup);

/** An internal URL under the site base. `url(ctx, 'work/krops/')` → "/portfolio/work/krops/". */
export const url = (ctx: Ctx, path = '') => `${ctx.base}${path.replace(/^\//, '')}`;

/** Absolute URL, for canonical links and link previews. */
export const absolute = (ctx: Ctx, path = '') => `${ctx.site}${url(ctx, path)}`;

/* ------------------------------------------------------------------ */
/* Missing facts                                                       */
/* ------------------------------------------------------------------ */

/**
 * A fact Darren hasn't supplied yet. In dev it renders as a yellow
 * "[NEEDS DATA: …]" chip; in a production build it is left out, along with
 * any row, line or section that holds nothing else (see CLAUDE.md).
 */
export interface Missing {
  missing: string;
}

/** Text that may still be missing. */
export type Txt = string | Missing;

export const needs = (what: string): Missing => ({ missing: what });

export const isMissing = (value: unknown): value is Missing =>
  typeof value === 'object' && value !== null && 'missing' in value;

/** Whether a value should render at all in this build. */
export const shown = (ctx: Ctx, value: Txt | undefined): value is Txt =>
  value !== undefined && !(ctx.prod && isMissing(value));

/** Render text, or the dev-only placeholder chip. */
export const txt = (ctx: Ctx, value: Txt | undefined): Html => {
  if (value === undefined) return raw('');
  if (!isMissing(value)) return html`${value}`;
  if (ctx.prod) return raw('');
  return html`<span class="needs-data">[NEEDS DATA: ${value.missing}]</span>`;
};

/** Keep only what this build shows. */
export const visible = <T extends Txt>(ctx: Ctx, values: readonly (T | undefined)[]) =>
  values.filter((v): v is T => shown(ctx, v));
