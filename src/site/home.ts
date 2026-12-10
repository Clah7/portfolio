import { html, raw, url, type Ctx } from '../lib/html.ts';
import { site } from '../content/site.ts';
import { featured, files, work } from '../content/work.ts';
import { more } from '../content/more.ts';
import { page } from './layout.ts';
import { keyGrid, keyboard } from './keyboard.ts';
import { command, prompt, resumeTab, sectionHeading, skipLink, tabBar } from './parts.ts';

export const IDLE_HINT = 'Type help, or try open krops. Every underlined name is also a link.';

/** The output of `whoami`. Also cloned by the terminal script. */
const whoami = () =>
  html`<div class="out out--whoami" data-out="whoami"><p class="whoami__name">${site.name}</p><p class="whoami__role">${site.roleLine}</p><p class="whoami__loc">${site.locationLine}</p></div>`;

/** The output of `ls work/`: project folders are links, the .md files plain. */
const lsWork = (ctx: Ctx) =>
  html`<div class="out out--ls" data-out="ls"><ul class="ls" role="list">${work.map((w) =>
    w.key
      ? html`<li><a class="dir" href="${url(ctx, `work/${w.slug}/`)}">${w.entry}</a></li>`
      : html`<li class="ls__file">${w.entry}</li>`,
  )}</ul></div>`;

const historyLine = (cmd: string, intro: string) =>
  html`<p class="line line--cmd" data-intro="${intro}">${prompt()}${command(cmd)}</p>`;

/** Data for the terminal script: names `open` accepts, and where they go. */
const terminalData = (ctx: Ctx) =>
  JSON.stringify({
    projects: work.map((w) => ({
      slug: w.slug,
      title: w.title,
      href: url(ctx, `work/${w.slug}/`),
      names: [w.slug, w.entry.replace(/\/$/, ''), ...(w.aliases ?? [])],
    })),
    resume: url(ctx, site.resume),
    idleHint: IDLE_HINT,
  }).replace(/</g, '\\u003c');

function terminal(ctx: Ctx) {
  return html`<section class="term" id="terminal" aria-label="Terminal">
${tabBar(
  [
    { label: '~/darren', href: url(ctx), current: true },
    { label: 'work', href: '#work' },
    { label: 'about', href: '#about' },
    { label: 'contact', href: '#contact' },
  ],
  resumeTab(ctx),
)}
<div class="term__body">
<div class="term__log" id="term-log" role="log" aria-live="polite" aria-label="Terminal output">
${historyLine('whoami', 'whoami')}
${whoami()}
${historyLine('ls work/', 'ls work/')}
${lsWork(ctx)}
</div>
<form class="term__form" id="term-form" autocomplete="off">
<label class="visually-hidden" for="term-input">Terminal command</label>
${prompt()}<input class="term__input" id="term-input" name="command" type="text" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="go" aria-describedby="term-hint" />
</form>
<p class="hint" id="term-hint">${IDLE_HINT}</p>
</div>
<script type="application/json" id="term-data">${raw(terminalData(ctx))}</script>
</section>`;
}

function workSection(ctx: Ctx) {
  return html`<section class="section" id="work" aria-labelledby="work-heading">
${sectionHeading('work', 'Work', 'ls -l work/')}
<ul class="workrows" role="list">${featured.map(
    (w) =>
      html`<li class="workrow"><span class="keycap keycap--list keycap--project" aria-hidden="true"><span class="keycap__legend">${w.key}</span><span class="keycap__dot"></span></span><a class="dir workrow__dir" href="${url(ctx, `work/${w.slug}/`)}">${w.entry}</a><p class="workrow__short">${w.short}</p><p class="workrow__role">${w.listRole}</p></li>`,
  )}</ul>
<p class="cmdline cmdline--sub" aria-hidden="true"><span class="prompt__sym">%</span> ${command(`cat ${files.map((f) => f.entry).join(' ')}`)}</p>
<div class="files">${files.map(
    (f) =>
      html`<article class="file"><h3 class="file__title"><a href="${url(ctx, `work/${f.slug}/`)}">${f.entry}</a></h3><p class="file__text">${f.short}</p><p class="file__meta">${f.details
        .filter((d) => d.key === 'role' || d.key === 'timeline')
        .map((d) => (typeof d.value === 'string' ? d.value : ''))
        .filter(Boolean)
        .join(' · ')}</p></article>`,
  )}</div>
</section>`;
}

