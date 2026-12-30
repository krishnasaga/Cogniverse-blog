const format = (month: 'short' | 'long') =>
  new Intl.DateTimeFormat('en-US', { year: 'numeric', month, day: 'numeric', timeZone: 'UTC' });
const short = format('short');
const long = format('long');
export const shortDate = (d: string) => short.format(new Date(d));
export const longDate = (d: string) => long.format(new Date(d));
