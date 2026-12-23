import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import tinycolor from 'tinycolor2';
import { PLAYER_CARDS, cardByKey, cardForUid, characterOfIcon, neighbour, playerColours } from '../src/utils/playerCard.js';

test('every card background is in the list, and nothing else', () => {
  const files = readdirSync(new URL('../src/assets/card_backgrounds', import.meta.url)).map(f => 'card_backgrounds/' + f.replace(/\.[^.]+$/, ''));
  assert.deepEqual(PLAYER_CARDS.map(card => card.key).sort(), files.sort());
});

test('a UID always gets the same card, as text or number and at any length', () => {
  assert.equal(cardForUid('760000001'), cardForUid(760000001));
  assert.ok(PLAYER_CARDS.includes(cardForUid('1800000001')));
});

test('neighbouring UIDs are spread over all the cards', () => {
  const count = new Map();
  for (let i = 0; i < 1700; i++) count.set(cardForUid(760000000 + i), (count.get(cardForUid(760000000 + i)) ?? 0) + 1);
  assert.equal(count.size, PLAYER_CARDS.length);
  assert.ok(Math.max(...count.values()) < 200, 'no card is handed out twice as often as it should be');
});

test('a chosen card that no longer exists falls back to the first', () => {
  assert.equal(cardByKey('card_backgrounds/yelan').key, 'card_backgrounds/yelan');
  assert.equal(cardByKey('card_backgrounds/gone'), PLAYER_CARDS[0]);
});

test('the character is read from the profile picture', () => {
  assert.equal(characterOfIcon('https://enka.network/ui/hsr/SpriteOutput/AvatarRoundIcon/Avatar/1015.png'), '1015');
  assert.equal(characterOfIcon('https://enka.network/ui/hsr/SpriteOutput/AvatarRoundIcon/1005.png'), '1005');
  assert.equal(characterOfIcon('https://enka.network/ui/hsr/SpriteOutput/AvatarRoundIcon/Series/200101.png'), null);
  assert.equal(characterOfIcon('https://enka.network/ui/hsr/SpriteOutput/AvatarRoundIcon/UI_Message_Contacts_Anonymous.png'), null);
  assert.equal(characterOfIcon(undefined), null);
});

test('white text is readable on every ticket and button colour', () => {
  for (const card of PLAYER_CARDS) {
    const colours = playerColours(card.hue);
    for (const name of ['--ticket', '--ticket-button']) assert.ok(tinycolor.readability('#fff', colours[name]) >= 4.5, `${card.key} ${name}`);
    assert.ok(tinycolor.readability(colours['--accent-muted'], colours['--ticket']) >= 4.5, card.key);
  }
});

test('swiping stops at both ends', () => {
  const users = [{ uid: 'a' }, { uid: 'b' }];
  assert.equal(neighbour(users, 'a', 1), users[1]);
  assert.equal(neighbour(users, 'a', -1), null);
  assert.equal(neighbour(users, 'b', 1), null);
  assert.equal(neighbour(users, 'x', 1), null);
});
