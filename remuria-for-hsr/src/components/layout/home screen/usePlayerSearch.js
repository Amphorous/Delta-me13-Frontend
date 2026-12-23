import { useEffect, useRef, useState } from 'react';
import { useDispatch } from 'react-redux';
import { addOrReplaceUser } from '../../../store/localUsersSlice';
import { removeFocus, setFocus } from '../../../store/userCardSlice';
import { findPlayer, fetchRandomPlayer } from '../../../utils/playersApi';

// Looks a player up and puts them in focus. `error` is set after a failed search.
export function usePlayerSearch() {
  const dispatch = useDispatch();
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState(null);

  // The running search. A new one stops it, so a slow old answer can never replace a newer one.
  const running = useRef(null);
  useEffect(() => () => running.current?.abort(), []);

  async function show(load) {
    running.current?.abort();
    const search = new AbortController();
    running.current = search;

    setSearching(true);
    setError(null);
    dispatch(removeFocus()); // or a failed search would keep showing the last player
    try {
      const player = await load(search.signal);
      if (search.signal.aborted) return;
      dispatch(addOrReplaceUser(player));
      dispatch(setFocus(player));
    } catch (err) {
      if (search.signal.aborted) return;
      setError(err);
    }
    setSearching(false);
  }

  return {
    searching,
    error,
    clearError: () => setError(null),
    search: uid => show(signal => findPlayer(uid, signal)),
    random: () => show(fetchRandomPlayer),
  };
}
