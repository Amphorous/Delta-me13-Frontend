import { useState } from 'react';
import { Link } from 'react-router';
import { useDispatch, useSelector } from 'react-redux';
import { FaCircleNotch, FaDice } from 'react-icons/fa';
import { GrSearch } from 'react-icons/gr';
import { ImEyeBlocked } from 'react-icons/im';
import { IoMdClose } from 'react-icons/io';
import ach from '../../assets/achievementIcon.webp';
import { backgroundImages } from '../../assets/backgroundImages';
import { wallpaperInfo } from '../../assets/wallpapers';
import { removeUser } from '../../store/localUsersSlice';
import { selectBackgroundImageKey } from '../../store/settingsSlice';
import { removeFocus, setFocus } from '../../store/userCardSlice';
import { handlePfpImgError, usePfpUrl } from '../../utils/pfps';
import { isUid } from '../../utils/phoneText';
import { errorText, isNotFound } from '../../utils/players';
import { usePlayerSearch } from '../layout/home screen/usePlayerSearch';
import { usePlayerCard } from '../layout/usePlayerCard';
import ArtCredit from './ArtCredit';
import PhoneTop from './PhoneTop';
import './phone.css';

const REGION_COLOURS = { MHY: '#fff', ASIA: '#FDF628', CN: '#FD4428', NA: '#FDA828', EU: '#285AFD', THM: '#2feb25' };

function ArtWindow({ wallpaper }) {
  const url = (backgroundImages.find(b => b.key === wallpaper) ?? backgroundImages[0])?.url;
  return (
    <div className='ph-window' style={{ backgroundImage: `url('${url}')`, backgroundPositionX: wallpaperInfo(wallpaper).position }}>
      <ArtCredit wallpaper={wallpaper} />
    </div>
  );
}

function PlayerTicket({ uid, wallpaper }) {
  const { player } = usePlayerCard(uid);
  const pfpUrl = usePfpUrl(player.headIcon);
  return (
    <article className='ph-tear ph-player'>
      <div>
        <ArtWindow wallpaper={wallpaper} />
        <div className='flex items-center gap-3'>
          <img src={pfpUrl} onError={handlePfpImgError} alt='' className='w-14 h-14 rounded-full bg-black/20 shrink-0' />
          <h1 className={`ph-big min-w-0 ${player.nickname?.length > 16 ? 'ph-long' : ''}`}>{player.nickname}</h1>
        </div>
        <p className='ph-sig'>{player.signature}</p>
        <div className='ph-pills'>
          <span className='ph-pill' style={{ background: REGION_COLOURS[player.region], color: player.region === 'EU' ? '#fff' : '#000' }}>{player.region}</span>
          <span className='ph-pill'>TL {player.level}</span>
          <span className='ph-pill' style={{ background: '#78350f' }}><img src={ach} alt='Achievements' className='w-3.5 h-3.5' />{player.achievementCount}</span>
          <span className='ph-pill'>UID {uid}</span>
          {!player.buildsPublic && <span className='ph-pill' style={{ background: '#7f1d1d' }}><ImEyeBlocked size={12} /> Builds Private</span>}
        </div>
      </div>
      <div className='flex items-center justify-between gap-3'>
        <span className='ph-code' aria-hidden='true'>{uid}</span>
        <Link to={`/dashboard/${uid}/relics`} className='ph-main'>Dashboard</Link>
      </div>
    </article>
  );
}

function FailedTicket({ uid, error, wallpaper }) {
  return (
    <div className='mt-auto' role='alert'>
      <div className='ph-tear'>
        <div>
          <h1 className='ph-big'>{isNotFound(error) ? 'User Not Found!' : 'No Answer!'}</h1>
          <p className='mt-2'>{isNotFound(error) ? 'Wrong UID perchance..?' : errorText(error)}</p>
        </div>
        <div><span className='ph-code block' aria-hidden='true'>{uid || '000000000'}</span></div>
      </div>
      <div className='mt-2'><ArtCredit wallpaper={wallpaper} /></div>
    </div>
  );
}

function WelcomeTicket({ wallpaper }) {
  return (
    <article className='ph-tear ph-player'>
      <div>
        <ArtWindow wallpaper={wallpaper} />
        <h1 className='ph-big'>Welcome to Re<span className='text-[var(--accent-muted)]'>:</span>muria</h1>
      </div>
      <div><span className='ph-code block' aria-hidden='true'>000000000</span></div>
    </article>
  );
}

function RecentChip({ user, open, onOpen, onRemove }) {
  const pfpUrl = usePfpUrl(user.headIcon);
  return (
    <div className={`ph-chip ph-glass ${open ? 'ph-on' : ''}`}>
      <button type='button' onClick={onOpen}>
        <img src={pfpUrl} onError={handlePfpImgError} alt='' /><span className='ph-ell'>{user.nickname}</span>
      </button>
      {open && <button type='button' className='ph-remove' onClick={onRemove} aria-label={`Remove ${user.nickname} from this list`}><IoMdClose /></button>}
    </div>
  );
}

function PhoneHome() {
  const dispatch = useDispatch();
  const { searching, error, clearError, search, random } = usePlayerSearch();
  const localUsers = useSelector(state => state.localUsers);
  const focusedUid = useSelector(state => state.focusedUser?.uid);
  const wallpaper = useSelector(selectBackgroundImageKey);
  const [searched, setSearched] = useState('');
  const found = localUsers.some(user => user.uid === focusedUid);

  function submit(event) {
    event.preventDefault();
    const uid = new FormData(event.currentTarget).get('uid').trim();
    if (!isUid(uid)) return;
    document.activeElement?.blur(); // closes the keyboard
    setSearched(uid);
    search(uid);
  }

  return (
    <div className='ph-page'>
      <PhoneTop />
      <main className='ph-home'>
        {found ? <PlayerTicket key={focusedUid} uid={focusedUid} wallpaper={wallpaper} />
          : error ? <FailedTicket uid={searched} error={error} wallpaper={wallpaper} />
          : <WelcomeTicket wallpaper={wallpaper} />}
      </main>
      <div className='ph-find'>
        <div className='ph-chips'>
          <div className='ph-chip ph-glass'>
            <button type='button' disabled={searching} onClick={() => { setSearched(''); random(); }}><FaDice size={20} className='ml-1.5' /> Random</button>
          </div>
          {[...localUsers].reverse().map(user => (
            <RecentChip key={user.uid} user={user} open={user.uid === focusedUid}
              onOpen={() => { clearError(); dispatch(setFocus(user)); }}
              onRemove={() => { dispatch(removeFocus()); dispatch(removeUser(user.uid)); }} />
          ))}
        </div>
        <form className='ph-search ph-glass' onSubmit={submit}>
          <input key={found ? focusedUid : searched} name='uid' defaultValue={found ? focusedUid : searched} aria-label='UID' placeholder='Enter UID'
            inputMode='numeric' autoComplete='off' required pattern='\s*[0-9]{9,}\s*' title='A UID has at least 9 numbers.' />
          <button type='submit' className='ph-round' disabled={searching} aria-label='Search'>
            {searching ? <FaCircleNotch className='animate-spin' /> : <GrSearch />}
          </button>
        </form>
      </div>
    </div>
  );
}

export default PhoneHome;
