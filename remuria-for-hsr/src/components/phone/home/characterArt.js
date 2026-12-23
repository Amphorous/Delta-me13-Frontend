import { characterOfIcon } from '../../../utils/playerCard';
import { enkaUiUrl } from '../../layout/user screens/dashboard children/builds/buildConstants';

// Large art of the character in a profile picture, or null when it shows none
export function characterArt(icon) {
  const id = characterOfIcon(icon);
  return id && enkaUiUrl(`/ui/hsr/SpriteOutput/AvatarDrawCard/${id}.png`);
}
