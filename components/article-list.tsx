'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useState } from 'react';
import { site } from '@/site.config';
import type { Post } from '@/lib/posts';
import { Art } from './art';
import { Author } from './author';
import { CardStrip } from './card-strip';
import { readLabel, themeOf } from '@/lib/theme';

type Section = (typeof site.categories)[number];

/**
 * Newest posts, with a section filter and search. Each section has its own address, and the address sets the filter.
 * Featured posts are on the shelf above until someone filters.
 */
export function ArticleList({ posts, sections }: { posts: Post[]; sections: Section[] }) {
  const { section: path } = useParams();
  const section = sections.find((s) => s.path === path);
  const [query, setQuery] = useState('');
  const words = query.trim().toLowerCase();
  const everything = !section && !words;
  const tabs = [{ name: 'All', href: '/' }, ...sections.map((s) => ({ name: s.name, href: `/${s.path}/` }))];
  const shown = posts.filter((p) =>
    everything ? !p.featured : (!section || p.category === section.name) && `${p.title} ${p.description}`.toLowerCase().includes(words));

  // The minimum height keeps a short list from shortening the page, which would move the filters on the screen
  return (
    <section id="latest" className="mt-22 min-h-[calc(100vh-320px)]">
      <h2 className="text-[42px] leading-[1.1] tracking-[-0.02em]">{section?.name ?? 'Latest articles'}</h2>
      <div className="mt-6 mb-7 flex flex-wrap items-center justify-between gap-x-6 gap-y-3.5">
        <nav aria-label="Filter by section" className="flex flex-wrap gap-2">
          {tabs.map(({ name, href }) => (
            <Link key={name} href={href} scroll={false} aria-current={name === (section?.name ?? 'All') ? 'page' : undefined}
              className="flex h-11 items-center rounded-[10px] border border-edge px-4 text-[16px] hover:bg-card aria-[current=page]:border-brand aria-[current=page]:bg-brand aria-[current=page]:text-white">
              {name}
            </Link>
          ))}
        </nav>
        <input type="search" aria-label="Search articles" placeholder="Search articles" value={query} onChange={(e) => setQuery(e.target.value)}
          className="h-11 w-full rounded-[10px] border border-edge bg-white px-3.5 text-[16px] placeholder:text-muted sm:w-60" />
      </div>
      <p role="status" className="sr-only">{everything ? '' : `${shown.length} ${shown.length === 1 ? 'article' : 'articles'} found`}</p>
      {shown.length ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
          {shown.map((post, i) => <Card key={post.slug} post={post} big={i === 0} />)}
        </div>
      ) : (
        <p className="rounded-[14px] border border-line px-6 py-10 text-muted">No articles match. Try another word or section.</p>
      )}
    </section>
  );
}

function Card({ post, big }: { post: Post; big: boolean }) {
  return (
    <Link href={post.url} data-theme={themeOf(post.category)} className={`pressable group flex min-w-0 flex-col overflow-hidden rounded-[14px] border border-line bg-card hover:border-ink ${big ? 'sm:col-span-2' : ''}`}>
      <CardStrip post={post} />
      <div className="flex flex-1 flex-col gap-6 p-6">
        <div className="min-w-0 flex-1">
          <h3 className={`text-balance tracking-[-0.01em] ${big ? 'text-[28px] leading-[1.1] sm:text-[36px]' : 'text-[24px] leading-[1.15]'}`}>{post.title}</h3>
          <p className="mt-2.5 text-[16px] leading-normal text-muted">{post.description}</p>
          <Author name={post.author} className="mt-3" />
        </div>
        <div className="flex flex-wrap-reverse items-start justify-between gap-4">
          {/* Looks like a button, but the whole card is the link */}
          <span className="inline-flex h-11 items-center gap-2 rounded-[10px] border border-brand bg-white px-4 text-[16px] font-semibold whitespace-nowrap text-brand group-hover:bg-brand group-hover:text-white group-active:bg-brand group-active:text-white">
            {readLabel(post.category)}
            <svg viewBox="0 0 16 16" aria-hidden="true" className="size-4 fill-none stroke-current stroke-2"><path d="M2 8h11M8.5 3.5 13 8l-4.5 4.5" /></svg>
          </span>
          <Art name={post.art} className={`ml-auto ${big ? 'w-[120px] sm:w-[210px]' : 'w-[120px]'}`} />
        </div>
      </div>
    </Link>
  );
}
