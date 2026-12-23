import { createElement } from 'react';
import { characterIconUrl, handleCharacterIconError } from '../../layout/user screens/dashboard children/builds/buildConstants';
import { buildDate, buildLabel } from '../../../utils/phoneBuilds';
import { useCardColour } from './useCardColour';

export function Face({ avatarId }) {
  const colour = useCardColour(avatarId);
  return <img className='pb-face' style={{ '--c': colour }} src={characterIconUrl(avatarId)} onError={handleCharacterIconError} alt='' draggable={false} />;
}

// The build's own name, with a green dot for the live one
export function BuildLine({ build, date = true }) {
  return (
    <p className='pb-line'>
      {build.isStatic && <span className='pb-live' />}
      <b>{buildLabel(build)}</b>
      {date && <span>{buildDate(build)}</span>}
    </p>
  );
}

// A row that takes the colour of its character
export function ColourBox({ as = 'div', avatarId, ...props }) {
  return createElement(as, { ...props, style: { '--c': useCardColour(avatarId) } });
}
