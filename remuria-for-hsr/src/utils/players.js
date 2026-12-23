// Plain rules about players and failed answers. The requests themselves are in playersApi.js.

const FIELDS = ['uid', 'nickname', 'signature', 'region', 'headIcon', 'level', 'achievementCount', 'buildsPublic'];

// Keeps the fields the site shows. An answer without a UID is not a player, whatever its status says.
export function toPlayer(data) {
  if (!data?.uid) throw new Error('The answer holds no player');
  return Object.fromEntries(FIELDS.map(field => [field, data[field]]));
}

// Celestia answers 404 for a player it does not know and 400 for one Enka does not know.
export function isNotFound(err) {
  return err?.response?.status === 404 || err?.response?.status === 400;
}

export function errorText(err) {
  if (err?.playerMessage) return err.playerMessage;
  if (isNotFound(err)) return 'There is no player with this UID.';
  if (err?.response?.data?.maintenance) return 'New game data is being loaded. Please try again in a minute.';
  return 'The server could not answer right now. Please try again in a minute.';
}
