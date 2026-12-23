import { statShortName } from './statNames.js';

export function agoText(seconds) {
  if (seconds < 60) return `${Math.max(0, seconds)}s ago`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  return `${Math.floor(seconds / 3600)}h ago`;
}

export const isUid = text => /^\d{9,}$/.test(text.trim());

export const sortLabel = (sortBy, order) => `${sortBy === 'CV' ? 'CV' : statShortName(sortBy)} ${order === 'DESC' ? '↓' : '↑'}`;
