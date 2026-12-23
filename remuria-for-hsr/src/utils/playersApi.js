import axios from 'axios';
import { isNotFound, toPlayer } from './players';

const BASE = `${import.meta.env.VITE_CELESTIA_API_URL}/user`;

export async function fetchPlayer(uid, signal) {
  return toPlayer((await axios.get(`${BASE}/dashboard/noRefresh/${uid}`, { signal })).data);
}

export async function fetchRandomPlayer(signal) {
  return toPlayer((await axios.get(`${BASE}/dashboard/random`, { signal })).data);
}

// Looks the player up, and asks for them to be fetched from Enka if they are not known yet.
export async function findPlayer(uid, signal) {
  try {
    return await fetchPlayer(uid, signal);
  } catch (err) {
    if (!isNotFound(err)) throw err;
    await axios.get(`${BASE}/${uid}`, { signal });
    return fetchPlayer(uid, signal);
  }
}

// Seconds since the last refresh, minus 60. Below 0 means: too early to refresh again.
export async function fetchRefreshTimeout(uid) {
  return (await axios.get(`${BASE}/timeout/${uid}`)).data;
}

// Returns the new data, and a warning when only a part could be updated.
export async function refreshPlayer(uid) {
  const { data } = await axios.get(`${BASE}/dashboard/refresh/${uid}`);
  if (!data?.success) {
    // Refused with a reason, for example a private profile
    throw Object.assign(new Error('Refresh refused'), { playerMessage: data?.message });
  }
  const warning = data.partial
    ? data.warnings?.join(' ') || 'Some characters use new game assets that are not yet supported; data was partially updated.'
    : null;
  return { player: await fetchPlayer(uid), warning };
}
