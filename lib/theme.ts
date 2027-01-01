import { site } from '@/site.config';

/** The colour theme of a section, for a data-theme attribute. */
export const themeOf = (category: string) => site.categories.find((c) => c.name === category)?.theme;

/** The words on the button that opens a post. */
export const readLabel = (category: string) => (category === 'Case studies' ? 'Read case study' : 'Read article');
