import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { characterIconUrl, handleCharacterIconError } from '../../layout/user screens/dashboard children/relicConstants';
import { wearersOf } from '../../../utils/phoneRelics';

const FACES = 3;

// The names of the builds. A popover, so that it lies above everything, the open dialog too.
function Names({ wearers, faces }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const tip = ref.current;
    tip.showPopover();
    const at = faces.current.getBoundingClientRect(), { width, height } = tip.getBoundingClientRect();
    const middle = at.left + Math.min(wearers.length, FACES) * 11;
    const left = Math.max(10, Math.min(innerWidth - width - 10, middle - width / 2)), below = at.top - height - 11 < 6;
    tip.classList.toggle('pr-under', below);
    tip.style.left = `${left}px`;
    tip.style.top = `${below ? at.bottom + 11 : at.top - height - 11}px`;
    tip.style.setProperty('--at', `${middle - left - 6}px`);
  }, [wearers, faces]);
  return (
    <span ref={ref} popover='manual' className='pr-names' role='status'>
      {wearers.map(({ avatarId, name }, i) => <span key={i}><img src={characterIconUrl(avatarId)} onError={handleCharacterIconError} alt='' />{name}</span>)}
    </span>
  );
}

// Who wears a relic. Hovering shows the names of the builds, on a phone tapping does.
function Wearers({ builds }) {
  const [shown, setShown] = useState(false);
  const ref = useRef(null), touched = useRef(false);
  const wearers = wearersOf(builds);

  useEffect(() => {
    if (!shown) return;
    const hide = e => { if (!ref.current?.contains(e.target)) setShown(false); };
    const scrolled = () => setShown(false);
    document.addEventListener('pointerdown', hide, true);
    document.addEventListener('scroll', scrolled, true);
    return () => {
      document.removeEventListener('pointerdown', hide, true);
      document.removeEventListener('scroll', scrolled, true);
    };
  }, [shown]);

  if (!wearers.length) return null;
  return (
    <button type='button' ref={ref} className='pr-who' aria-expanded={shown} aria-label={`Worn by: ${wearers.map(w => w.name).join(', ')}`}
      onPointerEnter={e => { if (e.pointerType === 'mouse') setShown(true); }} onPointerLeave={e => { if (e.pointerType === 'mouse') setShown(false); }}
      onPointerDown={e => { touched.current = e.pointerType !== 'mouse'; }} onBlur={() => setShown(false)}
      onClick={e => { e.stopPropagation(); setShown(now => touched.current ? !now : true); }}>
      {wearers.slice(0, FACES).map(({ avatarId }, i) => <img key={i} src={characterIconUrl(avatarId)} onError={handleCharacterIconError} alt='' draggable={false} />)}
      <span>{wearers.length > FACES ? `+${wearers.length - FACES} wear it` : wearers.length > 1 ? 'wear it' : 'wears it'}</span>
      {shown && <Names wearers={wearers} faces={ref} />}
    </button>
  );
}

export default Wearers;
