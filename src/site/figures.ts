/** Figures in case studies: screens, stills, pipelines, charts and the missing-image slot. */
import { html, url, type Ctx, type Html } from '../lib/html.ts';
import type { Figure, Shot } from '../content/types.ts';

const frame = (label: string, body: Html, caption?: Html, cls = '') =>
  html`<figure class="fig ${cls}"><div class="fig__bar" aria-hidden="true">${label}</div><div class="fig__body">${body}</div>${caption ? html`<figcaption class="fig__caption">${caption}</figcaption>` : ''}</figure>`;

const img = (ctx: Ctx, s: Shot, eager = false) =>
  html`<img src="${url(ctx, s.src)}" alt="${s.alt}" width="${s.width}" height="${s.height}" ${eager ? html`fetchpriority="high"` : html`loading="lazy"`} decoding="async" />`;

export function figure(ctx: Ctx, f: Figure, hero = false): Html {
  switch (f.kind) {
    case 'screens':
      return frame(
        f.label,
        html`<ul class="shots shots--${f.device}" role="list">${f.shots.map(
          (s, i) =>
            html`<li class="shot">${img(ctx, s, hero && i === 0)}${s.caption ? html`<span class="shot__caption">${s.caption}</span>` : ''}</li>`,
        )}</ul>`,
        undefined,
        'fig--screens',
      );
    case 'image':
      return frame(
        f.label,
        img(ctx, f.shot, hero),
        f.shot.caption ? html`# ${f.shot.caption}` : undefined,
        'fig--image',
      );
    case 'pipeline':
      return frame(
        f.label,
        html`<ol class="pipe" role="list">${f.steps.map(
          (step, i) =>
            html`<li class="pipe__step">${i > 0 ? html`<span class="pipe__bar" aria-hidden="true">| </span>` : ''}${step}</li>`,
        )}</ol>`,
        html`# ${f.caption}`,
        'fig--pipe',
      );
    case 'chart': {
      const max = Math.max(...f.series.map((s) => s.value));
      return frame(
        f.label,
        html`<p class="chart__title">${f.title} <span class="chart__metric">(${f.metric})</span></p><dl class="chart">${f.series.map(
          (s) =>
            html`<div class="chart__row"><dt>${s.label}</dt><dd><span class="chart__bar" style="--w:${((s.value / max) * 100).toFixed(1)}%" aria-hidden="true"></span><span class="chart__value">${s.value.toFixed(3)}</span></dd></div>`,
        )}</dl>`,
        f.note ? html`# ${f.note}` : undefined,
        'fig--chart',
      );
    }
    case 'slot':
      // Production builds never show a stand-in image.
      if (ctx.prod) return html``;
      return html`<figure class="slot"><span class="slot__name">${f.filename}</span><span class="needs-data">[NEEDS DATA: ${f.needs}]</span></figure>`;
  }
}
