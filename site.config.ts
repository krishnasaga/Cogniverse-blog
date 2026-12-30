export const site = {
  name: 'Cogniverse',
  section: 'Blog',
  title: 'Cogniverse Blog',
  tagline: 'Clarity for complex machines',
  intro: 'Engineering, case studies, culture and ideas from the people at Cogniverse.',
  about: 'Cogniverse writes here for the people who build complex systems and the people who depend on them.',
  company: 'https://cogniverse.one',

  /**
   * The blog's sections, in the order readers see them. Every post belongs to one, and takes its colour theme.
   * The colours of each theme are in app/globals.css.
   */
  categories: [
    { name: 'Engineering', theme: 'technical' },
    { name: 'Case studies', theme: 'case-study' },
    { name: 'Culture', theme: 'non-technical' },
    { name: 'Ideas', theme: 'non-technical' },
  ],

  /** The address the site will live at, including any folder. Used for links and in the RSS feed, sitemap and share links. */
  url: (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, ''),

  /**
   * Where the newsletter form posts to, from your email provider (Buttondown, Mailchimp and so on).
   * While this is empty, the red band offers the RSS feed instead of a form that goes nowhere.
   */
  newsletterAction: '',
  /** The name your provider expects for the email field. */
  newsletterField: 'email',
};
