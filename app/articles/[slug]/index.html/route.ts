import { getPosts } from '@/lib/posts';
import { site } from '@/site.config';

// Posts used to live at /articles/<slug>/. GitHub Pages cannot redirect, so each old address is a small page that forwards
// to the new one. The script keeps the #heading part of a link, and the meta tag covers readers without JavaScript.

export const dynamic = 'force-static';
export const dynamicParams = false;
export const generateStaticParams = () => getPosts().map(({ slug }) => ({ slug }));

export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { url } = getPosts().find((p) => p.slug === slug)!;
  const to = site.url + url;
  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>This article has moved</title>
<link rel="canonical" href="${site.home}${url}">
<script>location.replace(${JSON.stringify(to)} + location.search + location.hash)</script>
<noscript><meta http-equiv="refresh" content="0; url=${to}"></noscript>
</head><body><p>This article has moved to <a href="${to}">${to}</a></p></body></html>
`;
  return new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
}
