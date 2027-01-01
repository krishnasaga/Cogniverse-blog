import type { Metadata } from 'next';
import Link from 'next/link';
import { Art } from '@/components/art';
import { Author } from '@/components/author';
import { CaseStudyForm } from '@/components/case-study-form';
import { LedProgress } from '@/components/led-progress';
import { longDate } from '@/lib/date';
import { themeOf } from '@/lib/theme';
import { countWords, getHeadings, getPosts } from '@/lib/posts';

type Props = { params: Promise<{ section: string; slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => getPosts().map(({ url, slug }) => ({ section: url.split('/')[1], slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = getPosts().find((p) => p.slug === slug)!;
  const { url } = post;
  return {
    title: post.title,
    description: post.description,
    alternates: { canonical: url },
    openGraph: { type: 'article', url, title: post.title, description: post.description, publishedTime: post.date, authors: [post.author] },
  };
}

export default async function Article({ params }: Props) {
  const { slug } = await params;
  const posts = getPosts();
  const post = posts.find((p) => p.slug === slug)!;
  const { default: Body } = await import(`@/content/posts/${slug}.mdx`);
  const headings = getHeadings(slug);
  const others = posts.filter((p) => p.slug !== slug);
  // Same section first, then the newest of the rest
  const next = [...others.filter((p) => p.category === post.category), ...others.filter((p) => p.category !== post.category)].slice(0, 2);

  return (
    <article data-theme={themeOf(post.category)}>
      <header className="bg-card">
        <div className={`wrap flex flex-col items-start gap-7 py-9 sm:py-16 ${post.download ? 'max-lg:block lg:flex-row lg:items-center lg:gap-16' : 'sm:flex-row sm:items-center sm:gap-12'}`}>
          <div className="min-w-0 sm:flex-[1_1_460px]">
            <p className="text-[16px]"><Link href="/" className="underline underline-offset-3 hover:text-red">Articles</Link> / <Link href={post.url.replace(`${slug}/`, '#latest')} className="underline underline-offset-3 hover:text-red">{post.category}</Link></p>
            <h1 className="mt-5 text-[clamp(42px,5.4vw,68px)] leading-[1.03] tracking-[-0.025em] text-balance">{post.title}</h1>
            {post.tagline && <p className="mt-4 font-serif text-[clamp(24px,2.6vw,32px)] leading-[1.2] tracking-[-0.01em] text-balance text-heading">{post.tagline}</p>}
            <p className="mt-5 max-w-[30em] text-[21px] leading-[1.45]">{post.description}</p>
            <div className={`mt-7 flex-wrap items-center gap-x-4 gap-y-2 text-[14px] text-muted ${post.download ? 'hidden sm:flex' : 'flex'}`}>
              <Author name={post.author} className="text-[14px]" />
              <time dateTime={post.date}>{longDate(post.date)}</time>
            </div>
            {post.sample && <p className="mt-2 text-[15px] text-muted">Sample post, to be replaced</p>}
          </div>
          {post.download
            ? <CaseStudyForm {...post.download} />
            : <Art name={post.art} className="w-[210px] sm:w-[380px] sm:min-w-0 sm:shrink" />}
        </div>
      </header>
      <div className="wrap relative grid items-start gap-10 pt-16 pb-22 lg:grid-cols-[200px_minmax(0,1fr)] lg:gap-22">
        {headings.length > 1 ? (
          <nav aria-label="In this article" className="text-[16px] lg:sticky lg:top-8">
            <p className="mb-2 border-b border-line pb-3 font-semibold text-heading">In this article</p>
            {headings.map((h) => (
              <a key={h.id} href={`#${h.id}`} className="block py-2 leading-[1.35] text-muted hover:text-ink hover:underline">{h.text}</a>
            ))}
          </nav>
        ) : <div className="hidden lg:block" />}
        <div className="min-w-0 lg:pr-24"><div id="post" className="prose"><Body /></div>
          {post.download && <a href="#download" className="mt-10 inline-flex min-h-12 items-center rounded-[10px] bg-orange px-6 text-[18px] font-semibold text-ink hover:bg-brand hover:text-white">Download the full case study</a>}
        </div>
        <LedProgress words={countWords(slug)} target="post" />
      </div>
      {next.length > 0 && (
        <aside className="wrap pb-22">
          <h2 className="text-[32px] leading-[1.15] tracking-[-0.015em]">Read next</h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-2">
            {next.map((p) => (
              <Link key={p.slug} href={p.url} className="rounded-[14px] border border-line bg-card p-6 hover:border-ink">
                <span className="text-[14px] font-semibold">{p.category}</span>
                <span className="mt-2 block font-serif text-[25px] leading-[1.2] font-medium">{p.title}</span>
                {p.tagline && <span className="mt-1.5 block text-[16px] leading-[1.4] text-muted">{p.tagline}</span>}
              </Link>
            ))}
          </div>
        </aside>
      )}
    </article>
  );
}
