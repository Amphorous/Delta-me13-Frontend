import { test } from 'node:test';
import assert from 'node:assert/strict';

const memory = new Map();
globalThis.localStorage = { getItem: k => memory.get(k) ?? null, setItem: (k, v) => memory.set(k, v) };
memory.set('localUsers:RE:MURIA:HSR:', JSON.stringify([{}, null, { uid: '700000001', nickname: 'A' }, { uid: '700000002', nickname: 'B' }]));

const { toPlayer, errorText, isNotFound } = await import('../src/utils/players.js');
const { parseServerDate, isWithinLastDay, localIsoDay } = await import('../src/utils/dates.js');
const { statShortName, statLongName } = await import('../src/utils/statNames.js');
const { namesByTid } = await import('../src/utils/relicNames.js');
const { default: localUsers, addOrReplaceUser, updateUser } = await import('../src/store/localUsersSlice.js');

test('an answer without a UID is never a player (REM-09)', () => {
  assert.throws(() => toPlayer({ maintenance: true }));
  assert.throws(() => toPlayer(null));
  assert.equal(toPlayer({ uid: '700000001', nickname: 'A', secret: 1 }).nickname, 'A');
  assert.equal('secret' in toPlayer({ uid: '700000001', secret: 1 }), false);
});

test('blank players saved during maintenance disappear by themselves (REM-09)', () => {
  const state = localUsers(undefined, { type: 'start' });
  assert.deepEqual(state.map(u => u.uid), ['700000001', '700000002']);
  assert.equal(localUsers(state, addOrReplaceUser({ nickname: 'nobody' })).length, 2);
});

test('updating a saved player keeps its place in the list (REM-37)', () => {
  const state = localUsers(undefined, { type: 'start' });
  const updated = localUsers(state, updateUser({ uid: '700000001', nickname: 'New' }));
  assert.deepEqual(updated.map(u => u.nickname), ['New', 'B']);
  assert.equal(localUsers(state, updateUser({ uid: '799999999' })).length, 2);
});

test('the reason of a failure is told apart (REM-09, 29, 41)', () => {
  assert.equal(isNotFound({ response: { status: 404 } }), true);
  assert.equal(isNotFound({ response: { status: 400 } }), true);
  assert.equal(isNotFound({ response: { status: 503 } }), false);
  assert.equal(isNotFound(new Error('offline')), false);
  assert.match(errorText({ response: { status: 503, data: { maintenance: true } } }), /game data/);
  assert.match(errorText({ response: { status: 503, data: 'Enka down' } }), /try again/);
  assert.match(errorText(new Error('offline')), /try again/);
  assert.equal(errorText({ playerMessage: 'User has private Builds List' }), 'User has private Builds List');
});

test('server times without a zone are UTC (REM-36)', () => {
  assert.equal(parseServerDate('2026-12-23T10:00:00.123').toISOString(), '2026-12-23T10:00:00.123Z');
  assert.equal(parseServerDate('2026-12-23T10:00:00+05:30').toISOString(), '2026-12-23T04:30:00.000Z');
  assert.equal(parseServerDate(null), null);
  assert.equal(parseServerDate('nonsense'), null);
  assert.equal(isWithinLastDay('2026-12-22T11:00:00', new Date('2026-12-23T10:00:00Z')), true);
  assert.equal(isWithinLastDay('2026-12-22T09:00:00', new Date('2026-12-23T10:00:00Z')), false);
});

test('today is the visitor\'s day, not the UTC day (REM-36)', () => {
  assert.equal(localIsoDay(new Date(2026, 0, 5, 0, 30)), '2026-01-05');
});

test('every stat has a name, Elation too (REM-38)', () => {
  assert.equal(statShortName('ElationDamageAddedRatio'), 'Elation');
  assert.equal(statLongName('ElationDamageAddedRatio'), 'Elation DMG');
  assert.equal(statShortName('CriticalChanceBase'), 'CRIT Rate');
  assert.equal(statLongName('SPRatioBase'), 'Energy Regen');
  assert.equal(statShortName('SpeedDelta'), 'SPD');
  assert.equal(statLongName('HealRatioBase'), 'Healing Boost');
  assert.equal(statShortName('NewStat'), 'NewStat');
  assert.equal(statShortName(null), '');
});

test('relic names come from the list that is already loaded (REM-35)', () => {
  const names = namesByTid({ sets: [{ setId: '101', name: 'Passerby' }], relics: [{ tid: '61011', name: 'Hat', setId: '101' }, { tid: '61021', name: 'Ring', setId: '102' }] });
  assert.deepEqual(names.get('61011'), { relicName: 'Hat', setName: 'Passerby' });
  assert.deepEqual(names.get('61021'), { relicName: 'Ring', setName: 'Unknown' });
});
