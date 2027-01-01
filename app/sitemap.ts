import type { MetadataRoute } from 'next';
import { getPosts, getSections } from '@/lib/posts';
import { site } from '@/site.config';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${site.url}/` },
    ...getSections().map((s) => ({ url: `${site.url}/${s.path}/` })),
    ...getPosts().map((p) => ({ url: `${site.url}${p.url}`, lastModified: p.date })),
  ];
}
