import assert from 'node:assert/strict';
import { test } from 'node:test';
import { gradeColours, relicGrade, relicStep, setPictureTid, shortRange, wearersOf } from '../src/utils/phoneRelics.js';

const record = id => ({ relic: { relicId: id } });

test('the colour is the CV grade of the computer version', () => {
  assert.deepEqual([40, 39.9, 30, 29.9, 20, 19.9, 15, 14.9, 0].map(cv => relicGrade(cv).name),
    ['red', 'cyan', 'cyan', 'amber', 'amber', 'purple', 'purple', 'blue', 'blue']);
});

test('the middle of the pager names the relics in short', () => {
  assert.equal(shortRange('Relics 21–40'), '21–40');
  assert.equal(shortRange('Relics 41–41'), '41');
  assert.equal(shortRange('No relics'), 'None');
});

test('who wears a relic, with the name of the build', () => {
  assert.deepEqual(wearersOf([{ avatarId: '1308', buildName: 'Speed tune' }, { avatarId: 1005, buildName: 'perhaps_feixiao' }, '1204']),
    [{ avatarId: '1308', name: 'Speed tune' }, { avatarId: '1005', name: 'Build' }, { avatarId: '1204', name: 'Build' }]);
  assert.deepEqual(wearersOf(null), []);
});

test('swiping on goes to the next relic, then to the next page, then nowhere', () => {
  const relics = [record('a'), record('b')];
  assert.deepEqual(relicStep(relics, 'a', 1, { canGoPrev: false, canGoNext: true }), { record: relics[1] });
  assert.deepEqual(relicStep(relics, 'b', 1, { canGoPrev: false, canGoNext: true }), { page: 1 });
  assert.equal(relicStep(relics, 'b', 1, { canGoPrev: true, canGoNext: false }), null);
  assert.deepEqual(relicStep(relics, 'a', -1, { canGoPrev: true, canGoNext: false }), { page: -1 });
  assert.equal(relicStep(relics, 'a', -1, { canGoPrev: false, canGoNext: true }), null);
  assert.equal(relicStep(null, 'a', 1, { canGoPrev: true, canGoNext: true }), null);
  assert.equal(relicStep(relics, 'gone', 1, { canGoPrev: true, canGoNext: true }), null);
});

test('a set is shown by its head piece, or its sphere if it has only two pieces', () => {
  assert.equal(setPictureTid('104'), '61041');
  assert.equal(setPictureTid('301'), '63015');
});

test('with the CV setting off the colour does not give the CV away', () => {
  const relic = { subAffixes: [{ type: 'CriticalChanceBase', value: .1 }, { type: 'CriticalDamageBase', value: .25 }] };
  assert.deepEqual(gradeColours(relic, true), { '--h': 356, '--s': '62%' });
  assert.equal(gradeColours(relic, false), undefined);
});
