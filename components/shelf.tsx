'use client';

import Link from 'next/link';
import { useState } from 'react';
import type { Post } from '@/lib/posts';
import { Art } from './art';
import { Author } from './author';
import { CardStrip } from './card-strip';
import { readLabel, themeOf } from '@/lib/theme';

/** Featured posts: one open card, the rest as spines. The spines turn into rows on a phone. */
export function Shelf({ posts }: { posts: Post[] }) {
  const [open, setOpen] = useState(posts[0]?.slug);
  return (
    <section id="start" aria-label="Start here" className="flex flex-col gap-2.5 sm:min-h-[400px] sm:flex-row">
      {posts.map((post) =>
        post.slug === open ? (
          <article key={post.slug} data-theme={themeOf(post.category)} className="group relative flex min-w-0 flex-1 flex-col overflow-hidden rounded-[14px] border border-line bg-card hover:border-edge active:border-ink">
            <CardStrip post={post} />
            <div className="flex flex-1 flex-col gap-6 p-6 sm:flex-row sm:p-8">
              <div className="flex min-w-0 flex-col items-start sm:flex-[1_1_280px]">
                <h2 className="text-[clamp(30px,3.2vw,40px)] leading-[1.08] tracking-[-0.018em]">{post.title}</h2>
                {post.tagline && <p className="mt-2.5 font-serif text-[21px] leading-[1.3] text-balance">{post.tagline}</p>}
                <p className="mt-3.5 text-muted">{post.description}</p>
                <Author name={post.author} className="mt-3.5 mb-6" />
                <Link href={post.url} aria-label={`${readLabel(post.category)}: ${post.title}`}
                  className="rounded-[10px] bg-brand px-5 py-[11px] text-[16px] font-semibold text-white after:absolute after:inset-0 group-hover:bg-brand-deep sm:mt-auto">
                  {readLabel(post.category)}
                </Link>
              </div>
              <Art name={post.art} className="w-[190px] self-end sm:w-[210px] sm:min-w-0 sm:shrink" />
            </div>
          </article>
        ) : (
          <button key={post.slug} data-theme={themeOf(post.category)} type="button" onClick={() => setOpen(post.slug)} aria-label={`Show featured article: ${post.title}`}
            className="flex h-13 flex-none items-center justify-between gap-4 rounded-md border border-line bg-card hover:border-ink px-5 font-serif text-[19px] font-medium transition-[width] motion-reduce:transition-none sm:h-auto sm:w-15 sm:flex-col sm:px-0 sm:py-5 sm:hover:w-17">
            <span className="truncate sm:max-h-[300px] sm:[writing-mode:vertical-rl]">{post.shortTitle}</span>
            <Art name={post.art} className="w-10 flex-none" />
          </button>
        ),
      )}
    </section>
  );
}
