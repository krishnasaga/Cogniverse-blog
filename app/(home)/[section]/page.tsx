import type { Metadata } from 'next';
import { getSections } from '@/lib/posts';

type Props = { params: Promise<{ section: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => getSections().map((s) => ({ section: s.path }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { section } = await params;
  const { name, path, intro } = getSections().find((s) => s.path === section)!;
  const url = `/${path}/`;
  return { title: name, description: intro, alternates: { canonical: url }, openGraph: { type: 'website', url, title: name, description: intro } };
}

/** The home page with this section picked. The layout above draws it, and the article list reads the section from the address. */
export default function SectionPage() {
  return null;
}
