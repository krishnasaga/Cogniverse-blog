import type { Metadata } from 'next';

export const metadata: Metadata = {
  alternates: { canonical: '/', types: { 'application/rss+xml': '/rss.xml' } },
};

/** The layout beside this file draws the page. */
export default function Home() {
  return null;
}
