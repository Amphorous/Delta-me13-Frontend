import { parseServerDate } from './dates.js';
import { agoText } from './phoneText.js';

const UNNAMED = 'perhaps_feixiao'; // the server's name for a build that was never named

export const buildKey = build => `${build.avatarId}:${build.buildName}:${!!build.isStatic}`;

export function buildLabel(build) {
  if (build.isStatic) return 'Current';
  return build.buildName && build.buildName !== UNNAMED ? build.buildName : 'Build';
}

// Pages are loaded one after the other, and a build can move to another page in between.
export function mergeBuilds(list, page) {
  const all = new Map(list.map(build => [buildKey(build), build]));
  for (const build of page) all.set(buildKey(build), build);
  return [...all.values()];
}

export function viewBuilds(builds, { avatarId, path, element }, order) {
  const sign = order === 'ASC' ? 1 : -1;
  return builds
    .filter(b => !b.isHidden && (!avatarId || b.avatarId === avatarId)
      && (!path || b.avatarInfo?.AvatarBaseType === path) && (!element || b.avatarInfo?.Element === element))
    .sort((a, b) => sign * ((a.cv ?? 0) - (b.cv ?? 0)));
}

// Path and element can be combined. A character already has one of each, so it stands alone.
export function nextFilter(filter, kind, value) {
  const next = kind === 'avatarId' ? {} : { ...filter };
  if (kind !== 'avatarId') delete next.avatarId;
  if (filter[kind] === value) delete next[kind];
  else next[kind] = value;
  return next;
}

export function groupByCharacter(builds) {
  const groups = new Map();
  for (const build of builds) {
    if (!groups.has(build.avatarId)) groups.set(build.avatarId, { avatarId: build.avatarId, builds: [] });
    groups.get(build.avatarId).builds.push(build);
  }
  return [...groups.values()];
}

function lettersInOrder(query, name) {
  let found = 0;
  for (const letter of name) if (letter === query[found]) found++;
  return found >= query.length;
}

function nameRank(query, name) {
  if (name.startsWith(query)) return 4;
  if (name.includes(` ${query}`)) return 3;
  if (name.includes(query)) return 2;
  return lettersInOrder(query, name) ? 1 : 0;
}

// The same loose matching as on a computer (letters in order), with the best matches first.
export function findCharacters(text, characters) {
  const query = text.trim().toLowerCase();
  if (!query) return characters;
  return characters
    .map(character => ({ character, rank: nameRank(query, (character.name ?? '').toLowerCase()) }))
    .filter(match => match.rank > 0)
    .sort((a, b) => b.rank - a.rank)
    .map(match => match.character);
}

// Dan Heng's other forms are "Dan Heng • Imbibitor Lunae": show only the second half.
export function characterTitle(name) {
  return name?.match(/Dan Heng[^A-Za-z]*([A-Za-z][A-Za-z\s]*)$/)?.[1]?.trim() || name;
}

// Font size in px so that a name fits beside the CV. wide: fonts with square letters (Japanese, Korean, ...).
export function nameSize(name, wide = false) {
  return wide ? Math.max(16, Math.min(40, Math.floor(230 / name.length))) : Math.max(26, Math.min(56, Math.floor(640 / name.length)));
}

export function buildDate(build, now = new Date()) {
  const date = parseServerDate(build.updateDate ?? build.creationDate);
  if (!date) return '';
  const seconds = Math.max(0, Math.round((now - date) / 1000));
  if (seconds < 24 * 60 * 60) return agoText(seconds);
  const day = `${date.getDate()} ${date.toLocaleString('en', { month: 'short' })}`;
  return date.getFullYear() === now.getFullYear() ? day : `${day} ${date.getFullYear()}`;
}

// The game shows HP, ATK and DEF as whole numbers.
export function wholeStat({ type, value }) {
  return ['HPDelta', 'AttackDelta', 'DefenceDelta'].includes(type) ? String(Math.floor(Number(value))) : value;
}

const KEY_STATS = [['ATK', 'AttackDelta'], ['SPD', 'SpeedDelta'], ['CRIT Rate', 'CriticalChance'], ['CRIT DMG', 'CriticalDamage']];

export function keyStats(displayStats) {
  return KEY_STATS.map(([label, type]) => {
    const stat = displayStats.find(s => s.type === type);
    return [label, stat ? wholeStat(stat) : '–'];
  });
}
