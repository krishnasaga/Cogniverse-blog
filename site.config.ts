export const site = {
  name: 'Cogniverse',
  section: 'Technical Blog',
  title: 'Cogniverse Technical Blog',
  intro: 'Working notes on databases, distributed systems, the web and the tools in between.',
  about: 'Sagar writes here about building software and what breaks along the way.',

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
