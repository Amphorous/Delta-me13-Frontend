import { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { MotionConfig } from 'framer-motion';
import { FaCircleNotch, FaDice } from 'react-icons/fa';
import { GrSearch } from 'react-icons/gr';
import { IoMdClose } from 'react-icons/io';
import { removeUser } from '../../store/localUsersSlice';
import { removeFocus, setFocus } from '../../store/userCardSlice';
import { handlePfpImgError, usePfpUrl } from '../../utils/pfps';
import { isUid } from '../../utils/phoneText';
import { cardForUid, neighbour } from '../../utils/playerCard';
import { usePlayerSearch } from '../layout/home screen/usePlayerSearch';
import { usePlayerCard } from '../layout/usePlayerCard';
import { characterArt } from './home/characterArt';
import Printout from './home/Printout';
import { FailedTicket, PlayerTicket, WelcomeTicket } from './home/Tickets';
import PhoneTop from './PhoneTop';
import './phone.css';
import './home/home.css';

// Asks the server for the newest data of the open player. Not inside the ticket: that stays on the page while it flies away,
// and its late answer would bring the old player back.
function LoadPlayer({ uid }) {
  usePlayerCard(uid);
  return null;
}

function Recent({ user, open, near, onOpen, onRemove }) {
  const icon = usePfpUrl(user.headIcon);
  const art = characterArt(icon);
  useEffect(() => { // the art is large: fetch the ones next to the open ticket before they are asked for
    if (near && art) new Image().src = art;
  }, [near, art]);
  return (
    <li className={open ? 'hp-open' : ''} style={{ '--h': cardForUid(user.uid).hue }}>
      <button type='button' onClick={onOpen} aria-pressed={open}><img key={icon} src={icon} onError={handlePfpImgError} alt='' /><span className='ph-ell block'>{user.nickname}</span></button>
      {open && <button type='button' className='hp-remove' onClick={onRemove} aria-label={`Remove ${user.nickname} from this list`}><i><IoMdClose /></i></button>}
    </li>
  );
}

// Home on a phone: a ticket printer. A search prints the player's ticket out of the slit, on top of the machine.
// Picked mockup: docs/design/phone-home.html, round 2 C.
function PhoneHome() {
  const dispatch = useDispatch();
  const { searching, error, clearError, search, random } = usePlayerSearch();
  const localUsers = useSelector(state => state.localUsers);
  const focusedUser = useSelector(state => state.focusedUser);
  const focusedUid = focusedUser?.uid;
  const [text, setText] = useState('');
  const [searched, setSearched] = useState('');
  const [how, setHow] = useState({ step: 0, quick: false }); // how the next ticket comes: after a swipe, a tap or a search
  const [printing, setPrinting] = useState(false);
  const row = useRef(null);

  const users = [...localUsers].reverse(); // newest first
  const at = users.findIndex(user => user.uid === focusedUid);
  const found = at >= 0;
  const ticket = searching ? null : found ? focusedUid : error ? 'failed' : 'welcome';

  useEffect(() => { // show the open player in the row. scrollIntoView would also move the page
    const list = row.current, open = list?.querySelector('.hp-open');
    if (open) list.scrollTo({ left: open.offsetLeft - (list.clientWidth - open.clientWidth) / 2, behavior: 'smooth' });
    if (found) setText('');
  }, [focusedUid, found]);

  function open(user, step = 0) {
    if (user.uid === focusedUid) return;
    clearError();
    setHow({ step, quick: true });
    setPrinting(true);
    dispatch(setFocus(user));
  }

  function find(start, uid = '') {
    document.activeElement?.blur(); // closes the keyboard
    setSearched(uid);
    setHow({ step: 0, quick: false });
    setPrinting(true);
    start();
  }

  function submit(event) {
    event.preventDefault();
    const uid = text.trim();
    if (isUid(uid)) find(() => search(uid), uid);
  }

  function remove(user) {
    const next = neighbour(users, user.uid, 1) ?? neighbour(users, user.uid, -1);
    if (next) open(next);
    else { setHow({ step: 0, quick: true }); dispatch(removeFocus()); }
    dispatch(removeUser(user.uid));
  }

  function step(way) {
    const next = neighbour(users, focusedUid, way);
    if (next) open(next, way);
  }

  return (
    <MotionConfig reducedMotion='user'>
      <div className='ph-page hp-page'>
        <PhoneTop />
        <div className={`hp-machine ${searching || printing ? 'hp-busy' : ''}`}>
          <form className='hp-search' onSubmit={submit}>
            <input name='uid' value={text} onChange={event => setText(event.target.value)} aria-label='UID' placeholder='Enter UID'
              inputMode='numeric' autoComplete='off' required pattern='\s*[0-9]{9,}\s*' title='A UID has at least 9 numbers.' />
            <button type='button' disabled={searching} onClick={() => find(random)} aria-label='Random player'><FaDice size={21} /></button>
            <button type='submit' className='hp-find' disabled={searching} aria-label='Search'>{searching ? <FaCircleNotch className='animate-spin' /> : <GrSearch />}</button>
          </form>
          <div className='hp-slit' />
        </div>
        {found && <LoadPlayer uid={focusedUid} />}
        <Printout id={ticket} step={how.step} quick={how.quick} onStep={found && users.length > 1 ? step : null} onPrinted={() => setPrinting(false)}>
          {found ? <PlayerTicket player={focusedUser} /> : error ? <FailedTicket uid={searched} error={error} /> : <WelcomeTicket />}
        </Printout>
        <ul className='hp-people' ref={row}>
          {users.map((user, i) => <Recent key={user.uid} user={user} open={user.uid === focusedUid} near={found && Math.abs(i - at) === 1} onOpen={() => open(user)} onRemove={() => remove(user)} />)}
        </ul>
      </div>
    </MotionConfig>
  );
}

export default PhoneHome;
