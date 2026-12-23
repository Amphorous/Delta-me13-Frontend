import { useEffect, useRef } from 'react';
import { IoMdClose } from 'react-icons/io';

// A panel that slides up from the bottom. Tapping outside it, Escape and the cross close it.
function Sheet({ title, open, onClose, children }) {
  const ref = useRef(null);
  useEffect(() => {
    if (open) ref.current.showModal();
    else ref.current.close();
  }, [open]);
  return (
    <dialog ref={ref} className='ph-sheet' aria-label={title} onClose={onClose} onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      {open && <div>
        <header>{title}<button type='button' className='ph-round' onClick={onClose} aria-label='Close'><IoMdClose size={20} /></button></header>
        {children}
      </div>}
    </dialog>
  );
}

export default Sheet;
