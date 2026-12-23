import { characterIconUrl } from '../../layout/user screens/dashboard children/builds/buildConstants';
import useCardStops from '../../layout/user screens/dashboard children/builds/useCardStops';

const PLAIN = '#52525b'; // while the character's own colour is still being read

export function useCardColour(avatarId) {
  return useCardStops(avatarId, avatarId == null ? null : characterIconUrl(avatarId))?.[0] ?? PLAIN;
}
