import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useMotionValue, useTransform } from 'framer-motion';
import { useSelector } from 'react-redux';
import { selectLoc } from '../../../store/localisationSlice';
import { useTranslatedHash } from '../../../utils/hashTranslation';
import { buildKey, buildLabel, keyStats, nameSize, wholeStat } from '../../../utils/phoneBuilds';
import { deriveDisplayStats, elementIconUrl, enkaUiUrl, fetchStatNames, getSkinList, NAME_FONT_CLASS_BY_LOCALE, pathIconUrl, statIconGetter } from '../../layout/user screens/dashboard children/builds/buildConstants';
import { BOUNCY, SOFT } from '../springs';
import { useOwnSwipe } from '../useOwnSwipe';
import { BuildLine } from './parts';
import { useCardColour } from './useCardColour';

const WIDE_LETTERS = ['jp', 'kr', 'cn', 'tw', 'ru']; // their name fonts have (almost) square letters
const artUrl = build => enkaUiUrl(getSkinList(build.avatarInfo)[0]?.cutin);

function Signature({ title }) {
  const locale = useSelector(selectLoc);
  const font = NAME_FONT_CLASS_BY_LOCALE[locale];
  const name = title ?? '…';
  return (
    <h2 className='pb-sign' style={{ fontSize: nameSize(name, WIDE_LETTERS.includes(locale)) }}>
      {!font && <i className='holiday-font' aria-hidden='true'>{name}</i>}
      <b className={font ?? 'league-gothic-font'}>{name}</b>
    </h2>
  );
}

function Heading({ build, title }) {
  const { AvatarBaseType, Element } = build.avatarInfo ?? {};
  return (
    <div className='pb-heading'>
      <div>
        <Signature title={title} />
        <BuildLine build={build} />
        <div className='pb-tags'>
          <span>
            {pathIconUrl(AvatarBaseType) && <img src={pathIconUrl(AvatarBaseType)} alt='' />}
            {elementIconUrl(Element) && <img src={elementIconUrl(Element)} alt={Element} />}
          </span>
          {build.level != null && <span>Lv {build.level}</span>}
          <span>E{build.rank ?? 0}</span>
        </div>
      </div>
      <div className='pb-cv'>CV<b>{(build.cv ?? 0).toFixed(1)}</b></div>
    </div>
  );
}

function Art({ build }) {
  const [state, setState] = useState('loading');
  const src = artUrl(build);
  if (!src || state === 'missing') return null;
  return <img className={state === 'loading' ? 'pb-loading' : ''} src={src} alt='' draggable={false} onLoad={() => setState('ready')} onError={() => setState('missing')} />;
}

function Cone({ weapon }) {
  const name = useTranslatedHash(weapon?.weaponNode?.nameHash);
  if (!weapon) return <p className='ph-sub'>No light cone</p>;
  return (
    <div className='pb-cone'>
      <img src={enkaUiUrl(weapon.weaponNode?.imagePath)} alt='' />
      <div><p>{name ?? '…'}</p><p className='ph-sub'>Lv {weapon.weaponLevel} · S{weapon.weaponRefinement}</p></div>
    </div>
  );
}

function Eidolons({ build }) {
  const icons = build.avatarInfo?.Ranks ?? {}, reached = build.rank ?? 0;
  return (
    <div className='pb-ranks' role='img' aria-label={`Eidolon ${reached}`}>
      {[1, 2, 3, 4, 5, 6].map(rank => (
        <span key={rank} className={rank <= reached ? 'pb-got' : ''}>{icons[rank] && <img src={enkaUiUrl(icons[rank])} alt='' />}</span>
      ))}
    </div>
  );
}

