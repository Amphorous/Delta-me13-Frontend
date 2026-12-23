import { useEffect, useState } from 'react';
import { useDispatch, useSelector, useStore } from 'react-redux';
import { setFocus } from '../../store/userCardSlice';
import { addOrReplaceUser, updateUser } from '../../store/localUsersSlice';
import { errorText } from '../../utils/players';
import { fetchRefreshTimeout, findPlayer, refreshPlayer } from '../../utils/playersApi';

const blank = (uid, nickname, signature) => ({ uid, nickname, signature, region: '–', level: '–', achievementCount: '–', headIcon: 0, buildsPublic: true });

// Everything the two player cards (home and dashboard) do: load the player, count the seconds since
// the last refresh, and refresh.
export function usePlayerCard(uid, onRefreshed) {
  const dispatch = useDispatch();
  const store = useStore();
  const focusedUser = useSelector(state => state.focusedUser);

  const [loadError, setLoadError] = useState(null);
  const [timeout, setTimeoutValue] = useState(0); // below 0: too early to refresh
  const [refreshing, setRefreshing] = useState(false);
  const [refreshFailed, setRefreshFailed] = useState(false);
  // { type: 'warning' | 'error', text } — refresh partial-success/failure banner
  const [warning, setWarning] = useState(null);

  useEffect(() => {
    const request = new AbortController();
    setLoadError(null);
    setWarning(null);

    // Show the saved copy at once, and then what the server knows now
    const saved = store.getState().localUsers.find(user => user.uid === uid);
    if (saved) dispatch(setFocus(saved));
    findPlayer(uid, request.signal)
      .then(player => {
        dispatch(updateUser(player));
        dispatch(setFocus(player));
      })
      .catch(err => { if (!request.signal.aborted && !saved) setLoadError(errorText(err)); });

    fetchRefreshTimeout(uid)
      .then(seconds => { if (!request.signal.aborted) setTimeoutValue(seconds); })
      .catch(() => { /* the count simply starts at 0 */ });

    return () => request.abort();
  }, [uid, dispatch, store]);

  useEffect(() => {
    const interval = setInterval(() => setTimeoutValue(prev => prev + 1), 1000);
    return () => clearInterval(interval);
  }, []);

  async function refresh() {
    if (refreshing || timeout < 0) return;
    setRefreshing(true);
    setRefreshFailed(false);
    setWarning(null);
    setTimeoutValue(-60);
    try {
      const { player, warning: text } = await refreshPlayer(uid);
      if (text) setWarning({ type: 'warning', text });
      dispatch(addOrReplaceUser(player));
      dispatch(setFocus(player));
      onRefreshed?.();
    } catch (err) {
      setRefreshFailed(true);
      setWarning({ type: 'error', text: `Refresh failed. ${errorText(err)}` });
    } finally {
      setRefreshing(false);
    }
  }

  const player = focusedUser?.uid === uid ? focusedUser
    : loadError ? blank(uid, 'Player not loaded', loadError)
    : blank(uid, 'Loading…', '');

  return { player, timeout, refreshing, refreshFailed, warning, setWarning, refresh };
}
