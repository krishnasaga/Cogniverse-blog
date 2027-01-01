import fs from 'node:fs';
import path from 'node:path';
import GithubSlugger from 'github-slugger';
import matter from 'gray-matter';
import { artNames, type ArtName } from '@/components/art';
import { site } from '@/site.config';

const DIR = path.join(process.cwd(), 'content/posts');

export type Post = {
  slug: string;
  /** Its address within the blog: /section/slug/ */
  url: string;
  title: string;
  /** The line under the title. It holds what would otherwise follow a colon in the title. */
  tagline?: string;
  description: string;
  date: string; // YYYY-MM-DD
  category: string;
  author: string;
  art: ArtName;
  /** Position on the featured shelf, from 1. Leave out for an ordinary post. */
  featured?: number;
  /** Shorter title for the shelf's spine. */
  shortTitle: string;
  /** The PDF that the form at the top of the page sends, by its name in the download service, and its length. */
  download?: { study: string; pages: number };
  draft: boolean;
  sample: boolean;
};
export type Heading = { id: string; text: string };

function read(file: string): Post {
  const slug = file.replace(/\.mdx$/, '');
  const fail = (why: string): never => {
    throw new Error(`content/posts/${file}: ${why}`);
  };
  let data: Record<string, any> = {};
  try {
    data = matter(fs.readFileSync(path.join(DIR, file), 'utf8'), {}).data;
  } catch (e) {
    fail(`the block at the top could not be read. Text with a colon in it needs quotes. (${(e as Error).message})`);
  }
  for (const key of ['title', 'description', 'date', 'category'])
    if (!data[key]) fail(`"${key}" is missing from the block at the top`);
  // YAML turns an unquoted 2026-12-18 into a Date
  const date = data.date instanceof Date ? data.date.toISOString().slice(0, 10) : String(data.date);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date))) fail(`"date" must look like 2026-12-18`);
  const section = site.categories.find((c) => c.name === data.category)
    ?? fail(`"category" must be one of ${site.categories.map((c) => c.name).join(', ')}`);
  const art = data.art ?? 'screen';
  if (!artNames.includes(art)) fail(`"art" must be one of ${artNames.join(', ')}`);
  const { download } = data;
  if (download && !(typeof download.study === 'string' && download.pages > 0)) fail(`"download" must look like { study: access-management, pages: 7 }`);
  return {
    slug, date, art, download, url: `/${section.path}/${slug}/`,
    title: data.title, tagline: data.tagline, description: data.description, category: data.category, author: data.author ?? site.name,
    featured: data.featured, shortTitle: data.shortTitle ?? data.title,
    draft: Boolean(data.draft), sample: Boolean(data.sample),
  };
}

/** Every post, newest first. Drafts show in `npm run dev` only. */
export function getPosts(): Post[] {
  return fs.readdirSync(DIR)
    .filter((f) => f.endsWith('.mdx'))
    .map(read)
    .filter((p) => !p.draft || process.env.NODE_ENV === 'development')
    .sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));
}

/** The sections that have posts, in the order readers see them. */
export function getSections() {
  const posts = getPosts();
  return site.categories.filter((c) => posts.some((p) => p.category === c.name));
}

/** Roughly how many words a post has, code included. */
export function countWords(slug: string): number {
  const { content } = matter(fs.readFileSync(path.join(DIR, `${slug}.mdx`), 'utf8'));
  return content.match(/[\p{L}\p{N}][^\s]*/gu)?.length ?? 0;
}

/** The "## " headings of a post, with the ids that rehype-slug gives them. */
export function getHeadings(slug: string): Heading[] {
  const { content } = matter(fs.readFileSync(path.join(DIR, `${slug}.mdx`), 'utf8'));
  const slugger = new GithubSlugger();
  return content
    .replace(/^(`{3,}|~{3,})[^\n]*\n[\s\S]*?^\1[ \t]*$/gm, '')
    .split('\n')
    .flatMap((line) => {
      const m = /^(#{1,6})\s+(.+?)\s*#*$/.exec(line);
      if (!m) return [];
      const text = m[2].replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/[`*]/g, '');
      const id = slugger.slug(text); // every level counts towards duplicate ids
      return m[1].length === 2 ? [{ id, text }] : [];
    });
}
