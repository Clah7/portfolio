import { absolute, html, raw, url, type Ctx, type Html } from '../lib/html.ts';
import { site } from '../content/site.ts';

interface PageOptions {
  title: string;
  description: string;
  /** Path under the base, e.g. "work/krops/". */
  path: string;
  body: Html;
  bodyClass: string;
  /** Keep the page out of search engines (404, redirects). */
  noindex?: boolean;
  head?: Html;
}

/*
 * Runs before first paint. `js` lets CSS show the live input; `intro-pending`
 * hides the static history until the intro types it. If the module never
 * starts (blocked, failed), the timer shows the static lines anyway.
 */
const BOOT = `(()=>{const d=document.documentElement;d.classList.add('js');if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&document.body&&document.body.classList.contains('home')){d.classList.add('intro-pending');setTimeout(()=>{if(!d.classList.contains('intro-running'))d.classList.remove('intro-pending')},3000)}})()`;

export function page(ctx: Ctx, o: PageOptions): string {
  const fullTitle = o.path === '' ? `${site.name} · iOS engineer` : `${o.title} · ${site.name}`;
  return html`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${fullTitle}</title>
<meta name="description" content="${o.description}" />
${o.noindex ? html`<meta name="robots" content="noindex" />` : html`<link rel="canonical" href="${absolute(ctx, o.path)}" />`}
<meta name="theme-color" content="#1E2023" />
<meta name="color-scheme" content="dark" />
<meta property="og:type" content="${o.path.startsWith('work/') ? 'article' : 'website'}" />
<meta property="og:title" content="${fullTitle}" />
<meta property="og:description" content="${o.description}" />
<meta property="og:url" content="${absolute(ctx, o.path)}" />
<meta name="twitter:card" content="summary" />
<link rel="icon" href="${url(ctx, 'favicon.svg')}" type="image/svg+xml" />
<link rel="manifest" href="${url(ctx, 'manifest.webmanifest')}" />
<link rel="preload" href="${url(ctx, 'fonts/martian-mono-latin.woff2')}" as="font" type="font/woff2" crossorigin />
<link rel="stylesheet" href="/src/styles/main.css" />
<script type="module" src="/src/scripts/main.ts"></script>
${o.head}
</head>
<body class="${o.bodyClass}">
<script>${raw(BOOT)}</script>
${o.body}
</body>
</html>
`.value;
}
