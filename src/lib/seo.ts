import { SITE } from './log';

export const AUTHOR = {
  '@type': 'Person',
  name: SITE.author,
  url: 'https://abhiramnj.com',
  sameAs: ['https://github.com/twilighty-abhi', 'https://x.com/TwilightyAbhi'],
};

export const abs = (path: string, site: URL | string) => new URL(path, site).href;

export function breadcrumbs(site: URL | string, trail: [string, string][]) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: trail.map(([name, path], i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name,
      item: abs(path, site),
    })),
  };
}

interface ArticleInput {
  site: URL | string;
  path: string;
  title: string;
  description: string;
  image: string;
  published: Date;
  tags?: string[];
  about?: string[];
}
export function article({ site, path, title, description, image, published, tags = [], about = [] }: ArticleInput) {
  return {
    '@type': 'BlogPosting',
    headline: title,
    description,
    url: abs(path, site),
    mainEntityOfPage: abs(path, site),
    image: abs(image, site),
    datePublished: published.toISOString(),
    dateModified: published.toISOString(),
    author: AUTHOR,
    publisher: { '@type': 'Person', name: SITE.author, url: 'https://abhiramnj.com' },
    isPartOf: { '@type': 'Blog', name: SITE.title, url: abs('/', site) },
    inLanguage: 'en',
    keywords: tags.join(', ') || undefined,
    about: about.length ? about.map((name) => ({ '@type': 'Thing', name })) : undefined,
  };
}

export function website(site: URL | string) {
  return [
    {
      '@type': 'WebSite',
      name: SITE.title,
      url: abs('/', site),
      description: SITE.description,
      inLanguage: 'en',
      author: AUTHOR,
    },
    { '@type': 'Blog', name: SITE.title, url: abs('/', site), description: SITE.description, author: AUTHOR },
  ];
}
