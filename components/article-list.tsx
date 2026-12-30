'use client';

import Link from 'next/link';
import { useState } from 'react';
import { site } from '@/site.config';
import type { Post } from '@/lib/posts';
import { Art } from './art';
import { CardStrip } from './card-strip';
import { themeOf } from '@/lib/theme';

/** Newest posts, with a section filter and search. Featured posts are on the shelf above until someone filters. */
export function ArticleList({ posts }: { posts: Post[] }) {
  const [category, setCategory] = useState('All');
  const [query, setQuery] = useState('');
  const words = query.trim().toLowerCase();
  const everything = category === 'All' && !words;
  const categories = ['All', ...site.categories.map((c) => c.name).filter((name) => posts.some((p) => p.category === name))];
  const shown = posts.filter((p) =>
    everything ? !p.featured : (category === 'All' || p.category === category) && `${p.title} ${p.description}`.toLowerCase().includes(words));

  return (
    <section id="latest" className="mt-22">
      <h2 className="text-[42px] leading-[1.1] tracking-[-0.02em]">{category === 'All' ? 'Latest articles' : category}</h2>
      <div className="mt-6 mb-7 flex flex-wrap items-center justify-between gap-x-6 gap-y-3.5">
        <div role="group" aria-label="Filter by section" className="flex flex-wrap gap-2">
          {categories.map((c) => (
            <button key={c} data-theme={themeOf(c)} type="button" aria-pressed={c === category} onClick={() => setCategory(c)}
              className={`group flex h-11 items-center gap-2 rounded-[10px] border border-edge px-4 text-[16px] hover:bg-card aria-pressed:text-white ${c === 'All' ? 'aria-pressed:border-ink aria-pressed:bg-ink' : 'aria-pressed:border-accent aria-pressed:bg-accent'}`}>
              {c !== 'All' && <span className="size-2.5 rounded-full bg-accent group-aria-pressed:bg-white" />}
              {c}
            </button>
          ))}
        </div>
        <input type="search" aria-label="Search articles" placeholder="Search articles" value={query} onChange={(e) => setQuery(e.target.value)}
          className="h-11 w-full rounded-[10px] border border-edge bg-white px-3.5 text-[16px] placeholder:text-muted sm:w-60" />
      </div>
      <p role="status" className="sr-only">{everything ? '' : `${shown.length} ${shown.length === 1 ? 'article' : 'articles'} found`}</p>
      {shown.length ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((post, i) => <Card key={post.slug} post={post} big={everything && i === 0} />)}
        </div>
      ) : (
        <p className="rounded-[14px] border border-line px-6 py-10 text-muted">No articles match. Try another word or section.</p>
      )}
    </section>
  );
}

function Card({ post, big }: { post: Post; big: boolean }) {
  return (
    <Link href={`/articles/${post.slug}/`} data-theme={themeOf(post.category)} className={`flex min-w-0 flex-col overflow-hidden rounded-[14px] border border-rim bg-tint hover:border-accent ${big ? 'sm:col-span-2' : ''}`}>
      <CardStrip post={post} />
      <div className={`flex flex-1 flex-col gap-6 p-6 ${big ? 'sm:flex-row' : ''}`}>
        <div className="min-w-0 flex-1">
          <h3 className={`text-balance tracking-[-0.01em] ${big ? 'text-[28px] leading-[1.1] sm:text-[36px]' : 'text-[24px] leading-[1.15]'}`}>{post.title}</h3>
          <p className="mt-2.5 text-[16px] leading-normal text-muted">{post.description}</p>
        </div>
        <Art name={post.art} className={`self-end ${big ? 'w-[150px] sm:w-[230px]' : 'w-[120px]'}`} />
      </div>
    </Link>
  );
}
