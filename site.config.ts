export const site = {
  name: 'Cogniverse',
  section: 'Blog',
  title: 'Cogniverse Blog',
  tagline: 'Clarity for complex machines',
  intro: 'Engineering, case studies, culture and ideas from the people at Cogniverse.',
  about: 'Cogniverse writes here for the people who build complex systems and the people who depend on them.',
  company: 'https://cogniverse.one',

  /**
   * The blog's sections, in the order readers see them. Every post belongs to one, and that sets the colour in its drawing.
   * The colours are in app/globals.css.
   * `path` is the section's address, and the start of the address of each of its posts. `intro` describes the section in search results.
   */
  categories: [
    { name: 'Engineering', path: 'engineering', theme: 'technical', intro: 'How databases, storage and the cloud behave, and what to do about it.' },
    { name: 'Case studies', path: 'case-studies', theme: 'case-study', intro: 'Problems Cogniverse has worked on, and how they were solved.' },
    { name: 'Culture', path: 'culture', theme: 'non-technical', intro: 'How people at Cogniverse work together.' },
    { name: 'Ideas', path: 'ideas', theme: 'non-technical', intro: 'Essays on thinking, knowledge and complex systems.' },
  ],

  /** The public address of the blog. Search engines and shared links are pointed here, wherever a copy is served from. */
  home: 'https://cogniverse.one/blog',

  /** The address the site will live at, including any folder. Used for links and in the RSS feed, sitemap and share links. */
  url: (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, ''),

  /**
   * Where the case study form posts to. This small Netlify project checks for a company email, saves the details and sends the PDF.
   * Its source and the PDFs are kept out of this public repository.
   */
  caseStudyAction: 'https://cogniverse-case-studies.netlify.app/download',

  /**
   * Where the newsletter form posts to, from your email provider (Buttondown, Mailchimp and so on).
   * While this is empty, the red band offers the RSS feed instead of a form that goes nowhere.
   */
  newsletterAction: '',
  /** The name your provider expects for the email field. */
  newsletterField: 'email',
};
