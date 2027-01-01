import type { Metadata } from 'next';
import { ArticleList } from '@/components/article-list';
import { getPosts, getSections } from '@/lib/posts';

type Props = { params: Promise<{ section: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => getSections().map((s) => ({ section: s.path }));

const find = async ({ params }: Props) => {
  const { section } = await params;
  return getSections().find((s) => s.path === section)!;
};

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { name, path, intro } = await find(props);
  const url = `/${path}/`;
  return { title: name, description: intro, alternates: { canonical: url }, openGraph: { type: 'website', url, title: name, description: intro } };
}

export default async function SectionPage(props: Props) {
  return (
    <div className="wrap pt-16 pb-24">
      <ArticleList posts={getPosts()} sections={getSections()} section={await find(props)} />
    </div>
  );
}
