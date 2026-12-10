import rss from '@astrojs/rss';
import { getNotes, getExperiments, fmtDay, toDate, noteSummary, SITE } from '../lib/log';

export async function GET(context) {
  const notes = (await getNotes()).map((n) => ({
    title: n.data.title ?? `Notes, ${fmtDay(n.id)}`,
    description: noteSummary(n),
    pubDate: toDate(n.id),
    link: `/notes/${n.id}/`,
    categories: n.data.tags,
  }));
  const experiments = (await getExperiments()).map((e) => ({
    title: e.data.title,
    description: e.data.summary,
    pubDate: e.data.date,
    link: `/experiments/${e.id}/`,
    categories: e.data.tags,
  }));
  return rss({
    title: SITE.title,
    description: SITE.description,
    site: context.site,
    items: [...notes, ...experiments].sort((a, b) => b.pubDate - a.pubDate),
  });
}
