import { useLayoutEffect, useRef } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'framer-motion';
import { PANEL } from '../springs';
import { useOwnSwipe } from '../useOwnSwipe';
import { growTicket } from './growTicket';
import { LargeRelic } from './parts';
import { gradeColours } from '../../../utils/phoneRelics';

const FLY = {
  enter: direction => ({ x: `${direction * 110}%`, rotate: direction * 8 }),
  here: { x: 0, rotate: 0 },
  leave: direction => ({ x: `${direction * -110}%`, rotate: direction * -8, transition: { duration: .22, ease: 'easeIn' } }),
};

// The large ticket. Tapping it, Escape and the back button minimise it into its tile again, swiping goes on to the next relic.
function RelicDialog({ record, direction, waiting, names, showCV, sortBy, list, under, onStep, onClosed }) {
  const dialog = useRef(null), growing = useRef(null), closing = useRef(false), dragged = useRef(false);
  const info = names.get(record.relic.tid), id = record.relic.relicId;
  useOwnSwipe(dialog);

  // The parts to measure: the large ticket and the tile it belongs to
  function parts() {
    const same = el => el.dataset.relic === String(id);
    return { ticket: [...dialog.current.querySelectorAll('.pr-big')].findLast(same), tile: [...list.current.querySelectorAll('.pr-tile')].find(same) };
  }

  useLayoutEffect(() => {
    const element = dialog.current;
    if (!element.open) element.showModal();
    const { ticket, tile } = parts();
    if (tile) growing.current = growTicket({ dialog: element, ticket, tile, list: list.current, under, open: true, onDone: finished });
    return () => {
      growing.current?.clear();
      growing.current = null;
      element.close();
    };
    // only when it opens
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function finished(isLarge) {
    if (isLarge) growing.current = null;
    else onClosed(id);
  }

  function close() {
    if (closing.current) return;
    closing.current = true;
    if (growing.current) { growing.current.turnBack(); return; } // still opening
    const { ticket, tile } = parts();
    if (!tile || !ticket) { onClosed(id); return; }
    const scroller = list.current, top = tile.offsetTop - scroller.scrollTop;
    if (top < tile.offsetHeight * -.4 || top + tile.offsetHeight * .6 > scroller.clientHeight - under) scroller.scrollTop = tile.offsetTop - 60;
    growing.current = growTicket({ dialog: dialog.current, ticket, tile, list: scroller, under, open: false, onDone: finished });
  }

  function step(direction) {
    if (closing.current || growing.current || waiting) return;
    dialog.current.focus(); // a focused button leaves with its ticket, and the keys have to keep working
    onStep(direction);
  }

  return (
    <dialog ref={dialog} className='pr-dialog' tabIndex={-1} aria-label={info?.relicName ?? 'Relic'}
      onCancel={e => { e.preventDefault(); close(); }} onClose={() => onClosed(id)}
      onKeyDown={e => { if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1); }}
      onPointerDownCapture={() => { dragged.current = false; }} onClick={() => { if (!dragged.current) close(); }}>
      <button type='button' className='sr-only'>Close</button>
      <div className='pr-dim' />
      <div className='pr-hold'>
        <MotionConfig reducedMotion='user'>
          <AnimatePresence initial={false} custom={direction}>
            <motion.article key={id} data-relic={id} className={`pr-big ${showCV ? 'pr-graded' : ''}`} style={gradeColours(record.relic, showCV)} aria-busy={waiting}
              custom={direction} variants={FLY} initial='enter' animate='here' exit='leave' transition={PANEL}
              drag='x' dragDirectionLock dragSnapToOrigin dragElastic={.9} dragConstraints={{ left: 0, right: 0 }} onDragStart={() => { dragged.current = true; }}
              onDragEnd={(_, { offset, velocity }) => { if (Math.abs(offset.x) > 70 || Math.abs(velocity.x) > 450) step((Math.abs(offset.x) > 70 ? offset.x : velocity.x) < 0 ? 1 : -1); }}>
              <LargeRelic record={record} name={info?.relicName} setName={info?.setName} showCV={showCV} sortBy={sortBy} />
            </motion.article>
          </AnimatePresence>
        </MotionConfig>
      </div>
    </dialog>
  );
}

export default RelicDialog;
