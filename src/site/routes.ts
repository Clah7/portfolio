/** Every page the site builds. The pages plugin (build/pages-plugin.ts) renders these. */
import { html, url, type Ctx } from '../lib/html.ts';
import { work } from '../content/work.ts';
import { caseStudy } from './case.ts';
import { home } from './home.ts';
import { page } from './layout.ts';
import { commandLine, resumeTab, tabBar } from './parts.ts';

export interface Route {
  /** Path under the base: "" for home, "work/krops/", "404.html". */
  path: string;
  render(ctx: Ctx): string;
  /** List in sitemap.xml (default true). */
  sitemap?: boolean;
}

/** Old Crate Digging URLs (/records/<slug>/) that links and previews may still point to. */
const OLD_SLUGS: Record<string, string> = {
  baur: 'baur',
  earthhunt: 'earthhunt',
  'power-smart': 'power-smart',
  thesis: 'thesis',
  'm-daq-global': 'mdaq',
};

function redirect(ctx: Ctx, to: string): string {
  const target = url(ctx, to);
  return page(ctx, {
    title: 'Moved',
    description: 'This page has moved.',
    path: to,
    bodyClass: 'plain',
    noindex: true,
    head: html`<meta http-equiv="refresh" content="0; url=${target}" />`,
    body: html`<main class="column plain-main" id="main"><p>This page moved to <a href="${target}">${target}</a>.</p></main>`,
  });
}

function notFound(ctx: Ctx): string {
  return page(ctx, {
    title: 'Not found',
    description: 'There is nothing at this address.',
    path: '404.html',
    bodyClass: 'plain',
    noindex: true,
    body: html`<header class="case-header">${tabBar([{ label: '~/darren', href: url(ctx) }], resumeTab(ctx))}</header>
<main class="column column--case plain-main" id="main">
${commandLine('cd this-page')}
<h1 class="plain-main__error"><span class="syn-error">cd: no such file or directory</span></h1>
<p>There is nothing at this address. It may have moved when the site was rebuilt.</p>
<p><a href="${url(ctx)}"><span class="syn-cmd">cd</span> <span class="syn-path">~</span> (back to the keyboard)</a></p>
</main>`,
  });
}

export function routes(): Route[] {
  return [
    { path: '', render: home },
    ...work.map((w) => ({ path: `work/${w.slug}/`, render: (ctx: Ctx) => caseStudy(ctx, w) })),
    ...Object.entries(OLD_SLUGS).map(([from, to]) => ({
      path: `records/${from}/`,
      render: (ctx: Ctx) => redirect(ctx, `work/${to}/`),
      sitemap: false,
    })),
    { path: '404.html', render: notFound, sitemap: false },
  ];
}
