/**
 * Lists every fact still marked needs(…) (shown as [NEEDS DATA: …] in dev,
 * left out of production). A report, not a failure: the site builds without
 * them. Also fails if a production page still contains "[NEEDS DATA", which
 * would mean a placeholder leaked past shown()/txt().
 */
import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { createServer } from 'vite';

const server = await createServer({
  server: { middlewareMode: true },
  appType: 'custom',
  logLevel: 'error',
});
let leaked = 0;
try {
  const { work } = await server.ssrLoadModule('/src/content/work.ts');
  const found = [];
  const walk = (value, where) => {
    if (value && typeof value === 'object') {
      if ('missing' in value) return found.push(`${where}: ${value.missing}`);
      if (value.kind === 'slot') return found.push(`${where}: image (${value.needs})`);
      for (const v of Object.values(value)) walk(v, where);
    }
  };
  for (const w of work) walk(w, `work/${w.slug}`);

  console.log(
    found.length ? `Still needed (${found.length}), hidden in production:` : 'No missing facts.',
  );
  for (const line of found) console.log(`  - ${line}`);

  // Production output must have none.
  const dist = join(process.cwd(), 'dist');
  const files = await readdir(dist, { recursive: true }).catch(() => []);
  for (const f of files.filter((f) => f.endsWith('.html'))) {
    const html = await readFile(join(dist, f), 'utf8');
    if (html.includes('[NEEDS DATA')) {
      leaked++;
      console.error(`  ✗ dist/${f} contains a [NEEDS DATA] placeholder`);
    }
  }
  if (!files.length)
    console.log('(No dist/ yet: run npm run build to check the production output.)');
} finally {
  await server.close();
}
process.exit(leaked ? 1 : 0);
