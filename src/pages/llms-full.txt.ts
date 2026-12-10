import type { APIRoute } from 'astro';
import { getNotes, getExperiments, fmtDay, expNumber, STATUS, SITE } from '../lib/log';

const list = (a: string[]) => (a.length ? a.join(', ') : 'none');

export const GET: APIRoute = async ({ site }) => {
  const base = new URL(site ?? 'https://llm.abhiramnj.com');
  const u = (p: string) => new URL(p, base).href;
  const [notes, experiments] = await Promise.all([getNotes(), getExperiments()]);

  const out: string[] = [];
  out.push(`# ${SITE.title}`, '');
  out.push(`> ${SITE.description}`, '');
  out.push(`${SITE.title} is a lab notebook by ${SITE.author} at ${u('/')}. It records experiments with large language models (hypothesis, runs, verdict, including failures) and short daily notes. About page: ${u('/why/')}. Feed: ${u('/rss.xml')}. Index: ${u('/llms.txt')}.`, '');
  out.push('---', '', '# Experiments', '');
  if (experiments.length === 0) out.push('No experiments published yet.', '');
  for (const e of experiments) {
    const d = e.data;
    out.push(`## #${expNumber(experiments, e)} ${d.title}`, '');
    out.push(`URL: ${u(`/experiments/${e.id}/`)}`);
    out.push(`Date: ${fmtDay(d.date)}`);
    out.push(`Status: ${STATUS[d.status]}`);
    out.push(`Summary: ${d.summary}`);
    if (d.hypothesis) out.push(`Hypothesis: ${d.hypothesis}`);
    if (d.verdict) out.push(`Verdict: ${d.verdict}`);
    out.push(`Tags: ${list(d.tags)}`);
    out.push(`Models: ${list(d.models)}`);
    if (d.link) out.push(`Link: ${d.link}`);
    out.push('', (e.body ?? '').trim(), '', '---', '');
  }
  out.push('# Daily notes', '');
  if (notes.length === 0) out.push('No daily notes yet.', '');
  for (const n of notes) {
    out.push(`## ${n.id}${n.data.title ? `: ${n.data.title}` : ''}`, '');
    out.push(`URL: ${u(`/notes/${n.id}/`)}`);
    out.push(`Date: ${fmtDay(n.id)}`);
    out.push(`Tags: ${list(n.data.tags)}`);
    out.push(`Models: ${list(n.data.models)}`);
    out.push('', (n.body ?? '').trim(), '', '---', '');
  }
  return new Response(out.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
