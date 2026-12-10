/** Small pieces shared by every page: prompt, tab bar, section headings. */
import { html, url, type Ctx, type Html } from '../lib/html.ts';
import { site } from '../content/site.ts';

/** `darren@krush65 ~ % ` (always aria-hidden). On ≤760px CSS hides user@host. */
export const prompt = (path = '~') =>
  html`<span class="prompt" aria-hidden="true"><span class="prompt__host">${site.user}@${site.host} </span><span class="syn-path">${path}</span> <span class="prompt__sym">%</span> </span>`;

/** A command as typed. Words ending in "/" or a file extension read as paths, "-x" as flags. */
export const command = (line: string) => {
  const [verb = '', ...rest] = line.split(' ');
  return html`<span class="syn-cmd">${verb}</span>${rest.map((word) => {
    const cls = word.startsWith('-')
      ? 'syn-flag'
      : /\/$|^~|^\.\.|\.(md|txt|pdf)$/.test(word)
        ? 'syn-path'
        : 'syn-arg';
    return html` <span class="${cls}">${word}</span>`;
  })}`;
};

export interface Tab {
  label: string;
  href: string;
  current?: boolean;
  /** Hidden on phones (resume.pdf moves into Contact). */
  desktopOnly?: boolean;
}

export function tabBar(tabs: Tab[], end: Tab): Html {
  const item = (t: Tab, cls = '') =>
    html`<li class="${[cls, t.desktopOnly && 'tabbar__desktop'].filter(Boolean).join(' ')}"><a class="tab" href="${t.href}"${t.current ? html` aria-current="page"` : ''}>${t.label}</a></li>`;
  return html`<nav class="tabbar" aria-label="Main"><ul class="tabbar__list" role="list">${tabs.map((t) => item(t))}${item(end, 'tabbar__end')}</ul></nav>`;
}

export const resumeTab = (ctx: Ctx): Tab => ({
  label: 'resume.pdf',
  href: url(ctx, site.resume),
  desktopOnly: true,
});

/**
 * An <h2> that screen readers hear as its label ("Work") while sighted
 * visitors see the command that printed the section (`% ls -l work/`).
 */
export const sectionHeading = (id: string, label: string, cmd: string) =>
  html`<h2 class="section-heading" id="${id}-heading" tabindex="-1"><span class="visually-hidden">${label}</span><span aria-hidden="true"><span class="prompt__sym">%</span> ${command(cmd)}</span></h2>`;

/** A command line printed in the page, not a heading (always aria-hidden). */
export const commandLine = (cmd: string, path = '~') =>
  html`<p class="cmdline" aria-hidden="true">${prompt(path)}${command(cmd)}</p>`;

/** `<!-- Engage -->`: the Challenge-Based Learning stage, a gray comment. */
export const stageComment = (stage: string) =>
  html`<p class="stage-comment"><span aria-hidden="true">&lt;!-- </span>${stage}<span aria-hidden="true"> --&gt;</span></p>`;

export const skipLink = (href: string, label: string) =>
  html`<a class="skip-link" href="${href}">${label}</a>`;
