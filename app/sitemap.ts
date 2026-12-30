import type { MetadataRoute } from 'next';
import { getPosts } from '@/lib/posts';
import { site } from '@/site.config';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: `${site.url}/` }, ...getPosts().map((p) => ({ url: `${site.url}/articles/${p.slug}/`, lastModified: p.date }))];
}
