import { wallpaperInfo } from '../../assets/wallpapers';

// Who made the wallpaper. The names live in assets/wallpapers.js.
function ArtCredit({ wallpaper }) {
  const { artist, link } = wallpaperInfo(wallpaper);
  const text = `Wallpaper by ${artist ?? '[artist name]'}`;
  return link
    ? <a className='ph-credit' href={link} target='_blank' rel='noopener noreferrer'>{text}</a>
    : <span className='ph-credit'>{text}</span>;
}

export default ArtCredit;
