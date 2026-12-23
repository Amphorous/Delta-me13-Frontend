import { useEffect, useRef } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router';
import { FaCalculator } from 'react-icons/fa';
import { IoMdSettings } from 'react-icons/io';
import { MdLeaderboard, MdPrivacyTip } from 'react-icons/md';
import { SlOptionsVertical } from 'react-icons/sl';
import { selectBackgroundImageKey } from '../../store/settingsSlice';
import LanguageClickable from '../layout/hover bar components/LanguageClickable';
import SignInHandle from '../layout/hover bar components/SignInHandle';
import ArtCredit from './ArtCredit';

// Logo, menu and login. The menu holds what the computer header and footer link to.
function PhoneTop() {
  const menu = useRef(null);
  const wallpaper = useSelector(selectBackgroundImageKey);
  useEffect(() => {
    // A tap anywhere else closes the menu, except in the language list, which sits outside this element
    function closeMenu(event) {
      if (event.target.closest('#root') && !menu.current?.contains(event.target)) menu.current?.removeAttribute('open');
    }
    document.addEventListener('pointerdown', closeMenu);
    return () => document.removeEventListener('pointerdown', closeMenu);
  }, []);

  return (
    <header className='ph-top'>
      <Link to='/home' className='ph-logo'>Re<span className='text-[var(--accent-muted)]'>:</span>muria</Link>
      <details ref={menu} className='ph-menu'>
        <summary className='ph-round' aria-label='Menu'><SlOptionsVertical /></summary>
        <div>
          <Link to='/leaderboards'><MdLeaderboard /> Leaderboards</Link>
          <Link to='/pull-calc'><FaCalculator /> Pulls</Link>
          <Link to='/settings'><IoMdSettings /> Settings</Link>
          <Link to='/legal-notice'><MdPrivacyTip /> Privacy Policy</Link>
          <LanguageClickable />
          <ArtCredit wallpaper={wallpaper} />
        </div>
      </details>
      <SignInHandle />
    </header>
  );
}

export default PhoneTop;
