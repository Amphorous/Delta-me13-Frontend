import { useState } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router';
import { motion } from 'framer-motion';
import { cardBackgroundImages } from '../../../assets/backgroundImages';
import { selectCardBackgroundImageKey } from '../../../store/settingsSlice';
import { cardByKey, cardForUid, playerColours } from '../../../utils/playerCard';
import { errorText, isNotFound } from '../../../utils/players';
import { handlePfpImgError, usePfpUrl } from '../../../utils/pfps';
import SignedName from '../SignedName';
import { SOFT } from '../springs';
import { characterArt } from './characterArt';

// The character of the profile picture in front of the card background. Without a character, only the background.
function Picture({ card, art }) {
  const [state, setState] = useState('loading'); // 'ready' | 'missing'
  const background = cardBackgroundImages.find(image => image.key === card.key)?.url;
  return (
    <>
      <img className={art && state === 'ready' ? 'hp-card hp-behind' : 'hp-card'} src={background} alt='' draggable={false} style={{ objectPosition: `${card.x}% 50%` }} />
      {art && state !== 'missing' && (
        <motion.img className='hp-character' src={art} alt='' draggable={false} onLoad={() => setState('ready')} onError={() => setState('missing')}
          initial={{ x: '-50%', y: 34, opacity: 0 }} animate={state === 'ready' ? { x: '-50%', y: 0, opacity: 1 } : {}} transition={SOFT} />
      )}
    </>
  );
}

function Ticket({ card, art, face, children, ...props }) {
  return (
    <article className='hp-ticket' style={playerColours(card.hue)} {...props}>
      <div className='hp-top'>
        <Picture key={art} card={card} art={art} />
        <div className='hp-face'>{face}</div>
      </div>
      <div className='hp-stub'>{children}</div>
    </article>
  );
}

export function PlayerTicket({ player }) {
  const { uid } = player;
  const icon = usePfpUrl(player.headIcon);
  return (
    <Ticket card={cardForUid(uid)} art={characterArt(icon)} face={
      <>
        <div className='hp-who'><img key={icon} src={icon} onError={handlePfpImgError} alt='' draggable={false} /><SignedName name={player.nickname} holidayLetters={16} /></div>
        {player.signature && <p className='hp-sign'>{player.signature}</p>}
        {!player.buildsPublic && <span className='hp-private'>Builds private</span>}
        <span className='hp-uid'>UID {uid}</span>
      </>
    }>
      <dl className='hp-facts'>
        <div><dd>{player.region}</dd><dt>Region</dt></div>
        <div><dd>{player.level}</dd><dt>Level</dt></div>
        <div><dd>{player.achievementCount}</dd><dt>Achievements</dt></div>
      </dl>
      <Link to={`/dashboard/${uid}/relics`} className='ph-main hp-go' draggable={false}>Open dashboard →</Link>
    </Ticket>
  );
}

// Tickets without a player use the card background from the settings
function PlainTicket({ code = '000000000', children, ...props }) {
  const card = cardByKey(useSelector(selectCardBackgroundImageKey));
  return <Ticket card={card} face={children} {...props}><span className='ph-code block' aria-hidden='true'>{code}</span></Ticket>;
}

export function WelcomeTicket() {
  return <PlainTicket><h1 className='ph-big'>Welcome to Re<span className='text-[var(--accent-muted)]'>:</span>muria</h1><p>Enter a UID to see a player.</p></PlainTicket>;
}

export function FailedTicket({ uid, error }) {
  const missing = isNotFound(error);
  return <PlainTicket role='alert' code={uid || undefined}><h1 className='ph-big'>{missing ? 'User Not Found!' : 'No Answer!'}</h1><p>{missing ? 'Wrong UID perchance..?' : errorText(error)}</p></PlainTicket>;
}
