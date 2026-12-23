import { Link, Navigate, NavLink, Outlet } from 'react-router';
import { GoShieldCheck } from 'react-icons/go';
import { IoHomeOutline } from 'react-icons/io5';
import { IoMdRefresh } from 'react-icons/io';
import { LuUsersRound } from 'react-icons/lu';
import { MdArrowBackIosNew } from 'react-icons/md';
import relicIcon from '../../assets/relicIcons/IconRelicHead.png';
import { handlePfpImgError, usePfpUrl } from '../../utils/pfps';
import { agoText } from '../../utils/phoneText';
import { usePlayerCard } from '../layout/usePlayerCard';
import RefreshWarningBanner from '../RefreshWarningBanner';
import { useAuthCheck } from '../useAuthCheck';
import './phone.css';

// The dashboard's frame on a phone: the player on top, the open page, and the tabs as a strip of tickets.
function PhoneDashboard({ uid, tab, refreshKey, bumpRefresh }) {
  useAuthCheck(); // the login button that normally does this is not on this screen
  const { player, timeout, refreshing, warning, setWarning, refresh } = usePlayerCard(uid, bumpRefresh);
  const pfpUrl = usePfpUrl(player.headIcon);

  // The dashboard's own home is still empty, and the Home tab goes to the search
  if (tab === 'home' || tab === '') return <Navigate to={`/dashboard/${uid}/relics`} replace />;

  return (
    <div className='ph-page'>
      <header className='ph-slim'>
        <Link to='/home' className='ph-round' aria-label='Back to search'><MdArrowBackIosNew /></Link>
        <img src={pfpUrl} onError={handlePfpImgError} alt='' className='w-[38px] h-[38px] rounded-full bg-black/20 shrink-0' />
        <div className='flex-1 min-w-0'>
          <h1 className='ph-ell font-bold'>{player.nickname}</h1>
          <p className='ph-sub ph-ell'>{player.region} · TL {player.level} · {agoText(timeout + 60)}</p>
        </div>
        <button type='button' className='ph-round' onClick={refresh} disabled={refreshing || timeout < 0} aria-label='Refresh'>
          {timeout < 0 && !refreshing ? `${-timeout}s` : <IoMdRefresh size={22} className={refreshing ? 'animate-spin' : ''} />}
        </button>
      </header>
      <div className='px-4 empty:hidden [&:not(:empty)]:pt-3'>
        <RefreshWarningBanner warning={warning} onDismiss={() => setWarning(null)} />
      </div>
      <main className='flex-1 min-h-0 flex flex-col'>
        <Outlet context={{ refreshKey, bumpRefresh }} />
      </main>
      <nav className='ph-tabs'>
        <Link to='/home'><IoHomeOutline />Home</Link>
        <NavLink to={`/dashboard/${uid}/relics`}><img src={relicIcon} alt='' />Relics</NavLink>
        <NavLink to={`/dashboard/${uid}/builds`}><LuUsersRound />Builds</NavLink>
        <NavLink to={`/dashboard/${uid}/validate`}><GoShieldCheck />Verify</NavLink>
      </nav>
    </div>
  );
}

export default PhoneDashboard;
