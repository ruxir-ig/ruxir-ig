/** '2026-12-04' → '4 December 2026' */
export const day = (date: string) => new Date(date).toLocaleDateString('en-GB', { dateStyle: 'long', timeZone: 'UTC' });
