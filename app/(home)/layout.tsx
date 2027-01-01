import type { ReactNode } from 'react';
import { ArticleList } from '@/components/article-list';
import { Shelf } from '@/components/shelf';
import { Signal } from '@/components/signal';
import { getPosts, getSections } from '@/lib/posts';
import { site } from '@/site.config';

/**
 * The home page, at / and at each section's address. It is a layout so that picking a section changes the address and the list
 * of articles, and leaves everything else in place.
 */
export default function HomeLayout({ children }: { children: ReactNode }) {
  const posts = getPosts();
  const featured = posts.filter((p) => p.featured).sort((a, b) => a.featured! - b.featured!);
  const jump = 'py-2 font-serif text-[18px] hover:underline';
  return (
    <div data-wide className="wrap pt-16 pb-24">
      <div className="grid items-start gap-10 lg:grid-cols-[200px_minmax(0,1fr)] lg:gap-22">
        <aside className="text-[16px]">
          <p id="about" className="text-muted">{site.about}</p>
          <nav aria-label="On this page" className="mt-8 hidden flex-col border-t border-line pt-3 lg:flex">
            {featured.length > 0 && <a href="#start" className={jump}>Start here</a>}
            <a href="#latest" className={jump}>Latest articles</a>
            <a href="#follow" className={jump}>Follow</a>
          </nav>
        </aside>
        <div className="min-w-0">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between sm:gap-8">
            <h1 className="text-[clamp(46px,6vw,76px)] leading-[1.02] tracking-[-0.025em] text-balance">{site.tagline}</h1>
            <Signal className="w-32 shrink-0 sm:w-44 lg:w-36 xl:w-50" />
          </div>
          <p className="mt-5 mb-14 max-w-[34em] text-[21px] leading-[1.45] text-muted">{site.intro}</p>
          {featured.length > 0 && <Shelf posts={featured} />}
        </div>
      </div>
      <ArticleList posts={posts} sections={getSections()} />
      {children}
    </div>
  );
}