function moreSection(ctx: Ctx) {
  const href = (h: string, external?: boolean) => (external ? h : url(ctx, h));
  return html`<section class="section" id="more" aria-labelledby="more-heading">
${sectionHeading('more', 'Experience, community and honors', `ls -l ${more.map((m) => m.dir).join(' ')}`)}
${more.map(
  (group) => html`<div class="ls-group">
<h3 class="ls-group__dir"><span class="visually-hidden">${group.label}: </span><span aria-hidden="true">${group.dir}:</span></h3>
<ul class="entries" role="list">${group.entries.map(
    (e) =>
      html`<li class="entry"><p class="entry__title">${e.title}</p><p class="entry__meta">${e.meta.join(' · ')}</p><p class="entry__text">${e.text}</p>${
        e.links?.length
          ? html`<ul class="entry__links" role="list">${e.links.map(
              (l) =>
                html`<li><a href="${href(l.href, l.external)}"${l.external ? html` rel="noopener" target="_blank"` : ''}>${l.label}${l.external ? html`<span class="visually-hidden"> (opens in a new tab)</span>` : ''}</a></li>`,
            )}</ul>`
          : ''
      }</li>`,
  )}</ul>
</div>`,
)}
</section>`;
}

function aboutSection() {
  return html`<section class="section prose" id="about" aria-labelledby="about-heading">
${sectionHeading('about', 'About', 'cat about.md')}
${site.about.map((p) => html`<p>${p}</p>`)}
<p class="comment"># ${site.aboutComment}</p>
</section>`;
}

function contactSection(ctx: Ctx) {
  const c = site.contact;
  const rows = [
    { key: 'email', value: html`<a href="mailto:${c.email}">${c.email}</a>` },
    {
      key: 'linkedin',
      value: html`<a href="${c.linkedin}" rel="me">${c.linkedin.replace(/^https:\/\/(www\.)?/, '')}</a>`,
    },
    {
      key: 'github',
      value: html`<a href="${c.github}" rel="me">${c.github.replace(/^https:\/\//, '')}</a>`,
    },
    { key: 'resume', value: html`<a href="${url(ctx, site.resume)}">${site.resume}</a>` },
  ];
  return html`<section class="section" id="contact" aria-labelledby="contact-heading">
${sectionHeading('contact', 'Contact', 'cat contact.txt')}
<dl class="kv">${rows.map((r) => html`<div class="kv__row"><dt>${r.key}:</dt><dd>${r.value}</dd></div>`)}</dl>
</section>`;
}

export function home(ctx: Ctx): string {
  return page(ctx, {
    title: site.name,
    description: site.description,
    path: '',
    bodyClass: 'home',
    body: html`${skipLink('#work', 'Skip to all work')}
<main id="main">
<h1 class="visually-hidden">${site.headline}</h1>
<div class="column">
${terminal(ctx)}
<div class="below-term"><p class="below-term__note">Keys with a dot run a command.</p><a class="below-term__browse" href="#work">Browse all work without typing</a></div>
</div>
${keyboard(ctx)}
${keyGrid(ctx)}
<div class="column">
${workSection(ctx)}
${moreSection(ctx)}
${aboutSection()}
${contactSection(ctx)}
</div>
</main>
<footer class="column footer"><p class="cmdline" aria-hidden="true"><span class="prompt__sym">%</span> ${command('exit')}</p><p class="footer__line">${site.footer}</p></footer>`,
  });
}
