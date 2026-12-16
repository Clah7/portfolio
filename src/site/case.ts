/**
 * /work/<slug>/: one case study, set like `cat work/<slug>/README.md`.
 * Order (CLAUDE.md §14): back link, prompt line, frontmatter, # title, summary,
 * hero, then the Challenge-Based Learning sections, then the bottom nav.
 * Sections with nothing to show in this build are left out.
 */
import { html, isMissing, shown, txt, url, type Ctx, type Html } from '../lib/html.ts';
import type { Block, CaseStudy, Decision } from '../content/types.ts';
import { work } from '../content/work.ts';
import { figure } from './figures.ts';
import { page } from './layout.ts';
import { commandLine, resumeTab, skipLink, stageComment, tabBar } from './parts.ts';

/** Blocks this build shows (missing facts drop out in production). */
const visibleBlocks = (ctx: Ctx, blocks: Block[] = []) =>
  blocks
    .map((b) => {
      if (typeof b === 'object' && 'list' in b) {
        const list = b.list.filter((item) => shown(ctx, item));
        return list.length ? { list } : null;
      }
      if (typeof b === 'object' && 'figure' in b) return b;
      return shown(ctx, b) ? b : null;
    })
    .filter((b): b is Block => b !== null);

const block = (ctx: Ctx, b: Block): Html => {
  if (typeof b === 'object' && 'list' in b)
    return html`<ul class="bullets">${b.list.map((item) => html`<li>${txt(ctx, item)}</li>`)}</ul>`;
  if (typeof b === 'object' && 'figure' in b) return figure(ctx, b.figure);
  return html`<p>${txt(ctx, b)}</p>`;
};

function decisionDiff(ctx: Ctx, decisions: Decision[]) {
  const hunks = decisions.filter((d) => d.dropped || d.kept);
  if (!hunks.length) return html``;
  return html`<figure class="diff"><figcaption class="diff__file">decision.diff</figcaption><div class="diff__body">${hunks.map(
    (d) => html`<div class="diff__hunk">
<p class="diff__topic"><span aria-hidden="true">@@ </span>${d.topic}<span aria-hidden="true"> @@</span></p>
${d.dropped ? html`<p class="diff__line diff__line--del"><span class="diff__sign" aria-hidden="true">-</span><span class="visually-hidden">Dropped: </span><del>${d.dropped}</del></p>` : ''}
${d.kept ? html`<p class="diff__line diff__line--add"><span class="diff__sign" aria-hidden="true">+</span><span class="visually-hidden">Kept: </span><ins>${d.kept}</ins></p>` : ''}
${shown(ctx, d.why) ? html`<p class="diff__why"><span class="syn-key">why:</span> ${txt(ctx, d.why)}</p>` : ''}
</div>`,
  )}</div></figure>`;
}

const section = (id: string, title: string, body: Html, stage?: string) =>
  html`<section class="case__section" aria-labelledby="${id}"><h2 id="${id}"><span class="md-mark" aria-hidden="true">## </span>${title}</h2>${stage ? stageComment(stage) : ''}${body}</section>`;

export function caseStudy(ctx: Ctx, w: CaseStudy): string {
  const i = work.indexOf(w);
  const next = work[(i + 1) % work.length]!;
  const details = w.details.filter((d) => shown(ctx, d.value));

  const sections: Html[] = [];
  const blocks = (b?: Block[]) => visibleBlocks(ctx, b).map((x) => block(ctx, x));

  const challenge = blocks(w.challenge);
  if (challenge.length)
    sections.push(section('challenge', 'The challenge', html`${challenge}`, 'Engage'));

  const learned = blocks(w.learned);
  const diff = w.decisions?.length ? decisionDiff(ctx, w.decisions) : html``;
  if (learned.length || diff.value || w.takeaway)
    sections.push(
      section(
        'learned',
        'What we learned',
        html`${learned}${diff}${w.takeaway ? html`<p class="takeaway"><span class="syn-key">my takeaway:</span> ${w.takeaway}</p>` : ''}`,
        'Investigate',
      ),
    );

  const how = blocks(w.how);
  if (how.length) sections.push(section('how', 'How it works', html`${how}`, 'Act'));

  const built = blocks(w.built);
  if (built.length) sections.push(section('built', 'What I built', html`${built}`));

  const result = blocks(w.result);
  if (result.length) sections.push(section('result', 'Result', html`${result}`));

  const home = url(ctx);
  const body = html`${skipLink('#case', 'Skip to the case study')}
<header class="case-header">${tabBar(
    [
      { label: '~/darren', href: home },
      { label: `work/${w.slug}/README.md`, href: url(ctx, `work/${w.slug}/`), current: true },
    ],
    resumeTab(ctx),
  )}</header>
<main class="case column column--case" id="main">
<a class="back" href="${home}"><span class="syn-cmd">cd</span> <span class="syn-path">~</span> <span class="back__note">(back to the keyboard)</span></a>
${commandLine(`cat work/${w.slug}/README.md`)}
<article class="case__doc" id="case" tabindex="-1">
${details.length ? html`<dl class="frontmatter">${details.map((d) => html`<div class="frontmatter__row"><dt>${d.key}:</dt><dd${isMissing(d.value) ? '' : html` class="syn-value"`}>${txt(ctx, d.value)}</dd></div>`)}</dl>` : ''}
<h1 class="case__title"><span class="md-mark" aria-hidden="true"># </span>${w.title}</h1>
<p class="case__lead">${w.summary}</p>
${figure(ctx, w.hero, true)}
${sections}
</article>
<nav class="case__nav" aria-label="More case studies">
<a href="${home}"><span class="syn-cmd">cd</span> <span class="syn-path">~</span> <span class="case__nav-note">(back to the keyboard)</span></a>
<a href="${url(ctx, `work/${next.slug}/`)}"><span class="syn-cmd">cd</span> <span class="syn-path">../${next.slug}</span> <span class="case__nav-note">(next case study: ${next.title})</span></a>
</nav>
</main>`;

  return page(ctx, {
    title: w.title,
    description: w.summary,
    path: `work/${w.slug}/`,
    bodyClass: 'case-page',
    body,
  });
}
