// The server's clock is UTC, but it sends times without saying so.
export function parseServerDate(text) {
  if (!text) return null;
  const hasZone = /(Z|[+-]\d{2}:?\d{2})$/i.test(text);
  const date = new Date(hasZone ? text : `${text}Z`);
  return isNaN(date.getTime()) ? null : date;
}

export function isWithinLastDay(text, now = new Date()) {
  const date = parseServerDate(text);
  return date !== null && now - date < 24 * 60 * 60 * 1000;
}

// The visitor's own calendar day as YYYY-MM-DD. toISOString() would give the UTC day.
export function localIsoDay(date = new Date()) {
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()].map(n => String(n).padStart(2, '0')).join('-');
}
