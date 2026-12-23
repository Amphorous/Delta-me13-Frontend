import { useRef } from 'react';
import { motion } from 'framer-motion';
import { buildKey, buildLabel } from '../../../utils/phoneBuilds';
import { elementIconUrl, pathIconUrl } from '../../layout/user screens/dashboard children/builds/buildConstants';
import { BOUNCY, SNAPPY } from '../springs';
import { useOwnSwipe } from '../useOwnSwipe';
import { BuildLine, ColourBox, Face } from './parts';

export function FilterIcons({ filter }) {
  return (
    <>
      {filter.path && <img src={pathIconUrl(filter.path)} alt='' />}
      {filter.element && <img src={elementIconUrl(filter.element)} alt='' />}
      {filter.avatarId && <Face avatarId={filter.avatarId} />}
    </>
  );
}

// Where you are among the builds: a strip with one piece per build, and a bar that opens the list.
function BuildBar({ builds, build, title, direction, complete, filter, onStep, onOpen }) {
  const bar = useRef(null);
  useOwnSwipe(bar);
  const dragged = useRef(false);
  const at = builds.indexOf(build);
  const filtered = Object.keys(filter).length > 0;
  return (
    <div className='pb-bar'>
      {builds.length > 1 && (
        <div className={`pb-strip ${builds.length > 24 ? 'pb-tight' : ''}`} aria-hidden='true'>
          {builds.map(b => <ColourBox as='i' key={buildKey(b)} avatarId={b.avatarId} className={b === build ? 'pb-on' : ''} />)}
        </div>
      )}
      <motion.div ref={bar} drag='x' dragDirectionLock dragConstraints={{ left: 0, right: 0 }} dragElastic={.35} dragTransition={{ bounceStiffness: 380, bounceDamping: 22 }}
        onPointerDown={() => { dragged.current = false; }} onDragStart={() => { dragged.current = true; }}
        onDragEnd={(_, { offset }) => { if (Math.abs(offset.x) > 50) onStep(offset.x < 0 ? 1 : -1); }}>
        <ColourBox as='button' type='button' avatarId={build.avatarId} className='pb-now' onClick={() => { if (!dragged.current) onOpen(); }}
          aria-label={`${title ?? ''}, ${buildLabel(build)}. Build ${at + 1} of ${builds.length}${filtered ? ', filtered' : ''}. Show the list`}>
          <motion.span key={`face ${build.avatarId}`} initial={{ scale: .5, rotate: -25 }} animate={{ scale: 1, rotate: 0 }} transition={BOUNCY}><Face avatarId={build.avatarId} /></motion.span>
          <motion.div key={buildKey(build)} initial={{ x: direction * 34, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={SNAPPY}>
            <p className='pb-name league-gothic-font'>{title ?? '…'}</p>
            <BuildLine build={build} />
          </motion.div>
          <span className='pb-count'><b>{at + 1}/{builds.length}{complete ? '' : '+'}</b><span>{filtered ? <FilterIcons filter={filter} /> : 'All '}▴</span></span>
        </ColourBox>
      </motion.div>
    </div>
  );
}

export default BuildBar;
