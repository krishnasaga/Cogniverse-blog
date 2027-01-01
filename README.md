# Cogniverse Blog

Clarity for complex machines. A static blog built with Next.js, React, Tailwind CSS and MDX.

```bash
npm install
npm run dev      # http://localhost:3000, reloads as you write
npm run build    # writes the finished site to ./out
npm run preview  # serves ./out
```

## Write a post

Add a file to `content/posts`. Its name and its category become the address: `my-post.mdx` in Engineering is served at `/engineering/my-post/`.

```mdx
---
title: My post
tagline: The line under the title
description: One sentence for the card, the RSS feed and search results.
date: 2026-12-30
category: Engineering
author: Your Name
art: drawer
---

Write in Markdown. React components work too.

<Callout>Something worth stopping for.</Callout>
```

Keep the title short and free of colons. What would follow the colon goes in `tagline`, which shows under the title on the post and its card.
Put quotes around any other setting that contains a colon.
`author` shows in small type on the card and the post. Leave it out for posts by Cogniverse.
`category` is `Engineering`, `Case studies`, `Culture` or `Ideas`. The list is in `site.config.ts`, with the address of each section.
Changing the category of a published post changes its address, and links to the old one stop working.
`/articles/my-post/`, the form used before sections had addresses, always forwards to the current one.
The category also sets the colour in the post's drawing: blue for Engineering, orange for Case studies, green for Culture and Ideas.
`art` is one of `drawer`, `watch`, `screen`, `cable`, `branch`, `layers`, `talk`, `report`, `notebook`, `dial` or `bulb`.
Other posts have a drawing of their own, such as `prism` or `snail`. To add one, put it in `components/art.tsx`.

Optional settings:

- `featured: 1` puts the post on the shelf at the top, in that position. `shortTitle` sets the text on its spine.
- `draft: true` shows the post in `npm run dev` and leaves it out of the build.
- `sample: true` marks a post as a placeholder.

The LED bar beside a post fills up as people read. It is taller for longer posts, and needs no setup.

Give a code block a caption with ```` ```sql title="Find the user" ````.
For a picture, put the file in `content/images/<post>`, import it below the settings block, and show it with a caption:

```mdx
import boat from '../images/my-post/boat.webp';

<Figure image={boat} alt="What the picture shows.">The caption.</Figure>
```

For an animated GIF, also pass `still={…}` with a single frame of it. Readers who have asked their device for less motion see that instead.

To highlight a key line, wrap it in `<mark>…</mark>`. If it is a whole paragraph, use `<p><mark>…</mark></p>`.

To offer a PDF in exchange for a company email, add `download: { study: access-management, pages: 7 }` to the settings block. The form then takes the drawing's place at the top of the post, and a button at the end leads back to it.
The PDFs are not in this repository, because it is public. They are in the `cogniverse-case-studies` project on Netlify, and so are the details people submit, under Forms.

To use a new React component in posts, add it to `mdx-components.tsx`.

## Still to do

- For email sign-up, set `newsletterAction` in `site.config.ts`. Until then the page offers RSS.

## Publishing

Every push to `main` builds the site and publishes it to GitHub Pages (`.github/workflows/pages.yml`).
It is built twice: once for the GitHub Pages address, and once into its `blog` folder for https://cogniverse.one/blog.
The Cogniverse website on Netlify passes `/blog` through to that folder, so new posts appear there too, with nothing to deploy on Netlify.
The repository's Settings > Pages > Source must be set to GitHub Actions. A custom domain set there is picked up on the next push.

To host it somewhere else, build with the real address and upload `out`:
`NEXT_PUBLIC_SITE_URL=https://your-address npm run build`
Colours and fonts are in `app/globals.css`.
