import { useEffect, useRef, useState } from 'react';
import { animate, motion, MotionConfig } from 'framer-motion';
import { IoOptionsOutline } from 'react-icons/io5';
import { MdArrowBackIosNew, MdArrowForwardIos } from 'react-icons/md';
import { relicStep, shortRange } from '../../utils/phoneRelics';
import { sortLabel } from '../../utils/phoneText';
import Sheet from './Sheet';
import { PANEL } from './springs';
import { RelicTile } from './relics/parts';
import RelicDialog from './relics/RelicDialog';
import RelicFilter from './relics/RelicFilter';
import './relics/relics.css';

const TABS = 80; // the tiles run on behind the bottom row, which is this high

function EmptyTicket({ children }) {
  return <div className='ph-stub'><div>{children}</div><div>VOID</div></div>;
}

// The relics page on a phone. DashboardsRelics holds the data and the filters, this only shows them.
function PhoneRelics({ relics, names, showCV, slots, typeFilter, onSlot, filter, onClearFilter, find, sortBy, sortOrder, onSort, range, canGoPrev, canGoNext, onPage }) {
  const [filtering, setFiltering] = useState(false);
  const [opened, setOpened] = useState(null); // { record, direction, turning }
  const list = useRef(null), tiles = useRef(null), from = useRef(0), turning = useRef(false);
  const order = sortLabel(sortBy, sortOrder), chosen = slots.find(slot => slot.value === typeFilter?.value);

  useEffect(() => {
    if (relics === null) { list.current.scrollTop = 0; return; }
    // The large ticket was swiped past the end of a page: go on with the first or last relic of the new one
    setOpened(now => {
      if (!now?.turning) return now;
      const record = Array.isArray(relics) ? relics.at(now.turning > 0 ? 0 : -1) : null;
      return record ? { record, direction: now.turning } : null;
    });
  }, [relics]);

  async function turn(direction) {
    if (turning.current) return;
    turning.current = true;
    if (tiles.current) await animate(tiles.current, { x: direction * -46, opacity: 0 }, { duration: matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : .13, ease: 'easeIn' });
    turning.current = false;
    from.current = direction;
    onPage(direction);
  }

  function step(direction) {
    const next = relicStep(relics, opened.record.relic.relicId, direction, { canGoPrev, canGoNext });
    if (next?.record) setOpened({ record: next.record, direction });
    if (next?.page) { setOpened(now => ({ ...now, turning: direction })); from.current = 0; onPage(direction); }
  }

  function closed(relicId) {
    setOpened(null);
    requestAnimationFrame(() => [...(list.current?.querySelectorAll('.pr-tile') ?? [])].find(tile => tile.dataset.relic === String(relicId))?.querySelector('.pr-open').focus({ preventScroll: true }));
  }

  function clear() {
    if (chosen) onSlot(chosen);
    if (filter) onClearFilter();
    onSort('CV', 'DESC');
  }

  return (
    <MotionConfig reducedMotion='user'>
      <div className='pr-page'>
        <div className='pr-list' ref={list}>
          {relics === null
            ? <div className='pr-tiles' role='status' aria-label='Loading relics'>{Array.from({ length: 6 }, (_, i) => <div key={i} className='ph-wait' />)}</div>
            : relics === 'error' ? <EmptyTicket>The relics could not be loaded. Please try again in a minute.</EmptyTicket>
            : !relics?.length ? <EmptyTicket>{filter || typeFilter ? 'No relics match' : 'No relics'}</EmptyTicket>
            : <motion.div className='pr-tiles' ref={tiles} initial={{ x: from.current * 46, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={PANEL}>
                {relics.map((record, i) => (
                  <RelicTile key={record.relic.relicId ?? i} record={record} name={names.get(record.relic.tid)?.relicName} showCV={showCV} sortBy={sortBy}
                    hidden={opened?.record.relic.relicId === record.relic.relicId} onOpen={() => setOpened({ record, direction: 1 })} />
                ))}
              </motion.div>}
        </div>
        <div className='pr-pager'>
          <button type='button' disabled={!canGoPrev || relics === null} onClick={() => turn(-1)} aria-label='Previous page'><MdArrowBackIosNew /></button>
          <button type='button' className={`pr-middle ${filter || typeFilter ? 'pr-on' : ''}`} onClick={() => setFiltering(true)} aria-label={`Filter and order. ${range}, ordered by ${order}`}>
            {chosen ? <img src={chosen.icon} alt='' /> : <IoOptionsOutline />}<b>{shortRange(range)}</b>{order}
          </button>
          <button type='button' disabled={!canGoNext || relics === null} onClick={() => turn(1)} aria-label='Next page'><MdArrowForwardIos /></button>
        </div>
      </div>
      <Sheet title='Filter and order' open={filtering} onClose={() => setFiltering(false)} footer={<>
        <button type='button' className='pr-clear' onClick={clear}>Clear</button>
        <button type='button' className='ph-main' onClick={() => setFiltering(false)}>{relics?.length === 0 ? 'No relics match' : 'Show relics'}</button>
      </>}>
        <RelicFilter {...{ slots, typeFilter, onSlot, filter, onClearFilter, find, sortBy, sortOrder, onSort }} />
      </Sheet>
      {opened && <RelicDialog {...opened} waiting={!!opened.turning} names={names} showCV={showCV} sortBy={sortBy} list={list} under={TABS} onStep={step} onClosed={closed} />}
    </MotionConfig>
  );
}

export default PhoneRelics;
