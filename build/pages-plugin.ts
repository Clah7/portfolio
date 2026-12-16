/**
 * Static pages without a framework.
 *
 * Every route in src/site/routes.ts is a function that returns a full HTML
 * document. In dev, a middleware renders the matching route on each request
 * (through Vite's SSR loader, so edits show on reload). In a build, each route
 * becomes a virtual `.html` entry that Vite processes like a real file
 * (hashing the CSS and JS it links), so the output is plain static HTML that
 * GitHub Pages can serve. The build also writes sitemap.xml and robots.txt.
 */
import { resolve } from 'node:path';
import type { Plugin, ViteDevServer } from 'vite';
import type { Ctx } from '../src/lib/html.ts';
import type { Route } from '../src/site/routes.ts';

interface Options {
  /** Absolute origin of the deployed site, e.g. https://clah7.github.io */
  site: string;
}

const ROUTES_MODULE = '/src/site/routes.ts';

/** "work/krops/" → "work/krops/index.html"; "404.html" stays. */
const fileFor = (path: string) => (path === '' || path.endsWith('/') ? `${path}index.html` : path);

export function pages({ site }: Options): Plugin {
  let root = '';
  let base = '/';
  let prod = false;
  /** Absolute virtual id → route, filled in a build. */
  const entries = new Map<string, Route>();

  const ctx = (): Ctx => ({ base, prod, site });

  return {
    name: 'portfolio-pages',

    async config(config, env) {
      if (env.command !== 'build') return;
      root = resolve(config.root ?? process.cwd());
      const { routes } = await import('../src/site/routes.ts');
      const input: Record<string, string> = {};
      for (const route of routes()) {
        const id = resolve(root, fileFor(route.path));
        entries.set(id, route);
        input[fileFor(route.path).replace(/\.html$/, '')] = id;
      }
      return { build: { rolldownOptions: { input } } };
    },

    configResolved(config) {
      root = config.root;
      base = config.base;
      prod = config.command === 'build';
    },

    resolveId(id) {
      if (entries.has(id)) return id;
      const abs = resolve(root, id.replace(/^\//, ''));
      if (entries.has(abs)) return abs;
      return null;
    },

    load(id) {
      const route = entries.get(id);
      return route ? route.render(ctx()) : null;
    },

    configureServer(server: ViteDevServer) {
      server.middlewares.use(async (req, res, next) => {
        try {
          const url = new URL(req.url ?? '/', 'http://x');
          if (!url.pathname.startsWith(base)) return next();
          let path = decodeURIComponent(url.pathname.slice(base.length));
          if (path.endsWith('index.html')) path = path.slice(0, -'index.html'.length);
          const mod = (await server.ssrLoadModule(
            ROUTES_MODULE,
          )) as typeof import('../src/site/routes.ts');
          const all = mod.routes();
          let route = all.find((r) => r.path === path || r.path === `${path}/`);
          let status = 200;
          if (!route) {
            // Only answer for page-like paths; let Vite serve modules and files.
            if (/\.[a-z0-9]+$/i.test(path) && !path.endsWith('.html')) return next();
            route = all.find((r) => r.path === '404.html');
            status = 404;
            if (!route) return next();
          }
          const html = await server.transformIndexHtml(req.url ?? '/', route.render(ctx()));
          res.statusCode = status;
          res.setHeader('content-type', 'text/html; charset=utf-8');
          res.end(html);
        } catch (error) {
          next(error);
        }
      });
    },

    generateBundle() {
      const urls = [...entries.values()]
        .filter((r) => r.sitemap !== false)
        .map((r) => `  <url><loc>${site}${base}${r.path}</loc></url>`);
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`,
      });
      this.emitFile({
        type: 'asset',
        fileName: 'robots.txt',
        source: `User-agent: *\nAllow: /\n\nSitemap: ${site}${base}sitemap.xml\n`,
      });
    },
  };
}
