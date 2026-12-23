// What a player's ticket looks like. Everyone sees the same picture for the same player, whatever they chose for their own site.

// hue: the main colour of the picture. x: which part of it a tall ticket shows, 0 is the left edge and 100 the right.
export const PLAYER_CARDS = [
  ['albedo', 232, 70], ['alpachino', 12, 68], ['attunement', 248, 50], ['chiori', 38, 78], ['costco', 352, 62], ['fint', 232, 88],
  ['foongus land', 45, 74], ['furina', 212, 70], ['gamingus', 4, 88], ['gift of splendor', 262, 86], ['lauma', 182, 74], ['lohen', 218, 90],
  ['perpetual', 70, 66], ['prune', 268, 50], ['skirk', 250, 84], ['tartar', 2, 88], ['yelan', 226, 72],
].map(([name, hue, x]) => ({ key: `card_backgrounds/${name}`, hue, x }));

export const cardByKey = key => PLAYER_CARDS.find(card => card.key === key) ?? PLAYER_CARDS[0];

export function cardForUid(uid) {
  const mixed = [...String(uid)].reduce((sum, digit) => (sum * 31 + Number(digit) + 5) % 9973, 7);
  return PLAYER_CARDS[mixed % PLAYER_CARDS.length];
}

// Only about half of the profile pictures show a character, and those are named after them: .../1005.png
export const characterOfIcon = url => /\/AvatarRoundIcon\/(?:Avatar\/)?(\d{4})\.png/.exec(url ?? '')?.[1] ?? null;

export const playerColours = hue => ({
  '--ticket': `hsl(${hue}, 32%, 15%)`,
  '--ticket-button': `hsl(${hue}, 48%, 32%)`,
  '--accent-muted': `hsl(${hue}, 72%, 74%)`,
});

export function neighbour(users, uid, step) {
  const at = users.findIndex(user => user.uid === uid);
  return at < 0 ? null : users[at + step] ?? null;
}
