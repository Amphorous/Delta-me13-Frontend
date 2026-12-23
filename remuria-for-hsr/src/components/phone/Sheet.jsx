import { useEffect, useRef } from 'react';
import { AnimatePresence, motion, MotionConfig, useDragControls } from 'framer-motion';
import { IoMdClose } from 'react-icons/io';
import { PANEL } from './springs';

// A panel that springs up from the bottom. Dragging it down, tapping outside it, Escape and the cross close it.
// action replaces the cross, footer stays in view below the content.
function Sheet({ title, open, onClose, action, footer, children }) {
  const ref = useRef(null);
  const drag = useDragControls();

  useEffect(() => { if (open && !ref.current.open) ref.current.showModal(); }, [open]);

  return (
    <dialog ref={ref} className='ph-sheet' aria-label={title} onCancel={e => { e.preventDefault(); onClose(); }} onClose={() => { if (open) onClose(); }}>
      <MotionConfig reducedMotion='user'>
        <AnimatePresence onExitComplete={() => ref.current?.close()}>
          {open && <motion.div key='veil' className='ph-veil' onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: .2 }} />}
          {open && (
            <motion.div key='panel' className='ph-panel' initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '105%', transition: { duration: .2, ease: 'easeIn' } }} transition={PANEL}
              drag='y' dragListener={false} dragControls={drag} dragConstraints={{ top: 0, bottom: 0 }} dragElastic={{ top: .1, bottom: 1 }}
              onDragEnd={(_, { offset, velocity }) => { if (offset.y > 110 || velocity.y > 600) onClose(); }}>
              <div className='ph-grab' onPointerDown={e => drag.start(e)} />
              <header>{title}{action ?? <button type='button' className='ph-round' onClick={onClose} aria-label='Close'><IoMdClose size={20} /></button>}</header>
              {children}
              {footer && <footer>{footer}</footer>}
            </motion.div>
          )}
        </AnimatePresence>
      </MotionConfig>
    </dialog>
  );
}

export default Sheet;
