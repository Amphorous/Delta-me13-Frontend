import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { MdOutlineEdit } from 'react-icons/md';
import { HiOutlineAdjustmentsHorizontal } from 'react-icons/hi2';
import { useTranslatedHash } from '../../../utils/hashTranslation';
import { buildDate, buildKey, groupByCharacter } from '../../../utils/phoneBuilds';
import { BOUNCY } from '../springs';
import { FilterIcons } from './BuildBar';
import { BuildLine, ColourBox, Face } from './parts';

function Row({ build, chosen, onPick }) {
  const cone = useTranslatedHash(build.equipsWeapon?.weaponNode?.nameHash);
  return (
    <ColourBox as='button' type='button' avatarId={build.avatarId} className='pb-row' aria-pressed={chosen} onClick={onPick}>
      <div><BuildLine build={build} date={false} /><p className='ph-sub ph-ell'>{[buildDate(build), cone].filter(Boolean).join(' · ')}</p></div>
      <span className='pb-rowcv'>{(build.cv ?? 0).toFixed(1)}</span>
    </ColourBox>
  );
}

function ListPanel({ builds, build, names, filter, order, isOwner, complete, onPick, onFilter, onOrder, onManage }) {
  const ref = useRef(null);
  useEffect(() => { // start at the chosen build. scrollIntoView would also push the page behind it
    const list = ref.current, row = list.querySelector('[aria-pressed=true]');
    if (row) list.scrollTop = row.getBoundingClientRect().top - list.getBoundingClientRect().top - list.clientHeight / 2;
  }, []);
  return (
    <>
      <div className='pb-tools'>
        <button type='button' className={Object.keys(filter).length ? 'pb-set' : ''} onClick={onFilter}>{Object.keys(filter).length ? <FilterIcons filter={filter} /> : <HiOutlineAdjustmentsHorizontal />}Filter</button>
        <button type='button' onClick={onOrder} aria-label={`CV, ${order === 'DESC' ? 'highest' : 'lowest'} first`}>CV <motion.span initial={false} animate={{ rotate: order === 'DESC' ? 0 : 180 }} transition={BOUNCY}>↓</motion.span></button>
        {isOwner && <button type='button' onClick={onManage}><MdOutlineEdit />Manage</button>}
      </div>
      <div className='pb-scroll' ref={ref}>
        {/* A new order slides in as a whole: rows that each fly to their new place leave the list empty for a moment. */}
        <motion.div key={order} initial={{ y: order === 'DESC' ? -28 : 28, opacity: .4 }} animate={{ y: 0, opacity: 1 }} transition={BOUNCY}>
          {groupByCharacter(builds).map(group => (
            <section key={group.avatarId}>
              <h3 className='pb-group'><Face avatarId={group.avatarId} />{names.get(group.avatarId)?.title ?? '…'}<span className='ph-sub'>{group.builds.length === 1 ? '1 build' : `${group.builds.length} builds`}</span></h3>
              {group.builds.map(b => <Row key={buildKey(b)} build={b} chosen={b === build} onPick={() => onPick(b)} />)}
            </section>
          ))}
        </motion.div>
        {!builds.length && <p>No builds.</p>}
        {!complete && <p className='ph-sub' role='status'>Loading more builds…</p>}
      </div>
    </>
  );
}

export default ListPanel;
