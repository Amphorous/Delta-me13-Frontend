import { useRef } from 'react';
import { AnimatePresence, motion, useMotionValue, useTransform } from 'framer-motion';
import { BOUNCY } from '../springs';
import { useOwnSwipe } from '../useOwnSwipe';

const SWIPE = 60; // px sideways that count as a swipe

// Out of the slit in short pushes, like a real printer, and the last bit drops. Then off: to the side after a swipe, down otherwise.
const ROLL = {
  slit: { y: '-102%' },
  out: ({ quick }) => ({
    y: ['-102%', '-74%', '-71%', '-46%', '-43%', '-14%', '-11%', '2.2%', '0%'],
    transition: { duration: quick ? .62 : 1.05, delay: quick ? .17 : 0, ease: 'linear', times: [0, .22, .3, .48, .56, .76, .82, .93, 1] },
  }),
  off: ({ step }) => step
    ? { x: -step * 480, rotate: -step * 14, transition: { duration: .26, ease: 'easeIn' } }
    : { y: [0, 14, 760], rotate: [0, -1.5, 9], transition: { duration: .4, ease: 'easeIn', times: [0, .25, 1] } },
};

function Roll({ motionProps, onStep, onPrinted, children }) {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-300, 300], [-11, 11]);
  const dragged = useRef(false);
  return (
    <motion.div className='hp-roll' variants={ROLL} custom={motionProps} initial='slit' animate='out' exit='off' onAnimationComplete={name => { if (name === 'out') onPrinted(); }}>
      <motion.div className='hp-drag' drag={onStep ? 'x' : false} dragConstraints={{ left: 0, right: 0 }} dragElastic={1} dragTransition={{ bounceStiffness: BOUNCY.stiffness, bounceDamping: BOUNCY.damping }} style={{ x, rotate }}
        onPointerDownCapture={() => { dragged.current = false; }}
        onDragStart={() => { dragged.current = true; }}
        onDragEnd={(_, { offset, velocity }) => {
          const way = Math.abs(velocity.x) > 500 ? velocity.x : Math.abs(offset.x) > SWIPE ? offset.x : 0;
          if (way) onStep(way < 0 ? 1 : -1);
        }}
        onClickCapture={event => { if (dragged.current) { event.preventDefault(); event.stopPropagation(); } }}>
        {children}
      </motion.div>
    </motion.div>
  );
}

// The place below the slit. `id` tells the tickets apart, no id: nothing is printed (yet).
function Printout({ id, step, quick, onStep, onPrinted, children }) {
  const place = useRef(null);
  useOwnSwipe(place);
  const motionProps = { step, quick };
  return (
    <div className='hp-out' ref={place}>
      <AnimatePresence initial={false} custom={motionProps}>
        {id && <Roll key={id} motionProps={motionProps} onStep={onStep} onPrinted={onPrinted}>{children}</Roll>}
      </AnimatePresence>
    </div>
  );
}

export default Printout;
