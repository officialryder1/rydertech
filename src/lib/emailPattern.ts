/** Matches one address exactly, ignoring case, in a SQL LIKE: `_` and `%` are ordinary characters. */
export const exactPattern = (email: string) => email.replace(/[\\%_]/g, '\\$&');
