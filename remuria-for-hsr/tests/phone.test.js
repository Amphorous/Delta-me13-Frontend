import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import tinycolor from 'tinycolor2';
import { accentFrom, hasNoColour, vividColour, ticketColours } from '../src/utils/accent.js';
import { WALLPAPERS, wallpaperInfo } from '../src/assets/wallpapers.js';
import { relicCV, relicValue } from '../src/utils/relicStats.js';
import { agoText, isUid, sortLabel } from '../src/utils/phoneText.js';

const pixels = (...groups) => new Uint8ClampedArray(groups.flatMap(([count, ...rgb]) => Array.from({ length: count }, () => [...rgb, 255]).flat()));

test('the accent of a wallpaper stays what it was', () => {
  assert.equal(accentFrom('#32281f').solid, '#c88141'); // Miku
  assert.equal(accentFrom('#19172f').solid, '#4c41c8'); // Herta
  assert.equal(accentFrom('#bdbec2').solid, '#6177d1'); // Klee: pale, but not colourless
});

test('white, black and grey have no colour of their own, so the picture decides', () => {
  assert.equal(hasNoColour('#ffffff'), true);
  assert.equal(hasNoColour('#000000'), true);
  assert.equal(hasNoColour('#bdbec2'), false);
  const hue = tinycolor(vividColour(pixels([900, 255, 255, 255], [60, 185, 207, 227], [40, 201, 160, 80]))).toHsl().h;
  assert.ok(hue > 30 && hue < 50, `gold expected, got hue ${hue}`);
  const washedOut = tinycolor(vividColour(pixels([60, 203, 177, 115]))).toHsv();
  assert.ok(washedOut.s > 0.65, `real gold expected, got saturation ${washedOut.s}`);
  assert.equal(vividColour(pixels([10, 255, 255, 255])), null);
});

test('white text is readable on every ticket and button', () => {
  for (const accent of ['#f6be3c', '#c88141', '#55a6b4', '#8b5cf6', '#f43f5e', '#10b981', '#4c41c8', '#ffffff']) {
    const { ticket, button } = ticketColours(accent);
    assert.ok(tinycolor.readability('#fff', button) >= 4.5, `button for ${accent}`);
    assert.ok(tinycolor.readability('#fff', ticket) >= 7, `ticket for ${accent}`);
  }
});

test('every wallpaper file has a position and a credit line', () => {
  const files = readdirSync(new URL('../src/assets/backgrounds/', import.meta.url)).map(f => f.replace(/\.[^.]+$/, ''));
  assert.deepEqual(Object.keys(WALLPAPERS).sort(), files.sort());
  assert.equal(wallpaperInfo('backgrounds/miku').artist, null);
  assert.match(wallpaperInfo('backgrounds/qiao2121_xiao').artist, /qiao2121/);
  assert.deepEqual(wallpaperInfo('backgrounds/brand-new'), { position: '50%', artist: null });
});

test('relic numbers', () => {
  assert.equal(relicValue(0.097, 'CriticalChanceBase'), '9.7%');
  assert.equal(relicValue(0.3456, 'HealRatioBase'), '34.6%');
  assert.equal(relicValue(0.103, 'BreakDamageAddedRatioBase'), '10.3%');
  assert.equal(relicValue(705.6, 'HPDelta'), '705');
  assert.equal(relicValue(4.3, 'SpeedDelta'), '4.3');
  assert.equal(relicValue(25, 'SpeedDelta'), '25');
  assert.equal(relicValue(undefined, 'HPDelta'), '–');
  const subAffixes = [{ type: 'CriticalChanceBase', value: 0.097 }, null, { type: 'CriticalDamageBase', value: 0.218 }];
  assert.equal(relicCV({ subAffixes }).toFixed(1), '41.2');
  assert.equal(relicCV({}), 0);
});

test('small phone texts', () => {
  assert.equal(agoText(5), '5s ago');
  assert.equal(agoText(130), '2m ago');
  assert.equal(agoText(7300), '2h ago');
  assert.equal(isUid(' 700000001 '), true);
  assert.equal(isUid('12345678'), false);
  assert.equal(isUid('70000000a'), false);
  assert.equal(sortLabel('CV', 'DESC'), 'CV ↓');
  assert.equal(sortLabel('SpeedDelta', 'ASC'), 'SPD ↑');
});
