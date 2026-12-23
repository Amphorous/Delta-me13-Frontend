import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildDate, buildKey, buildLabel, characterTitle, findCharacters, groupByCharacter, keyStats, mergeBuilds, nameSize, nextFilter, viewBuilds, wholeStat } from '../src/utils/phoneBuilds.js';

const build = (avatarId, buildName, cv, more = {}) => ({ avatarId, buildName, cv, isStatic: false, isHidden: false, avatarInfo: { AvatarBaseType: 'Warlock', Element: 'Thunder' }, ...more });
const live = build(1308, 'perhaps_feixiao', 187.4, { isStatic: true });
const speed = build(1308, 'Speed tune', 171.2);
const kafka = build(1005, 'Old relics', 41.2);
const herta = build(1401, 'Test', 158, { avatarInfo: { AvatarBaseType: 'Mage', Element: 'Ice' } });
const hidden = build(1005, 'Secret', 300, { isHidden: true });

test('a build moving between pages is not shown twice', () => {
  const list = mergeBuilds([live, speed], [{ ...speed, cv: 172 }, kafka]);
  assert.deepEqual(list.map(b => b.cv), [187.4, 172, 41.2]);
  assert.notEqual(buildKey(live), buildKey({ ...live, isStatic: false }));
});

test('the page shows visible builds in the chosen order', () => {
  const all = [kafka, live, hidden, herta, speed];
  assert.deepEqual(viewBuilds(all, {}, 'DESC'), [live, speed, herta, kafka]);
  assert.deepEqual(viewBuilds(all, {}, 'ASC'), [kafka, herta, speed, live]);
  assert.deepEqual(viewBuilds(all, { path: 'Warlock' }, 'DESC'), [live, speed, kafka]);
  assert.deepEqual(viewBuilds(all, { path: 'Warlock', element: 'Ice' }, 'DESC'), []);
  assert.deepEqual(viewBuilds(all, { avatarId: 1005 }, 'DESC'), [kafka]);
  assert.deepEqual(viewBuilds([build(1, 'a', undefined), kafka], {}, 'DESC').map(b => b.avatarId), [1005, 1]);
});

test('path and element combine, a character stands alone, the same tap clears', () => {
  assert.deepEqual(nextFilter({ path: 'Mage' }, 'element', 'Ice'), { path: 'Mage', element: 'Ice' });
  assert.deepEqual(nextFilter({ path: 'Mage', element: 'Ice' }, 'avatarId', 1401), { avatarId: 1401 });
  assert.deepEqual(nextFilter({ avatarId: 1401 }, 'path', 'Mage'), { path: 'Mage' });
  assert.deepEqual(nextFilter({ path: 'Mage', element: 'Ice' }, 'path', 'Mage'), { element: 'Ice' });
  assert.deepEqual(nextFilter({ avatarId: 1401 }, 'avatarId', 1401), {});
});

test('groups follow the order of the list', () => {
  assert.deepEqual(groupByCharacter([live, herta, speed]), [{ avatarId: 1308, builds: [live, speed] }, { avatarId: 1401, builds: [herta] }]);
});

test('the best character matches come first', () => {
  const names = ['Acheron', 'Dan Heng • Imbibitor Lunae', 'The Herta', 'Herta', 'Jing Yuan', 'Dan Heng'].map(name => ({ name }));
  const find = q => findCharacters(q, names).map(c => c.name);
  assert.deepEqual(find('her'), ['Herta', 'The Herta', 'Acheron', 'Dan Heng • Imbibitor Lunae']);
  assert.deepEqual(find('jgyn'), ['Jing Yuan']);
  assert.deepEqual(find(' LUNAE '), ['Dan Heng • Imbibitor Lunae']);
  assert.deepEqual(find('zzz'), []);
  assert.equal(find('').length, 6);
  assert.deepEqual(findCharacters('a', [{ name: null }]), []); // the name is still loading
});

test('names on the ticket', () => {
  assert.equal(buildLabel(live), 'Current');
  assert.equal(buildLabel(speed), 'Speed tune');
  assert.equal(buildLabel(build(1, 'perhaps_feixiao', 1)), 'Build');
  assert.equal(characterTitle('Dan Heng • Imbibitor Lunae'), 'Imbibitor Lunae');
  assert.equal(characterTitle('Dan Heng'), 'Dan Heng');
  assert.equal(characterTitle(null), null);
  assert.equal(nameSize('Acheron'), 56);
  assert.ok(nameSize('Imbibitor Lunae') < 45);
  assert.ok(nameSize('Trailblazer • Remembrance') >= 24);
  assert.ok(nameSize('黄泉黄泉黄泉黄泉', true) < nameSize('黄泉', true));
});

test('dates on the ticket', () => {
  const now = new Date('2026-12-23T12:00:00Z');
  assert.equal(buildDate({ creationDate: '2026-12-01T12:00:00', updateDate: '2026-12-23T11:58:00' }, now), '2m ago');
  assert.equal(buildDate({ creationDate: '2026-12-12T12:00:00' }, now), '12 Dec');
  assert.equal(buildDate({ creationDate: '2025-12-12T12:00:00' }, now), '12 Dec 2025');
  assert.equal(buildDate({}, now), '');
});

test('the four numbers on the front', () => {
  const stats = [{ type: 'HPDelta', value: '3204.7' }, { type: 'AttackDelta', value: '3642.9' }, { type: 'SpeedDelta', value: '134.2' }, { type: 'CriticalChance', value: '78.4%' }];
  assert.deepEqual(keyStats(stats), [['ATK', '3642'], ['SPD', '134.2'], ['CRIT Rate', '78.4%'], ['CRIT DMG', '–']]);
  assert.equal(wholeStat(stats[0]), '3204');
});
