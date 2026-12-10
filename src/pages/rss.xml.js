import rss from '@astrojs/rss';
import { getNotes, getExperiments, fmtDay, toDate, SITE } from '../lib/log';

export async function GET(context) {
  const notes = (await getNotes()).map((n) => ({
    title: n.data.title ?? `Notes, ${fmtDay(n.id)}`,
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
