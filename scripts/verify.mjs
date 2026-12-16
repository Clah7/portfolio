/**
 * Browser audit of the built site (run `npm run build` first).
 *
 * Serves dist/ under its base the way GitHub Pages does, then for every page
 * at 1440 and 390 px: axe (WCAG 2.1 AA), horizontal page scroll, interactive
 * targets under 44px, Google Fonts requests, [NEEDS DATA] leaks.
 * Then the terminal: intro, commands, Tab completion (and no trap), Esc,
 * reduced motion, no-JS, and the phone keyboard rule.
 * Lighthouse on the homepage and one case study (VERIFY_SKIP_LIGHTHOUSE=1 skips it).
 * Exits 1 on any failure.
 */
import { chromium } from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { dist, serveDist } from './lib/serve-dist.mjs';

const failures = [];
const fail = (msg) => {
  failures.push(msg);
  console.log(`  ✗ ${msg}`);
};
const pass = (msg) => console.log(`  ✓ ${msg}`);

const sitemap = await readFile(join(dist, 'sitemap.xml'), 'utf8');
const server = await serveDist(4321);
const paths = [...sitemap.matchAll(/<loc>[^<]*?(\/[^<]*)<\/loc>/g)].map(
  (m) => new URL(m[1], 'http://x').pathname,
);
paths.push(`${server.base}nowhere/deep/page`); // 404 at depth
const browser = await chromium.launch();

/* ------------------------------------------------------------------ */
console.log('\nPages');
for (const [width, height] of [
  [1440, 900],
  [390, 844],
]) {
  const context = await browser.newContext({
    viewport: { width, height },
    reducedMotion: 'reduce',
  });
  const page = await context.newPage();
  const fonts = [];
  page.on(
    'request',
    (r) => /fonts\.(googleapis|gstatic)\.com/.test(r.url()) && fonts.push(r.url()),
  );
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));

  for (const path of paths) {
    const label = `${path} @${width}`;
    await page.goto(`${server.origin}${path}`, { waitUntil: 'networkidle' });

    const axe = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'])
      .analyze();
    for (const v of axe.violations)
      fail(
        `${label} axe ${v.id}: ${v.help} (${v.nodes
          .map((n) => n.target.join(' '))
          .slice(0, 3)
          .join(', ')})`,
      );

    const scrollW = await page.evaluate(() => document.documentElement.scrollWidth);
    if (scrollW > width) fail(`${label} scrolls horizontally (${scrollW}px)`);

    const small = await page.evaluate(() =>
      [...document.querySelectorAll('a[href], button, input, [tabindex]:not([tabindex="-1"])')]
        .filter((el) => {
          if (el.closest('[inert]') || el.classList.contains('skip-link') || el.id === 'term-input')
            return false;
          const r = el.getBoundingClientRect();
          if (!r.width && !r.height) return false; // not rendered
          return r.height < 44 || r.width < 44;
        })
        .map(
          (el) =>
            `${el.tagName.toLowerCase()} "${(el.textContent ?? '').trim().slice(0, 30)}" ${Math.round(el.getBoundingClientRect().width)}×${Math.round(el.getBoundingClientRect().height)}`,
        ),
    );
    for (const s of small) fail(`${label} target under 44px: ${s}`);

    if ((await page.content()).includes('[NEEDS DATA'))
      fail(`${label} shows a [NEEDS DATA] placeholder`);
  }
  if (fonts.length) fail(`Google Fonts requested at ${width}px`);
  if (errors.length) fail(`page errors at ${width}px: ${errors.join('; ')}`);
  await context.close();
}
if (!failures.length)
  pass(`${paths.length} pages × 2 widths: axe clean, no page scroll, targets ≥ 44px`);

