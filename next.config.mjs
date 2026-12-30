import createMDX from '@next/mdx';

// Code colours, matched to the Cogniverse palette.
const codeTheme = {
  name: 'cogniverse',
  type: 'light',
  colors: { 'editor.background': '#f5f4f5', 'editor.foreground': '#1a1a1a' },
  tokenColors: [
    { scope: ['comment', 'punctuation.definition.comment'], settings: { foreground: '#6b6b6b' } },
    { scope: ['string', 'constant.other.symbol'], settings: { foreground: '#8a4a12' } },
    { scope: ['constant.numeric', 'constant.language', 'support.constant'], settings: { foreground: '#2f6b55' } },
    { scope: ['keyword', 'storage', 'entity.name.tag'], settings: { foreground: '#294d78', fontStyle: 'bold' } },
    { scope: ['keyword.operator'], settings: { foreground: '#1a1a1a' } },
    { scope: ['entity.name.function', 'support.function'], settings: { foreground: '#1a1a1a' } },
  ],
};

// A site served from a folder, such as user.github.io/blog, needs that folder in front of every link.
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
const basePath = new URL(siteUrl).pathname.replace(/\/$/, '');

/** @type {import('next').NextConfig} */
const nextConfig = {
  basePath,
  output: 'export', // `npm run build` writes plain HTML, CSS and JS to ./out
  trailingSlash: true, // /articles/x/index.html works on any static host
  pageExtensions: ['ts', 'tsx', 'mdx'],
};

// Plugins are named by string so that they work with Turbopack.
const withMDX = createMDX({
  options: {
    remarkPlugins: ['remark-frontmatter', 'remark-gfm'],
    rehypePlugins: ['rehype-slug', ['rehype-pretty-code', { theme: codeTheme, keepBackground: false }]],
  },
});

export default withMDX(nextConfig);
