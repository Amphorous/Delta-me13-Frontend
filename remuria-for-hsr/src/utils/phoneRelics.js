import { buildLabel } from './phoneBuilds.js';
import { relicCV } from './relicStats.js';

// The colour of a relic is its CV grade, with the same limits as the badge on the computer (RelicItem.jsx)
const GRADES = [
  { from: 40, name: 'red', hue: 356, saturation: 62 },
  { from: 30, name: 'cyan', hue: 190, saturation: 70 },
  { from: 20, name: 'amber', hue: 36, saturation: 78 },
  { from: 15, name: 'purple', hue: 276, saturation: 52 },
  { from: -Infinity, name: 'blue', hue: 218, saturation: 34 },
];

export const relicGrade = cv => GRADES.find(grade => cv >= grade.from);

// For the --h and --s of relics.css. Without the CV setting the colour would still give the CV away,
// so then a relic keeps the colour of the site.
export function gradeColours(relic, showCV) {
  if (!showCV) return undefined;
  const { hue, saturation } = relicGrade(relicCV(relic));
  return { '--h': hue, '--s': `${saturation}%` };
}

// 'Relics 21–40' -> '21–40'
export function shortRange(label) {
  const [, from, to] = label.match(/(\d+)–(\d+)/) ?? [];
  if (!from) return 'None';
  return from === to ? from : `${from}–${to}`;
}

// The server sends a character and a build name, older answers only the character
export function wearersOf(builds) {
  return (builds ?? []).map(build => typeof build === 'object'
    ? { avatarId: String(build.avatarId), name: buildLabel(build) }
    : { avatarId: String(build), name: 'Build' });
}

// Where a swipe on the large ticket leads: the next relic, the next page, or nowhere
export function relicStep(relics, relicId, direction, { canGoPrev, canGoNext }) {
  const at = Array.isArray(relics) ? relics.findIndex(({ relic }) => relic.relicId === relicId) : -1;
  if (at < 0) return null;
  const record = relics[at + direction];
  if (record) return { record };
  return (direction > 0 ? canGoNext : canGoPrev) ? { page: direction } : null;
}

// Planar sets (300 and up) have only a sphere and a rope
export const setPictureTid = setId => `6${setId}${Number(setId) >= 300 ? 5 : 1}`;
