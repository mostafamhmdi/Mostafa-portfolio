import rss from '@astrojs/rss';
import type { APIRoute } from 'astro';
import { getAllPublishedPosts, uniqueStrings } from '../lib/blog';

const FALLBACK_SITE = 'https://mostafamohammadi.ir';

export const GET: APIRoute = async (context) => {
  const posts = await getAllPublishedPosts();
  const site = context.site ?? new URL(FALLBACK_SITE);

  return rss({
    title: 'Mostafa Mohammadi — Writing & Open Datasets',
    description:
      'Technical deep dives on production Persian NLP, plus open-source datasets and models by Mostafa Mohammadi.',
    site,
    items: posts.map((entry) => {
      const { data } = entry;
      const isDataset = data.postType === 'dataset';
      const resourceKind =
        isDataset && data.dataset?.resourceKind === 'model' ? 'Model' : 'Dataset';
      return {
        title: data.title,
        description: data.description,
        pubDate: data.pubDate,
        link: `/${data.lang}/blog/${data.slugKey}/`,
        author: 'Mostafa Mohammadi',
        categories: uniqueStrings([
          isDataset ? resourceKind : 'Article',
          ...data.tags,
        ]),
      };
    }),
    customData: '<language>en</language>',
  });
};
