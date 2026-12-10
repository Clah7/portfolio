# Darren Christian Liharja: portfolio

The portfolio of **Darren Christian Liharja**, a product-minded iOS engineer open to iOS engineering and product management roles.

The whole site is a terminal session. Under it sits a model of Darren's own keyboard, a Krush65. On load the keyboard types `whoami` and `ls work/`. After that, visitors can type commands (`help`, `open krops`) or just click: every case study is at most two clicks away without typing.

Built with [Vite](https://vite.dev) and TypeScript. Pages are rendered to static HTML at build time (no framework) and styled with plain CSS custom properties. Deployed to GitHub Pages.

## Run it locally

Requires Node 22.22 or newer.

```sh
npm install
npm run dev       # http://localhost:5173/portfolio/
```

| Script            | What it does                                                                                                                                                                |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run dev`     | Dev server. Facts that are still missing show as yellow `[NEEDS DATA: …]`                                                                                                   |
| `npm run build`   | Type-check, then a production build into `dist/` (missing facts are left out)                                                                                               |
| `npm run preview` | Serve the built site                                                                                                                                                        |
| `npm run check`   | Type-check, then list the facts still missing                                                                                                                               |
| `npm run format`  | Prettier                                                                                                                                                                    |
| `npm run verify`  | Browser audit of the last build: axe on every page, 44px targets, the terminal's behaviour, reduced motion, no-JS, Lighthouse. First run: `npx playwright install chromium` |

The site is served under `/portfolio/` locally too, so it behaves exactly like the GitHub Pages deploy.

## Commands in the terminal

`help`, `ls`, `whoami`, `open <project>` (also `cd`, `cat`, or just the name), `about`, `contact`, `resume`, `clear`. Tab completes a command or project name when there is something to complete; otherwise it moves focus as usual. Esc clears the line, and ↑/↓ go through history.

## Edit the content

- **Case studies:** `src/content/work.ts`, one object per project, in the order "next case study" walks them. The sections follow Challenge-Based Learning: challenge (Engage), what we learned + decisions (Investigate), how it works (Act), what I built, result.
- **Experience, community, honors:** `src/content/more.ts`.
- **Name, About, contact:** `src/content/site.ts`. The resume is the file `public/resume.pdf`.
- **Media:** `public/records/<slug>/` (WebP).

Never invent facts. When something is unknown, write `needs('what is missing')`: dev shows it in yellow, and production leaves out that row, line or section. `npm run check` lists them all.

## Project layout

```
build/pages-plugin.ts   renders the routes to static HTML (dev and build)
src/
  site/                 page templates: layout, home, case study, figures, keyboard, routes (404, old-URL redirects)
  content/              site.ts, work.ts, more.ts, types.ts
  scripts/              commands (pure), terminal (intro, input, history), keyboard (key presses)
  styles/               tokens.css, main.css, keyboard.css, case.css
  lib/html.ts           html template tag, url() for the base path, missing-fact helpers
public/                 media, fonts (Martian Mono, OFL), resume.pdf, favicon
scripts/                check-placeholders, verify, lib/serve-dist
```

## Deploy

Pushing to `main` deploys to GitHub Pages through `.github/workflows/deploy.yml` (it builds with `npm run build`, then publishes with `actions/upload-pages-artifact` and `actions/deploy-pages`). You can also run it by hand from the Actions tab.

**One-time setup:** in the GitHub repo, go to **Settings → Pages → Build and deployment → Source** and choose **GitHub Actions**.

`vite.config.ts` works out the base path and site URL from the repo name:

- repo `Clah7.github.io` → served at `https://clah7.github.io/`
- any other repo (this one is `portfolio`) → served at `https://clah7.github.io/portfolio/`

`BASE_PATH` and `SITE_URL` override both (e.g. for a custom domain: add `public/CNAME`, then set `BASE_PATH: /` and `SITE_URL` on the build step). Old links of the form `/records/<slug>/` redirect to `/work/<slug>/`.

## Roadmap

| Phase | What gets built                                                                                     | Status |
| ----- | --------------------------------------------------------------------------------------------------- | ------ |
| 1     | Static HTML/CSS for `/` and every `/work/<project>`: tokens, tab bar, history, Work, About, Contact | Done   |
| 2     | Terminal JS: input, commands, Tab completion, hint, the intro, reduced motion                       | Done   |
| 3     | CSS keyboard wired to typing and shortcut keys, phone keycap grid, View Transitions                 | Done   |
| 4     | The real Krush65 as a 3D model (three.js, lazy-loaded), optional switch sounds (off by default)     |        |
