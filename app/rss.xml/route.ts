import { getPosts } from '@/lib/posts';
import { site } from '@/site.config';

export const dynamic = 'force-static';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function GET() {
  const items = getPosts().map((p) => {
    const url = `${site.url}${p.url}`;
    // Feed readers show a post again when its guid changes, so this keeps the form it was first published with
    const guid = `${site.url}/articles/${p.slug}/`;
    return `<item><title>${esc(p.title)}</title><link>${url}</link><guid isPermaLink="false">${guid}</guid><pubDate>${new Date(p.date).toUTCString()}</pubDate><category>${esc(p.category)}</category><description>${esc(p.description)}</description></item>`;
  });
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>${esc(site.title)}</title><link>${site.url}/</link><description>${esc(site.intro)}</description><language>en</language><atom:link href="${site.url}/rss.xml" rel="self" type="application/rss+xml"/>
${items.join('\n')}
</channel></rss>
`;
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
}
