import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fitSize, holidayText, scriptOf, signStyle } from '../src/utils/signedName.js';

test('the script comes from the name, not from the language of the site', () => {
  assert.equal(scriptOf('Stelle', 'jp'), 'latin');
  assert.equal(scriptOf('星の旅人', 'en'), 'jp');
  assert.equal(scriptOf('개척자', 'en'), 'kr');
  assert.equal(scriptOf('Звезда', 'en'), 'ru');
  assert.equal(scriptOf('นักเดินทาง', 'en'), 'th');
  assert.equal(scriptOf('Zoë Müller', 'en'), 'latin');
  assert.equal(scriptOf('xX星Xx', 'en'), 'cn');
  assert.equal(scriptOf('', 'en'), 'latin');
});

test('signs shared by Japanese and Chinese follow the site, and are Chinese elsewhere', () => {
  assert.equal(scriptOf('黄泉', 'jp'), 'jp');
  assert.equal(scriptOf('黃泉', 'tw'), 'tw');
  assert.equal(scriptOf('黄泉', 'en'), 'cn');
});

test('every script is signed the way the computer card does it', () => {
  assert.deepEqual(signStyle('latin'), { font: 'league-gothic-font', behind: 'holiday' });
  for (const script of ['jp', 'kr', 'ru']) assert.equal(signStyle(script).behind, 'copy');
  for (const script of ['cn', 'tw', 'th']) assert.equal(signStyle(script).behind, null);
  assert.equal(signStyle('kr').font, 'gasoek-one-font');
});

test('Holiday only gets letters it can draw', () => {
  assert.equal(holidayText('Zoë_99!'), 'Zoë 99!');
  assert.equal(holidayText('~*Mochi*~'), 'Mochi');
  assert.equal(holidayText('Nguyễn'), ''); // a half signed name looks broken
  assert.equal(holidayText('***'), '');
});

test('a name is as large as fits, and wraps when it would get too small', () => {
  assert.deepEqual(fitSize({ width: 50, at: 100, room: 200, max: 50 }), { size: 50, wrap: false });
  assert.deepEqual(fitSize({ width: 1000, at: 100, room: 200, max: 50, min: 16 }), { size: 20, wrap: false });
  assert.deepEqual(fitSize({ width: 4000, at: 100, room: 200, max: 50, min: 16 }), { size: 16, wrap: true });
  assert.deepEqual(fitSize({ width: 0, at: 100, room: 200, max: 50 }), { size: 50, wrap: false });
});
