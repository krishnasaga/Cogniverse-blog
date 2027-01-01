'use client';

import Link from 'next/link';
import { useState } from 'react';
import { site } from '@/site.config';
import type { Post } from '@/lib/posts';
import { Art } from './art';
import { Author } from './author';
import { CardStrip } from './card-strip';
import { themeOf } from '@/lib/theme';

type Section = (typeof site.categories)[number];

/**
 * Newest posts, with links to the sections and search. On a section's own page, `section` narrows it to that section.
 * On the home page, featured posts are on the shelf above until someone searches.
 */
export function ArticleList({ posts, sections, section }: { posts: Post[]; sections: Section[]; section?: Section }) {
  const [query, setQuery] = useState('');
  const words = query.trim().toLowerCase();
  const everything = !section && !words;
  const Title = section ? 'h1' : 'h2';
  const tabs = [{ name: 'All', href: '/' }, ...sections.map((s) => ({ name: s.name, href: `/${s.path}/` }))];
  const shown = posts.filter((p) =>
    everything ? !p.featured : (!section || p.category === section.name) && `${p.title} ${p.description}`.toLowerCase().includes(words));

  return (
    <section id="latest" className={section ? '' : 'mt-22'}>
      <Title className={section ? 'text-[clamp(46px,6vw,76px)] leading-[1.02] tracking-[-0.025em]' : 'text-[42px] leading-[1.1] tracking-[-0.02em]'}>{section?.name ?? 'Latest articles'}</Title>
      {section && <p className="mt-5 mb-10 max-w-[34em] text-[21px] leading-[1.45] text-muted">{section.intro}</p>}
      <div className="mt-6 mb-7 flex flex-wrap items-center justify-between gap-x-6 gap-y-3.5">
        <nav aria-label="Sections" className="flex flex-wrap gap-2">
          {tabs.map(({ name, href }) => (
            <Link key={name} href={href} aria-current={name === (section?.name ?? 'All') ? 'page' : undefined}
              className="flex h-11 items-center rounded-[10px] border border-edge px-4 text-[16px] hover:bg-card aria-[current=page]:border-brand aria-[current=page]:bg-brand aria-[current=page]:text-white">
              {name}
            </Link>
          ))}
        </nav>
        <input type="search" aria-label="Search articles" placeholder="Search articles" value={query} onChange={(e) => setQuery(e.target.value)}
          className="h-11 w-full rounded-[10px] border border-edge bg-white px-3.5 text-[16px] placeholder:text-muted sm:w-60" />
      </div>
      <p role="status" className="sr-only">{words ? `${shown.length} ${shown.length === 1 ? 'article' : 'articles'} found` : ''}</p>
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
    <Link href={post.url} data-theme={themeOf(post.category)} className={`flex min-w-0 flex-col overflow-hidden rounded-[14px] border border-line bg-card hover:border-ink ${big ? 'sm:col-span-2' : ''}`}>
      <CardStrip post={post} />
      <div className={`flex flex-1 flex-col gap-6 p-6 ${big ? 'sm:flex-row' : ''}`}>
        <div className="min-w-0 flex-1">
          <h3 className={`text-balance tracking-[-0.01em] ${big ? 'text-[28px] leading-[1.1] sm:text-[36px]' : 'text-[24px] leading-[1.15]'}`}>{post.title}</h3>
          <p className="mt-2.5 text-[16px] leading-normal text-muted">{post.description}</p>
          <Author name={post.author} className="mt-3" />
        </div>
        <Art name={post.art} className={`self-end ${big ? 'w-[150px] sm:w-[230px]' : 'w-[120px]'}`} />
      </div>
    </Link>
  );
}
