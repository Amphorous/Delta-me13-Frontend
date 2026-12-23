import { useSyncExternalStore } from 'react';

const query = window.matchMedia('(max-width: 767px)');

function subscribe(onChange) {
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
}

// True on a phone-sized screen. Wider screens keep the computer layout.
export function useIsPhone() {
  return useSyncExternalStore(subscribe, () => query.matches);
}