// The fade at the bottom tells that there is more, and leaves at the end of the list
function Stats({ stats }) {
  const ref = useRef(null);
  const [more, setMore] = useState(false);
  const check = () => { const el = ref.current; if (el) setMore(el.scrollHeight - el.scrollTop - el.clientHeight > 4); };
  useEffect(() => {
    check();
    const observer = new ResizeObserver(check);
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [stats]);
  return (
    <ul ref={ref} className={`pb-stats ${more ? 'pb-more' : ''}`} onScroll={check}>
      {stats.map(stat => (
        <li key={stat.type}>{statIconGetter(stat.type) && <img src={statIconGetter(stat.type)} alt='' />}{stat.label}<b>{wholeStat(stat)}</b></li>
      ))}
    </ul>
  );
}

const PLACE = {
  before: direction => ({ x: direction * 390 }),
  here: { x: 0, transition: BOUNCY },
  gone: direction => ({ x: -direction * 460, transition: { duration: .24, ease: 'easeIn' } }),
};

function Ticket({ build, title, direction, turned, onTurn, onStep, hasPrevious, hasNext }) {
  const colour = useCardColour(build.avatarId);
  const locale = useSelector(selectLoc);
  const [statNames, setStatNames] = useState(null);
  useEffect(() => {
    let cancelled = false;
    fetchStatNames(locale).then(names => { if (!cancelled) setStatNames(names); });
    return () => { cancelled = true; };
  }, [locale]);
  const stats = deriveDisplayStats(build.fightProps?.stats, statNames);

  const x = useMotionValue(0);
  const rotate = useTransform(x, value => value / 28);
  const dragged = useRef(false); // the click that ends a swipe must not turn the ticket

  function onKeyDown(e) {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onTurn(); }
    if (e.key === 'ArrowRight') onStep(1);
    if (e.key === 'ArrowLeft') onStep(-1);
  }

  return (
    <motion.div
      className='pb-ticket' style={{ x, rotate, '--c': colour }}
      role='button' tabIndex={0} aria-pressed={turned} aria-label={`${title ?? ''}, ${buildLabel(build)}, CV ${(build.cv ?? 0).toFixed(1)}. Turn over`}
      custom={direction} variants={PLACE} initial='before' animate='here' exit='gone'
      drag='x' dragDirectionLock dragConstraints={{ left: 0, right: 0 }} dragElastic={{ left: hasNext ? .9 : .2, right: hasPrevious ? .9 : .2 }} dragTransition={{ bounceStiffness: 230, bounceDamping: 15 }}
      onPointerDown={() => { dragged.current = false; }}
      onDragStart={() => { dragged.current = true; }}
      onDragEnd={(_, { offset, velocity }) => {
        const way = offset.x < 0 ? 1 : -1;
        if (Math.abs(offset.x) > 70 || (Math.abs(velocity.x) > 500 && Math.sign(velocity.x) === -way)) onStep(way);
      }}
      onClick={() => { if (!dragged.current) onTurn(); }}
      onKeyDown={onKeyDown}
    >
      <motion.div className='pb-flip' initial={false} animate={{ rotateY: turned ? 180 : 0 }} transition={SOFT}>
        <div className='pb-side' aria-hidden={turned}>
          <div className='pb-front'>
            <div className='pb-art'>
              <Art build={build} />
              <div><Heading build={build} title={title} /></div>
            </div>
            <div className='pb-keys'>{keyStats(stats).map(([label, value]) => <span key={label}><b>{value}</b>{label}</span>)}</div>
          </div>
        </div>
        <div className='pb-side pb-reverse' aria-hidden={!turned}>
          <div className='pb-back'>
            {artUrl(build) && <img className='pb-ghost' src={artUrl(build)} alt='' draggable={false} />}
            <Heading build={build} title={title} />
            <Cone weapon={build.equipsWeapon} />
            <Eidolons build={build} />
            <Stats stats={stats} />
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

// The ticket on screen. The old one flies off while the next one springs in.
function BuildTicket({ build, next, direction, ...props }) {
  const stage = useRef(null);
  useOwnSwipe(stage);
  useEffect(() => { // the art is large: fetch the next one before it is asked for
    if (next && artUrl(next)) new Image().src = artUrl(next);
  }, [next]);
  return (
    <div className='pb-stage' ref={stage}>
      <AnimatePresence initial={false} custom={direction}>
        <Ticket key={buildKey(build)} build={build} direction={direction} {...props} />
      </AnimatePresence>
    </div>
  );
}

export default BuildTicket;
