import { useEffect } from 'react';

// Tells the browser that sideways swipes on this element are ours. Without it Chrome sees a flick
// that is still going on, and swallows the next tap anywhere on the page. Up and down stay the browser's.
export function useOwnSwipe(ref) {
  useEffect(() => {
    const element = ref.current;
    let start = null;
    const onStart = e => { start = e.touches.length === 1 ? e.touches[0] : null; };
    const onMove = e => {
      if (!start || !e.cancelable) return;
      const x = Math.abs(e.touches[0].clientX - start.clientX), y = Math.abs(e.touches[0].clientY - start.clientY);
      if (x > y) e.preventDefault();
    };
    element.addEventListener('touchstart', onStart, { passive: true });
    element.addEventListener('touchmove', onMove, { passive: false });
    return () => {
      element.removeEventListener('touchstart', onStart);
      element.removeEventListener('touchmove', onMove);
    };
  }, [ref]);
}
