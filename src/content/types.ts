import type { Txt } from '../lib/html.ts';

/** A paragraph, a bullet list, or a figure inside a case study section. */
export type Block = Txt | { list: Txt[] } | { figure: Figure };

export interface Shot {
  /** Path under public/. */
  src: string;
  alt: string;
  caption?: string;
  width: number;
  height: number;
}

export type Figure =
  /** App screens in a plain frame (phone portraits side by side, or tablet landscape). */
  | { kind: 'screens'; device: 'phone' | 'tablet'; label: string; shots: Shot[] }
  /** One still (a chart image, a photo). */
  | { kind: 'image'; label: string; shot: Shot }
  /** A shell pipeline: steps joined with "|". */
  | { kind: 'pipeline'; label: string; steps: string[]; caption: string }
  /** Bars drawn in HTML/CSS. */
  | {
      kind: 'chart';
      label: string;
      title: string;
      metric: string;
      series: { label: string; value: number }[];
      note?: string;
    }
  /** A real image is still to come: dev shows the dashed slot, production leaves it out. */
  | { kind: 'slot'; filename: string; needs: string };

/** One option dropped, one kept: rendered as decision.diff. */
export interface Decision {
  topic: string;
  dropped?: string;
  kept?: string;
  why?: Txt;
}

export type ShortcutLetter = 'K' | 'B' | 'E' | 'M';

export interface CaseStudy {
  /** URL slug: /work/<slug>/ and the name `open <slug>` accepts. */
  slug: string;
  /** How it's listed in `ls work/`: "krops/" for projects, "power-smart.md" for the extra files. */
  entry: string;
  title: string;
  /** Shortcut key on the keyboard, for the four main projects. */
  key?: ShortcutLetter;
  /** One line for the Work list. */
  short: string;
  /** Short role for the Work list. */
  listRole: string;
  /** The lead under the title. */
  summary: string;
  /** The frontmatter block: role, team, for, timeline, stack. */
  details: { key: string; value: Txt }[];
  hero: Figure;
  challenge?: Block[];
  learned?: Block[];
  decisions?: Decision[];
  /** Darren's own takeaway, shown as a comment after the decisions. */
  takeaway?: string;
  how?: Block[];
  built?: Block[];
  result?: Block[];
  /** Other names `open` accepts. */
  aliases?: string[];
}

/** A short entry in experience/, community/ or honors/. */
export interface Entry {
  title: string;
  meta: string[];
  text: string;
  links?: { label: string; href: string; external?: boolean }[];
}
