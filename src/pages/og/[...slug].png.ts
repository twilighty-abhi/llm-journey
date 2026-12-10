import type { APIRoute, GetStaticPaths } from 'astro';
import { noteSummary, getNotes, getExperiments, expNumber, fmtDay, STATUS } from '../../lib/log';
import { renderCard, STATUS_COLOR, type CardInput } from '../../lib/og';

export const getStaticPaths = (async () => {
  const notes = await getNotes();
  const exps = await getExperiments();

  const paths: { params: { slug: string }; props: { card: CardInput } }[] = [
    {
      params: { slug: 'default' },
      props: { card: { kicker: 'LLM LOG', title: 'LLM log', body: 'Lab notebook of LLM experiments: hypotheses, runs, results, and the failures too.' } },
    },
    {
      params: { slug: 'why' },
      props: { card: { kicker: 'LLM LOG · WHY', title: 'Why I keep this log', body: 'A public lab notebook: what I tried, what happened, and what I would do next.' } },
    },
  ];

  for (const n of notes) {
    const date = fmtDay(n.id);
    paths.push({
      params: { slug: `notes/${n.id}` },
      props: { card: { kicker: `DAILY NOTE · ${date}`, title: n.data.title?.trim() || `Daily note, ${date}`, body: noteSummary(n, 180) } },
    });
  }

  for (const e of exps) {
    const status = STATUS[e.data.status];
    paths.push({
      params: { slug: `experiments/${e.id}` },
      props: {
        card: {
          kicker: `EXPERIMENT #${expNumber(exps, e)}`,
          kickerTail: status,
          tailColor: STATUS_COLOR[e.data.status],
          title: e.data.title,
          body: e.data.verdict?.trim() || e.data.summary,
        },
      },
    });
  }
  return paths;
}) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ props }) => {
  const png = await renderCard(props.card as CardInput);
  return new Response(png, { headers: { 'Content-Type': 'image/png' } });
};
