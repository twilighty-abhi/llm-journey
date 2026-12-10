import type { APIRoute } from 'astro';
import { getNotes, getExperiments, fmtDay, expNumber, noteSummary, STATUS, SITE } from '../lib/log';

const clean = (s: string) => s.replace(/\s+/g, ' ').trim();

function firstLine(body = ''): string {
  const line = body
    .split('\n')
    .map((l) => l.replace(/^#+\s*/, '').replace(/[*_`>]/g, '').trim())
    .find((l) => l && !l.startsWith('---'));
  if (!line) return '';
  return line.length > 140 ? line.slice(0, 137).trimEnd() + '...' : line;
}

export const GET: APIRoute = async ({ site }) => {
  const base = new URL(site ?? 'https://llm.abhiramnj.com');
  const u = (p: string) => new URL(p, base).href;
  const [notes, experiments] = await Promise.all([getNotes(), getExperiments()]);

  const out: string[] = [];
  out.push(`# ${SITE.title}`, '');
  out.push(`> ${SITE.description} A static lab notebook by ${SITE.author}: experiments with LLMs, plus short daily notes.`, '');

  out.push('## About', '');
  out.push(`- [Why this log exists](${u('/why/')}): what this notebook is and how it is written.`, '');

  out.push('## Experiments', '');
  if (experiments.length === 0) out.push('No experiments published yet.');
  for (const e of experiments) {
    out.push(`- [#${expNumber(experiments, e)} ${clean(e.data.title)}](${u(`/experiments/${e.id}/`)}): ${clean(e.data.summary)} (status: ${STATUS[e.data.status]}, ${fmtDay(e.data.date)})`);
  }
  out.push('');

  out.push('## Daily notes', '');
  if (notes.length === 0) out.push('No daily notes yet.');
  for (const n of notes) {
    const label = clean(n.data.title ?? '') || 'Daily note';
    out.push(`- [${fmtDay(n.id)}: ${label}](${u(`/notes/${n.id}/`)}): ${clean(noteSummary(n))}`);
  }
  out.push('');

  out.push('## Feed', '');
  out.push(`- [RSS feed](${u('/rss.xml')}): all entries, newest first.`);
  out.push(`- [Full content in one file](${u('/llms-full.txt')}): every experiment and note as plain text.`, '');

  return new Response(out.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