/* ------------------------------------------------------------------ */
console.log('\nTerminal');
{
  const before = failures.length;
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  const home = `${server.origin}${server.base}`;
  await page.goto(home);
  const log = page.locator('#term-log');
  const input = page.locator('#term-input');

  // Intro: the history types itself, then the input gets focus.
  await page.waitForTimeout(800);
  const midIntro = await log.locator('.caret').count();
  if (!midIntro) fail('intro: no typing caret while the intro runs');
  await page.waitForFunction(
    () => !document.documentElement.classList.contains('intro-running'),
    null,
    { timeout: 6000 },
  );
  if ((await log.locator('[data-out]').count()) !== 2)
    fail('intro: whoami and ls output missing afterwards');
  if (!(await input.evaluate((el) => el === document.activeElement)))
    fail('intro: input not focused after the intro');

  const runCmd = async (text) => {
    await input.fill(text);
    await input.press('Enter');
  };

  await runCmd('help');
  if (!(await log.locator('dl.help').count())) fail('help: no help list');

  await runCmd('frobnicate');
  const unknown = log.locator('.line--cmd').last().locator('.syn-cmd--unknown');
  if ((await unknown.textContent()) !== 'frobnicate') fail('unknown verb not red');
  if (!(await log.getByText('zsh: command not found: frobnicate').count()))
    fail('unknown: no "command not found"');

  await runCmd('open');
  if (!(await log.getByText('open: which project? Try open krops.').count()))
    fail('open with no project: wrong message');

  // Tab completes "open kr" → "open krops ".
  await input.fill('open kr');
  if (
    (await page.locator('#term-hint').textContent()) !== 'Press Tab to complete krops, then Enter.'
  )
    fail('hint: completion text wrong');
  await input.press('Tab');
  if ((await input.inputValue()) !== 'open krops ')
    fail(`Tab completion gave "${await input.inputValue()}"`);

  // Esc clears.
  await input.press('Escape');
  if ((await input.inputValue()) !== '') fail('Esc did not clear the input');

  // Tab with nothing to complete moves focus on (no keyboard trap).
  await input.fill('zzz');
  await input.press('Tab');
  if (await input.evaluate((el) => el === document.activeElement))
    fail('Tab with no completion kept focus (trap)');

  // Up arrow recalls history.
  await input.focus();
  await input.fill('');
  await input.press('ArrowUp');
  if ((await input.inputValue()) !== 'open') fail('ArrowUp did not recall the last command');

  await runCmd('clear');
  if (await log.locator(':scope > *').count()) fail('clear left lines');

  // Opening a project navigates after 400ms.
  await runCmd('open work/mdaq/');
  await page
    .waitForURL('**/work/mdaq/', { timeout: 3000 })
    .catch(() => fail('open work/mdaq/ did not navigate'));

  // Typing presses the matching key.
  await page.goto(home);
  await page.waitForFunction(() => !document.documentElement.classList.contains('intro-running'));
  await input.focus();
  await page.keyboard.down('q');
  const pressed = await page.locator('[data-key="q"].is-pressed').count();
  await page.keyboard.up('q');
  if (!pressed) fail('typing q did not press the Q key');

  // Keyboard shortcuts are real links in K B E M A C R order.
  const order = await page
    .locator('#keyboard a.key')
    .evaluateAll((els) => els.map((e) => e.textContent?.trim()[0]));
  if (order.join('') !== 'KBEMACR') fail(`shortcut key order is ${order.join('')}`);
  await context.close();

  // Reduced motion: no intro, history there at once.
  const rm = await browser.newContext({ reducedMotion: 'reduce' });
  const rmPage = await rm.newPage();
  await rmPage.goto(home);
  if (await rmPage.evaluate(() => document.documentElement.classList.contains('intro-pending')))
    fail('reduced motion: intro still pending');
  if ((await rmPage.locator('#term-log [data-out]').count()) !== 2)
    fail('reduced motion: history missing');
  await rm.close();

  // No JS: static history, no input, links work.
  const nojs = await browser.newContext({ javaScriptEnabled: false });
  const njPage = await nojs.newPage();
  await njPage.goto(home);
  if (!(await njPage.locator('#term-log .whoami__name').isVisible()))
    fail('no-JS: whoami output hidden');
  if (await njPage.locator('#term-input').isVisible()) fail('no-JS: input shown');
  await nojs.close();

  // Phones: 3D keyboard is decoration, the 2D grid is visible.
  const phone = await browser.newContext({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  });
  const phPage = await phone.newPage();
  await phPage.goto(home);
  if (
    !(await phPage
      .locator('#keyboard')
      .evaluate((el) => el.inert && el.getAttribute('aria-hidden') === 'true'))
  )
    fail('phone: keyboard not inert/aria-hidden');
  if (!(await phPage.locator('.keygrid').isVisible())) fail('phone: keycap grid hidden');
  if (await phPage.locator('#term-input').evaluate((el) => el === document.activeElement))
    fail('phone: input auto-focused (pops the keyboard)');
  await phone.close();

  if (failures.length === before)
    pass(
      'intro, help, unknown, open, Tab completion, no trap, Esc, history, clear, navigation, key press, shortcut order, reduced motion, no-JS, phone',
    );
}

/* ------------------------------------------------------------------ */
if (!process.env.VERIFY_SKIP_LIGHTHOUSE) {
  console.log('\nLighthouse (mobile)');
  const { default: lighthouse } = await import('lighthouse');
  const lhBrowser = await chromium.launch({ args: ['--remote-debugging-port=9333'] });
  for (const path of ['', 'work/krops/']) {
    const result = await lighthouse(`${server.origin}${server.base}${path}`, {
      port: 9333,
      output: 'json',
      logLevel: 'error',
      onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'],
    });
    const c = result.lhr.categories;
    const score = (k) => Math.round(c[k].score * 100);
    const line = `/${path}: performance ${score('performance')}, accessibility ${score('accessibility')}, best practices ${score('best-practices')}, SEO ${score('seo')}`;
    if (score('accessibility') < 100 || score('performance') < 85) fail(line);
    else pass(line);
  }
  await lhBrowser.close();
}

await browser.close();
await server.close();
console.log(failures.length ? `\n${failures.length} failure(s).` : '\nAll checks passed.');
process.exit(failures.length ? 1 : 0);
