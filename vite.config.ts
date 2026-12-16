import { defineConfig } from 'vite';
import { pages } from './build/pages-plugin.ts';

/*
 * GitHub Pages serves a user site (<owner>.github.io) from "/" and any other
 * repo from "/<repo>/". GITHUB_REPOSITORY is set inside GitHub Actions; locally
 * we fall back to this repo so dev and preview mirror production.
 * BASE_PATH and SITE_URL override both (e.g. for a custom domain: BASE_PATH=/).
 */
const [owner = 'Clah7', repo = 'portfolio'] = (
  process.env.GITHUB_REPOSITORY ?? 'Clah7/portfolio'
).split('/');
const isUserSite = repo.toLowerCase() === `${owner.toLowerCase()}.github.io`;
const site = process.env.SITE_URL ?? `https://${owner.toLowerCase()}.github.io`;
const basePath = process.env.BASE_PATH ?? (isUserSite ? '/' : `/${repo}/`);
const base = basePath.endsWith('/') ? basePath : `${basePath}/`;

export default defineConfig({
  base,
  appType: 'mpa',
  plugins: [pages({ site })],
  build: {
    // Small site: inline nothing extra, but keep CSS in one file per page group.
    assetsInlineLimit: 0,
    target: 'es2022',
  },
});
