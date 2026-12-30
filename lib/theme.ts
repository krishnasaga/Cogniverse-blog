import { site } from '@/site.config';

/** The colour theme of a section, for a data-theme attribute. */
export const themeOf = (category: string) => site.categories.find((c) => c.name === category)?.theme;
